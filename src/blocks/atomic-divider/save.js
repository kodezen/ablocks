import React from 'react';
import classNames from 'classnames';
import { useBlockProps } from '@wordpress/block-editor';
import { animationFlags } from '@Blocks/atomic-shared/animations';
import { styleClass } from '@Blocks/atomic-shared/hash';

const BLOCK_CLASS = 'ablocks-atomic-divider';

/**
 * A single semantic `<hr>`, no wrapper.
 *
 * @param {Object} root0            Props.
 * @param {Object} root0.attributes Block attributes.
 * @return {JSX.Element} Saved markup.
 */
export default function Save( { attributes } ) {
	const {
		block_id,
		decorative,
		globalClasses = [],
		htmlId,
		animations = [],
		styles = {},
		alignment = {},
	} = attributes;
	const flags = animationFlags( animations );
	const sClass = styleClass( styles, alignment );

	const blockProps = useBlockProps.save( {
		className: classNames(
			`ablocks-block-${ block_id }`,
			BLOCK_CLASS,
			sClass || undefined,
			{ 'ablocks-anim-scroll': flags.scroll },
			...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
		),
		id: htmlId || undefined,
		'aria-hidden': decorative ? 'true' : undefined,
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

	return <hr { ...blockProps } />;
}
