import React from 'react';
import classNames from 'classnames';
import { RichText, useBlockProps } from '@wordpress/block-editor';
import { animationFlags } from '@Blocks/atomic-shared/animations';
import { styleClass } from '@Blocks/atomic-shared/hash';

const BLOCK_CLASS = 'ablocks-atomic-button';

/**
 * One element, no wrapper: an `<a>` when a URL is set, else a `<button>`.
 *
 * @param {Object} root0            Props.
 * @param {Object} root0.attributes Block attributes.
 * @return {JSX.Element} Saved markup.
 */
export default function Save( { attributes } ) {
	const {
		block_id,
		text,
		ariaLabel,
		link = {},
		globalClasses = [],
		htmlId,
		animations = [],
		styles = {},
		alignment = {},
	} = attributes;
	const flags = animationFlags( animations );
	const sClass = styleClass( styles, alignment );
	const isLink = !! link?.url;
	const Tag = isLink ? 'a' : 'button';

	// A new tab needs noopener/noreferrer; nofollow is additive on top.
	const relParts = [];
	if ( link?.noFollow ) {
		relParts.push( 'nofollow' );
	}
	if ( link?.newTab ) {
		relParts.push( 'noopener', 'noreferrer' );
	}

	const blockProps = useBlockProps.save( {
		className: classNames(
			`ablocks-block-${ block_id }`,
			BLOCK_CLASS,
			sClass || undefined,
			{ 'ablocks-anim-scroll': flags.scroll },
			...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
		),
		id: htmlId || undefined,
		href: isLink ? link.url : undefined,
		target: isLink && link.newTab ? '_blank' : undefined,
		rel: isLink && relParts.length ? relParts.join( ' ' ) : undefined,
		type: isLink ? undefined : 'button',
		'aria-label': ariaLabel || undefined,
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

	return (
		<Tag { ...blockProps }>
			<RichText.Content
				tagName="span"
				className="ablocks-atomic-button__text"
				value={ text }
			/>
		</Tag>
	);
}
