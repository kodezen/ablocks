/**
 * Atomic SVG edit.
 *
 * The block stores inline `<svg>` markup — that is what lets `fill`, `stroke`
 * and `currentColor` style it from the Style tab. Authors, though, have an SVG
 * FILE, so the primary control is the media library: pick or upload an .svg and
 * its markup is read into the block. The code editor stays available behind a
 * toggle for pasting or hand-tweaking markup.
 */
import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import {
	PanelBody,
	TextareaControl,
	TextControl,
	Button,
	Notice,
	Spinner,
} from '@wordpress/components';
import classNames from 'classnames';
import useAtomic from '@Blocks/atomic-shared/useAtomic';
import MediaField from '@Blocks/atomic-shared/media-field';
import {
	AtomicInspector,
	buildPreviewCss,
	ColorField,
	LinkPanel,
	panelTitle,
	SizePanel,
	SpacingPanel,
} from '@Blocks/atomic-shared/inspector';
import { MeasureRow } from '@Blocks/atomic-shared/measure-field';
import AtomicQuickActions, {
	useQuickActions,
} from '@Blocks/atomic-shared/quick-actions';

const BLOCK_CLASS = 'ablocks-atomic-svg';

/**
 * Keep only the `<svg>` element from a fetched file.
 *
 * An uploaded .svg usually carries an XML prolog and often a DOCTYPE; both are
 * invalid inside an HTML body, and a stray `<?xml …?>` renders as visible text.
 * Scripts and event handlers are dropped too — this markup is inlined into the
 * page, so it must not carry behaviour of its own.
 *
 * @param {string} markup Raw file contents.
 * @return {string} The sanitised `<svg>…</svg>`, or ''.
 */
export const cleanSvg = ( markup ) => {
	if ( ! markup ) {
		return '';
	}
	const start = markup.search( /<svg[\s>]/i );
	const end = markup.lastIndexOf( '</svg>' );
	if ( start === -1 || end === -1 ) {
		return '';
	}
	return markup
		.slice( start, end + 6 )
		.replace( /<script[\s\S]*?<\/script>/gi, '' )
		.replace( /\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '' )
		.trim();
};

/**
 * Cancel the shared width guard's `margin-left:auto;margin-right:auto` (see
 * `stateToPairs()` in atomic-shared/styles.js) wherever it actually fired.
 * Mirrors the frontend's `AtomicSvg\Block::cancel_flex_item_centering()` —
 * see the fuller explanation there for why this guard is inert for this
 * block in the normal-flow case it was written for (the wrapper is `display:
 * inline-flex`, and inline-level boxes never centre on horizontal auto
 * margins) and actively hijacks the parent's Justify content/Align items in
 * the one case it can ever do anything: once the wrapper becomes a Flex/Grid
 * item, whose own auto margins are consulted before `justify-content` runs
 * at all.
 *
 * Read from `atomic.resolved()` rather than re-walking every bucket the way
 * the PHP side does: the canvas renders one flattened device/state at a
 * time, the same simplification every other preview rule on this block
 * already makes.
 *
 * @param {Object}  atomic     From `useAtomic()`.
 * @param {string}  blockId    The block's `block_id` attribute.
 * @param {string}  blockClass The block's own CSS class.
 * @param {boolean} hasWidth   Whether Width is set at the current bucket.
 * @return {string} CSS, or ''.
 */
