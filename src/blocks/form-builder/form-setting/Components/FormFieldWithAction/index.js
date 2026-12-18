import React from 'react';
import ActionButton from '../ActionButton';
import { __ } from '@wordpress/i18n';
import ABlocksSelectControl from '@Controls/select';

const FormFieldWithAction = ( {
	label,
	type = 'text',
	value,
	onChange,
	showAction = false,
	actionPlacement = 'side',
	genericTags,
	attributes,
	setAttributes,
	targetKey,
	formTags,
	placeholder = '',
	options = [],
	rows = 4,
	notice,
	selectMultiple = false,
} ) => {
	const renderField = () => {
		switch ( type ) {
			case 'select':
				return (
					<ABlocksSelectControl
						label={ label }
						isResponsive={ false }
						isMulti={ !! selectMultiple }
						className="ablocks-form-builder-form-select-control"
						options={ options }
						attributeValue={ value }
						onChangeHandler={ ( nextValue ) => {
							if ( typeof onChange !== 'function' ) {
								return;
							}

							const valuesArray = Array.isArray( nextValue )
								? nextValue
								: [ nextValue ];

							onChange( {
								target: {
									value: nextValue,
									selectedOptions: valuesArray.map(
										( v ) => ( { value: v } )
									),
								},
							} );
						} }
					/>
				);

			case 'textarea':
				return (
					<textarea
						className="ablocks-form-builder-form-textarea"
						value={ value }
						onChange={ onChange }
						placeholder={ placeholder }
						rows={ rows }
					/>
				);

			default:
				return (
					<input
						className="ablocks-form-builder-form-input"
						type={ type }
						value={ value }
						placeholder={ placeholder }
						onChange={ onChange }
					/>
				);
		}
	};
	return (
		<div className="ablocks-form-builder-form-group">
			{ type !== 'select' && (
				<>
					{ showAction && actionPlacement === 'label' ? (
						<div className="ablocks-form-builder-form-label-row">
							<label className="ablocks-form-builder-form-label">
								{ label }
							</label>
							<ActionButton
								formTags={ formTags }
								genericTags={ genericTags }
								attributes={ attributes }
								setAttributes={ setAttributes }
								targetKey={ targetKey }
							/>
						</div>
					) : (
						<label className="ablocks-form-builder-form-label">
							{ label }
						</label>
					) }
				</>
			) }
			<div className="ablocks-form-builder-row">
				<div
					style={ {
						width:
							showAction && actionPlacement === 'side'
								? '95%'
								: '100%',
					} }
					className="ablocks-form-builder-row__filed"
				>
					{ renderField() }
				</div>
				{ showAction && actionPlacement === 'side' && (
					<ActionButton
						formTags={ formTags }
						genericTags={ genericTags }
						attributes={ attributes }
						setAttributes={ setAttributes }
						targetKey={ targetKey }
					/>
				) }
			</div>
			{ notice && (
				<p className="ablocks-form-builder-action-after-submission-notice">
					{ __( notice, 'ablocks' ) }
				</p>
			) }
		</div>
	);
};

export default FormFieldWithAction;
