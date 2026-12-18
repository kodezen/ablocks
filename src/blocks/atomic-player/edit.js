/**
 * Atomic Player edit.
 *
 * One video element — a YouTube link or a self-hosted file, the two players the
 * Elementor comparison lists, merged into one block as it suggests. The box is
 * the styled element; the media fills it. Playback options are plain
 * attributes (they change markup); the media fit and play-icon colour are
 * block props (see atomic-shared/block-props.js), so they are responsive and
 * state-aware like the shared style props.
 */
import React, { useState, useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import {
	useBlockProps,
	BlockControls,
	MediaPlaceholder,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	ToggleControl,
	SelectControl,
	ToolbarGroup,
	ToolbarButton,
	Placeholder,
	Button,
	Notice,
	SandBox,
} from '@wordpress/components';
import { escapeAttribute } from '@wordpress/escape-html';
import useAtomic from '@Blocks/atomic-shared/useAtomic';
import MediaField from '@Blocks/atomic-shared/media-field';
import {
	AtomicInspector,
	BorderPanel,
	ColorField,
	SelectField,
	SizePanel,
	SpacingPanel,
	buildPreviewCss,
} from '@Blocks/atomic-shared/inspector';
import {
	ownProps,
	buildBlockPropsCss,
} from '@Blocks/atomic-shared/block-props';
import AtomicQuickActions, {
	useQuickActions,
} from '@Blocks/atomic-shared/quick-actions';
import { youtubeId, youtubeEmbedUrl, youtubeThumb, videoSrc } from './utils';
import { YT_ALLOW } from './save';
import '@Blocks/atomic-shared/editor.scss';

const BLOCK_CLASS = 'ablocks-atomic-player';

export const MEDIA_FITS = [ 'contain', 'cover', 'fill' ];

// Inside the editor preview's SandBox document: the embed fills it.
const SANDBOX_CSS =
	'html,body,body>div{margin:0;height:100%;overflow:hidden;background:#000}' +
	'iframe{display:block;width:100%;height:100%;border:0}';

const FITS = [
	{ label: __( 'Default (contain)', 'ablocks' ), value: '' },
	{ label: __( 'Contain', 'ablocks' ), value: 'contain' },
	{ label: __( 'Cover', 'ablocks' ), value: 'cover' },
	{ label: __( 'Fill', 'ablocks' ), value: 'fill' },
];

/**
 * Editor mirror of Block::extra_css().
 *
 * @param {Object} props Merged bucket props.
 * @return {Object} Selector suffix => declarations.
 */
export const emitPlayerProps = ( props ) => ( {
	' .ablocks-atomic-player__media': MEDIA_FITS.includes( props.mediaFit )
		? `object-fit:${ props.mediaFit };`
		: '',
	' .ablocks-atomic-player__play': props.playIconColor
		? `background-color:${ props.playIconColor };`
		: '',
} );

const toSeconds = ( v ) => {
	const n = parseInt( v, 10 );
	return Number.isFinite( n ) && n > 0 ? n : 0;
};

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	name,
	isSelected,
} ) {
	const {
		block_id,
		source,
		youtubeUrl,
		videoUrl,
		videoId,
		posterUrl,
		posterId,
		title,
		autoplay,
		muted,
		loop,
		controls,
		playsInline,
		preload,
		startTime,
		endTime,
		privacyMode,
		lazyLoad,
		relatedSameChannel,
		captions,
		noDownload,
		globalClasses = [],
	} = attributes;
	const isYoutube = source !== 'selfhosted';
	const ytId = youtubeId( youtubeUrl );
	const ytInvalid =
		isYoutube && !! String( youtubeUrl || '' ).trim() && ! ytId;
	const hasMedia = isYoutube ? !! ytId : !! videoUrl;

	const atomic = useAtomic( { attributes, setAttributes, clientId } );
	const own = ownProps( atomic );
	const { blockProps: quickProps, quickActions } = useQuickActions( {
		clientId,
		name,
		isSelected,
	} );

	// The canvas shows the poster until the author presses play, so the
	// iframe never swallows the clicks that select the block. Reset whenever
	// the video or its options change, or the block is deselected.
	const [ playing, setPlaying ] = useState( false );
	const [ urlDraft, setUrlDraft ] = useState( '' );
	useEffect( () => {
		if ( ! isSelected ) {
			setPlaying( false );
		}
	}, [ isSelected ] );
	useEffect( () => setPlaying( false ), [ youtubeUrl, source ] );

	const previewCss =
		buildPreviewCss( { atomic, attributes, blockClass: BLOCK_CLASS } ) +
		buildBlockPropsCss( {
			atomic,
			attributes,
			blockClass: BLOCK_CLASS,
			emit: emitPlayerProps,
		} );

	const blockProps = useBlockProps( {
		...quickProps,
		className: classNames(
			`ablocks-block-${ block_id }`,
			BLOCK_CLASS,
			`${ BLOCK_CLASS }--${ isYoutube ? 'youtube' : 'selfhosted' }`,
			{ [ `${ BLOCK_CLASS }--empty` ]: ! hasMedia },
			'ablocks-in-view',
			'ablocks-anim-active',
			...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
		),
	} );

	const onSelectVideo = ( media ) =>
		setAttributes( {
			videoUrl: media?.url || '',
			videoId: media?.id || 0,
			title: title || media?.title || '',
		} );

	const sourceControl = (
		<SelectControl
			label={ __( 'Source', 'ablocks' ) }
			value={ isYoutube ? 'youtube' : 'selfhosted' }
			options={ [
				{ label: __( 'YouTube', 'ablocks' ), value: 'youtube' },
				{ label: __( 'Self-hosted', 'ablocks' ), value: 'selfhosted' },
			] }
			onChange={ ( v ) => setAttributes( { source: v } ) }
			__nextHasNoMarginBottom
		/>
	);

	const general = (
		<>
			<PanelBody title={ __( 'Content', 'ablocks' ) }>
				{ sourceControl }
				{ isYoutube ? (
					<>
						<TextControl
							label={ __( 'YouTube URL', 'ablocks' ) }
							value={ youtubeUrl || '' }
							onChange={ ( v ) =>
								setAttributes( { youtubeUrl: v } )
							}
							placeholder="https://www.youtube.com/watch?v=…"
							__nextHasNoMarginBottom
						/>
						{ ytInvalid && (
							<p className="ablocks-field-hint">
								{ __(
									'This is not a YouTube video link.',
									'ablocks'
								) }
							</p>
						) }
					</>
				) : (
					<>
						<MediaField
							url={ videoUrl }
							id={ videoId }
							allowedTypes={ [ 'video' ] }
							onSelect={ onSelectVideo }
							onRemove={ () =>
								setAttributes( { videoUrl: '', videoId: 0 } )
							}
						/>
						<TextControl
							label={ __( 'Video URL', 'ablocks' ) }
							value={ videoUrl || '' }
							onChange={ ( v ) =>
								setAttributes( { videoUrl: v, videoId: 0 } )
							}
							placeholder="https://…/video.mp4"
							__nextHasNoMarginBottom
						/>
					</>
				) }
				<TextControl
					type="number"
					min={ 0 }
					label={ __( 'Start time', 'ablocks' ) }
					value={ startTime || '' }
					onChange={ ( v ) =>
						setAttributes( { startTime: toSeconds( v ) } )
					}
					help={ __( 'In seconds.', 'ablocks' ) }
					__nextHasNoMarginBottom
				/>
				<TextControl
					type="number"
					min={ 0 }
					label={ __( 'End time', 'ablocks' ) }
					value={ endTime || '' }
					onChange={ ( v ) =>
						setAttributes( { endTime: toSeconds( v ) } )
					}
					help={
						endTime && endTime <= ( startTime || 0 )
							? __(
									'The end time must come after the start time; it is ignored until it does.',
									'ablocks'
							  )
							: __( 'In seconds.', 'ablocks' )
					}
					__nextHasNoMarginBottom
				/>
				<ToggleControl
					label={ __( 'Autoplay', 'ablocks' ) }
					checked={ !! autoplay }
					onChange={ ( v ) => setAttributes( { autoplay: v } ) }
					__nextHasNoMarginBottom
				/>
				{ /* Autoplay always plays muted (see utils.js and save.js), so
				     the toggle shows that instead of a choice that does nothing.
				     `muted` itself is kept for when Autoplay is turned off. */ }
				<ToggleControl
					label={ __( 'Mute', 'ablocks' ) }
					help={
						autoplay
							? __(
									'Always on while Autoplay is on: browsers only autoplay muted video.',
									'ablocks'
							  )
							: undefined
					}
					checked={ !! ( muted || autoplay ) }
					disabled={ !! autoplay }
					onChange={ ( v ) => setAttributes( { muted: v } ) }
					__nextHasNoMarginBottom
				/>
				<ToggleControl
					label={ __( 'Loop', 'ablocks' ) }
					checked={ !! loop }
					onChange={ ( v ) => setAttributes( { loop: v } ) }
					__nextHasNoMarginBottom
				/>
				{ isYoutube && (
					<ToggleControl
						label={ __( 'Lazy load', 'ablocks' ) }
						help={ __(
							'Shows the thumbnail and loads YouTube only when the visitor presses play. Ignored while Autoplay is on.',
							'ablocks'
						) }
						checked={ !! lazyLoad }
						onChange={ ( v ) => setAttributes( { lazyLoad: v } ) }
						__nextHasNoMarginBottom
					/>
				) }
				<ToggleControl
					label={ __( 'Player controls', 'ablocks' ) }
					checked={ !! controls }
					onChange={ ( v ) => setAttributes( { controls: v } ) }
					__nextHasNoMarginBottom
				/>
				{ isYoutube ? (
					<>
						<ToggleControl
							label={ __( 'Captions', 'ablocks' ) }
							help={ __(
								'Turns captions on by default when the video has them.',
								'ablocks'
							) }
							checked={ !! captions }
							onChange={ ( v ) =>
								setAttributes( { captions: v } )
							}
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Privacy mode', 'ablocks' ) }
							help={ __(
								'Plays from youtube-nocookie.com, which sets no cookies until the video plays.',
								'ablocks'
							) }
							checked={ !! privacyMode }
							onChange={ ( v ) =>
								setAttributes( { privacyMode: v } )
							}
							__nextHasNoMarginBottom
						/>
						{ /* YouTube no longer lets embeds hide suggestions
						     (rel=0 only limits them to the video's channel),
						     so "off" here keeps the existing attribute. */ }
						<ToggleControl
							label={ __( 'Related videos', 'ablocks' ) }
							help={
								relatedSameChannel
									? __(
											'Suggestions come from this video’s channel only.',
											'ablocks'
									  )
									: __(
											'Suggestions can come from any channel.',
											'ablocks'
									  )
							}
							checked={ ! relatedSameChannel }
							onChange={ ( v ) =>
								setAttributes( { relatedSameChannel: ! v } )
							}
							__nextHasNoMarginBottom
						/>
					</>
				) : (
					<>
						<ToggleControl
							label={ __( 'Play inline on mobile', 'ablocks' ) }
							checked={ !! playsInline }
							onChange={ ( v ) =>
								setAttributes( { playsInline: v } )
							}
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Hide download button', 'ablocks' ) }
							checked={ !! noDownload }
							onChange={ ( v ) =>
								setAttributes( { noDownload: v } )
							}
							__nextHasNoMarginBottom
						/>
						<SelectControl
							label={ __( 'Preload', 'ablocks' ) }
							value={ preload || 'metadata' }
							options={ [
								{
									label: __( 'Metadata', 'ablocks' ),
									value: 'metadata',
								},
								{
									label: __( 'Auto', 'ablocks' ),
									value: 'auto',
								},
								{
									label: __( 'None', 'ablocks' ),
									value: 'none',
								},
							] }
							onChange={ ( v ) =>
								setAttributes( { preload: v } )
							}
							__nextHasNoMarginBottom
						/>
					</>
				) }
			</PanelBody>
			<PanelBody
				title={ __( 'Player', 'ablocks' ) }
				initialOpen={ false }
			>
				<p className="ablocks-field-hint">
					{ isYoutube
						? __(
								'Thumbnail (replaces the YouTube poster)',
								'ablocks'
						  )
						: __( 'Poster image', 'ablocks' ) }
				</p>
				<MediaField
					url={ posterUrl }
					id={ posterId }
					onSelect={ ( media ) =>
						setAttributes( {
							posterUrl: media?.url || '',
							posterId: media?.id || 0,
						} )
					}
					onRemove={ () =>
						setAttributes( { posterUrl: '', posterId: 0 } )
					}
				/>
				<SelectField
					atomic={ own.view }
					label={ __( 'Video fit', 'ablocks' ) }
					base="mediaFit"
					options={ FITS }
				/>
				{ isYoutube && (
					<ColorField
						atomic={ own.view }
						label={ __( 'Play icon background', 'ablocks' ) }
						base="playIconColor"
					/>
				) }
			</PanelBody>
			<PanelBody
				title={ __( 'Settings', 'ablocks' ) }
				initialOpen={ false }
			>
				<TextControl
					label={ __( 'Title', 'ablocks' ) }
					value={ title || '' }
					onChange={ ( v ) => setAttributes( { title: v } ) }
					help={ __(
						'Names the player for screen readers.',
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
		</>
	);

	const style = (
		<>
			<SizePanel atomic={ atomic } />
			<BorderPanel atomic={ atomic } />
			<SpacingPanel atomic={ atomic } />
		</>
	);

	let body;
	if ( ! hasMedia ) {
		body = isYoutube ? (
			<Placeholder
				icon="video-alt3"
				label={ __( 'Atomic Player', 'ablocks' ) }
				instructions={
					ytInvalid
						? __(
								'That link is not a YouTube video. Paste a link such as https://youtu.be/…',
								'ablocks'
						  )
						: __(
								'Paste a YouTube link, or switch to a self-hosted video.',
								'ablocks'
						  )
				}
			>
				<form
					className="ablocks-atomic-player__form"
					onSubmit={ ( e ) => {
						e.preventDefault();
						setAttributes( { youtubeUrl: urlDraft.trim() } );
					} }
				>
					<input
						type="url"
						className="components-placeholder__input"
						aria-label={ __( 'YouTube URL', 'ablocks' ) }
						placeholder="https://www.youtube.com/watch?v=…"
						value={ urlDraft }
						onChange={ ( e ) => setUrlDraft( e.target.value ) }
					/>
					<Button variant="primary" type="submit">
						{ __( 'Embed', 'ablocks' ) }
					</Button>
					<Button
						variant="link"
						onClick={ () =>
							setAttributes( { source: 'selfhosted' } )
						}
					>
						{ __( 'Use a self-hosted video', 'ablocks' ) }
					</Button>
				</form>
			</Placeholder>
		) : (
			<MediaPlaceholder
				icon="format-video"
				labels={ { title: __( 'Atomic Player', 'ablocks' ) } }
				onSelect={ onSelectVideo }
				onSelectURL={ ( url ) =>
					setAttributes( { videoUrl: url, videoId: 0 } )
				}
				allowedTypes={ [ 'video' ] }
				accept="video/*"
			>
				<Button
					variant="link"
					onClick={ () => setAttributes( { source: 'youtube' } ) }
				>
					{ __( 'Use a YouTube link', 'ablocks' ) }
				</Button>
			</MediaPlaceholder>
		);
	} else if ( isYoutube && playing ) {
		// The editor canvas is a blob: document, which sends no Referer, and
		// YouTube refuses such embeds (Error 153). A same-origin SandBox writes
		// its own document, which takes the admin page's URL — core/embed's
		// approach (allowSameOrigin; older WordPress always worked this way).
		const ytTitle = escapeAttribute( title || 'YouTube video' );
		body = (
			<div
				className={ `${ BLOCK_CLASS }__media ${ BLOCK_CLASS }__sandbox` }
			>
				<SandBox
					// Remount on a Mute change: the embed reads it only on
					// load, and the URL may not change (Autoplay forces mute).
					key={ muted ? 'muted' : 'sound' }
					title={ title || 'YouTube video' }
					html={ `<iframe src="${ escapeAttribute(
						youtubeEmbedUrl( attributes, true )
					) }" title="${ ytTitle }" allow="${ YT_ALLOW }" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>` }
					styles={ [ SANDBOX_CSS ] }
					allowSameOrigin
				/>
			</div>
		);
	} else if ( isYoutube ) {
		body = (
			<button
				type="button"
				className={ `${ BLOCK_CLASS }__facade` }
				aria-label={ __( 'Play video', 'ablocks' ) }
				onClick={ () => isSelected && setPlaying( true ) }
			>
				<img
					className={ `${ BLOCK_CLASS }__poster` }
					src={ posterUrl || youtubeThumb( ytId ) }
					alt=""
				/>
				<span
					className={ `${ BLOCK_CLASS }__play` }
					aria-hidden="true"
				/>
			</button>
		);
	} else {
		body = (
			<video
				className={ `${ BLOCK_CLASS }__media` }
				src={ videoSrc( attributes ) }
				poster={ posterUrl || undefined }
				controls={ !! controls || isSelected }
				muted={ !! ( muted || autoplay ) }
				loop={ !! loop }
				playsInline
				preload={ preload || 'metadata' }
			/>
		);
	}

	return (
		<>
			{ hasMedia && ! isYoutube && (
				<BlockControls>
					<ToolbarGroup>
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ onSelectVideo }
								allowedTypes={ [ 'video' ] }
								value={ videoId }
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
				general={ general }
				style={ style }
			/>
			<style>{ previewCss }</style>
			<AtomicQuickActions { ...quickActions } />
			<div { ...blockProps }>
				{ body }
				{ hasMedia && isYoutube && autoplay && ! playing && (
					<Notice
						status="info"
						isDismissible={ false }
						className={ `${ BLOCK_CLASS }__notice` }
					>
						{ __(
							'Autoplays muted on the published page.',
							'ablocks'
						) }
					</Notice>
				) }
			</div>
		</>
	);
}
