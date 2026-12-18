import React from 'react';
import SaveChildContainer from '@Components/block-container/childSave';
import metadata from '../block.json';

import { useInnerBlocksProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

/**
 * Markup saved before the duplicate Next button was removed: a merge kept
 * both a plain Next button and the submit-styled one. Kept only so posts
 * saved with it still validate; the editor re-saves them with save.js.
 *
 * @param {Object} props Block props.
 */
export default function Save( props ) {
	const { attributes } = props;
	const { block_id, steps, submitButtonText, submitButtonSize } = attributes;

	const innerBlockProps = useInnerBlocksProps.save();
	return (
		<React.Fragment>
			<SaveChildContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
			>
				<form>
					<div
						className="ablocks-form-multi-step"
						data-step={ steps.length }
						data-submit-text={ submitButtonText }
					>
						<div className="ablocks-form-multi-step__progress">
							{ steps?.map( ( step, index ) => (
								<div
									className="ablocks-form-multi-step__step-wrapper"
									key={ step.id }
								>
									<div className="ablocks-form-multi-step__step ">
										<div className="ablocks-form-multi-step__step-number">
											{ index + 1 }
										</div>
										<span className="ablocks-form-multi-step__step-title">
											{ step.value }
										</span>
									</div>
									<div className="ablocks-form-multi-step__divider">
										{ '>' }
									</div>
								</div>
							) ) }
						</div>
						<div { ...innerBlockProps }></div>
					</div>

					<div className="ablocks-form-multi-step__btns">
						<button className="ablocks-form-multi-step__prev-btn">
							{ '<-' } { __( 'Back', 'ablocks' ) }
						</button>
						<button className="ablocks-form-multi-step__next-btn">
							{ __( 'Next', 'ablocks' ) } { '->' }
						</button>
						<button
							className={ `ablocks-form-multi-step__next-btn ablocks-form-builder__submit-button ablocks-form-builder__submit-button--${ submitButtonSize }` }
						>
							Next { '->' }
						</button>
					</div>
				</form>
			</SaveChildContainer>
		</React.Fragment>
	);
}
