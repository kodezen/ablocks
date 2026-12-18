import React from 'react';
import classNames from 'classnames';
import { RichText, useBlockProps } from '@wordpress/block-editor';
import { animationFlags } from '@Blocks/atomic-shared/animations';
import { blockStyleClass } from '@Blocks/atomic-shared/hash';

/**
 * Atomic save: one semantic tag, no wrapper div. Only when a block-level link is
 * set does the tag get wrapped in an <a> (progressive — single tag otherwise).
 * @param root0
 * @param root0.attributes
 */
export default function Save( { attributes } ) {
	const {
		block_id,
		tag,
		content,
		globalClasses = [],
		htmlId,
		link = {},
		animations = [],
	} = attributes;
	const Tag = tag || 'p';
	const flags = animationFlags( animations );

	// The content-hashed shared style class; PHP emits the matching rule.
	const sClass = blockStyleClass( attributes );

	const blockProps = useBlockProps.save( {
		className: classNames(
			`ablocks-block-${ block_id }`,
			'ablocks-atomic-text',
			sClass || undefined,
			// Scroll-in elements are hidden until observed; the marker class both
			// scopes the hidden rule and is the view.js observer target.
			{ 'ablocks-anim-scroll': flags.scroll },
			...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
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

	const el = (
		<RichText.Content { ...blockProps } tagName={ Tag } value={ content } />
	);

	if ( link?.url ) {
		const rel = link.noFollow
			? 'nofollow noopener noreferrer'
			: link.newTab
			? 'noopener noreferrer'
			: undefined;
		return (
			<a
				href={ link.url }
				target={ link.newTab ? '_blank' : undefined }
				rel={ rel }
				className="ablocks-atomic-text__link"
			>
				{ el }
			</a>
		);
	}

	return el;
}
