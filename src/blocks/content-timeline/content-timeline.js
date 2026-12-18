import { getCSS as getTextColorCSS } from '@Controls/color/helper';

const ACTIVE_MARKER_CLASS = 'ablocks-block-content-timeline__marker--active';
const ACTIVE_COLOR_PROPERTY = '--ablocks-ct-active-color';
const DATE_WIDTH_PROPERTY = '--ablocks-ct-date-width';
// Inline geometry is applied with `important` so it wins over legacy
// stylesheet offsets (cached per-post CSS, theme overrides).
const LINE_PROPERTIES = [
	'top',
	'bottom',
	'left',
	'right',
	'width',
	'height',
	'margin-left',
	'margin-right',
	'transform',
];
const FILL_PROPERTIES = [ 'width', 'height', 'transform', 'transform-origin' ];
const ARROW_PROPERTIES = [ 'top', 'bottom', 'left', 'right' ];

// Colours are stored without `#` by default (`00ad6b`); make them valid CSS.
const normalizeColor = ( value ) => {
	if (
		typeof value === 'string' &&
		/^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test( value.trim() )
	) {
		return `#${ value.trim() }`;
	}
	return getTextColorCSS( value );
};

const clamp = ( value, min, max ) => Math.min( Math.max( value, min ), max );

/**
 * Scroll-linked connector for the Content Timeline block.
 *
 * Geometry (marker centres relative to the timeline) is measured only when
 * the layout changes; each animation frame reads one rect and derives the
 * line fill and marker states from the same numbers, using the vertical
 * centre of the viewport as the reading line.
 */
export default class ABlocksContentTimeline {
	constructor( element, editor = false ) {
		this.contentTimeline = element;
		this.editor = editor;
		this.timelineElement = element.querySelector(
			'.ablocks-block-content-timeline'
		);
		if ( ! this.timelineElement ) {
			return;
		}
		this.window = element.ownerDocument.defaultView || window;
		this.showAnimation =
			this.timelineElement.getAttribute( 'data-show-animation' ) ===
			'true';
		this.animationColor = normalizeColor(
			this.timelineElement.getAttribute( 'data-animation-color' )
		);
		this.lineElement = this.timelineElement.querySelector(
			'.ablocks-block-content-timeline__line'
		);
		this.lineInnerElement = this.timelineElement.querySelector(
			'.ablocks-block-content-timeline__line__inner'
		);
		this.childBlocks = Array.from(
			this.timelineElement.querySelectorAll(
				'.ablocks-block-content-timeline-child'
			)
		);
		this.markers = this.childBlocks
			.map( ( child ) => child.querySelector( '.ablocks__in-view-icon' ) )
			.filter( Boolean );
		this.arrows = this.childBlocks
			.map( ( child ) => ( {
				marker: child.querySelector( '.ablocks__in-view-icon' ),
				arrow: child.querySelector(
					'.ablocks-block-content-timeline-child__arrow'
				),
			} ) )
			.filter( ( { marker, arrow } ) => marker && arrow );

		this.geometry = null;
		this.dirty = true;
		this.frameRequested = false;
		this.destroyed = false;

		this.handleScroll = this.handleScroll.bind( this );
		this.handleResize = this.handleResize.bind( this );
		this.handleTransitionEnd = this.handleTransitionEnd.bind( this );
		this.markDirty = this.markDirty.bind( this );
		this.frame = this.frame.bind( this );
		this.init();
	}

