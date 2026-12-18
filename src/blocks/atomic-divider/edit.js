/**
 * Atomic Divider edit.
 *
 * A single semantic `<hr>`. The line itself — style, thickness, colour — and
 * the alignment are block props (see atomic-shared/block-props.js), stored in
 * the breakpoint × state buckets so they are responsive and can change on
 * hover like any other atomic style. Length is the shared Width prop, and the
 * space around the line is the shared Margin.
 */
import React from 'react';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import { useBlockProps } from '@wordpress/block-editor';
import { PanelBody, TextControl, ToggleControl } from '@wordpress/components';
import useAtomic from '@Blocks/atomic-shared/useAtomic';
import {
	AtomicInspector,
	ColorField,
	SelectField,
	SizePanel,
	SpacingPanel,
	buildPreviewCss,
} from '@Blocks/atomic-shared/inspector';
import { MeasureRow } from '@Blocks/atomic-shared/measure-field';
import {
	ownProps,
	buildBlockPropsCss,
	alignCss,
	rangeCss,
} from '@Blocks/atomic-shared/block-props';
import AlignField from '@Blocks/atomic-shared/align-field';
import AtomicQuickActions, {
	useQuickActions,
} from '@Blocks/atomic-shared/quick-actions';
import '@Blocks/atomic-shared/editor.scss';

const BLOCK_CLASS = 'ablocks-atomic-divider';

export const DIVIDER_STYLES = [
	'solid',
	'dashed',
	'dotted',
	'double',
	'groove',
	'ridge',
];

const STYLE_OPTIONS = [
	{ label: __( 'Default', 'ablocks' ), value: '' },
	{ label: __( 'Solid', 'ablocks' ), value: 'solid' },
	{ label: __( 'Dashed', 'ablocks' ), value: 'dashed' },
	{ label: __( 'Dotted', 'ablocks' ), value: 'dotted' },
	{ label: __( 'Double', 'ablocks' ), value: 'double' },
	{ label: __( 'Groove', 'ablocks' ), value: 'groove' },
	{ label: __( 'Ridge', 'ablocks' ), value: 'ridge' },
];

/**
 * Editor mirror of Block::extra_css().
 *
 * @param {Object} props Merged bucket props.
 * @return {Object} Selector suffix => declarations.
 */
export const emitDividerProps = ( props ) => {
	let css = '';
	if ( DIVIDER_STYLES.includes( props.dividerStyle ) ) {
		css += `border-top-style:${ props.dividerStyle };`;
	}
	const weight = rangeCss( props.dividerWeight );
	if ( weight ) {
		css += `border-top-width:${ weight };`;
	}
	if ( props.dividerColor ) {
		css += `border-top-color:${ props.dividerColor };`;
	}
	css += alignCss( props.boxAlign ).replace(
		/(margin-[a-z]+:[^;]+);/g,
		'$1 !important;'
	);
	return { '': css };
};

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	name,
	isSelected,
} ) {
	const { block_id, decorative, globalClasses = [] } = attributes;
	const atomic = useAtomic( { attributes, setAttributes, clientId } );
	const own = ownProps( atomic );
	const { blockProps: quickProps, quickActions } = useQuickActions( {
		clientId,
		name,
		isSelected,
	} );

	const previewCss =
		buildPreviewCss( { atomic, attributes, blockClass: BLOCK_CLASS } ) +
		buildBlockPropsCss( {
			atomic,
			attributes,
			blockClass: BLOCK_CLASS,
			emit: emitDividerProps,
		} );

	const weight = own.resolved( 'dividerWeight' );
	const doubleTooThin =
		own.resolved( 'dividerStyle' ) === 'double' &&
		weight &&
		typeof weight === 'object' &&
		weight.value !== '' &&
		weight.value !== undefined &&
		( weight.valueUnit || 'px' ) === 'px' &&
		parseFloat( weight.value ) < 3;

	const blockProps = useBlockProps( {
		...quickProps,
		className: classNames(
			`ablocks-block-${ block_id }`,
			BLOCK_CLASS,
			'ablocks-in-view',
			'ablocks-anim-active',
			...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
		),
	} );

	const linePanel = (
		<PanelBody title={ __( 'Line', 'ablocks' ) } initialOpen={ true }>
			<SelectField
				atomic={ own.view }
				label={ __( 'Style', 'ablocks' ) }
				base="dividerStyle"
				options={ STYLE_OPTIONS }
			/>
			<MeasureRow
				atomic={ own.view }
				label={ __( 'Thickness', 'ablocks' ) }
				prop="dividerWeight"
			/>
			{ doubleTooThin && (
				<p className="ablocks-field-hint">
					{ __(
						'A double line needs a thickness of at least 3px to draw two lines.',
						'ablocks'
					) }
				</p>
			) }
			<ColorField
				atomic={ own.view }
				label={ __( 'Color', 'ablocks' ) }
				base="dividerColor"
			/>
			<AlignField atomic={ atomic } own={ own } />
		</PanelBody>
	);

	return (
		<>
			<AtomicInspector
				atomic={ atomic }
				general={
					<>
						{ linePanel }
						<PanelBody title={ __( 'Divider', 'ablocks' ) }>
							<ToggleControl
								label={ __( 'Decorative only', 'ablocks' ) }
								help={ __(
									'Hides the line from screen readers when it does not separate topics.',
									'ablocks'
								) }
								checked={ !! decorative }
								onChange={ ( v ) =>
									setAttributes( { decorative: v } )
								}
								__nextHasNoMarginBottom
							/>
							<TextControl
								label={ __( 'HTML anchor (ID)', 'ablocks' ) }
								value={ attributes.htmlId || '' }
								onChange={ ( v ) =>
									setAttributes( { htmlId: v } )
								}
								__nextHasNoMarginBottom
							/>
						</PanelBody>
					</>
				}
				style={
					<>
						<SizePanel atomic={ atomic } />
						<SpacingPanel atomic={ atomic } />
					</>
				}
			/>
			<style>{ previewCss }</style>
			<AtomicQuickActions { ...quickActions } />
			<hr { ...blockProps } />
		</>
	);
}
