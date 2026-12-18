import { __ } from '@wordpress/i18n';

export const triggerOptins = [
	{ label: __( 'Viewport', 'ablocks' ), value: 'viewport' },
	{ label: __( 'Click', 'ablocks' ), value: 'click' },
	{ label: __( 'Hover', 'ablocks' ), value: 'hover' },
	{ label: __( 'None', 'ablocks' ), value: 'none' },
];
export const hoverAreaOptins = [
	{ label: __( 'Animation', 'ablocks' ), value: 'animation' },
	{ label: __( 'Section', 'ablocks' ), value: 'section' },
	{ label: __( 'Parent Element', 'ablocks' ), value: 'parent' },
];
export const onHoverOutOptins = [
	{ label: __( 'Do Nothing', 'ablocks' ), value: 'nothing' },
	{ label: __( 'Pause', 'ablocks' ), value: 'pause' },
	{ label: __( 'Reverse', 'ablocks' ), value: 'reverse' },
];

export const showanimationOptions = [
	{ label: __( 'Upload', 'ablocks' ), value: 'upload' },
	{ label: __( 'Custom', 'ablocks' ), value: 'custom' },
];
