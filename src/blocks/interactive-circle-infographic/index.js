import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import Save from './save';
import metadata from './block.json';
import { isEnabledBlock } from '@Utils/helper';
import { __ } from '@wordpress/i18n';


if ( isEnabledBlock( metadata.name ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Infographic Block', 'ablocks' ),
		attributes: metadata.attributes,
		icon: <span class="ablocks-icon ablocks-icon--interactive-circle"></span>,
		edit: Edit,
		save: Save,

	} );
}
