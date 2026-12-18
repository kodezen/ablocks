import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import Save from './save';
import metadata from './block.json';
import { isEnabledBlock } from '@Utils/helper';
import deprecatedSave from './deprecated/save';
import deprecatedMetadata from './deprecated/block.json';
import { __ } from '@wordpress/i18n';
import deprecatedSaveV2 from './deprecated/v2/save';
import { unwrapWrapperClones } from './deprecated/v2/helper';
if (isEnabledBlock(metadata.name, metadata.parent[0])) {
	registerBlockType(metadata.name, {
		title: __( 'Advance list item', 'ablocks' ),
		attributes: metadata.attributes,
		icon: <span className="ablocks-icon ablocks-icon--block-list"></span>,
		edit: Edit,
		save: Save,
		deprecated: [
			{
				attributes: metadata.attributes,
				save: deprecatedSaveV2,
				migrate: (attributes) => ({
					...attributes,
					advanceListItemText: unwrapWrapperClones(
						attributes.advanceListItemText
					),
				}),
			},
			{
				attributes: deprecatedMetadata.attributes,
				save: deprecatedSave,
			},
		],
	});
}
