/**
 * The global-class library, shared by every atomic block in the editor.
 *
 * Two jobs. The first is to be the one list: `useAtomic` runs once per atomic
 * block, so fetching the library inside it meant a page with forty atomic
 * blocks made forty identical requests for the same list — and each block then
 * kept its own copy, so a class created from one block's inspector stayed
 * invisible to every other block until the editor reloaded.
 *
 * The second is to own every WRITE to the library, because doing that from the
 * call sites cost people their work:
 *
 *  - Each block's inspector held ONE debounce timer, so styling class A and
 *    then switching to class B within the debounce window cancelled A's save
 *    outright. A's styles lived on in this list, looked saved, and were gone
 *    after a reload.
 *  - Nothing waited for anything, so several full-library writes could be in
 *    flight at once. Each one is a read-modify-write on the server, and a slow
 *    request carrying a stale snapshot would land last and take every class
 *    created while it was in the air with it.
 *  - Creating or duplicating a class did not touch the editor until the server
 *    replied. On a slow connection that is several seconds in which typing a
 *    class name appears to do nothing at all.
 *  - A debounced save pending when the tab closed was simply lost.
 *
 * So: writes are optimistic (this list updates now), keyed per class (one
 * pending write each, never cancelling another's), serialized (one request in
 * flight at a time), flushed before the post saves and beaconed on unload.
 */
import { useEffect, useState } from 'react';
import { dispatch, select, subscribe } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import { addFilter } from '@wordpress/hooks';
import { makeRequest, ajax_url, getAblocksNonce } from '@Utils/helper';

let library = [];
let request = null;
// Whether the server list has actually arrived (a failed GET resolves too).
let loaded = false;
const listeners = new Set();

const emit = () => listeners.forEach( ( listener ) => listener( library ) );

/**
 * Ids this session has written but not yet confirmed. The initial GET can land
 * after a class has already been created here — on a slow connection, long
 * after — and replacing the list wholesale would make that class disappear from
 * the bar while its save was still in flight.
 */
const local = new Set();

// The promise is cached, not just the result: blocks mount together, so
// without this every one of them would fire before the first reply landed.
const load = () => {
	if ( ! request ) {
		request = makeRequest( { action: 'ablocks/global_classes/get' } )
			.then( ( res ) => {
				const list = res?.data?.data;
				if ( Array.isArray( list ) ) {
					loaded = true;
					const fetched = new Set( list.map( ( c ) => c.id ) );
					library = [
						...list,
						...library.filter(
							( c ) => local.has( c.id ) && ! fetched.has( c.id )
						),
					];
					emit();
				}
				return library;
			} )
			.catch( () => library );
	}
	return request;
};

/**
 * Replace the library. Takes a list or an updater, like a React state setter,
 * so the call sites that already used the updater form keep working.
 *
 * @param {Array|Function} next The new list, or a function receiving the old one.
 */
export const setLibrary = ( next ) => {
	library = typeof next === 'function' ? next( library ) : next;
	emit();
};

export const getLibrary = () => library;

export const findClass = ( id ) => library.find( ( c ) => c.id === id ) || null;

/**
 * Resolves once the library has been fetched: true when the server list arrived,
 * false when the request failed. Anything that must not write over a class the
 * site already has — importing pasted classes, say — waits for true.
 *
 * @return {Promise<boolean>} Whether the server list is loaded.
 */
export const whenLibraryLoaded = () => load().then( () => loaded );

/**
 * Whether the server list has arrived, right now (see whenLibraryLoaded).
 *
 * @return {boolean} Whether the library is loaded.
 */
export const isLibraryLoaded = () => loaded;

/* --------------------------------------------------------------------------
 * The write pipeline
 * ----------------------------------------------------------------------- */

/** Debounce before a queued write leaves. */
const WRITE_DELAY = 400;

/** One retry, because the connection being briefly bad is the common case. */
const RETRY_DELAY = 2000;

