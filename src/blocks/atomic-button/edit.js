/**
 * Atomic Button edit.
 *
 * One element: an `<a>` once it has a URL, a `<button>` otherwise. Everything
 * generic — the styles model, states (hover / focus / active), breakpoints,
 * classes, effects, interactions and the Advanced tab — comes from
 * `atomic-shared`. This file owns the text, the link and the box alignment.
 *
 * The canvas renders a `<div>` rather than the saved tag: an `<a href>` would
 * navigate on click and a `<button>` cannot host an editable caret in every
 * browser. Every style targets the block class, so the two look identical.
 */
import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import {
	RichText,
	useBlockProps,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import {
	Button,
	PanelBody,
	TextControl,
	ToggleControl,
	ToolbarGroup,
	ToolbarButton,
	Popover,
} from '@wordpress/components';
import { useMergeRefs } from '@wordpress/compose';
import { create, toHTMLString } from '@wordpress/rich-text';
import useAtomic from '@Blocks/atomic-shared/useAtomic';
import {
	AtomicInspector,
	BackgroundPanel,
	BorderPanel,
	LinkPanel,
	SizePanel,
	SpacingPanel,
	TypographyPanel,
	buildPreviewCss,
} from '@Blocks/atomic-shared/inspector';
import {
	ownProps,
	buildBlockPropsCss,
	alignCss,
} from '@Blocks/atomic-shared/block-props';
import AlignField from '@Blocks/atomic-shared/align-field';
import AtomicQuickActions, {
	useQuickActions,
} from '@Blocks/atomic-shared/quick-actions';
import '@Blocks/atomic-shared/editor.scss';

const BLOCK_CLASS = 'ablocks-atomic-button';

/**
 * Editor mirror of Block::extra_css() — the box alignment, per breakpoint and
 * state. `!important` for the same reason as the PHP side: a constrained
 * layout forces auto side margins with it.
 *
 * @param {Object} props Merged bucket props.
 * @return {Object} Selector suffix => declarations.
 */
export const emitButtonProps = ( props ) => ( {
	'': alignCss( props.boxAlign ).replace(
		/(margin-[a-z]+:[^;]+);/g,
		'$1 !important;'
	),
} );

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	name,
	isSelected,
} ) {
	const { block_id, text, link = {}, globalClasses = [] } = attributes;
	const atomic = useAtomic( { attributes, setAttributes, clientId } );
	const own = ownProps( atomic );
	const { blockProps: quickProps, quickActions } = useQuickActions( {
		clientId,
		name,
		isSelected,
	} );
	const [ linkOpen, setLinkOpen ] = useState( false );
	const [ anchor, setAnchor ] = useState( null );
	const setLink = ( patch ) =>
		setAttributes( { link: { ...link, ...patch } } );

	const previewCss =
		buildPreviewCss( { atomic, attributes, blockClass: BLOCK_CLASS } ) +
		buildBlockPropsCss( {
			atomic,
			attributes,
			blockClass: BLOCK_CLASS,
			emit: emitButtonProps,
		} );

	// The quick action and the link popover both anchor to the block, so their
	// refs are merged — a plain `ref` here replaced the quick action's.
	const ref = useMergeRefs( [ quickProps.ref, setAnchor ] );

	const blockProps = useBlockProps( {
		...quickProps,
		ref,
		className: classNames(
			`ablocks-block-${ block_id }`,
			BLOCK_CLASS,
			'ablocks-in-view',
			'ablocks-anim-active',
			...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
		),
	} );

	const align = own.resolved( 'boxAlign' ) || '';

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ 'justify' === align ? '' : align }
					onChange={ ( value ) =>
						own.set( { boxAlign: value || '' } )
					}
				/>
			</BlockControls>
			<BlockControls group="other">
				<ToolbarGroup>
					<ToolbarButton
						icon="admin-links"
						label={ __( 'Link', 'ablocks' ) }
						isPressed={ !! link.url }
						onClick={ () => setLinkOpen( ( v ) => ! v ) }
					/>
				</ToolbarGroup>
			</BlockControls>
			{ isSelected && linkOpen && (
				<Popover
					anchor={ anchor }
					placement="bottom"
					onClose={ () => setLinkOpen( false ) }
					focusOnMount="firstElement"
				>
					<div className="ablocks-atomic-button__link-popover">
						<TextControl
							label={ __( 'URL', 'ablocks' ) }
							type="url"
							value={ link.url || '' }
							onChange={ ( url ) => setLink( { url } ) }
							placeholder="https://…"
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Open in new tab', 'ablocks' ) }
							checked={ !! link.newTab }
							onChange={ ( newTab ) => setLink( { newTab } ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Add nofollow', 'ablocks' ) }
							checked={ !! link.noFollow }
							onChange={ ( noFollow ) => setLink( { noFollow } ) }
							__nextHasNoMarginBottom
						/>
						{ !! link.url && (
							<Button
								variant="link"
								isDestructive
								onClick={ () => {
									setLink( {
										url: '',
										newTab: false,
										noFollow: false,
									} );
									setLinkOpen( false );
								} }
							>
								{ __( 'Remove link', 'ablocks' ) }
							</Button>
						) }
					</div>
				</Popover>
			) }
			<AtomicInspector
				atomic={ atomic }
				defaultDisplay="flex"
				general={
					<>
						<PanelBody title={ __( 'Button', 'ablocks' ) }>
							<TextControl
								label={ __( 'Button text', 'ablocks' ) }
								value={ create( { html: text || '' } ).text }
								onChange={ ( v ) =>
									setAttributes( {
										text: toHTMLString( {
											value: create( { text: v } ),
										} ),
									} )
								}
								help={ __(
									'The visible label. You can also type on the button itself; editing here removes inline formatting.',
									'ablocks'
								) }
								__nextHasNoMarginBottom
							/>
							<AlignField atomic={ atomic } own={ own } />
							<TextControl
								label={ __( 'Accessible label', 'ablocks' ) }
								value={ attributes.ariaLabel || '' }
								onChange={ ( v ) =>
									setAttributes( { ariaLabel: v } )
								}
								help={ __(
									'Read by screen readers instead of the visible text. Leave empty when the text says it all.',
									'ablocks'
								) }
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
						<LinkPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							open={ true }
						/>
					</>
				}
				style={
					<>
						<TypographyPanel atomic={ atomic } />
						<BackgroundPanel atomic={ atomic } />
						<BorderPanel atomic={ atomic } />
						<SizePanel atomic={ atomic } />
						<SpacingPanel atomic={ atomic } />
					</>
				}
			/>
			<style>{ previewCss }</style>
			<AtomicQuickActions { ...quickActions } />
			<div { ...blockProps }>
				<RichText
					tagName="span"
					className="ablocks-atomic-button__text"
					value={ text }
					onChange={ ( value ) => setAttributes( { text: value } ) }
					placeholder={ __( 'Add text…', 'ablocks' ) }
					withoutInteractiveFormatting
					allowedFormats={ [
						'core/bold',
						'core/italic',
						'core/strikethrough',
						'core/text-color',
					] }
				/>
			</div>
		</>
	);
}
