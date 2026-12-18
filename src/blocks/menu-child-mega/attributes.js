import { getAttribute as getRangeAttributes } from '@Controls/range/helper';
import { getAttribute as getDimensionsAttributes } from '@Controls/dimensions/helper';
import { getAttribute as getBorderAttributes } from '@Controls/border/helper';
export const positionX = getRangeAttributes( {
	attributeName: 'positionX',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 0,
	copyStyle: true,
} );
export const width = getRangeAttributes( {
	attributeName: 'width',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 100,
	unitDefaultValue: '%',
	hasUnit: true,
	copyStyle: true,
} );
export const height = getRangeAttributes( {
	attributeName: 'height',
	attributeObjectKey: 'value',
	isResponsive: true,
	unitDefaultValue: 'px',
	hasUnit: true,
	copyStyle: true,
} );
export const contentWidth = getRangeAttributes( {
	attributeName: 'contentWidth',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: '',
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );
const attributes = {
	block_id: {
		type: 'string',
		default: '',
	},
	fullWidth: {
		type: 'boolean',
		default: false,
	},
	...positionX,
	...width,
	...height,
	...contentWidth,
	// Panel style.
	background: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	...getBorderAttributes( 'border', true ),
	...getDimensionsAttributes( 'padding', true ),
	...getDimensionsAttributes( 'margin', true ),
};
export default attributes;
