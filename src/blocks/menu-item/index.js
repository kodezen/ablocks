import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import Save from './save';
import metadata from './block.json';
import { isEnabledBlock } from '@Utils/helper';
import { __ } from '@wordpress/i18n';
import deprecatedSave from './deprecated/save';
if ( isEnabledBlock( metadata.name, metadata.parent[ 0 ] ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Menu Item', 'ablocks' ),
		attributes: metadata.attributes,
		edit: Edit,
		save: Save,
		deprecated: [
			{
				attributes: metadata.attributes,
				save: deprecatedSave,
			},
		],
		icon: <span className="ablocks-icon ablocks-icon--menu"></span>,
	} );
}
