import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import metadata from './block.json';
import { isEnabledBlock, plugin_root_url } from '@Utils/helper';
import { __ } from '@wordpress/i18n';
if ( isEnabledBlock( metadata.name ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Dynamic Text', 'ablocks' ),
		attributes: metadata.attributes,
		icon: <span className="ablocks-icon ablocks-icon--dynamic-text"></span>,
		edit: Edit,
		save: () => {
			return null;
		},
	} );
}