function cancelFlexItemCentering( atomic, blockId, blockClass, hasWidth ) {
	const hasRangeValue = ( v ) =>
		v && typeof v === 'object'
			? v.value !== undefined && v.value !== ''
			: !! v;
	const hasMaxWidth = hasRangeValue( atomic.resolved( 'maxWidth' ) );
	if ( ! hasWidth && ! hasMaxWidth ) {
		return '';
	}
	const margin = atomic.resolved( 'margin' );
	const hasHorizontalMargin =
		!! margin &&
		typeof margin === 'object' &&
		[ 'common', 'left', 'right' ].some(
			( side ) => margin[ side ] !== undefined && margin[ side ] !== ''
		);
	if ( hasHorizontalMargin ) {
		return '';
	}
	return `.ablocks-block-${ blockId }.${ blockClass }{margin-left:0;margin-right:0;}`;
}

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	name,
	isSelected,
} ) {
	const atomic = useAtomic( { attributes, setAttributes, clientId } );
	const { blockProps: quickProps, quickActions } = useQuickActions( {
		clientId,
		name,
		isSelected,
	} );
	const { block_id, svgCode, svgUrl, svgId, globalClasses = [] } = attributes;
	const [ showCode, setShowCode ] = useState( false );
	const [ loading, setLoading ] = useState( false );
	const [ error, setError ] = useState( '' );

	// The graphic fills its wrapper so the Size panel's width resizes the icon.
	// `justify-content` needs the opposite — free space to distribute — so once
	// the author sets it the graphic takes its intrinsic size and the wrapper
	// positions it. Mirrors the frontend's AtomicSvg\Block::extra_css().
	//
	// Skipped once the author has ALSO set a Custom Width here: that control is
	// what makes the icon resize at all, and must keep winning, or reducing it
	// stopped doing anything the moment justify-content was set too — the
	// graphic snapped back to its intrinsic size, and with it the space it
	// occupies (what Align items / Justify content actually position) stayed at
	// the icon's previous, unshrunk size.
	const hasRangeValue = ( v ) =>
		v && typeof v === 'object'
			? v.value !== undefined && v.value !== ''
			: !! v;
	const widthValue = atomic.resolved( 'width' );
	const hasWidth = hasRangeValue( widthValue );
	const previewCss =
		buildPreviewCss( {
			atomic,
			attributes,
			blockClass: BLOCK_CLASS,
		} ) +
		( atomic.resolved( 'justifyContent' ) && ! hasWidth
			? `.ablocks-block-${ block_id }.${ BLOCK_CLASS } svg{width:auto;max-width:100%;}`
			: '' ) +
		cancelFlexItemCentering( atomic, block_id, BLOCK_CLASS, hasWidth );

	// Read the chosen file and inline it. Fetching rather than pointing an
	// <img> at the URL is deliberate: an <img> cannot be recoloured, and colour
	// is most of what the Style tab offers here.
	const onSelect = async ( media ) => {
		const url = media?.url || '';
		if ( ! url ) {
			return;
		}
		setError( '' );
		setLoading( true );
		try {
			const response = await window.fetch( url );
			const markup = cleanSvg( await response.text() );
			if ( ! markup ) {
				setError(
					__(
						'That file did not contain an <svg> element.',
						'ablocks'
					)
				);
			} else {
				setAttributes( {
					svgCode: markup,
					svgUrl: url,
					svgId: media?.id || 0,
				} );
			}
		} catch ( e ) {
			setError(
				__(
					'Could not read that file. Paste the SVG code instead.',
					'ablocks'
				)
			);
		}
		setLoading( false );
	};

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

	const general = (
		<PanelBody title={ __( 'SVG', 'ablocks' ) }>
			<MediaField
				url={ svgUrl }
				id={ svgId }
				onSelect={ onSelect }
				onRemove={ () =>
					setAttributes( { svgCode: '', svgUrl: '', svgId: 0 } )
				}
				allowedTypes={ [ 'image/svg+xml' ] }
				placeholder={ __( 'Select or upload SVG', 'ablocks' ) }
			/>
			{ loading && <Spinner /> }
			{ !! error && (
				<Notice status="warning" isDismissible={ false }>
					{ error }
				</Notice>
			) }

			<Button
				variant="link"
				onClick={ () => setShowCode( ! showCode ) }
				aria-expanded={ showCode }
			>
				{ showCode
					? __( 'Hide SVG code', 'ablocks' )
					: __( 'Edit SVG code', 'ablocks' ) }
			</Button>
			{ showCode && (
				<TextareaControl
					label={ __( 'SVG code', 'ablocks' ) }
					value={ svgCode || '' }
					onChange={ ( v ) =>
						setAttributes( { svgCode: cleanSvg( v ) || v } )
					}
					rows={ 8 }
					help={ __(
						'Use fill="currentColor" so the colours below apply.',
						'ablocks'
					) }
					__nextHasNoMarginBottom
				/>
			) }

			<TextControl
				label={ __( 'HTML anchor (ID)', 'ablocks' ) }
				value={ attributes.htmlId || '' }
				onChange={ ( v ) => setAttributes( { htmlId: v } ) }
				__nextHasNoMarginBottom
			/>
		</PanelBody>
	);

	const style = (
		<>
			<PanelBody
				title={ panelTitle(
					atomic,
					__( 'Color', 'ablocks' ),
					'color'
				) }
				initialOpen={ true }
			>
				<ColorField
					atomic={ atomic }
					label={ __( 'Current color', 'ablocks' ) }
					base="textColor"
				/>
				<ColorField
					atomic={ atomic }
					label={ __( 'Fill', 'ablocks' ) }
					base="fill"
				/>
				<ColorField
					atomic={ atomic }
					label={ __( 'Stroke', 'ablocks' ) }
					base="stroke"
				/>
				<MeasureRow
					atomic={ atomic }
					label={ __( 'Stroke width', 'ablocks' ) }
					prop="strokeWidth"
				/>
			</PanelBody>
			<SizePanel atomic={ atomic } />
			<SpacingPanel atomic={ atomic } />
		</>
	);

	return (
		<>
			<AtomicInspector
				atomic={ atomic }
				general={
					<>
						{ general }
						<LinkPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
						/>
					</>
				}
				style={ style }
			/>
			<style>{ previewCss }</style>
			<AtomicQuickActions { ...quickActions } />
			{ svgCode ? (
				<span
					{ ...blockProps }
					dangerouslySetInnerHTML={ { __html: svgCode } }
				/>
			) : (
				<span
					{ ...blockProps }
					style={ {
						padding: 20,
						border: '1px dashed #ccc',
						color: '#888',
					} }
				>
					{ __(
						'Select or upload an SVG in the block settings →',
						'ablocks'
					) }
				</span>
			) }
		</>
	);
}
