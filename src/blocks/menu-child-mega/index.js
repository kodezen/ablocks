import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import Save from './save';
import metadata from './block.json';
import { isEnabledBlock } from '@Utils/helper';
import { __ } from '@wordpress/i18n';
if ( isEnabledBlock( metadata.name, 'ablocks/menu' ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Mega Menu', 'ablocks' ),
		attributes: metadata.attributes,
		edit: Edit,
		save: Save,
		icon: <span className="ablocks-icon ablocks-icon--megamenu"></span>,
	} );
}
