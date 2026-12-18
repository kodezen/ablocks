import React from 'react';
import classNames from 'classnames';
import { useBlockProps } from '@wordpress/block-editor';
import { animationFlags } from '@Blocks/atomic-shared/animations';
import { styleClass } from '@Blocks/atomic-shared/hash';
import { youtubeId, youtubeEmbedUrl, youtubeThumb, videoSrc } from './utils';

const BLOCK_CLASS = 'ablocks-atomic-player';

export const YT_ALLOW =
	'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';

/**
 * The player box, holding one of:
 * - a YouTube facade — the poster frame and a play button; view.js swaps in
 *   the real embed on click, so no YouTube script loads until it is wanted;
 * - a YouTube iframe, when click-to-load is off or the video autoplays;
 * - a native `<video>` for a self-hosted file.
 *
 * @param {Object} root0            Props.
 * @param {Object} root0.attributes Block attributes.
 * @return {JSX.Element|null} Saved markup.
 */
export default function Save( { attributes } ) {
	const {
		block_id,
		source,
		posterUrl,
		title,
		autoplay,
		muted,
		loop,
		controls,
		playsInline,
		preload,
		lazyLoad,
		noDownload,
		globalClasses = [],
		htmlId,
		animations = [],
		styles = {},
		alignment = {},
	} = attributes;

	const isYoutube = source !== 'selfhosted';
	const id = isYoutube ? youtubeId( attributes.youtubeUrl ) : '';
	const src = isYoutube ? '' : videoSrc( attributes );
	if ( isYoutube ? ! id : ! src ) {
		return null;
	}

	const flags = animationFlags( animations );
	const sClass = styleClass( styles, alignment );
	const label = title || ( isYoutube ? 'YouTube video' : 'Video' );

	const blockProps = useBlockProps.save( {
		className: classNames(
			`ablocks-block-${ block_id }`,
			BLOCK_CLASS,
			`${ BLOCK_CLASS }--${ isYoutube ? 'youtube' : 'selfhosted' }`,
			sClass || undefined,
			{ 'ablocks-anim-scroll': flags.scroll },
			...globalClasses.map( ( cls ) => `ablocks-gc-${ cls }` )
		),
		id: htmlId || undefined,
		'data-ablocks-scroll': flags.scroll ? '1' : undefined,
		'data-ablocks-click': flags.click ? '1' : undefined,
		'data-ablocks-scrollon': flags.scrollOn ? '1' : undefined,
		'data-ablocks-scroll-start': flags.scrollOn
			? String( flags.scrollStart )
			: undefined,
		'data-ablocks-scroll-end': flags.scrollOn
			? String( flags.scrollEnd )
			: undefined,
	} );

	if ( ! isYoutube ) {
		return (
			<div { ...blockProps }>
				<video
					className={ `${ BLOCK_CLASS }__media` }
					src={ src }
					poster={ posterUrl || undefined }
					title={ title || undefined }
					controls={ !! controls }
					autoPlay={ !! autoplay }
					muted={ !! ( muted || autoplay ) }
					loop={ !! loop }
					playsInline={ !! playsInline }
					preload={ preload || 'metadata' }
					controlsList={ noDownload ? 'nodownload' : undefined }
				/>
			</div>
		);
	}

	if ( lazyLoad && ! autoplay ) {
		return (
			<div { ...blockProps }>
				<button
					type="button"
					className={ `${ BLOCK_CLASS }__facade` }
					data-src={ youtubeEmbedUrl( attributes, true ) }
					data-title={ label }
					aria-label={ label }
				>
					<img
						className={ `${ BLOCK_CLASS }__poster` }
						src={ posterUrl || youtubeThumb( id ) }
						alt=""
						loading="lazy"
						decoding="async"
					/>
					<span
						className={ `${ BLOCK_CLASS }__play` }
						aria-hidden="true"
					/>
				</button>
			</div>
		);
	}

	return (
		<div { ...blockProps }>
			<iframe
				className={ `${ BLOCK_CLASS }__media` }
				src={ youtubeEmbedUrl( attributes, !! autoplay ) }
				title={ label }
				allow={ YT_ALLOW }
				allowFullScreen
				loading={ autoplay ? undefined : 'lazy' }
				referrerPolicy="strict-origin-when-cross-origin"
			/>
		</div>
	);
}
