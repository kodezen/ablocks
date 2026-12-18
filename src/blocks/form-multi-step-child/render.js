import React from 'react';
import RenderChildContainer from '@Components/block-container/childRender';
import {
	BlockControls,
	InnerBlocks,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import { TOOLBAR_ALIGNMENT_OPTIONS } from './helper';
import ABlocksToolbarAlignment from '@Toolbar/alignment';
import metadata from './block.json';
import { FORM_ALLOWED_BLOCKS } from '../form-builder/allowed-blocks';
import { useSelect } from '@wordpress/data';
import { useMultiStepEditor } from '../form-multi-step/editor-context';

export default function Render( props ) {
	const { attributes, setAttributes, clientId } = props;
	const { block_id, alignment } = attributes;
	// The parent Multi-Step block decides which step the canvas shows
	// (editor-only state); hidden steps stay mounted, so nothing is lost.
	const { activeStep } = useMultiStepEditor();
	const stepIndex = useSelect(
		( select ) => select( 'core/block-editor' ).getBlockIndex( clientId ),
		[ clientId ]
	);
	const innerBlockProps = useInnerBlocksProps(
		{
			className:
				stepIndex === activeStep
					? 'ablocks-form-multi-step-child ablocks-form-multi-step-child--active'
					: 'ablocks-form-multi-step-child',
		},
		{
			renderAppender: InnerBlocks.ButtonBlockAppender,
			allowedBlocks: FORM_ALLOWED_BLOCKS,
		}
	);

	return (
		<React.Fragment>
			<BlockControls>
				<ABlocksToolbarAlignment
					attributeValue={ alignment }
					setAttributes={ setAttributes }
					options={ TOOLBAR_ALIGNMENT_OPTIONS }
				/>
			</BlockControls>
			<RenderChildContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
			>
				<div { ...innerBlockProps }></div>
			</RenderChildContainer>
		</React.Fragment>
	);
}