/** Longest a post save waits for class writes before going ahead anyway. */
const SAVE_WAIT_LIMIT = 30000;

/** id -> { label, styles } | { deleted: true }. One pending write per class. */
const pending = new Map();

let writeTimer = null;
let chain = Promise.resolve();
let inFlight = 0;

const statusListeners = new Set();
const failedIds = new Set();

const emitStatus = () => {
	const status = {
		saving: inFlight > 0 || pending.size > 0,
		failed: [ ...failedIds ],
	};
	statusListeners.forEach( ( listener ) => listener( status ) );
};

/**
 * `makeRequest` resolves for failures too — it hands back `error.response`,
 * which is `undefined` when the request never reached the server at all. So a
 * reply has to be inspected rather than assumed.
 *
 * @param {Object} res Response from makeRequest.
 * @return {boolean} Whether the write actually took.
 */
const succeeded = ( res ) =>
	!! res &&
	res.status >= 200 &&
	res.status < 300 &&
	false !== res.data?.success;

const payloadFor = ( id, entry ) => {
	if ( entry.deleted ) {
		return { action: 'ablocks/global_classes/delete', id };
	}
	const payload = {
		action: 'ablocks/global_classes/save',
		id,
		label: entry.label,
	};
	if ( entry.styles ) {
		payload.styles = JSON.stringify( entry.styles );
	} else {
		payload.css = entry.css || '';
	}
	return payload;
};

/** Most classes sent in one batch request (the server accepts up to 500). */
const BATCH_SIZE = 100;

/**
 * One request that saves many classes (`save_many`): one lock, one write and
 * one revision bump on the server, however many classes there are.
 *
 * @param {Array} entries `[ id, entry ]` pairs, none of them deletes.
 * @return {Object} Request payload.
 */
const batchPayloadFor = ( entries ) => ( {
	action: 'ablocks/global_classes/save_many',
	classes: JSON.stringify(
		entries.map( ( [ id, entry ] ) =>
			entry.styles
				? { id, label: entry.label, styles: entry.styles }
				: { id, label: entry.label, css: entry.css || '' }
		)
	),
} );

const errorNotice = ( message ) =>
	dispatch( 'core/notices' )?.createErrorNotice?.( message, {
		id: 'ablocks-global-classes-save',
		type: 'snackbar',
	} );

/**
 * Send a request, retrying once. Never rejects: the queue is a single promise
 * chain, and a rejection in it would silently drop every write behind this one.
 *
 * @param {Function} send Makes the request.
 * @return {Promise<Object|null>} The successful response, or null.
 */
const withRetry = ( send ) =>
	send()
		.then( ( res ) => {
			if ( succeeded( res ) ) {
				return res;
			}
			// One retry. A class the user is still looking at is worth a second
			// attempt before telling them it did not save.
			return new Promise( ( resolve ) =>
				setTimeout( resolve, RETRY_DELAY )
			)
				.then( send )
				.then( ( again ) => ( succeeded( again ) ? again : null ) );
		} )
		.catch( () => null );

/**
 * @param {Array} entries `[ id, entry ]` pairs.
 * @return {Promise<Set>} Ids that did not save.
 */
const writeSaves = ( entries ) => {
	const failed = new Set();
	let step = Promise.resolve();
	for ( let i = 0; i < entries.length; i += BATCH_SIZE ) {
		const chunk = entries.slice( i, i + BATCH_SIZE );
		step = step.then( () =>
			withRetry( () => makeRequest( batchPayloadFor( chunk ) ) ).then(
				( res ) => {
					if ( ! res ) {
						chunk.forEach( ( [ id ] ) => failed.add( id ) );
						return;
					}
					const rejected = res.data?.data?.rejected;
					if ( Array.isArray( rejected ) ) {
						rejected.forEach( ( id ) => failed.add( id ) );
					}
				}
			)
		);
	}
	return step.then( () => failed );
};

/**
 * @param {Array} entries `[ id, { deleted: true } ]` pairs.
 * @return {Promise<Set>} Ids that were not deleted.
 */
