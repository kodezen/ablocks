class ABlocksSticky {
	constructor( element ) {
		this.ablocksSticky = element;

		if ( ! this.ablocksSticky ) {
			return;
		}

		this.applySticky( this.ablocksSticky );

		// Handle window resize to reapply sticky behavior
		window.addEventListener( 'resize', () =>
			this.handleResize( this.ablocksSticky )
		);
	}

	applySticky( target ) {
		if ( target.getAttribute( 'data-sticky-settings' ) ) {
			const settings = JSON.parse(
				target.getAttribute( 'data-sticky-settings' )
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

			const stickyType = settings.stickyType || 'top';
			const stickyOffset = settings.stickyOffset || 0;
			const stickyStayInColumn = settings.stickyStayInColumn || false;
			const stickyEffectOffset = settings.stickyEffectOffset || 0;

			if ( stickyType && stickyType !== 'none' ) {
				target.style.position = 'fixed';
				target.style.zIndex = '1000';

				if ( isMobile ) {
					this.applyStickyType(
						target,
						stickyType,
						stickyOffset,
						stickyStayInColumn,
						stickyEffectOffset
					);
				} else if ( isTablet ) {
					this.applyStickyType(
						target,
						stickyType,
						stickyOffset,
						stickyStayInColumn,
						stickyEffectOffset
					);
				} else {
					this.applyStickyType(
						target,
						stickyType,
						stickyOffset,
						stickyStayInColumn,
						stickyEffectOffset
					);
				}
			} else {
				this.removeSticky( target, stickyType );
			}
		}
	}

	applyStickyType(
		target,
		stickyType,
		stickyOffset,
		stickyStayInColumn,
		stickyEffectOffset
	) {
		if ( stickyType === 'top' ) {
			target.style.top = `${ stickyOffset }px`;
		} else if ( stickyType === 'bottom' ) {
			target.style.bottom = `${ stickyOffset }px`;
		}

		if ( stickyStayInColumn ) {
			const parent = target.closest( '.column-container' );
			if ( parent ) {
				const parentRect = parent.getBoundingClientRect();
				target.style.maxHeight = `${
					parentRect.height - stickyEffectOffset
				}px`;
			}
		}
	}

	removeSticky( target ) {
		target.style.position = '';
		target.style.top = '';
		target.style.bottom = '';
		target.style.maxHeight = '';
	}

	handleResize( element ) {
		this.applySticky( element );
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
export default ABlocksSticky;
