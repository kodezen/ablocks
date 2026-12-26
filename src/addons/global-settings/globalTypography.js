import { __ } from '@wordpress/i18n';
import { FieldArray, getIn, Field, useFormikContext } from 'formik';
import classNames from 'classnames';

import ABlocksTypography from '@Controls/typography';
import './styles.scss';
import { cleanTypographyValue, createCustomTypographyItem } from './helper';

export default function GlobalTypographySettings() {
	const { values, setFieldValue } = useFormikContext();

	return (
		<div className="ablocks-typography-panel">
			<div className="ablocks-typography-panel__title">
				{ __( 'System Fonts', 'ablocks' ) }
			</div>

			{ values?.global_typography
				?.filter( ( i ) => i.is_system )
				.map( ( item, _i ) => {
					const index = values?.global_typography?.findIndex(
						( x ) => x.id === item.id
					);
					if ( index === -1 ) {
						return null;
					}

					return (
						<div
							key={ item.id }
							className={ classNames(
								'ablocks-typography-row',
								'is-system'
							) }
						>
							<div className="ablocks-typography-row__left">
								<Field
									name={ `global_typography[${ index }].label` }
									as="input"
									className="ablocks-typography-row__label-input"
									placeholder={ __( 'Label', 'ablocks' ) }
								/>
							</div>

							<div className="ablocks-typography-row__right">
								<ABlocksTypography
									label=""
									attributeName={ `global_typography[${ index }].value` }
									attributeValue={ cleanTypographyValue(
										getIn(
											values,
											`global_typography[${ index }].value`
										)
									) }
									setAttributes={ ( newValue ) => {
										const fieldName = `global_typography[${ index }].value`;
										setFieldValue(
											fieldName,
											newValue[ fieldName ] || newValue
										);
									} }
									showGlobal={ false }
								/>
								<FieldArray name="global_typography">
									{ ( helpers ) => (
										<span
											className="ablocks-icon ablocks-icon--trash-can-slash"
											style={ { cursor: 'pointer' } }
										></span>
									) }
								</FieldArray>
							</div>
						</div>
					);
				} ) }

			<div className="ablocks-divider" />

			{ /* Custom Section */ }
			<div className="ablocks-typography-panel__title">
				{ __( 'Custom Fonts', 'ablocks' ) }
			</div>

			{ values?.global_typography
				?.filter( ( i ) => ! i.is_system )
				.map( ( item, _i ) => {
					const index = values?.global_typography?.findIndex(
						( x ) => x.id === item.id
					);
					if ( index === -1 ) {
						return null;
					}

					return (
						<div
							key={ item.id }
							className="ablocks-typography-row-custom"
						>
							<div className="ablocks-typography-row-custom__left">
								<Field
									name={ `global_typography[${ index }].label` }
									as="input"
									className="ablocks-typography-row-custom__left--label-input"
									placeholder={ __( 'Label', 'ablocks' ) }
								/>
							</div>

							<div className="ablocks-typography-row-custom__right">
								<ABlocksTypography
									label=""
									attributeName={ `global_typography[${ index }].value` }
									attributeValue={ cleanTypographyValue(
										getIn(
											values,
											`global_typography[${ index }].value`
										)
									) }
									setAttributes={ ( newValue ) => {
										const fieldName = `global_typography[${ index }].value`;
										setFieldValue(
											fieldName,
											newValue[ fieldName ] || newValue
										);
									} }
									showGlobal={ false }
								/>

								<FieldArray name="global_typography">
									{ ( helpers ) => (
										<span
											className="ablocks-icon ablocks-icon--delete"
											onClick={ () =>
												helpers.remove( index )
											}
											style={ { cursor: 'pointer' } }
										></span>
									) }
								</FieldArray>
							</div>
						</div>
					);
				} ) }

			{ /* Add Custom */ }
			<FieldArray name="global_typography">
				{ ( helpers ) => (
					<div className="ablocks-add-wrap">
						<button
							type="button"
							className="ablocks-btn ablocks-btn--primary"
							onClick={ () =>
								helpers.push(
									createCustomTypographyItem(
										values.global_typography
									)
								)
							}
						>
							{ __( 'Add Style', 'ablocks' ) }
						</button>
					</div>
				) }
			</FieldArray>

			{ /* Fallback Font Family */ }
			<div className="ablocks-typography-fallback">
				<label className="ablocks-typography-fallback__label">
					{ __( 'Fallback Font Family', 'ablocks' ) }
					<span className="ablocks-typography-fallback__hint">
						{ __(
							'Used for fonts aBlocks does not recognise (uploaded or theme fonts). Google fonts fall back to their own category automatically.',
							'ablocks'
						) }
					</span>
				</label>
				<Field
					name="global_font_family_fallback"
					as="input"
					type="text"
					className="ablocks-typography-fallback__input"
					placeholder={ __( 'Sans-serif', 'ablocks' ) }
				/>
			</div>
		</div>
	);
}
