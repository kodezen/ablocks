class ABImageHotspot {
	constructor( element ) {
		if ( ! element ) {
			return;
		}

		this.element = element;
		this.tooltipContent = this.element.querySelector(
			'.ablocks-image-hotspot__tooltip-content'
		);
		this.pins = this.element.querySelectorAll(
			'.ablocks-image-hotspot__pin'
		);
		this.activeTooltipIndex = null;

		if ( ! this.tooltipContent || ! this.pins.length ) {
			return;
		}

		this.tooltipContent.style.display = 'none';

		this.initPins();
	}

	// Initialize pins with event listeners
	initPins() {
		this.pins.forEach( ( pin, index ) => {
			const trigger = pin.dataset.trigger;

			this.updatePinPosition( pin );

			if ( trigger === 'onClick' ) {
				pin.addEventListener( 'click', () =>
					this.handleTooltip( index, pin )
				);
			} else {
				pin.addEventListener( 'mouseover', () =>
					this.handleTooltip( index, pin )
				);
			}
		} );

		window.addEventListener( 'resize', () => {
			this.pins.forEach( ( pin ) => this.updatePinPosition( pin ) );
			if ( this.activeTooltipIndex !== null ) {
				const activePin = this.pins[ this.activeTooltipIndex ];
				if ( activePin ) {
					this.updateTooltipPosition( activePin );
				}
			}
		} );
	}

	getResponsiveAxis( pin ) {
		const w = window.innerWidth;
		const xData = JSON.parse( pin.dataset.xaxis );
		const yData = JSON.parse( pin.dataset.yaxis );
		const xAxis = w <= 480
			? ( xData.mobile ?? xData.tablet ?? xData.desktop )
			: w <= 800
			? ( xData.tablet ?? xData.desktop )
			: xData.desktop;
		const yAxis = w <= 480
			? ( yData.mobile ?? yData.tablet ?? yData.desktop )
			: w <= 800
			? ( yData.tablet ?? yData.desktop )
			: yData.desktop;
		return { xAxis, yAxis };
	}

	updatePinPosition( pin ) {
		const { xAxis, yAxis } = this.getResponsiveAxis( pin );
		pin.style.left = `${ xAxis }%`;
		pin.style.top = `${ yAxis }%`;
	}

	updateTooltipPosition( pin ) {
		
		const { xAxis, yAxis } = this.getResponsiveAxis( pin );
		let newLeft = parseFloat( xAxis );
		let newTop = parseFloat( yAxis );

		this.tooltipContent.style.left = `${ newLeft }%`;
		this.tooltipContent.style.top = `${ newTop }%`;
		this.tooltipContent.style.display = 'block';

		const tooltipRect = this.tooltipContent.getBoundingClientRect();
		const screenWidth = window.innerWidth;
		const screenHeight = window.innerHeight;
		if ( tooltipRect.left < 0 ) {
			newLeft = 5;
		} else if ( tooltipRect.right > screenWidth ) {
			newLeft = 95;
		}

		if ( tooltipRect.top < 0 ) {
			newTop = 5;
		} else if ( tooltipRect.bottom > screenHeight ) {
			newTop = 95;
		}
         //now all will all position responsive so no need this out auto adjustment desk to tab mob value
		// this.tooltipContent.style.left = `${ newLeft }%`;
		// this.tooltipContent.style.top = `${ newTop }%`;
	}

	// Handle the tooltip display logic
	handleTooltip( tooltipIndex, pin ) {
		const hotspotChildElement = this.element.querySelectorAll(
			'.ablocks-block--image-hotspot-child'
		);

		if ( ! hotspotChildElement ) {
			return;
		}

		const closeIcon = this.tooltipContent.querySelector(
			'.ablocks-icon.ablocks-icon--close'
		);
		closeIcon.addEventListener( 'click', () => {
			this.tooltipContent.style.display = 'none';
		} );

		if ( this.activeTooltipIndex !== null ) {
			const activeChildContainer =
				hotspotChildElement[ this.activeTooltipIndex ]?.children[ 0 ];
			if ( activeChildContainer ) {
				activeChildContainer.classList.remove(
					'ablocks-image-hotspot__tooltip--active'
				);
				this.tooltipContent.style.display = 'none';
			}
		}

		this.activeTooltipIndex = tooltipIndex;
		const childContainer =
			hotspotChildElement[ tooltipIndex ]?.children[ 0 ];

		if ( childContainer ) {
			childContainer.classList.add(
				'ablocks-image-hotspot__tooltip--active'
			);
			this.updateTooltipPosition( pin );
		}
	}
}

export default ABImageHotspot;
