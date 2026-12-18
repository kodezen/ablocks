import React from 'react';
import { __ } from '@wordpress/i18n';
import ABlocksPanelBody from '@Components/panel-body';
import SelectParentBlockButton from '@Components/select-parent-block';
import { InspectorControls } from '@wordpress/block-editor';

const propTypes = {};

export default function Settings( props ) {
	const { attributes } = props;
	const {} = attributes;

	return (
		<InspectorControls>
			<ABlocksPanelBody>
				<div className="ablocks-modal-triger">
					<div className="ablocks-modal-triger-area">
						<p className="ablocks-modal-triger-area__title">
							{ __( 'Explore Modal Options', 'ablocks' ) }
						</p>
						<span className="ablocks-modal-triger-area__title--des">
							{ __(
								'Access the modal popup setting to customize the modal as your needs',
								'ablocks'
							) }
						</span>
					</div>
					<SelectParentBlockButton clientId={ props?.clientId } />
				</div>
			</ABlocksPanelBody>
		</InspectorControls>
	);
}

Settings.propTypes = propTypes;
