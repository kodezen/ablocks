import React, { useEffect, useMemo, useState } from 'react';
import RenderChildContainer from '@Components/block-container/childRender';
import { BlockControls, useInnerBlocksProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { TOOLBAR_ALIGNMENT_OPTIONS } from './helper';
import ABlocksToolbarAlignment from '@Toolbar/alignment';
import metadata from './block.json';
import { useSelect } from '@wordpress/data';
import {
	MultiStepEditorContext,
	clampStep,
	getStepIndexForSelection,
} from './editor-context';

export default function Render( props ) {
	const { attributes, setAttributes } = props;
	const { block_id, alignment, steps, submitButtonText, submitButtonSize } =
		attributes;
	const innerBlockProps = useInnerBlocksProps(
		{},
		{
			allowedBlocks: [ 'ablocks/form-multi-step-child' ],
			template: [ [ 'ablocks/form-multi-step-child' ] ],
			renderAppender: false,
		}
	);

	// Only the number of step blocks and which step holds the selection are
	// needed, so subscribe to those (not the whole inner block tree) to avoid
	// re-rendering on every edit inside a step.
	const { stepCount, selectedStep } = useSelect(
		( select ) => {
			const editor = select( 'core/block-editor' );
			const selectedId = editor.getSelectedBlockClientId();
			return {
				stepCount: editor.getBlockCount( block_id ),
				selectedStep: selectedId
					? getStepIndexForSelection(
							editor.getBlockOrder( block_id ),
							selectedId,
							editor.getBlockParents( selectedId )
					  )
					: -1,
			};
		},
		[ block_id ]
	);

	// Editor-only: which step the canvas shows. Never saved, never validated.
	const [ activeStep, setActiveStep ] = useState( 0 );
	const totalSteps = steps?.length || 0;
	const lastIndex = Math.max( Math.min( totalSteps, stepCount ), 1 ) - 1;
	const currentStep = clampStep( activeStep, lastIndex + 1 );

	// Selecting a block that lives in another step (List View, breadcrumb,
	// a newly added step) brings that step into view.
	useEffect( () => {
		if ( selectedStep !== -1 ) {
			setActiveStep( selectedStep );
		}
	}, [ selectedStep ] );

	const goToStep = ( index ) =>
		setActiveStep( clampStep( index, lastIndex + 1 ) );

	const isLastStep = totalSteps <= 1 || currentStep + 1 >= totalSteps;
	const contextValue = useMemo(
		() => ( { activeStep: currentStep } ),
		[ currentStep ]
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
				<div
					className="ablocks-form-multi-step"
					data-step={ steps.length }
					data-submit-text={ submitButtonText }
				>
					<div className="ablocks-form-multi-step__progress">
						{ steps?.map( ( step, index ) => (
							<div
								className={ [
									'ablocks-form-multi-step__step-wrapper',
									index === currentStep &&
										'ablocks-form-multi-step__step--active',
									index < currentStep &&
										'ablocks-form-multi-step__step--completed',
								]
									.filter( Boolean )
									.join( ' ' ) }
								key={ step.id }
							>
								{ /* A native button (the saved frontend markup is a
								    div that multiForm.js enhances): Gutenberg only
								    lets Tab move between form elements inside a
								    block, so a div role="button" would tab out of
								    the block. Enter/Space come with the button. */ }
								<button
									type="button"
									className="ablocks-form-multi-step__step"
									aria-current={
										index === currentStep
											? 'step'
											: undefined
									}
									onClick={ () => goToStep( index ) }
								>
									<span className="ablocks-form-multi-step__step-number">
										{ index + 1 }
									</span>
									<span className="ablocks-form-multi-step__step-title">
										{ step.value }
									</span>
								</button>
								<div
									className="ablocks-form-multi-step__divider"
									aria-hidden="true"
								>
									{ '>' }
								</div>
							</div>
						) ) }
					</div>

					<MultiStepEditorContext.Provider value={ contextValue }>
						<div { ...innerBlockProps }></div>
					</MultiStepEditorContext.Provider>
				</div>
				<div className="ablocks-form-multi-step__btns">
					<button
						type="button"
						className="ablocks-form-multi-step__prev-btn"
						style={ {
							display: currentStep === 0 ? 'none' : 'block',
						} }
						onClick={ () => goToStep( currentStep - 1 ) }
					>
						{ '<-' } { __( 'Back', 'ablocks' ) }
					</button>

					<button
						type="button"
						className={ `ablocks-form-multi-step__next-btn ablocks-form-builder__submit-button ablocks-form-builder__submit-button--${ submitButtonSize }` }
						onClick={ () => {
							if ( ! isLastStep ) {
								goToStep( currentStep + 1 );
							}
						} }
					>
						{ isLastStep
							? submitButtonText || 'Submit'
							: __( 'Next 🡢', 'ablocks' ) }
					</button>
				</div>
			</RenderChildContainer>
		</React.Fragment>
	);
}
