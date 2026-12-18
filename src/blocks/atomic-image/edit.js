import React from 'react';
import { __, sprintf } from '@wordpress/i18n';
import {
	useBlockProps,
	MediaPlaceholder,
	MediaUpload,
	MediaUploadCheck,
	BlockControls,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	ToolbarGroup,
	ToolbarButton,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import classNames from 'classnames';
import ABlocksSelectControl from '@Controls/select';
import { convertToObjectArray } from '@Blocks/image/utils';
import useAtomic from '@Blocks/atomic-shared/useAtomic';
import MediaField from '@Blocks/atomic-shared/media-field';
import {
	AtomicInspector,
	buildPreviewCss,
	LinkPanel,
	SizePanel,
	BorderPanel,
	SpacingPanel,
} from '@Blocks/atomic-shared/inspector';
import AtomicQuickActions, {
	useQuickActions,
} from '@Blocks/atomic-shared/quick-actions';
import {
	devicesApplyingAt,
	representativeWidth,
} from '@Utils/responsive-device';
import { ownImage, resolveImage, writeImage } from './responsive-images';

const BLOCK_CLASS = 'ablocks-atomic-image';

// aBlocks controls write through onChangeHandler; a no-op setAttributes
// satisfies their propTypes without letting a write escape into the block.
const noop = () => {};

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
	const { block_id, alt, globalClasses = [] } = attributes;

	// Every image control edits the breakpoint on screen. Desktop (bucket '')
	// is the top-level src/imageId/sizeSlug; any other breakpoint — built-in or
	// custom — is its own `responsiveImages` entry, so replacing it there
	// leaves every other breakpoint's image alone. See responsive-images.js.
	const bucket = atomic.bucketKey;
	const isBase = bucket === '';
	const own = ownImage( attributes, bucket );
	const { image: shown, device: shownFrom } = resolveImage(
		attributes,
		devicesApplyingAt( representativeWidth( atomic.activeDevice ) )
	);
	// What this breakpoint renders — its own image, else the one it inherits.
	const src = shown?.src || '';
	const imageId = shown?.imageId || 0;
	const sizeSlug = shown?.sizeSlug || '';

	const writeActive = ( next ) => {
		if ( isBase ) {
			setAttributes( {
				src: next?.src || '',
				imageId: next?.imageId || 0,
				sizeSlug: next?.sizeSlug || '',
			} );
			return;
		}
		setAttributes( {
			responsiveImages: writeImage(
				attributes.responsiveImages,
				bucket,
				next
			),
		} );
	};

	const previewCss = buildPreviewCss( {
		atomic,
		attributes,
		blockClass: BLOCK_CLASS,
	} );

	// The attachment record, for the sizes this particular image actually has.
	// A size registered on the site but never generated for this upload must not
	// be offered, or picking it would blank the src.
	const record = useSelect(
		( select ) => ( imageId ? select( coreStore ).getMedia( imageId ) : null ),
		[ imageId ]
	);

	// A block pasted in from another site carries THAT site's attachment id.
	// Here it either resolves to nothing or — worse — to a completely
	// unrelated image that happens to hold the same id, whose sizes would then
	// be offered in Resolution and would swap the picture the moment one was
	// chosen. So the record is trusted only when it actually describes the src
	// being rendered; otherwise the block still shows its image (src is read
	// straight from the markup) and simply offers no size options until the
	// author re-picks it from this site's library.
	const describesSrc = ( media ) => {
		if ( ! media || ! src ) {
			return false;
		}
		const urls = [
			media.source_url,
			...Object.values( media.media_details?.sizes || {} ).map(
				( s ) => s?.source_url
			),
		].filter( Boolean );
		return urls.includes( src );
	};
	const image = describesSrc( record ) ? record : null;

	// The id every MediaUpload picker is told is "currently selected". A
	// foreign id that does not describe `src` is worse than no id at all: the
	// picker asks the media library to resolve it, and on a cross-site paste
	// that either finds nothing (a dead-looking selection) or — since ids are
	// reused across sites — a completely unrelated attachment, which the
	// modal would then show as "selected" even though it has nothing to do
	// with the image actually on the canvas. But `record` resolves
	// asynchronously, so right after a same-site replace it is still
	// fetching (or describes the previous image) for at least one render —
	// defaulting to "untrusted" during that window deselected the picker on
	// every replace even though `imageId`/`src` were already correct.
	// `imageId` is trusted unless a *resolved* record has actually confirmed
	// the mismatch, which is the one case this guard exists for.
	const trustedImageId = record && ! describesSrc( record ) ? 0 : imageId;

	const sizeOptions = convertToObjectArray( image?.media_details?.sizes );

	// MediaUpload hands back the attachment model (`sizes`, each with `url`);
	// the core-data record uses `media_details.sizes` with `source_url`. Read
	// both so one lookup serves the picker and the Resolution select.
	const sizeUrl = ( media, slug ) => {
		if ( ! slug ) {
			return '';
		}
		const entry =
			media?.media_details?.sizes?.[ slug ] || media?.sizes?.[ slug ];
		return entry?.source_url || entry?.url || '';
	};

	const onSelect = ( media ) => {
		// Keep the chosen resolution across a replace when the new attachment
		// has that size too; otherwise fall back to full size rather than
		// leaving a slug that resolves to nothing.
		const kept = sizeUrl( media, sizeSlug );
		const next = {
			src: kept || media?.url || '',
			imageId: media?.id || 0,
			sizeSlug: kept ? sizeSlug : '',
		};
		// A block with no base image yet takes its first pick as the base,
		// whatever breakpoint is on screen: save() renders nothing without
		// one, so a breakpoint-only image would never reach the page.
		if ( isBase || ! attributes.src ) {
			setAttributes( { ...next, alt: media?.alt || alt || '' } );
			return;
		}
		writeActive( next );
		// Alt is shared by every breakpoint (one <img> on the page), so a
		// breakpoint image only fills it in when there is none yet.
		if ( ! alt && media?.alt ) {
			setAttributes( { alt: media.alt } );
		}
	};

	// On a breakpoint that is still inheriting, picking a resolution gives it
	// its own entry: the same image at another size (a smaller file on Mobile,
	// say) without changing what the wider breakpoints use.
	const onSelectSize = ( slug ) =>
		writeActive( {
			src: sizeUrl( image, slug ) || image?.source_url || src,
			imageId,
			sizeSlug: slug,
		} );

	// Desktop: clears the image. Any other breakpoint: drops only its own
	// entry, so it falls back to the image it inherits.
	const onRemove = () => writeActive( null );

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
		<PanelBody title={ __( 'Image', 'ablocks' ) }>
			<MediaField
				label={
					isBase
						? undefined
						: sprintf(
								/* translators: %s: responsive breakpoint name, e.g. "Mobile". */
								__( 'Image (%s)', 'ablocks' ),
								atomic.activeDevice.label
						  )
				}
				url={ src }
				id={ trustedImageId }
				onSelect={ onSelect }
				onRemove={ isBase || own ? onRemove : undefined }
				removeLabel={ isBase ? undefined : __( 'Reset', 'ablocks' ) }
			/>
			{ ! isBase && src && ! own && (
				<p className="components-base-control__help">
					{ sprintf(
						/* translators: %s: responsive breakpoint the image is inherited from, e.g. "Desktop". */
						__(
							'Inherited from %s. Replace it to use a different image at this breakpoint only.',
							'ablocks'
						),
						shownFrom?.label || __( 'Desktop', 'ablocks' )
					) }
				</p>
			) }
			{ sizeOptions.length > 0 && (
				<ABlocksSelectControl
					label={ __( 'Resolution', 'ablocks' ) }
					attributeValue={ sizeSlug }
					setAttributes={ noop }
					onChangeHandler={ onSelectSize }
					options={ [
						{ label: __( 'Full size', 'ablocks' ), value: '' },
						...sizeOptions,
					] }
				/>
			) }
			<TextControl
				label={ __( 'Alt text', 'ablocks' ) }
				value={ alt || '' }
				onChange={ ( v ) => setAttributes( { alt: v } ) }
				help={ __(
					'Leave empty when the image is decorative.',
					'ablocks'
				) }
				__nextHasNoMarginBottom
			/>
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
			<SizePanel atomic={ atomic } />
			<BorderPanel atomic={ atomic } />
			<SpacingPanel atomic={ atomic } />
		</>
	);

	return (
		<>
			{ src && (
				<BlockControls>
					<ToolbarGroup>
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ onSelect }
								allowedTypes={ [ 'image' ] }
								value={ trustedImageId }
								render={ ( { open } ) => (
									<ToolbarButton onClick={ open }>
										{ __( 'Replace', 'ablocks' ) }
									</ToolbarButton>
								) }
							/>
						</MediaUploadCheck>
					</ToolbarGroup>
				</BlockControls>
			) }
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
			{ src ? (
				<img { ...blockProps } src={ src } alt={ alt || '' } />
			) : (
				<div { ...blockProps }>
					<MediaPlaceholder
						icon="format-image"
						labels={ { title: __( 'Atomic Image', 'ablocks' ) } }
						onSelect={ onSelect }
						allowedTypes={ [ 'image' ] }
						accept="image/*"
					/>
				</div>
			) }
		</>
	);
}
