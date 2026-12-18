import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import Save from './save';
import metadata from './block.json';
import { isEnabledBlock } from '@Utils/helper';
import deprecatedSave from './deprecated/save';
import deprecatedSaveV2 from './deprecated/save-v2';
import deprecatedMetadata from './deprecated/block.json';
import { __ } from '@wordpress/i18n';
if ( isEnabledBlock( metadata.name ) ) {
	registerBlockType( metadata.name, {
		title: __( 'List', 'ablocks' ),
		attributes: metadata.attributes,
		edit: Edit,
		save: Save,
		deprecated: [
			{
				attributes: metadata.attributes,
				save: deprecatedSaveV2,
			},
			{
				attributes: deprecatedMetadata.attributes,
				save: deprecatedSave,
			},
		],
		icon: <span className="ablocks-icon ablocks-icon--block-list"></span>,
	} );
}
