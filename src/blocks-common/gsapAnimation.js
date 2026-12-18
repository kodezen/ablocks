class ABlocksGsapAnimation {
	constructor( triggerEl, attributeItem, previewOnly = false ) {
		this.triggerEl = triggerEl;
		this.cfg = attributeItem;
		if ( ! this.triggerEl || ! this.cfg ) {
			return;
		}
		this.previewOnly = previewOnly;
		this.targetEl = this.cfg.targetEl || this.triggerEl;

		if ( this.previewOnly ) {
			this.createPreviewAnimation();
		}
	}

	createPreviewAnimation() {
		const actions = this.cfg.actions || [];
		if ( actions.length === 0 ) {
			return;
		}

		if ( this.cfg.settings?.isSplit ) {
			const splitElement = this.splitTextElement(
				this.targetEl,
				this.cfg.settings?.splitType
			);

			if ( ! splitElement || splitElement.length === 0 ) {
				return;
			}

			this.cfg.actions?.forEach( ( action ) => {
				const from = action.from || {};
				const to = action.to || {};

				gsap.set( splitElement, from );

				gsap.to( splitElement, {
					...to,
					clearProps: 'transform,opacity',
				} );
			} );
		} else {
			this.cfg.actions?.forEach( ( action ) => {
				const from = action.from || {};
				const to = action.to || {};

				gsap.set( this.targetEl, from );

				gsap.to( this.targetEl, {
					...to,
					clearProps: 'transform,opacity',
				} );
			} );
		}
	}

	splitTextElement( wrapper, type ) {
		const target = wrapper.querySelector( 'h1, h2, h3, h4, h5, h6, p' );
		if ( ! target ) {
			return [];
		}

		const originalText = target.textContent;
		const originalHTML = target.innerHTML;
		target.innerHTML = '';

		let items = [];

		if ( type === 'chars' ) {
			items = originalText.split( '' ).map( ( char ) => {
				const span = document.createElement( 'span' );
				span.style.display = 'inline-block';
				span.style.whiteSpace = 'pre';
				span.textContent = char === ' ' ? ' ' : char;
				target.appendChild( span );
				return span;
			} );
		} else if ( type === 'words' ) {
			const words = originalText.split( ' ' );
			items = words.map( ( word, i ) => {
				const span = document.createElement( 'span' );
				span.style.display = 'inline-block';
				span.style.whiteSpace = 'pre';
				span.textContent = word + ( i < words.length - 1 ? ' ' : '' );
				target.appendChild( span );
				return span;
			} );
		} else if ( type === 'lines' ) {
			const lines = originalHTML
				.split( /<br\s*\/?>/i )
				.map( ( l ) => l.trim() )
				.filter( Boolean );
			items = lines.map( ( line, i ) => {
				const span = document.createElement( 'div' );
				span.style.display = 'block';
				span.style.whiteSpace = 'pre';
				span.innerHTML = line;
				target.appendChild( span );
				return span;
			} );
		}
		return items;
	}
}

export default ABlocksGsapAnimation;
