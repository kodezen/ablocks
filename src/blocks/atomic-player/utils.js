/**
 * Pure helpers shared by the Player's edit and save. Kept free of editor
 * imports, and deterministic, because save() runs them to produce markup the
 * block validator compares byte for byte.
 */

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * The 11-character video id from any common YouTube URL shape, or a bare id.
 *
 * Accepts watch?v=, youtu.be/, /embed/, /shorts/, /live/ and /v/ links, with
 * or without www., m. or music. and with any extra query parameters.
 *
 * @param {string} input URL or id.
 * @return {string} The id, or '' when none can be found.
 */
export const youtubeId = ( input ) => {
	const raw = String( input || '' ).trim();
	if ( ! raw ) {
		return '';
	}
	if ( YT_ID.test( raw ) ) {
		return raw;
	}
	let url;
	try {
		url = new URL( /^https?:\/\//i.test( raw ) ? raw : `https://${ raw }` );
	} catch ( e ) {
		return '';
	}
	const host = url.hostname.replace( /^(www|m|music)\./, '' );
	let id = '';
	if ( host === 'youtu.be' ) {
		id = url.pathname.split( '/' )[ 1 ] || '';
	} else if ( host === 'youtube.com' || host === 'youtube-nocookie.com' ) {
		const parts = url.pathname.split( '/' ).filter( Boolean );
		if ( parts[ 0 ] === 'watch' ) {
			id = url.searchParams.get( 'v' ) || '';
		} else if (
			[ 'embed', 'shorts', 'live', 'v' ].includes( parts[ 0 ] )
		) {
			id = parts[ 1 ] || '';
		}
	}
	return YT_ID.test( id ) ? id : '';
};

/**
 * Non-negative whole seconds, or 0.
 *
 * @param {*} v Stored value.
 * @return {number} Seconds.
 */
export const seconds = ( v ) => {
	const n = parseInt( v, 10 );
	return Number.isFinite( n ) && n > 0 ? n : 0;
};

/**
 * The YouTube embed URL for the block's settings.
 *
 * `autoplay` is passed separately: a click-to-load facade asks for it at
 * click time (the visitor has just pressed play), whatever the block's own
 * Autoplay setting says.
 *
 * @param {Object}  attributes Block attributes.
 * @param {boolean} autoplay   Whether the embed should start on load.
 * @return {string} The embed URL, or '' without a valid id.
 */
export const youtubeEmbedUrl = ( attributes, autoplay ) => {
	const id = youtubeId( attributes.youtubeUrl );
	if ( ! id ) {
		return '';
	}
	const host = attributes.privacyMode
		? 'https://www.youtube-nocookie.com'
		: 'https://www.youtube.com';
	const params = [];
	if ( autoplay ) {
		params.push( 'autoplay=1' );
	}
	// Browsers only start a video on load when it is muted.
	if ( attributes.muted || ( autoplay && attributes.autoplay ) ) {
		params.push( 'mute=1' );
	}
	if ( attributes.loop ) {
		// A single video only loops when it is also its own playlist.
		params.push( 'loop=1', `playlist=${ id }` );
	}
	if ( ! attributes.controls ) {
		params.push( 'controls=0' );
	}
	const start = seconds( attributes.startTime );
	const end = seconds( attributes.endTime );
	if ( start ) {
		params.push( `start=${ start }` );
	}
	if ( end && end > start ) {
		params.push( `end=${ end }` );
	}
	if ( attributes.relatedSameChannel ) {
		params.push( 'rel=0' );
	}
	if ( attributes.captions ) {
		params.push( 'cc_load_policy=1' );
	}
	params.push( 'playsinline=1' );
	return `${ host }/embed/${ id }?${ params.join( '&' ) }`;
};

/**
 * YouTube's own poster frame for a video id.
 *
 * @param {string} id Video id.
 * @return {string} Image URL.
 */
export const youtubeThumb = ( id ) =>
	id ? `https://i.ytimg.com/vi/${ id }/hqdefault.jpg` : '';

/**
 * A self-hosted source with a media-fragment time range, so the start and end
 * times work without any script.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} The video src, or ''.
 */
export const videoSrc = ( attributes ) => {
	const src = String( attributes.videoUrl || '' ).trim();
	if ( ! src ) {
		return '';
	}
	const start = seconds( attributes.startTime );
	const end = seconds( attributes.endTime );
	if ( ! start && ! end ) {
		return src;
	}
	const range = end && end > start ? `${ start },${ end }` : String( start );
	return `${ src.split( '#' )[ 0 ] }#t=${ range }`;
};
