import { __ } from '@wordpress/i18n';
import { FieldArray, getIn, Field, useFormikContext } from 'formik';
import classNames from 'classnames';
import ABlocksColorControl from '@Controls/color';
import './styles.scss';
import { createCustomItem } from './helper';

export default function GlobalColorSettings() {
	const { values, setFieldValue } = useFormikContext();
	return (
		<div className="ablocks-colors-panel">
			<div className="ablocks-colors-panel__title">
				{ __( 'System Colors', 'ablocks' ) }
			</div>

			{ values?.global_color
				?.filter( ( i ) => i.is_system )
				.map( ( item, _i ) => {
					const index = values?.global_color?.findIndex(
						( x ) => x.id === item.id
					);
					return (
						<div
							key={ item.id }
							className={ classNames(
								'ablocks-color-row',
								'is-system'
							) }
						>
							<div className="ablocks-color-row__left">
								<Field
									name={ `global_color[${ index }].label` }
									as="input"
									className="ablocks-color-row__label-input"
									placeholder={ __( 'Label', 'ablocks' ) }
								/>
							</div>

							<div className="ablocks-color-row__right">
								<ABlocksColorControl
									label=""
									isGradient={ true }
									attributeName={ `global_color[${ index }].value` }
									attributeValue={
										getIn(
											values,
											`global_color[${ index }].value`
										) || ''
									}
									onChangeHandler={ (
										fieldPath,
										colorValue
									) => {
										setFieldValue( fieldPath, colorValue );
									} }
									resetHandler={ ( fieldPath ) => {
										setFieldValue( fieldPath, '' );
									} }
									allowGlobalColor={ false }
									showGlobal={ false }
								/>
								<FieldArray name="global_color">
									{ ( helpers ) => (
										<span
											type="button"
											className="ablocks-icon ablocks-icon--trash-can-slash"
										></span>
									) }
								</FieldArray>
							</div>
						</div>
					);
				} ) }

			<div className="ablocks-divider" />

			{ /* Custom Section */ }
			<div className="ablocks-colors-panel__title">
				{ __( 'Custom Colors', 'ablocks' ) }
			</div>

			{ values?.global_color
				?.filter( ( i ) => ! i.is_system )
				.map( ( item, _i ) => {
					const index = values?.global_color?.findIndex(
						( x ) => x.id === item.id
					);

					return (
						<div
							key={ item.id }
							className="ablocks-color-row-custom"
						>
							<div className="ablocks-color-row-custom__left">
								<Field
									name={ `global_color[${ index }].label` }
									as="input"
									className="ablocks-color-row-custom__left--label-input"
									placeholder={ __( 'Label', 'ablocks' ) }
								/>
							</div>
							<div className="ablocks-color-row-custom__right">
								<ABlocksColorControl
									isGradient={ true }
									attributeName={ `global_color[${ index }].value` }
									attributeValue={
										getIn(
											values,
											`global_color[${ index }].value`
										) || ''
									}
									onChangeHandler={ (
										fieldPath,
										colorValue
									) => {
										setFieldValue( fieldPath, colorValue );
									} }
									resetHandler={ ( fieldPath ) => {
										setFieldValue( fieldPath, '' );
									} }
									allowGlobalColor={ false }
									showGlobal={ false }
								/>

								<FieldArray name="global_color">
									{ ( helpers ) => (
										<span
											type="button"
											className="ablocks-icon ablocks-icon--delete"
											onClick={ () =>
												helpers.remove( index )
											}
										></span>
									) }
								</FieldArray>
							</div>
						</div>
					);
				} ) }

			{ /* Add Custom */ }
			<FieldArray name="global_color">
				{ ( helpers ) => (
					<div className="ablocks-add-wrap">
						<button
							type="button"
							className="ablocks-btn ablocks-btn--primary"
							onClick={ () =>
								helpers.push(
									createCustomItem( values.global_color )
								)
							}
						>
							{ __( 'Add Style', 'ablocks' ) }
						</button>
					</div>
				) }
			</FieldArray>
		</div>
	);
}
