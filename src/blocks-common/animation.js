class ABlocksAnimation {
	constructor( element ) {
		this.ablocksAnimation = element;

		if (
			! this.ablocksAnimation ||
			! element?.classList.contains( 'ablocks-invisible' )
		) {
			return;
		}

		const observerOptions = {
			threshold: 0.5, // 50% of the element must be visible
		};
		// eslint-disable-next-line
		const observer = new IntersectionObserver((entries) => {
			entries.forEach( ( entry ) => {
				if ( entry.isIntersecting ) {
					this.applyAnimation( entry.target );
					// Stop observing after the animation is triggered
					observer.unobserve( entry.target );
				}
			} );
		}, observerOptions );
		// eslint-disable-next-line
		if (Array.isArray(element) || element instanceof NodeList) {
			element.forEach( ( item ) => {
				observer.observe( item );
			} );
		} else if ( element ) {
			observer.observe( element );
		}

		// Handle window resize to reapply animations
		window.addEventListener( 'resize', () => this.handleResize( element ) );
	}

	applyAnimation( target ) {
		if ( target.getAttribute( 'data-settings' ) ) {
			const settings = JSON.parse(
				target.getAttribute( 'data-settings' )
			);

			// Check for device type using custom breakpoints
			const isTablet = window.matchMedia(
				`(max-width: ${ this.getBreakpoint(
					'tablet'
				) }) and (min-width: ${ this.getBreakpoint( 'mobile' ) })`
			).matches;
			const isMobile = window.matchMedia(
				`(max-width: ${ this.getBreakpoint( 'mobile' ) })`
			).matches;

			// Adjust animation based on device type
			let animationType = settings.animationType;
			if ( isTablet ) {
				animationType =
					settings.animationTypeTablet || settings.animationType; // Tablet-specific animation
			} else if ( isMobile ) {
				animationType =
					settings.animationTypeMobile || settings.animationType; // Mobile-specific animation
			}

			// Make the element visible
			target.style.visibility = 'visible';

			// If animation type is "none," do not apply any animation classes
			if ( animationType === 'none' ) {
				return;
			}

			// Set animation properties
			target.style.setProperty(
				'--animate-duration',
				`${ settings.animationDuration || 1 }s`
			);
			target.style.setProperty(
				'--animate-delay',
				`${ settings.animationDelay || 0 }s`
			);
			target.classList.add(
				'animate__animated',
				'animate__' + animationType
			);
		}
	}

	handleResize( elements ) {
		// eslint-disable-next-line
		if (Array.isArray(elements) || elements instanceof NodeList) {
			elements.forEach( ( item ) => {
				this.applyAnimation( item );
			} );
		} else if ( elements ) {
			this.applyAnimation( elements );
		}
	}

	// Custom breakpoint method
	getBreakpoint( mediaQuery ) {
		switch ( mediaQuery ) {
			case 'tablet':
				return '800px';
			case 'mobile':
				return '480px';
			default:
				return '1200px';
		}
	}
}

export default ABlocksAnimation;