	init() {
		if ( ! this.lineElement || this.markers.length === 0 ) {
			return;
		}
		if ( this.animationColor ) {
			this.timelineElement.style.setProperty(
				ACTIVE_COLOR_PROPERTY,
				this.animationColor
			);
		}

		const win = this.window;
		// Capture also catches scrolling containers inside the document.
		win.addEventListener( 'scroll', this.handleScroll, {
			passive: true,
			capture: true,
		} );
		win.addEventListener( 'resize', this.handleResize );

		// A transition can move a marker without resizing anything the
		// observers watch (e.g. an icon View's padding or a theme rule), so
		// re-measure once it settles.
		this.timelineElement.addEventListener(
			'transitionend',
			this.handleTransitionEnd
		);
		this.timelineElement.addEventListener(
			'transitioncancel',
			this.handleTransitionEnd
		);

		if ( typeof win.ResizeObserver !== 'undefined' ) {
			this.resizeObserver = new win.ResizeObserver( this.markDirty );
			[
				this.timelineElement,
				...this.childBlocks,
				...this.markers,
			].forEach( ( node ) => this.resizeObserver.observe( node ) );
		}

		// In the editor the items receive their layout classes after the
		// parent re-renders; a class change may not resize anything (the
		// equalised date width can hold the old layout), so watch it too.
		if ( typeof win.MutationObserver !== 'undefined' ) {
			this.mutationObserver = new win.MutationObserver( this.markDirty );
			[ this.timelineElement, ...this.childBlocks ].forEach( ( node ) =>
				this.mutationObserver.observe( node, {
					attributes: true,
					attributeFilter: [ 'class' ],
				} )
			);
		}

		this.images = Array.from(
			this.timelineElement.querySelectorAll( 'img' )
		).filter( ( image ) => ! image.complete );
		this.images.forEach( ( image ) =>
			image.addEventListener( 'load', this.markDirty )
		);

		const fonts = this.contentTimeline.ownerDocument.fonts;
		if ( fonts && fonts.ready ) {
			fonts.ready.then( this.markDirty ).catch( () => {} );
		}

		this.updateTimeline();
	}

	// Re-measure and redraw synchronously (also used by the editor).
	updateTimeline() {
		if ( this.destroyed || ! this.lineElement ) {
			return;
		}
		this.measure();
		this.update();
	}

	handleScroll() {
		this.requestFrame();
	}

	handleResize() {
		this.markDirty();
	}

	// The connector's own fill transition never changes the geometry.
	handleTransitionEnd( event ) {
		if ( this.lineElement && this.lineElement.contains( event.target ) ) {
			return;
		}
		this.markDirty();
	}

	markDirty() {
		this.dirty = true;
		this.requestFrame();
	}

	requestFrame() {
		if ( this.frameRequested || this.destroyed ) {
			return;
		}
		this.frameRequested = true;
		this.window.requestAnimationFrame( this.frame );
	}

	frame() {
		this.frameRequested = false;
		if ( this.destroyed ) {
			return;
		}
		if ( this.dirty ) {
			this.measure();
		}
		this.update();
	}

	// Top / Bottom positions lay items out in a row (CSS falls back to a
	// column on small screens), so read the rendered direction.
	isHorizontal() {
		const isRowPosition =
			this.timelineElement.classList.contains(
				'ablocks-block-content-timeline--top'
			) ||
			this.timelineElement.classList.contains(
				'ablocks-block-content-timeline--bottom'
			);
		const itemsContainer = this.childBlocks[ 0 ]?.parentElement;
		return (
			isRowPosition &&
			!! itemsContainer &&
			this.window.getComputedStyle( itemsContainer ).flexDirection ===
				'row'
		);
	}

	setLineStyle( property, value ) {
		this.lineElement.style.setProperty( property, value, 'important' );
	}

	// The fill keeps its state while re-measuring so a transition (horizontal
	// reveal) is not replayed on every layout change.
	clearLineStyles( includeFill = false ) {
		LINE_PROPERTIES.forEach( ( property ) =>
			this.lineElement.style.removeProperty( property )
		);
		if ( includeFill && this.lineInnerElement ) {
			FILL_PROPERTIES.forEach( ( property ) =>
				this.lineInnerElement.style.removeProperty( property )
			);
		}
	}

