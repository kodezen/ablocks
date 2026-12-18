import { __ } from '@wordpress/i18n';
import square from '../../../assets/images/divider-shapes/square.svg';
import slashes from '../../../assets/images/divider-shapes/slashes.svg';
import arrows from '../../../assets/images/divider-shapes/arrow.svg';
import pluses from '../../../assets/images/divider-shapes/plus.svg';

import dots from '../../../assets/images/divider-shapes/dots.svg';
import firTree from '../../../assets/images/divider-shapes/firTree.svg';
import halfRound from '../../../assets/images/divider-shapes/halfRound.svg';

import leaves from '../../../assets/images/divider-shapes/leaves.svg';
import stripes from '../../../assets/images/divider-shapes/stripes.svg';
import tress from '../../../assets/images/divider-shapes/trees.svg';
import tribal from '../../../assets/images/divider-shapes/tribal.svg';
import x from '../../../assets/images/divider-shapes/x.svg';
export const dividerPatternUrlOptions = [
	{
		label: __( 'solid', 'ablocks' ),
		type: 'css-style',
		value: 'solid',
		optionalStyleControls: [ 'weight', 'gap' ],
	},
	{
		label: __( 'dotted', 'ablocks' ),
		type: 'css-style',
		value: 'dotted',
		optionalStyleControls: [ 'weight', 'gap' ],
	},
	{
		label: __( 'dashed', 'ablocks' ),
		type: 'css-style',
		value: 'dashed',
		optionalStyleControls: [ 'weight', 'gap' ],
	},
	{
		label: __( 'square', 'ablocks' ),
		value: square,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'slashes', 'ablocks' ),
		value: slashes,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'arrows', 'ablocks' ),
		value: arrows,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'pluses', 'ablocks' ),
		value: pluses,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'dots', 'ablocks' ),
		value: dots,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'firTree', 'ablocks' ),
		value: firTree,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'halfRound', 'ablocks' ),
		value: halfRound,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'leaves', 'ablocks' ),
		value: leaves,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'stripes', 'ablocks' ),
		value: stripes,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'tress', 'ablocks' ),
		value: tress,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'tribal', 'ablocks' ),
		value: tribal,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
	{
		label: __( 'x', 'ablocks' ),
		value: x,
		type: 'mask-style',
		optionalStyleControls: [ 'size', 'gap' ],
	},
];

export const dividerElementOptions = [
	{ label: __( 'None', 'ablocks' ), value: 'none' },
	{ label: __( 'Text', 'ablocks' ), value: 'text' },
	{ label: __( 'Icon', 'ablocks' ), value: 'icon' },
];

export const iconTypeOption = [
	{ value: 'default', label: __( 'Default', 'ablocks' ) },
	{ value: 'stacked', label: __( 'Stacked', 'ablocks' ) },
	{ value: 'framed', label: __( 'Framed', 'ablocks' ) },
];
