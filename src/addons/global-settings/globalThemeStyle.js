import { __ } from '@wordpress/i18n';
import { useFormikContext } from 'formik';
import ABlocksColorControl from '@Controls/color';
import ABlocksTypography from '@Controls/typography';
import ABlocksRangeControl from '@Controls/range';
import Separator from '@Components/separator';
import ContentStyleTabs from '@Components/content-style-tabs';
import './styles.scss';

const HeadingSection = ( { title, values, setFieldValue } ) => {
	const fieldKey = title.toLowerCase();
	return (
		<>
			<div className="ablocks-typography-panel__title">
				{ __( title, 'ablocks' ) }
			</div>
			<ABlocksColorControl
				label={ __( 'Text Color', 'ablocks' ) }
				attributeName={ `global_${ fieldKey }_color` }
				attributeValue={ values[ `global_${ fieldKey }_color` ] || '' }
				onChangeHandler={ ( name, value ) =>
					setFieldValue( name, value )
				}
				resetHandler={ ( fieldPath ) => {
					setFieldValue( fieldPath, '' );
				} }
				allowGlobalColor={ false }
				showGlobal={ false }
			/>
			<ABlocksTypography
				label={ __( 'Typography', 'ablocks' ) }
				showGlobal={ false }
				attributeName={ `global_${ fieldKey }_typography` }
				attributeValue={
					values[ `global_${ fieldKey }_typography` ] || {}
				}
				setAttributes={ ( newValue ) =>
					setFieldValue(
						`global_${ fieldKey }_typography`,
						newValue[ `global_${ fieldKey }_typography` ] ||
							newValue
					)
				}
			/>
		</>
	);
};

const StyleControls = ( { type, values, setFieldValue } ) => (
	<>
		<ABlocksColorControl
			label="Text Color"
			attributeName={ `global_link${ type }color` }
			attributeValue={ values[ `global_link${ type }color` ] || '' }
			onChangeHandler={ ( name, value ) => setFieldValue( name, value ) }
			resetHandler={ ( fieldPath ) => {
				setFieldValue( fieldPath, '' );
			} }
			allowGlobalColor={ false }
			showGlobal={ false }
		/>
		<ABlocksTypography
			label={ __( 'Typography', 'ablocks' ) }
			showGlobal={ false }
			attributeName={ `global_link${ type }typography` }
			attributeValue={ values[ `global_link${ type }typography` ] || {} }
			setAttributes={ ( newValue ) =>
				setFieldValue(
					`global_link${ type }typography`,
					newValue[ `global_link${ type }typography` ] || newValue
				)
			}
		/>
	</>
);

export default function GlobalThemeStyle() {
	const { values, setFieldValue } = useFormikContext();

	return (
		<div className="ablocks-theme-panel">
			<div className="ablocks-typography-panel__title">
				{ __( 'Body', 'ablocks' ) }
			</div>
			<ABlocksColorControl
				label={ __( 'Text Color', 'ablocks' ) }
				attributeName="global_body_text_color"
				attributeValue={ values.global_body_text_color || '' }
				onChangeHandler={ ( name, value ) =>
					setFieldValue( name, value )
				}
				resetHandler={ ( fieldPath ) => {
					setFieldValue( fieldPath, '' );
				} }
				allowGlobalColor={ false }
				showGlobal={ false }
			/>
			<ABlocksTypography
				label={ __( 'Typography', 'ablocks' ) }
				showGlobal={ false }
				attributeName="global_body_typography"
				attributeValue={ values.global_body_typography || {} }
				setAttributes={ ( newValue ) =>
					setFieldValue(
						'global_body_typography',
						newValue.global_body_typography || newValue
					)
				}
			/>
			<ABlocksRangeControl
				label={ __( 'Paragraph Spacing', 'ablocks' ) }
				attributeName="global_body_paragraph_space"
				attributeValue={ values.global_body_paragraph_space || {} }
				setAttributes={ ( newValue ) =>
					setFieldValue(
						'global_body_paragraph_space',
						newValue.global_body_paragraph_space || newValue
					)
				}
				isInline={ false }
				hasUnit={ true }
				min={ 1 }
				max={ 100 }
				step={ 1 }
				isResponsive={ true }
			/>

			<Separator />
			<div className="ablocks-typography-panel__title">
				{ __( 'Link', 'ablocks' ) }
			</div>
			<ContentStyleTabs
				content={
					<StyleControls
						type="_"
						values={ values }
						setFieldValue={ setFieldValue }
					/>
				}
				style={
					<StyleControls
						type="_hover_"
						values={ values }
						setFieldValue={ setFieldValue }
					/>
				}
				firstTabLabel={ __( 'Normal', 'ablocks' ) }
				secondTabLabel={ __( 'Hover', 'ablocks' ) }
			/>

			<Separator />
			{ [ 'H1', 'H2', 'H3', 'H4', 'H5', 'H6' ].map(
				( heading, index ) => (
					<React.Fragment key={ heading }>
						{ index > 0 && <Separator /> }
						<HeadingSection
							title={ heading }
							values={ values }
							setFieldValue={ setFieldValue }
						/>
					</React.Fragment>
				)
			) }
		</div>
	);
}
