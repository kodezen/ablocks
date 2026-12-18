const activeTimers = new Map();

function ABlocksCountDown( element ) {
	if ( ! element ) {
		return;
	}

	const blockId = element.getAttribute( 'data-block-id' ) || element.className;

	// Clear any existing interval for this block
	if ( activeTimers.has( blockId ) ) {
		clearInterval( activeTimers.get( blockId ) );
		activeTimers.delete( blockId );
	}

	const isEvergreen = element.getAttribute( 'data-evergreen' ) === 'true';
	const evergreenDays = parseInt( element.getAttribute( 'data-evergreen-days' ) || '0', 10 );
	const evergreenHours = parseInt( element.getAttribute( 'data-evergreen-hours' ) || '0', 10 );
	const evergreenMinutes = parseInt( element.getAttribute( 'data-evergreen-minutes' ) || '0', 10 );
	const evergreenRestart = element.getAttribute( 'data-evergreen-restart' ) === 'true';
	const evergreenVersion = element.getAttribute( 'data-evergreen-version' ) || '';
	const storageKey = 'ablocks_evergreen_' + blockId;
	const versionKey = 'ablocks_evergreen_version_' + blockId;

const getEvergreenTargetTime = () => {
		const storedVersion = localStorage.getItem( versionKey );
		if ( storedVersion !== evergreenVersion ) {
			localStorage.removeItem( storageKey );
			localStorage.setItem( versionKey, evergreenVersion );
		}

		const stored = localStorage.getItem( storageKey );
		if ( stored ) {
			const parsed = parseInt( stored, 10 );
			if ( ! isNaN( parsed ) ) {
				if ( parsed > Date.now() ) {
					return parsed;
				}
				if ( ! evergreenRestart ) {
					return parsed;
				}
			}
		}
		const duration =
			( evergreenDays * 24 * 60 * 60 +
				evergreenHours * 60 * 60 +
				evergreenMinutes * 60 ) *
			1000;
		const newTarget = Date.now() + duration;
		localStorage.setItem( storageKey, newTarget.toString() );
		localStorage.setItem( versionKey, evergreenVersion );
		return newTarget;
	};

	const getTargetTime = () => {
		if ( isEvergreen ) {
			return getEvergreenTargetTime();
		}
		return new Date( element.getAttribute( 'data-target-time' ) ).getTime();
	};

	const getElements = () => ( {
		day: element.querySelector( '.ablocks-countdown__item--day .ablocks-countdown-value' ),
		hour: element.querySelector( '.ablocks-countdown__item--hour .ablocks-countdown-value' ),
		minute: element.querySelector( '.ablocks-countdown__item--minute .ablocks-countdown-value' ),
		second: element.querySelector( '.ablocks-countdown__item--second .ablocks-countdown-value' ),
	} );

	const setDisplayValues = ( day, hour, minute, second ) => {
		const els = getElements();
		if ( els.day ) els.day.innerHTML = day;
		if ( els.hour ) els.hour.innerHTML = hour;
		if ( els.minute ) els.minute.innerHTML = minute;
		if ( els.second ) els.second.innerHTML = second;
	};

	const updateUI = () => {
		try {
			const targetTime = getTargetTime();
			const timeDifference = targetTime - Date.now();

			if ( timeDifference <= 0 ) {
				clearInterval( activeTimers.get( blockId ) );
				activeTimers.delete( blockId );
				setDisplayValues( '00', '00', '00', '00' );
				if ( isEvergreen && evergreenRestart ) {
					localStorage.removeItem( storageKey );
					const restartTimer = setInterval( updateUI, 1000 );
					activeTimers.set( blockId, restartTimer );
				}
				return;
			}

			const second = Math.floor( ( timeDifference / 1000 ) % 60 )
				.toString()
				.padStart( 2, '0' );
			const minute = Math.floor( ( timeDifference / ( 1000 * 60 ) ) % 60 )
				.toString()
				.padStart( 2, '0' );
			const hour = Math.floor( ( timeDifference / ( 1000 * 60 * 60 ) ) % 24 )
				.toString()
				.padStart( 2, '0' );
			const day = Math.floor( timeDifference / ( 1000 * 60 * 60 * 24 ) )
				.toString()
				.padStart( 2, '0' );

			setDisplayValues( day, hour, minute, second );
		} catch ( error ) {
			// eslint-disable-next-line
			console.error( error );
		}
	};

	updateUI();
	const timer = setInterval( updateUI, 1000 );
	activeTimers.set( blockId, timer );
}

export default ABlocksCountDown;