	// Left / Right: a date column cannot shrink below its longest word, so a
	// long month name would make that row's date wider and push its marker
	// off the shared axis. Give every date column the widest natural width.
	equalizeDateColumns( horizontal, scale ) {
		this.timelineElement.style.removeProperty( DATE_WIDTH_PROPERTY );
		const isSideLayout =
			! horizontal &&
			( this.timelineElement.classList.contains(
				'ablocks-block-content-timeline--left'
			) ||
				this.timelineElement.classList.contains(
					'ablocks-block-content-timeline--right'
				) );
		if ( ! isSideLayout ) {
			return false;
		}
		const widest = Math.max(
			0,
			...this.childBlocks.map(
				( child ) =>
					child
						.querySelector(
							'.ablocks-block-content-timeline-child__date'
						)
						?.getBoundingClientRect().width || 0
			)
		);
		if ( widest <= 0 ) {
			return false;
		}
		this.timelineElement.style.setProperty(
			DATE_WIDTH_PROPERTY,
			`${ Math.ceil( widest / scale ) }px`
		);
		return true;
	}

	// Place the connector through the rendered marker centres. The line is
	// anchored on its own centre (translate -50%), so its thickness grows
	// evenly around the marker axis whatever the marker or icon size.
	measure() {
		this.dirty = false;
		const horizontal = this.isHorizontal();
		this.clearLineStyles();

		let containerRect = this.timelineElement.getBoundingClientRect();
		// Rects are in screen pixels; convert back to CSS pixels when an
		// ancestor is scaled (e.g. the editor's zoom-out mode).
		const scaleX =
			containerRect.width / ( this.timelineElement.offsetWidth || 1 ) ||
			1;
		const scaleY =
			containerRect.height / ( this.timelineElement.offsetHeight || 1 ) ||
			1;
		if ( this.equalizeDateColumns( horizontal, scaleX ) ) {
			containerRect = this.timelineElement.getBoundingClientRect();
		}
		const originX =
			containerRect.left + this.timelineElement.clientLeft * scaleX;
		const originY =
			containerRect.top + this.timelineElement.clientTop * scaleY;
		const centers = this.markers.map( ( marker ) => {
			const rect = marker.getBoundingClientRect();
			return {
				x: ( rect.left + rect.width / 2 - originX ) / scaleX,
				y: ( rect.top + rect.height / 2 - originY ) / scaleY,
			};
		} );
		this.scaleY = scaleY;
		const first = centers[ 0 ];
		const last = centers[ centers.length - 1 ];

		this.setLineStyle( 'margin-left', '0px' );
		this.setLineStyle( 'margin-right', '0px' );
		this.setLineStyle( 'right', 'auto' );
		this.setLineStyle( 'bottom', 'auto' );

		if ( horizontal ) {
			// Connector Thickness is the line's CSS width in the vertical layout.
			const thickness =
				parseFloat(
					this.window.getComputedStyle( this.lineElement ).width
				) || 3;
			this.setLineStyle( 'left', `${ first.x }px` );
			this.setLineStyle( 'top', `${ first.y }px` );
			this.setLineStyle(
				'width',
				`${ Math.max( last.x - first.x, 0 ) }px`
			);
			this.setLineStyle( 'height', `${ thickness }px` );
			this.setLineStyle( 'transform', 'translateY(-50%)' );
		} else {
			this.setLineStyle( 'left', `${ first.x }px` );
			this.setLineStyle( 'top', `${ first.y }px` );
			this.setLineStyle(
				'height',
				`${ Math.max( last.y - first.y, 0 ) }px`
			);
			this.setLineStyle( 'transform', 'translateX(-50%)' );
		}

		this.positionArrows( horizontal, scaleX, scaleY );
		this.geometry = { horizontal, centers };
	}

	clearArrowStyles() {
		this.arrows.forEach( ( { arrow } ) =>
			ARROW_PROPERTIES.forEach( ( property ) =>
				arrow.style.removeProperty( property )
			)
		);
	}

