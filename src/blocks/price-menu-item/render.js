import React, { useEffect } from 'react';
import metadata from './block.json';
import GetDeviceType from '@Utils/get-device-type';
import RenderChildContainer from '@Components/block-container/childRender';
import { useSelect } from '@wordpress/data';
import RenderIcon from '@Controls/icon-upload/render-icon';
import { BlockControls } from '@wordpress/block-editor';
import AblocksRichText from '@Components/rich-text';
import { getUsedPlacements, getSlotClassName } from './placement';
const propTypes = {};

const DividerComp = ( { allowDivider, dividerType, slotClassName = '' } ) => {
	const slotClass = slotClassName ? slotClassName + ' ' : '';
	if ( allowDivider ) {
		if ( dividerType === 'mask-style' ) {
			return (
				<div
					className={ ` ablocks-divider ablocks-price-menu-divider__pattern-mask ${ slotClass }` }
				></div>
			);
		}
		return (
			<div
				className={ ` ablocks-divider ablocks-price-menu-divider__pattern-css ${ slotClass }` }
			></div>
		);
	}
};

export default function Render( props ) {
	const { attributes, setAttributes, clientId } = props;
	const {
		block_id,
		allowIcon,
		allowDescription,
		allowDivider,
		titleTag,
		description,
		descriptionTag,
		price,
		placePrice,
		priceTag,
		placeDivider,
		dividerPatternUrl,
		dividerType,
		size,
		color,
		weight,
	} = attributes;
	const newDevice = GetDeviceType();

	useEffect( () => {
		setAttributes( { device: newDevice } );
	}, [ newDevice ] );

	const parentAttributes = useSelect(
		( select ) => {
			const { getBlockParents } = select( 'core/block-editor' );
			const parentId = getBlockParents( clientId )[ 0 ];
			return select( 'core/block-editor' ).getBlockAttributes( parentId );
		},
		[ clientId ]
	);

	useEffect( () => {
		if ( dividerPatternUrl && color === '' ) {
			setAttributes( { color: parentAttributes.color } );
		}
		if ( dividerType === 'mask-style' ) {
			if ( dividerPatternUrl && size === null ) {
				setAttributes( { size: parentAttributes.size } );
			}
		} else if ( dividerPatternUrl && weight === null ) {
			setAttributes( { weight: parentAttributes.weight } );
		}
	}, [ dividerPatternUrl ] );

	// Mirrors save.js: one slot per placement used on some device.
	const dividerSlots = getUsedPlacements( placeDivider );
	const priceSlots = getUsedPlacements( placePrice );
	const renderDivider = ( slot ) =>
		dividerSlots.includes( slot ) ? (
			<DividerComp
				allowDivider={ allowDivider }
				dividerType={ dividerType }
				slotClassName={
					dividerSlots.length > 1
						? getSlotClassName( 'divider', slot )
						: ''
				}
			/>
		) : null;
	const priceClassName = ( slot ) =>
		priceSlots.length > 1
			? `ablocks-price-menu-item-price ${ getSlotClassName(
					'price',
					slot
			  ) }`
			: 'ablocks-price-menu-item-price';

	return (
		<React.Fragment>
			<BlockControls></BlockControls>
			<RenderChildContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
				typography={ [
					{
						fontFamily: attributes.typography?.fontFamily,
						weight: attributes.typography?.weight,
					},
				] }
			>
				<div className="ablocks-price-menu-item">
					{ allowIcon && <RenderIcon attributes={ attributes } /> }

					<div className="ablocks-price-menu-item-details">
						<div className="ablocks-price-menu-item-details-brief">
							<AblocksRichText
								tagName={ titleTag }
								identifier={ 'title' }
								value={ attributes.title }
								withoutInteractiveFormatting={ true }
								placeholder={ attributes.title }
								className={
									'ablocks-price-menu-item-details-title'
								}
								onChange={ ( title ) =>
									setAttributes( { title } )
								}
							/>
							{ renderDivider( 'near title' ) }
							{ priceSlots.includes( 'right' ) ? (
								<AblocksRichText
									tagName={ priceTag }
									identifier={ 'price' }
									value={ attributes.price }
									withoutInteractiveFormatting={ true }
									placeholder={ attributes.price }
									className={ priceClassName( 'right' ) }
									onChange={ ( price ) =>
										setAttributes( { price } )
									}
								/>
							) : null }
						</div>
						{ renderDivider( 'under title' ) }
						{ allowDescription && (
							<AblocksRichText
								tagName={ descriptionTag }
								identifier={ 'description' }
								value={ attributes.description }
								withoutInteractiveFormatting={ true }
								placeholder={ attributes.description }
								className={
									'ablocks-price-menu-item-details-des'
								}
								onChange={ ( description ) =>
									setAttributes( { description } )
								}
							/>
						) }
						{ renderDivider( 'under des' ) }
						{ priceSlots.includes( 'bottom' ) ? (
							<AblocksRichText
								tagName={ priceTag }
								identifier={ 'price' }
								value={ attributes.price }
								withoutInteractiveFormatting={ true }
								placeholder={ attributes.price }
								className={ priceClassName( 'bottom' ) }
								onChange={ ( price ) =>
									setAttributes( { price } )
								}
							/>
						) : null }
					</div>
				</div>
			</RenderChildContainer>
		</React.Fragment>
	);
}

Render.propTypes = propTypes;
