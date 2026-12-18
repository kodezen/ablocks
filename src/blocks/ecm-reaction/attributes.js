import globalAttributes from '@Global/AdvancedSettings/attributes';
import { getAttribute as typographyAttributes } from '@Controls/typography/helper';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';
import { getAttribute as getDimensionsAttributes } from '@Controls/dimensions/helper';
import { getAttribute as getBorderAttributes } from '@Controls/border/helper';
import { getAttribute as getBoxShadowAttributes } from '@Controls/box-shadow/helper';
import { getAttribute as alignmentAttributes } from '@Controls/alignment/helper';
import { getAttribute as buttonGroupAttributes } from '@Components/button-group/helper';

export const itemGapAttributeValue = getRangeAttributes( {
	attributeName: 'itemGap',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 20,
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );
export const iconSizeAttributeValue = getRangeAttributes( {
	attributeName: 'iconSize',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 20,
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );
const attributes = {
	block_id: {
		type: 'string',
		default: '',
	},
	blockVersion: {
		type: 'number',
		default: 2,
	},
	transition: {
		type: 'number',
		default: 10,
		copyStyle: true,
	},
	showTitle: {
		type: 'boolean',
		default: true,
	},
	iconColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	fillColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	titleColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	bgColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	activeIconColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	activeFillColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	activeTitleColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	activeBGColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	...buttonGroupAttributes( 'justificationAlign', true, {
		value: 'center',
	} ),
	...getBorderAttributes( 'border', true ),
	...getBorderAttributes( 'activeBorder', true ),
	...typographyAttributes( 'activeTitleTypography', true ),
	...typographyAttributes( 'titleTypography', true ),
	...getDimensionsAttributes( 'padding', true ),
	...itemGapAttributeValue,
	...iconSizeAttributeValue,
	...globalAttributes,
};
export default attributes;
