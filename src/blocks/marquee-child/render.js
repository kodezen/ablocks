import React from 'react';
import metadata from './block.json';
import RenderChildContainer from '@Components/block-container/childRender';
import {
	useBlockProps,
	useInnerBlocksProps,
	InnerBlocks,
} from '@wordpress/block-editor';
import { select } from '@wordpress/data';
import { getBlockTypes } from '@wordpress/blocks';
import getDeviceType from '@Utils/get-device-type';
import { getChildWidthCSS } from './styling';
const propTypes = {};
const defaultProps = {};

export default function Render( props ) {
	const { attributes, clientId } = props;
	const { block_id } = attributes;

	const blockProps = useBlockProps();
	const deviceType = getDeviceType();
	// Editor-only marker (never saved) for an item that has its own width at
	// the previewed device; marquee/styles.scss lifts its min-widths there.
	const isSized =
		Object.keys( getChildWidthCSS( attributes, deviceType ) ).length > 0;

	const hasChildBlocks =
		select( 'core/block-editor' ).getBlockOrder( clientId ).length > 0;
	const innerBlocksObj = {
		renderAppender: hasChildBlocks
			? undefined
			: InnerBlocks.ButtonBlockAppender,
		allowedBlocks: getBlockTypes()
			.filter( ( item ) => ! item.parent )
			.map( ( block ) => block.name ),
	};
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		...innerBlocksObj,
	} );

	return (
		<RenderChildContainer
			blockId={ block_id }
			name={ metadata.name }
			attributes={ attributes }
			className={
				isSized ? 'ablocks-block-marquee-child--sized' : ''
			}
		>
			<div { ...innerBlocksProps }></div>
		</RenderChildContainer>
	);
}

Render.propTypes = propTypes;
Render.defaultProps = defaultProps;
