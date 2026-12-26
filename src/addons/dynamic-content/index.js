import { useDynamicData } from '@Utils/hooks/use-dynamic-data';
import { Spinner } from '@wordpress/components';
import { RichText } from '@wordpress/block-editor';
import { addFilter, applyFilters } from '@wordpress/hooks';

// Resolved values can hold user-written meta, so they are shown as text only.
// DOMParser builds an inert document: nothing in it runs or loads.
function toPlainText( value ) {
	return new window.DOMParser().parseFromString(
		String( value ?? '' ),
		'text/html'
	).body.textContent;
}

// MODIFIED: Updated the dynamic content component to handle children prop
function dynamicContentRichTextComponent( richTextProps ) {
	const { blockProps = {}, children, ...props } = richTextProps;
	const { tagName: TagName, value, className, context } = props;
	const {
		isDynamicEnabled,
		data: dynamicValue,
		isProcessingData,
	} = useDynamicData( {
		attributeValue: value,
		context,
	} );

	// MODIFIED: Handle both dynamic and non-dynamic cases with children
	if ( isDynamicEnabled ) {
		return isProcessingData ? (
			<Spinner />
		) : (
			<TagName className={ className }>
				{ toPlainText( dynamicValue ) }
			</TagName>
		);
	}

	// MODIFIED: Return RichText with children if provided
	return children ? (
		<TagName className={ className }>{ children }</TagName>
	) : (
		<RichText { ...blockProps } { ...props } />
	);
}

addFilter(
	'ablocks.dynamic_content.richTextComponent',
	'ablocks/dynamic_content_rich_text_render_component',
	dynamicContentRichTextComponent
);

function getDynamicValue( { attributeValue, context } ) {
	const { isDynamicEnabled, data, isProcessingData } = useDynamicData( {
		attributeValue,
		context,
	} );

	return isDynamicEnabled && ! isProcessingData ? data : attributeValue;
}

addFilter(
	'ablocks.dynamic_content.get_dynamic_value',
	'ablocks/dynamic_content_parse_and_get_dynamic_value',
	getDynamicValue
);

// MODIFIED: Updated main component to properly pass all props
