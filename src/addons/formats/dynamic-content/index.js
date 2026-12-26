import { __ } from '@wordpress/i18n';
import { registerFormatType } from '@wordpress/rich-text';
import Edit from './edit';

registerFormatType( 'ablocks/dynamic-content', {
	title: __( 'Dynamic Content', 'ablocks' ),
	tagName: 'span',
	className: 'ablocks-richtext-dynamic-content',
	edit: Edit,
	attributes: {
		editable: 'contenteditable',
		source: 'data-source',
		field: 'data-field',
	},
} );
