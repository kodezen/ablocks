import React from 'react';
import RenderIcon from '@Controls/icon-upload/render-icon';
import SaveChildContainer from '@Components/block-container/childSave';
import { RichText } from '@wordpress/block-editor';
import metadata from './block.json';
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

export default function Save( props ) {
	const { attributes } = props;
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
		dividerType,
	} = attributes;

	// One slot per placement used on some device; the inactive ones are hidden
	// per device by the item's generated CSS.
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
			<SaveChildContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
			>
				<div className="ablocks-price-menu-item">
					{ allowIcon && <RenderIcon attributes={ attributes } /> }

					<div className="ablocks-price-menu-item-details">
						<div className="ablocks-price-menu-item-details-brief">
							<RichText.Content
								value={ attributes.title }
								tagName={ titleTag }
								className="ablocks-price-menu-item-details-title"
							/>
							{ renderDivider( 'near title' ) }
							{ priceSlots.includes( 'right' ) ? (
								<RichText.Content
									value={ `${ price }` }
									tagName={ priceTag }
									className={ priceClassName( 'right' ) }
								/>
							) : null }
						</div>
						{ renderDivider( 'under title' ) }
						{ allowDescription && (
							<RichText.Content
								value={ description }
								tagName={ descriptionTag }
								className="ablocks-price-menu-item-details-des"
							/>
						) }
						{ renderDivider( 'under des' ) }
						{ priceSlots.includes( 'bottom' ) ? (
							<RichText.Content
								value={ `${ price }` }
								tagName={ priceTag }
								className={ priceClassName( 'bottom' ) }
							/>
						) : null }
					</div>
				</div>
			</SaveChildContainer>
		</React.Fragment>
	);
}

Save.propTypes = propTypes;
