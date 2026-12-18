import React from 'react';
import classNames from 'classnames';
import { useBlockProps } from '@wordpress/block-editor';
import { animationFlags } from '@Blocks/atomic-shared/animations';
import { blockStyleClass } from '@Blocks/atomic-shared/hash';

const BLOCK_CLASS = 'ablocks-atomic-svg';

export default function Save( { attributes } ) {
	const {
		block_id,
		svgCode,
		link = {},
		globalClasses = [],
		htmlId,
		animations = [],
	} = attributes;

	if ( ! svgCode ) {
		return null;
	}
	const flags = animationFlags( animations );

	// The content-hashed shared style class; PHP emits the matching rule.
	const sClass = blockStyleClass( attributes );

	const blockProps = useBlockProps.save( {
		className: classNames(
			`ablocks-block-${ block_id }`,
			BLOCK_CLASS,
			sClass || undefined,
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
		<span
			{ ...blockProps }
			dangerouslySetInnerHTML={ { __html: svgCode } }
		/>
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
				className="ablocks-atomic-svg__link"
			>
				{ el }
			</a>
		);
	}
	return el;
}
