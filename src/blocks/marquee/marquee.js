export class MarqueeHandler {
	constructor( marqueeElements ) {
		this.marqueeElements = marqueeElements;
		if ( ! this.marqueeElements ) {
		}
	}

	addMarqueeAnimation() {
		this.marqueeElements.forEach( ( marqueeElement ) => {
			marqueeElement.setAttribute( 'data-animated', 'true' );

			const speed =
				parseFloat( marqueeElement.getAttribute( 'data-speed' ) ) || 10;
			const direction =
				marqueeElement.getAttribute( 'data-direction' ) || 'normal';
			const contentGap =
				parseFloat(
					marqueeElement.getAttribute( 'data-content-gap' )
				) || 12;
			const pauseOnHover =
				marqueeElement.getAttribute( 'data-pause' ) === 'true';
			const loop = marqueeElement.getAttribute( 'data-loop' ) === 'true';
			const loopCount =
				parseInt(
					marqueeElement.getAttribute( 'data-loop-count' ),
					10
				) || 1;

			const isVertical = direction === 'up' || direction === 'down';
			const animationName = isVertical
				? 'marquee-scroll-vertical'
				: 'marquee-scroll';
			// The keyframes move content towards -X / -Y, i.e. left / up, when
			// played 'normal'. 'left'/'right' are the attribute's legacy default
			// values, saved before the options switched to 'normal'/'reverse'.
			const animationDirection =
				direction === 'down' ||
				direction === 'reverse' ||
				direction === 'right'
					? 'reverse'
					: 'normal';

			marqueeElement.style.setProperty(
				'--ablocks-block-animation-speed',
				`${ speed }s`
			);
			marqueeElement.style.setProperty(
				'--ablocks-block-animation-name',
				animationName
			);
			marqueeElement.style.setProperty(
				'--ablocks-block-animation-direction',
				animationDirection
			);
			marqueeElement.style.setProperty(
				'--ablocks-block-content-gap',
				`${ contentGap }px`
			);

			const marqueeInner = marqueeElement.querySelector(
				'.ablocks-block-marquee__children'
			);
			if ( ! marqueeInner ) {
				return;
			}

			const clonedMarqueeInner = marqueeInner.cloneNode( true );
			clonedMarqueeInner.classList.add(
				'ablocks-block-marquee__children-mirror'
			);
			clonedMarqueeInner.setAttribute( 'aria-hidden', 'true' );

			marqueeElement.appendChild( clonedMarqueeInner );
			const updateScrollDistance = () => {
				if ( isVertical ) {
					const totalHeight = marqueeInner.scrollHeight;
					marqueeElement.style.setProperty(
						'--ablocks-block-total-height',
						`${ totalHeight + contentGap }px`
					);
				} else {
					const totalWidth = marqueeInner.scrollWidth;
					marqueeElement.style.setProperty(
						'--ablocks-block-total-width',
						`${ totalWidth + contentGap }px`
					);
				}
			};
			// eslint-disable-next-line
			requestAnimationFrame( updateScrollDistance );
			// Images and web fonts can change the content size after the first
			// measurement; a stale distance makes the loop jump every cycle.
			if ( typeof window.ResizeObserver === 'function' ) {
				new window.ResizeObserver( updateScrollDistance ).observe(
					marqueeInner
				);
			}

			if ( loop && loopCount > 0 ) {
				let currentLoop = 0;
				// Both copies share one animation, so count iterations on the
				// original only — listening on both counted every cycle twice.
				const handleAnimationIteration = ( event ) => {
					// Ignore iterations bubbling up from animated inner blocks.
					if ( event.target !== marqueeInner ) {
						return;
					}
					currentLoop++;
					if ( currentLoop >= loopCount ) {
						marqueeInner.style.animation = 'none';
						clonedMarqueeInner.style.animation = 'none';

						marqueeInner.removeEventListener(
							'animationiteration',
							handleAnimationIteration
						);
					}
				};

				marqueeInner.addEventListener(
					'animationiteration',
					handleAnimationIteration
				);
			}

			if ( pauseOnHover ) {
				marqueeElement.addEventListener( 'mouseenter', () => {
					marqueeInner.style.animationPlayState = 'paused';
					clonedMarqueeInner.style.animationPlayState = 'paused';
				} );
				marqueeElement.addEventListener( 'mouseleave', () => {
					marqueeInner.style.animationPlayState = 'running';
					clonedMarqueeInner.style.animationPlayState = 'running';
				} );
			}
		} );
	}
}
