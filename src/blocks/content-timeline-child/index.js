import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import Save from './save';
import metadata from './block.json';
import deprecatedSave from './deprecated/save';
import deprecatedMetadata from './deprecated/block.json';
import { isEnabledBlock } from '@Utils/helper';
import { __ } from '@wordpress/i18n';

// Content saved before the icon path / viewBox moved into the block comment
// only has them in the markup: read them from the item's <svg> as before. The
// markup itself is unchanged, so the current save() validates it and the
// values are carried over on the next save.
const sourcedIconAttributes = {
	...metadata.attributes,
	iconSvgPath: {
		...metadata.attributes.iconSvgPath,
		source: 'attribute',
		selector: 'svg.ablocks-svg-icon path',
		attribute: 'd',
	},
	iconSvgViewBox: {
		...metadata.attributes.iconSvgViewBox,
		source: 'attribute',
		selector: 'svg.ablocks-svg-icon',
		attribute: 'viewBox',
	},
};

if ( isEnabledBlock( metadata.name, metadata.parent[ 0 ] ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Content Timeline Child', 'ablocks' ),
		icon: (
			<span className="ablocks-icon ablocks-icon--block-timeline-child"></span>
		),
		attributes: metadata.attributes,
		edit: Edit,
		save: Save,
		deprecated: [
			{
				// A deprecation does not inherit these from the block type.
				apiVersion: metadata.apiVersion,
				supports: metadata.supports,
				attributes: sourcedIconAttributes,
				save: Save,
			},
			{
				attributes: deprecatedMetadata.attributes,
				save: deprecatedSave,
			},
		],
	} );
}
