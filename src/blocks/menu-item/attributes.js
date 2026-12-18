import { getAttribute as getLinkAttributes } from '@Controls/link-control/helper';
import { getAttribute as iconPickerAttributes } from '@Controls/icon-upload/helper';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';

export const iconSpace = getRangeAttributes( {
	attributeName: 'iconSpace',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 8,
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );
const attributes = {
	block_id: {
		type: 'string',
		default: '',
	},
	label: {
		type: 'string',
		default: 'Menu',
	},
	isSubMenu: {
		type: 'boolean',
		default: false,
	},
	hasMegaMenu: {
		type: 'boolean',
		default: false,
	},
	hasLink: {
		type: 'boolean',
		default: false,
	},
	link: {
		type: 'string',
		default: '#',
	},
	showIcon: {
		type: 'boolean',
		default: false,
	},
	iconPosition: {
		type: 'string',
		default: 'left',
	},
	...getLinkAttributes( 'link' ),
	// Stored in the block comment: the dropdown arrow also uses
	// `svg.ablocks-svg-icon`, so an HTML-sourced icon would read it back.
	...iconPickerAttributes( 'icon', {
		size: 16,
		color: '',
		hasNoSelectorOrSource: true,
	} ),
	...iconSpace,
};
export default attributes;
