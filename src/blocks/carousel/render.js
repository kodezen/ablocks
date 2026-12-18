import React, { useEffect, useRef } from 'react';
import metadata from './block.json';
import RenderContainer from '@Components/block-container/render2';
import { BlockControls, useInnerBlocksProps } from '@wordpress/block-editor';
import ABlocksToolbarAlignment from '@Toolbar/alignment';
import { getRenderDomElement, getResponsiveValue } from '@Utils/helper';
import GetDeviceType from '@Utils/get-device-type';
import ablocksCarousel from './carousel';
import {
	slidesPerView as slidesPerViewDefault,
	gap as gapDefault,
	slidesPerGroup as slidesPerGroupDefault,
} from './attributes';
import RenderIcon from '@Controls/icon-upload/render-icon';
import { createBlock } from '@wordpress/blocks';
import { useDispatch } from '@wordpress/data';
import './style.css';
const propTypes = {};
const defaultProps = {};
export default function Render( props ) {
	const { attributes, setAttributes, clientId } = props;
	const dispatch = useDispatch();
	const {
		block_id,
		alignment,
		navigation,
		carouselSlideLength,
		pagination,
		paginationClickable,
		paginationType,
	} = attributes;
	const TEMPLATE = [ [ 'ablocks/carousel-child' ] ];
	const { insertBlock } = ! wp.blockEditor
		? dispatch( 'core/editor' )
		: dispatch( 'core/block-editor' );
	const { children, ...innerBlocksProps } = useInnerBlocksProps(
		{
			className: 'swiper-wrapper',
		},
		{
			template: TEMPLATE,
			// allowedBlocks: ['ablocks/carousel-child'],
			renderAppender: false,
		}
	);
	const swiperOptions = {
		pagination,
		navigation,
		paginationClickable,
	};

	// The layout for the device selected in the editor, resolved the same way
	// as every responsive control (and as the frontend breakpoints).
	const device = GetDeviceType();
	const isSlideEffect = attributes.effect === 'slide';
	const resolve = ( name, defaults, fallback ) => {
		const value = parseFloat(
			getResponsiveValue(
				attributes[ name ],
				'value',
				device,
				defaults[ name ].default
			)
		);
		return Number.isNaN( value ) ? fallback : value;
	};
	const layoutSlidesPerView = isSlideEffect
		? Math.max( 1, resolve( 'slidesPerView', slidesPerViewDefault, 1 ) )
		: 1;
	const layoutSpaceBetween = isSlideEffect
		? resolve( 'gap', gapDefault, 0 )
		: 0;
	const layoutSlidesPerGroup = isSlideEffect
		? Math.max(
				1,
				Math.round(
					resolve( 'slidesPerGroup', slidesPerGroupDefault, 1 )
				)
		  )
		: 1;
	const layoutCentered = isSlideEffect && !! attributes.centeredSlides;

	useEffect( () => {
		const swiperInstance = ablocksCarousel(
			getRenderDomElement( `.ablocks-block-${ block_id }` ),
			false,
			{
				slidesPerView: layoutSlidesPerView,
				spaceBetween: layoutSpaceBetween,
				slidesPerGroup: layoutSlidesPerGroup,
				centeredSlides: layoutCentered,
			}
		);
		// Tear the previous instance down before re-initialising, otherwise every
		// toggle stacks another Swiper (and its listeners) on the same element.
		// Inline styles are kept: the slides are editor-managed block wrappers.
		return () => {
			if ( swiperInstance && ! swiperInstance.destroyed ) {
				swiperInstance.destroy( true, false );
			}
		};
	}, [
		pagination,
		paginationClickable,
		navigation,
		layoutSlidesPerView,
		layoutSpaceBetween,
		layoutSlidesPerGroup,
		layoutCentered,
	] );
	const handleNewSlide = () => {
		const carouselChildBlock = createBlock( 'ablocks/carousel-child' );
		insertBlock( carouselChildBlock, carouselSlideLength, clientId );
		setAttributes( { carouselSlideLength: carouselSlideLength + 1 } );
	};

	const didMount = useRef( false );
	useEffect( () => {
		if ( ! didMount.current ) {
			didMount.current = true;
			return;
		}
		if ( paginationType === 'default' ) {
			setAttributes( {
				paginationColor: 'gray',
				paginationActiveColor: '#000000',
				paginationBorder: {
					...( attributes.paginationBorder || {} ),
					commonWidth: '',
					borderStyle: '',
				},
			} );
		} else if ( paginationType === 'border1' ) {
			setAttributes( {
				paginationColor: '#000000',
				paginationActiveColor: '#000000',
				paginationBorder: {
					...( attributes.paginationBorder || {} ),
					commonWidth: '2',
					borderStyle: 'solid',
				},
			} );
		} else if ( paginationType === 'border2' ) {
			setAttributes( {
				paginationColor: '#000000',
				paginationActiveColor: '#000000',
				paginationBorder: {
					...( attributes.paginationBorder || {} ),
					commonWidth: '2',
					borderStyle: 'solid',
				},
			} );
		} else if ( paginationType === 'border3' ) {
			setAttributes( {
				paginationColor: '#000000',
				paginationActiveColor: '#000000',
				paginationBorder: {
					...( attributes.paginationBorder || {} ),
					commonWidth: '2',
					borderStyle: 'solid',
				},
			} );
		}
	}, [ paginationType ] );

	return (
		<React.Fragment>
			<BlockControls>
				<ABlocksToolbarAlignment
					attributeValue={ alignment }
					setAttributes={ setAttributes }
				/>
			</BlockControls>

			<RenderContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
			>
				<div
					className="swiper ablocks-carousel-swiper "
					data-swiper-options={ JSON.stringify( swiperOptions ) }
				>
					<div { ...innerBlocksProps }>
						{ children }
						<div
							role="presentation"
							onClick={ handleNewSlide }
							className="swiper-slide ablocks-carousel-swiper-slide--custom"
						>
							<button className="ablocks-carousel-swiper-slide--custom__btn">
								Add new
							</button>
						</div>
					</div>
				</div>
				{ pagination && (
					<div className="ablocks-carousel-pagination"></div>
				) }
				{ navigation && (
					<div className="ablocks-carousel-navigation__buttons">
						<div className="ablocks-carousel-navigation__button ablocks-carousel-navigation__button--prev">
							<RenderIcon
								attributePrefix={ 'leftIcon' }
								attributes={ attributes }
							/>
						</div>

						<div className="ablocks-carousel-navigation__button ablocks-carousel-navigation__button--next">
							<RenderIcon
								attributePrefix={ 'rightIcon' }
								attributes={ attributes }
							/>
						</div>
					</div>
				) }
			</RenderContainer>
		</React.Fragment>
	);
}

Render.propTypes = propTypes;
Render.defaultProps = defaultProps;