	// Point each content arrow at its own marker centre, the same point the
	// connector runs through: Y for vertical layouts, X for the horizontal
	// row. Side arrows are a zero-height anchor line (the triangle is centred
	// on it in CSS); Top / Bottom arrows are a rotated square, so offset it by
	// half its size.
	positionArrows( horizontal, scaleX, scaleY ) {
		this.clearArrowStyles();
		const isSquare =
			this.timelineElement.classList.contains(
				'ablocks-block-content-timeline--top'
			) ||
			this.timelineElement.classList.contains(
				'ablocks-block-content-timeline--bottom'
			);
		this.arrows.forEach( ( { marker, arrow } ) => {
			const host = arrow.offsetParent;
			if ( ! host ) {
				return;
			}
			const markerRect = marker.getBoundingClientRect();
			const hostRect = host.getBoundingClientRect();
			const setArrowStyle = ( property, value ) =>
				arrow.style.setProperty( property, value, 'important' );
			if ( horizontal ) {
				const x =
					( markerRect.left +
						markerRect.width / 2 -
						hostRect.left -
						host.clientLeft * scaleX ) /
					scaleX;
				setArrowStyle( 'left', `${ x - arrow.offsetWidth / 2 }px` );
				setArrowStyle( 'right', 'auto' );
				return;
			}
			const y =
				( markerRect.top +
					markerRect.height / 2 -
					hostRect.top -
					host.clientTop * scaleY ) /
				scaleY;
			setArrowStyle(
				'top',
				`${ isSquare ? y - arrow.offsetHeight / 2 : y }px`
			);
			setArrowStyle( 'bottom', 'auto' );
		} );
	}

	// Derive fill and marker states from the reading line (viewport centre).
	update() {
		if ( ! this.geometry || ! this.lineInnerElement ) {
			return;
		}
		const { horizontal, centers } = this.geometry;
		if ( ! this.showAnimation ) {
			this.setFill( horizontal, 0 );
			this.markers.forEach( ( marker ) =>
				marker.classList.remove( ACTIVE_MARKER_CLASS )
			);
			return;
		}

		const containerRect = this.timelineElement.getBoundingClientRect();
		const scaleY = this.scaleY || 1;
		const anchor =
			( this.window.innerHeight / 2 -
				( containerRect.top +
					this.timelineElement.clientTop * scaleY ) ) /
			scaleY;
		const first = centers[ 0 ];
		const last = centers[ centers.length - 1 ];

		if ( horizontal ) {
			const isActive = anchor >= first.y;
			this.setFill( true, isActive ? 1 : 0 );
			this.markers.forEach( ( marker ) =>
				marker.classList.toggle( ACTIVE_MARKER_CLASS, isActive )
			);
			return;
		}

		const length = last.y - first.y;
		const progress =
			length > 0 ? clamp( ( anchor - first.y ) / length, 0, 1 ) : 0;
		this.setFill( false, progress );
		this.markers.forEach( ( marker, index ) =>
			marker.classList.toggle(
				ACTIVE_MARKER_CLASS,
				anchor >= centers[ index ].y
			)
		);
	}

	setFill( horizontal, progress ) {
		const fill = this.lineInnerElement;
		fill.style.setProperty( 'width', '100%' );
		fill.style.setProperty( 'height', '100%' );
		fill.style.setProperty(
			'transform-origin',
			horizontal ? 'left center' : 'center top'
		);
		fill.style.setProperty(
			'transform',
			horizontal ? `scaleX(${ progress })` : `scaleY(${ progress })`
		);
	}

	destroy() {
		if ( this.destroyed ) {
			return;
		}
		this.destroyed = true;
		if ( ! this.lineElement ) {
			return;
		}
		this.window.removeEventListener( 'scroll', this.handleScroll, {
			capture: true,
		} );
		this.window.removeEventListener( 'resize', this.handleResize );
		this.timelineElement.removeEventListener(
			'transitionend',
			this.handleTransitionEnd
		);
		this.timelineElement.removeEventListener(
			'transitioncancel',
			this.handleTransitionEnd
		);
		if ( this.resizeObserver ) {
			this.resizeObserver.disconnect();
		}
		if ( this.mutationObserver ) {
			this.mutationObserver.disconnect();
		}
		( this.images || [] ).forEach( ( image ) =>
			image.removeEventListener( 'load', this.markDirty )
		);
		this.clearLineStyles( true );
		this.clearArrowStyles();
		this.markers.forEach( ( marker ) =>
			marker.classList.remove( ACTIVE_MARKER_CLASS )
		);
		this.timelineElement.style.removeProperty( ACTIVE_COLOR_PROPERTY );
		this.timelineElement.style.removeProperty( DATE_WIDTH_PROPERTY );
	}
}
