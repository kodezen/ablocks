import { list } from 'postcss';

function ablocksInteractiveJs( element ) {
	const container = element.querySelector(
		'.ablocks-interactive-items, .ablocks-interactive-segments'
	);
	const segmentsInner = element.querySelector(
		'.ablocks-interactive-segments-inner'
	);
	const circleInner = element.querySelector(
		'.ablocks-interactive-circle-inner'
	);
	const itemButtons = Array.from(
		element.querySelectorAll(
			'.ablocks-interactive-item, .ablocks-interactive-segment'
		)
	);
	const content = element.querySelector(
		'.ablocks-interactive-circle-content'
	);
	const dataLayout = element?.getAttribute( 'data-layout' );
	const dataEnableSegments = element?.getAttribute( 'data-enable-segments' );
	const dataEnableAnimation = element?.getAttribute(
		'data-enable-animation'
	);
	const dataBlockId = element?.getAttribute( 'data-block-id' );
	const dataCircleSize = element?.getAttribute( 'data-circle-size' );
	const dataItemPositionAll =
		element?.getAttribute( 'data-itemPosition' ) || '';
	const [ dataItemPosition, dataItemPositionTab, dataItemPositionMob ] =
		dataItemPositionAll.split( ',' );
	const dataItemTrigger = element?.getAttribute( 'data-item-trigger' );
	const dataInnerCircle = element?.getAttribute( 'data-inner-circle' );
	const dataAnimationSpeed = element?.getAttribute( 'data-animation-speed' );
	const dataIconSize = element?.getAttribute( 'data-icon-size' );

	/* ✅ Parsed values */
	const itemLists = dataLayout ? JSON.parse( dataLayout ) : [];
	const enableSegments = dataEnableSegments === 'true';
	const blockId = dataBlockId;
	const circleSize = dataCircleSize ? Number( dataCircleSize ) : 300;

	const innerCircleSize = dataInnerCircle ? Number( dataInnerCircle ) : null;
	const animationSpeed = dataAnimationSpeed
		? Number( dataAnimationSpeed )
		: null;
	const iconSize = dataIconSize ? JSON.parse( dataIconSize ) : null;

	if ( ! container ) return;

	function positionItemButtons() {
		if ( enableSegments ) {
			const size = circleSize;
			const gap = 2;
			const innerSize = innerCircleSize;
			const count = itemLists.length;
			const anglePerSlice = 360 / count;
			const skewY = ( 90 - ( anglePerSlice - gap ) ) * -1;
			container.style.width = size + 'px';
			container.style.height = size + 'px';
			segmentsInner.style.mask = `radial-gradient(circle, transparent ${
				innerSize / 2
			}px, black ${ innerSize / 2 + 1 }px)`;
			segmentsInner.style.webkitMask = segmentsInner.style.mask;

			const segments = segmentsInner.querySelectorAll(
				'.ablocks-interactive-segment'
			);
			segments.forEach( ( segment, i ) => {
				const rotationAngle = i * anglePerSlice + gap / 2;
				const customRotationAngle =
					itemLists[ i ]?.itemButtonTransition || 0;
				segment.style.transform = `rotate(${ rotationAngle }deg) skewY(${ skewY }deg)`;
				const body = segment.querySelector(
					'.ablocks-interactive-segment-content'
				);
				if ( body ) {
					body.style.transform = `rotate(${
						customRotationAngle == 0
							? -rotationAngle
							: customRotationAngle
					}deg)`;
				}

				segment.addEventListener( dataItemTrigger, () => {
					const item = itemLists[ i ];
					if ( ! item || ! circleInner ) return;

					// h2 title
					const heading = circleInner.querySelector( 'h2' );
					if ( heading && item.title ) {
						heading.style.display = '';
						heading.textContent = item.title || '';
					} else if ( heading ) {
						heading.style.display = 'none';
					}
					if ( item?.titleColor ) {
						heading.style.color = item.titleColor;
					} else {
						heading.style.color = '';
					}
					// div divider

					const div = circleInner.querySelector(
						'div.ablocks-interactive-divider'
					);
					if ( div ) {
						if ( item?.dividerColor ) {
							div.style.borderBottomColor = item.dividerColor;
						} else {
							div.style.borderBottomColor = '';
						}
					}
					// description p
					const description = circleInner.querySelector( 'p' );
					if ( description && item.description ) {
						description.style.display = '';
						description.textContent = item.description || '';
					} else if ( description ) {
						description.style.display = 'none';
					}
					if ( item?.descriptionColor ) {
						description.style.color = item.descriptionColor;
					} else {
						description.style.color = '';
					}

					// image src
					const image = circleInner.querySelector( 'img' );
					if ( image && item.backgroundImage ) {
						image.style.display = '';
						image.src = item.backgroundImage || '';
						image.alt = item.title || '';
						image.style.height = item.selectedImageSize ? item.selectedImageSize + 'px':  '';
					} else if ( image ) {
						image.style.display = 'none';
					}
				} );
			} );
		} else {
			const total = itemButtons.length;
			const wrapperRect = container.getBoundingClientRect();
			const screenWidth = document.documentElement.clientWidth;

			let itemPositionValue = dataItemPosition; // default desktop

			if ( screenWidth >= 481 && screenWidth <= 800 ) {
				itemPositionValue = dataItemPositionTab;
			} else if ( screenWidth <= 480 ) {
				itemPositionValue = dataItemPositionMob;
			}

			const radius =
				Math.min( circleSize, circleSize ) *
				Number( ( itemPositionValue / 100 ).toFixed( 2 ) );

			container.style.animation = `ring-rotate ${
				dataEnableAnimation == 'true' ? animationSpeed : ''
			}s linear infinite`;

			itemButtons.forEach( ( icon, i ) => {
				icon.style.removeProperty( 'background' );
				icon.style.removeProperty( 'border' );
				icon.style.removeProperty( 'transform' );
				const angleDeg = ( 360 / total ) * i - 90;
				const angleRad = ( angleDeg * Math.PI ) / 180;
				const x = Math.cos( angleRad ) * radius;
				const y = Math.sin( angleRad ) * radius;

				icon.style.left = `calc(50% + ${ x }px)`;
				icon.style.top = `calc(50% + ${ y }px)`;
				icon.querySelector(
					'.ablocks-interactive-item-inner'
				).style.animation = `inner-counter-rotate ${
					dataEnableAnimation == 'true' ? animationSpeed : ''
				}s linear infinite`;
				icon.addEventListener( dataItemTrigger, () => {
					const item = itemLists[ i ];
					if ( ! item || ! content ) return;
					// h2 title
					const heading = content.querySelector( 'h2' );
					if ( heading && item.title ) {
						heading.style.display = '';
						heading.textContent = item.title || '';
					} else if ( heading ) {
						heading.style.display = 'none';
					}
					if ( item?.titleColor ) {
						heading.style.color = item.titleColor;
					} else {
						heading.style.color = '';
					}
					// div divider
					const div = content.querySelector(
						'div.ablocks-interactive-divider'
					);
					if ( div ) {
						if ( item?.dividerColor ) {
							div.style.borderBottomColor = item.dividerColor;
						} else {
							div.style.borderBottomColor = '';
						}
					}
					// description p
					const description = content.querySelector( 'p' );
					if ( description && item.description ) {
						description.style.display = '';
						description.textContent = item.description || '';
					} else if ( description ) {
						description.style.display = 'none';
					}
					if ( item?.descriptionColor ) {
						description.style.color = item.descriptionColor;
					} else {
						description.style.color = '';
					}

					// image src
					const image = content.querySelector( 'img' );
					if ( image && item.backgroundImage ) {
						image.style.display = '';
						image.src = item.backgroundImage || '';
						image.alt = item.title || '';
						image.style.height = item.selectedImageSize ? item.selectedImageSize + 'px':  '';
					} else if ( image ) {
						image.style.display = 'none';
					}
				} );
			} );
		}
	}

	positionItemButtons();
	window.addEventListener( 'resize', positionItemButtons );

	if ( ! enableSegments ) {
		itemButtons.forEach( ( icon, index ) => {
			icon.addEventListener( 'mouseenter', () => {
				container.style.animationPlayState = 'paused';
				itemButtons.forEach( ( i ) => {
					i.querySelector(
						'.ablocks-interactive-item-inner'
					).style.animationPlayState = 'paused';
				} );
			} );
			icon.addEventListener( 'mouseleave', () => {
				container.style.animationPlayState = '';
				itemButtons.forEach( ( i ) => {
					i.querySelector(
						'.ablocks-interactive-item-inner'
					).style.animationPlayState = '';
				} );
			} );
		} );
	}
}

export default ablocksInteractiveJs;