const writeDeletes = ( entries ) => {
	const failed = new Set();
	return entries
		.reduce(
			( previous, [ id, entry ] ) =>
				previous.then( () =>
					withRetry( () =>
						makeRequest( payloadFor( id, entry ) )
					).then( ( res ) => {
						if ( ! res ) {
							failed.add( id );
						}
					} )
				),
			Promise.resolve()
		)
		.then( () => failed );
};

/**
 * Writes taken off the queue whose request has not answered yet. If the tab
 * closes now the request is cancelled with it, so the unload beacon has to
 * send these as well as whatever is still queued.
 */
const unsent = new Map();

/**
 * Send one drained batch: every save in a single request, deletes after.
 *
 * @param {Array} batch `[ id, entry ]` pairs taken off the queue.
 * @return {Promise} Resolves once it has been answered.
 */
const sendBatch = ( batch ) => {
	// A newer edit to the same class arrived while we waited; that write is
	// queued behind this one, so skip the stale copy.
	const live = batch.filter( ( [ id ] ) => ! pending.has( id ) );
	batch.forEach( ( [ id ] ) => {
		if ( pending.has( id ) ) {
			unsent.delete( id );
		}
	} );
	if ( ! live.length ) {
		return Promise.resolve();
	}

	inFlight += 1;
	emitStatus();

	const saves = live.filter( ( [ , entry ] ) => ! entry.deleted );
	const deletes = live.filter( ( [ , entry ] ) => entry.deleted );

	return writeSaves( saves )
		.then( ( failedSaves ) =>
			writeDeletes( deletes ).then(
				( failedDeletes ) =>
					new Set( [ ...failedSaves, ...failedDeletes ] )
			)
		)
		.then( ( failed ) => {
			inFlight -= 1;
			live.forEach( ( [ id, entry ] ) => {
				if ( unsent.get( id ) === entry ) {
					unsent.delete( id );
				}
				if ( ! failed.has( id ) ) {
					failedIds.delete( id );
					local.delete( id );
					return;
				}
				failedIds.add( id );
				errorNotice(
					sprintf(
						/* translators: %s: global class name. */
						__(
							'“%s” could not be saved — check your connection. Your changes are still here; edit it again to retry.',
							'ablocks'
						),
						entry.label || id
					)
				);
			} );
			emitStatus();
		} );
};

/**
 * Send everything queued.
 *
 * @return {Promise} Resolves when the queue drains.
 */
export const flushClassWrites = () => {
	if ( writeTimer ) {
		clearTimeout( writeTimer );
		writeTimer = null;
	}
	if ( ! pending.size ) {
		return chain;
	}

	const batch = [ ...pending.entries() ];
	pending.clear();
	batch.forEach( ( [ id, entry ] ) => unsent.set( id, entry ) );

	chain = chain.then( () => sendBatch( batch ) );

	emitStatus();
	return chain;
};

const queue = ( id, entry ) => {
	pending.set( id, entry );
	emitStatus();
	clearTimeout( writeTimer );
	writeTimer = setTimeout( flushClassWrites, WRITE_DELAY );
};

/**
 * Create or update a class: this list first, the server after.
 *
 * @param {Object} record `{ id, label, styles }` — the whole class.
 */
export const saveClass = ( record ) => {
	if ( ! record?.id ) {
		return;
	}
	const { id } = record;
	local.add( id );
	setLibrary( ( lib ) => {
		const index = lib.findIndex( ( c ) => c.id === id );
		if ( index === -1 ) {
			return [ ...lib, record ];
		}
		const next = lib.slice();
		next[ index ] = { ...next[ index ], ...record };
		return next;
	} );
	queue( id, {
		label: record.label || id,
		styles: record.styles,
		css: record.css,
	} );
};

/**
 * Delete a class from the library everywhere.
 *
 * @param {string} id Class id.
 */
