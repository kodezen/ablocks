/**
 * Atomic Text edit.
 *
 * Renders a single semantic tag (no wrapper) with the shared atomic style
 * system. Everything generic — the styles model, the class/state/device shell,
 * layout, position, effects, interactions, the Advanced tab and the preview CSS
 * — comes from `atomic-shared`. This file owns only what is specific to text:
 * the tag, the content, the link, and typography.
 */
import React from 'react';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import {
	RichText,
	useBlockProps,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import { PanelBody, TextControl } from '@wordpress/components';
import ABlocksSelectControl from '@Controls/select';
import useAtomic from '@Blocks/atomic-shared/useAtomic';
import { readBucket, writeBucket } from '@Blocks/atomic-shared/buckets';
import { pruneStyles } from '@Blocks/atomic-shared/styles';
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
import AtomicQuickActions, {
	useQuickActions,
} from '@Blocks/atomic-shared/quick-actions';
import '@Blocks/atomic-shared/editor.scss';

// aBlocks controls write through onChangeHandler; a no-op setAttributes
// satisfies their propTypes without letting a write escape into the block.
const noop = () => {};

const TAGS = [
	{ label: __( 'Paragraph (p)', 'ablocks' ), value: 'p' },
	{ label: __( 'Heading 1 (h1)', 'ablocks' ), value: 'h1' },
	{ label: __( 'Heading 2 (h2)', 'ablocks' ), value: 'h2' },
	{ label: __( 'Heading 3 (h3)', 'ablocks' ), value: 'h3' },
	{ label: __( 'Heading 4 (h4)', 'ablocks' ), value: 'h4' },
	{ label: __( 'Heading 5 (h5)', 'ablocks' ), value: 'h5' },
	{ label: __( 'Heading 6 (h6)', 'ablocks' ), value: 'h6' },
	{ label: 'Span', value: 'span' },
	{ label: 'Div', value: 'div' },
];

/**
 * Tag, anchor and link — the General tab for text.
 *
 * @param {Object}   root0               Props.
 * @param {Object}   root0.attributes    Block attributes.
 * @param {Function} root0.setAttributes Attribute writer.
 * @return {JSX.Element} The General tab panels.
 */
function GeneralPanel( { attributes, setAttributes } ) {
	const { tag, htmlId } = attributes;

	return (
		<PanelBody title={ __( 'Content', 'ablocks' ) }>
			<ABlocksSelectControl
				label={ __( 'HTML tag', 'ablocks' ) }
				attributeValue={ tag }
				setAttributes={ noop }
				onChangeHandler={ ( value ) => setAttributes( { tag: value } ) }
				options={ TAGS }
			/>
			<TextControl
				label={ __( 'HTML anchor (ID)', 'ablocks' ) }
				value={ htmlId || '' }
				onChange={ ( value ) => setAttributes( { htmlId: value } ) }
				__nextHasNoMarginBottom
			/>
		</PanelBody>
	);
}

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	name,
	isSelected,
} ) {
	const {
		block_id,
		tag,
		content,
		alignment,
		styles,
		globalClasses = [],
	} = attributes;

	// The toolbar and Typography → Text align are one value: the base-device,
	// normal-state `textAlign`. `alignment.value` is the legacy toolbar store,
	// which every compiler emits last, so while it is set a Typography change
	// would never show. Clear it as soon as Typography changes that value.
	const baseTextAlign = readBucket( styles, '', '' ).textAlign || '';
	const setAtomicAttributes = ( patch ) => {
		if (
			patch?.styles &&
			alignment?.value &&
			( readBucket( patch.styles, '', '' ).textAlign || '' ) !==
				baseTextAlign
		) {
			setAttributes( {
				...patch,
				alignment: { ...alignment, value: '' },
			} );
			return;
		}
		setAttributes( patch );
	};

	const atomic = useAtomic( {
		attributes,
		setAttributes: setAtomicAttributes,
		clientId,
	} );
	const { blockProps: quickProps, quickActions } = useQuickActions( {
		clientId,
		name,
		isSelected,
	} );

	const Tag = tag || 'p';
	const blockClass = 'ablocks-atomic-text';

	const previewCss = buildPreviewCss( {
		atomic,
		attributes,
		blockClass,
		alignValue: alignment?.value,
	} );

	// RichText only shows its placeholder for a truly empty value, so text that
	// is nothing but whitespace or line breaks (a pasted blank line) left the
	// block as a bare outline — read as a stray bar under the text above.
	// Editor-only; the saved markup is untouched.
	const plainContent = String( content ?? '' );
	const isBlank =
		'' !== plainContent &&
		! /<(img|svg|iframe|video|audio)\b/i.test( plainContent ) &&
		'' ===
			plainContent
				.replace( /<[^>]*>/g, '' )
				.replace( /&nbsp;|\u00a0/g, ' ' )
				.trim();

	const blockProps = useBlockProps( {
		...quickProps,
		className: classNames(
			`ablocks-block-${ block_id }`,
			blockClass,
			// Force the scroll/click trigger states so those animations preview
			// in the canvas; on the front end view.js adds them.
			'ablocks-in-view',
			'ablocks-anim-active',
			{ 'ablocks-atomic-text--blank': isBlank },
			...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
		),
		'data-ablocks-placeholder': isBlank
			? __( 'Type text…', 'ablocks' )
			: undefined,
	} );

	return (
		<>
			<BlockControls>
				<AlignmentControl
					value={ alignment?.value || baseTextAlign }
					onChange={ ( value ) =>
						setAttributes( {
							alignment: { ...alignment, value: '' },
							styles: pruneStyles(
								writeBucket( styles, '', '', {
									...readBucket( styles, '', '' ),
									textAlign: value || '',
								} )
							),
						} )
					}
				/>
			</BlockControls>
			<AtomicInspector
				atomic={ atomic }
				alignValue={ alignment?.value }
				defaultDisplay="block"
				general={
					<>
						<GeneralPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
						/>
						<LinkPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
						/>
					</>
				}
				style={
					<>
						<TypographyPanel atomic={ atomic } open={ true } />
						<BackgroundPanel atomic={ atomic } />
						<BorderPanel atomic={ atomic } />
						<SizePanel atomic={ atomic } />
						<SpacingPanel atomic={ atomic } />
					</>
				}
			/>
			<style>{ previewCss }</style>
			<AtomicQuickActions { ...quickActions } />

			<RichText
				{ ...blockProps }
				tagName={ Tag }
				value={ content }
				onChange={ ( value ) => setAttributes( { content: value } ) }
				placeholder={ __( 'Type text…', 'ablocks' ) }
				allowedFormats={ [
					'core/bold',
					'core/italic',
					'core/link',
					'core/underline',
					'core/strikethrough',
					'core/code',
					// Highlight. This one format supplies BOTH the inline text
					// colour and the inline background ("Highlight") in the
					// toolbar's More menu; leaving it out of the allowlist is
					// what made highlighting a selection do nothing.
					'core/text-color',
				] }
			/>
		</>
	);
}
