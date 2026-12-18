class ABHeadingRotateTyping {
	constructor( element, attributes ) {
		if ( ! element ) {
			return;
		}

		this.element = element; // the .ablocks-rotate-typing element
		this.texts = element.querySelectorAll( '.ablocks-dynamic-text' );
		this.currentIndex = 0;
		this.isLoop =
			attributes.isloop === 'true' || attributes.isloop === true;
		this.highlightDuration = parseInt( attributes.duration ) || 2000;
		this.timeoutId = null;
		if ( this.texts.length === 0 ) {
			return;
		}

		this.texts.forEach( ( text ) =>
			text.classList.remove( 'ablocks-headline-text-active' )
		);

		this.showNextText();
		// Keep the bound handler so destroy() can remove it; otherwise a
		// replaced instance restarts itself whenever the tab becomes visible.
		this.onVisibilityChange = this.handleVisibilityChange.bind( this );
		document.addEventListener(
			'visibilitychange',
			this.onVisibilityChange
		);
	}

	showNextText() {
		this.stopRotation();
		// Reset all other texts
		this.texts.forEach( ( text ) => {
			text.classList.remove( 'ablocks-headline-text-active' );
			text.querySelectorAll( '.ablocks-dynamic-letter' ).forEach(
				( letter ) => {
					letter.classList.remove(
						'ablocks-animation-in',
						'ablocks-typing-caret'
					);
				}
			);
		} );

		const currentText = this.texts[ this.currentIndex ];
		// The saved markup pads each phrase with empty letter spans; skip
		// them so they don't show up as blank pauses while typing.
		const letters = Array.from(
			currentText.querySelectorAll( '.ablocks-dynamic-letter' )
		).filter( ( letter ) => letter.textContent !== '' );

		// Type over most of the duration, then hold the full phrase.
		if ( letters.length > 0 ) {
			this.typeSpeed = ( this.highlightDuration * 0.6 ) / letters.length;
		} else {
			this.typeSpeed = this.highlightDuration;
		}

		let i = 0;
		this.typeInterval = setInterval( () => {
			if ( i < letters.length ) {
				// The caret is drawn after the last typed letter.
				letters[ i - 1 ]?.classList.remove( 'ablocks-typing-caret' );
				letters[ i ].classList.add(
					'ablocks-animation-in',
					'ablocks-typing-caret'
				);
				i++;
			} else {
				clearInterval( this.typeInterval );
				this.typeInterval = null;
			}
		}, this.typeSpeed );

		currentText.classList.add( 'ablocks-headline-text-active' );

		const isLastText = this.currentIndex === this.texts.length - 1;
		if ( isLastText && ! this.isLoop ) {
			return;
		}

		this.currentIndex = ( this.currentIndex + 1 ) % this.texts.length;
		this.timeoutId = setTimeout(
			() => this.showNextText(),
			this.highlightDuration
		);
	}

	stopRotation() {
		if ( this.timeoutId ) {
			clearTimeout( this.timeoutId );
			this.timeoutId = null;
		}
		if ( this.typeInterval ) {
			clearInterval( this.typeInterval );
			this.typeInterval = null;
		}
	}

	destroy() {
		this.stopRotation();
		if ( this.onVisibilityChange ) {
			document.removeEventListener(
				'visibilitychange',
				this.onVisibilityChange
			);
			this.onVisibilityChange = null;
		}
	}

	handleVisibilityChange() {
		if ( document.hidden ) {
			this.stopRotation();
		} else {
			this.showNextText();
		}
	}
}

export default ABHeadingRotateTyping;