export const deleteClass = ( id ) => {
	if ( ! id ) {
		return;
	}
	local.delete( id );
	setLibrary( ( lib ) => lib.filter( ( c ) => c.id !== id ) );
	queue( id, { deleted: true } );
};

/**
 * Subscribe a component to the library.
 *
 * @return {[Array, Function]} The current list and the shared setter.
 */
export default function useClassLibrary() {
	const [ value, setValue ] = useState( library );

	useEffect( () => {
		listeners.add( setValue );
		load();
		return () => {
			listeners.delete( setValue );
		};
	}, [] );

	return [ value, setLibrary ];
}

/**
 * Whether anything is on its way to the server, and what failed to get there.
 *
 * Class styles live outside the post, so editing one never marks the post dirty
 * and the editor's own Save button has nothing to say about it. Without this the
 * only signal that a class edit had or had not been stored was reloading.
 *
 * @return {{saving: boolean, failed: Array}} Current write status.
 */
export function useClassSaveState() {
	const [ status, setStatus ] = useState( {
		saving: inFlight > 0 || pending.size > 0,
		failed: [ ...failedIds ],
	} );

	useEffect( () => {
		statusListeners.add( setStatus );
		return () => {
			statusListeners.delete( setStatus );
		};
	}, [] );

	return status;
}

/* --------------------------------------------------------------------------
 * Making sure queued writes actually leave
 * ----------------------------------------------------------------------- */

if ( typeof window !== 'undefined' && window.self === window.top ) {
	// Pressing Save is the moment a person believes their work is stored, and a
	// class edit made a heartbeat earlier is still sitting in the debounce.
	let wasSaving = false;
	subscribe( () => {
		const saving = !! select( 'core/editor' )?.isSavingPost?.();
		if ( saving && ! wasSaving && pending.size ) {
			flushClassWrites();
		}
		wasSaving = saving;
	} );

	// Flushing is not enough on its own: the post used to be stored while its
	// classes were still on their way. A page viewed in that window gets its
	// stylesheet generated without them, and a design pasted with dozens of
	// classes took minutes to arrive, so the editor showed it styled while the
	// published page showed it bare. Holding the post save until the classes
	// it uses are stored closes that window. Bounded, so a server that never
	// answers delays a save rather than blocking it; a write that fails still
	// reports itself through the notice above.
	addFilter(
		'editor.preSavePost',
		'ablocks/global-classes/flush-before-save',
		( edits ) =>
			Promise.race( [
				flushClassWrites(),
				new Promise( ( resolve ) =>
					setTimeout( resolve, SAVE_WAIT_LIMIT )
				),
			] ).then( () => edits )
	);

	// The tab is going: a normal request would be cancelled mid-flight, so hand
	// the queue to the browser to deliver instead — including writes already
	// sent whose answer has not come back, since that request dies too.
	const beacon = () => {
		if (
			( ! pending.size && ! unsent.size ) ||
			! window.navigator?.sendBeacon
		) {
			return;
		}
		// A newer queued edit wins over the copy already sent for that class.
		const outgoing = [ ...new Map( [ ...unsent, ...pending ] ).entries() ];
		const send = ( payload ) => {
			const form = new FormData();
			form.append( 'security', getAblocksNonce() );
			Object.entries( payload ).forEach( ( [ key, val ] ) =>
				form.append( key, val )
			);
			window.navigator.sendBeacon( ajax_url, form );
		};
		const saves = outgoing.filter( ( [ , entry ] ) => ! entry.deleted );
		for ( let i = 0; i < saves.length; i += BATCH_SIZE ) {
			send( batchPayloadFor( saves.slice( i, i + BATCH_SIZE ) ) );
		}
		outgoing
			.filter( ( [ , entry ] ) => entry.deleted )
			.forEach( ( [ id, entry ] ) => send( payloadFor( id, entry ) ) );
		pending.clear();
	};
	window.addEventListener( 'pagehide', beacon );
	window.addEventListener( 'beforeunload', beacon );
}
