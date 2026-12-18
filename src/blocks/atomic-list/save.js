import React from 'react';
import classNames from 'classnames';
import { useBlockProps, RichText } from '@wordpress/block-editor';
import { animationFlags } from '@Blocks/atomic-shared/animations';
import { styleClass } from '@Blocks/atomic-shared/hash';
import { listClasses, itemMarker, hasContent } from './classes';

const BLOCK_CLASS = 'ablocks-atomic-list';

/**
 * One `<ul>` / `<ol>` with an `<li>` per item that has text — no wrappers.
 * Empty items only exist in the editor, where they show the placeholder. A custom marker
 * travels on the item as `data-marker` and is drawn by CSS (style.css).
 *
 * @param {Object} root0            Props.
 * @param {Object} root0.attributes Block attributes.
 * @return {JSX.Element} Saved markup.
 */
export default function Save( { attributes } ) {
	const {
		block_id,
		listType,
		start,
		reversed,
		items = [],
		globalClasses = [],
		htmlId,
		animations = [],
		styles = {},
		alignment = {},
	} = attributes;
	const Tag = listType === 'ol' ? 'ol' : 'ul';
	const flags = animationFlags( animations );
	const sClass = styleClass( styles, alignment );

	const blockProps = useBlockProps.save( {
		className: classNames(
			`ablocks-block-${ block_id }`,
			BLOCK_CLASS,
			listClasses( attributes ),
			sClass || undefined,
			{ 'ablocks-anim-scroll': flags.scroll },
			...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
		),
		id: htmlId || undefined,
		start: Tag === 'ol' && start !== 1 ? start : undefined,
		reversed: Tag === 'ol' && reversed ? true : undefined,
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
			{ items.filter( hasContent ).map( ( item, index ) => (
				<RichText.Content
					key={ index }
					tagName="li"
					value={ item.content || '' }
					data-marker={ itemMarker( attributes, item ) }
				/>
			) ) }
		</Tag>
	);
}
