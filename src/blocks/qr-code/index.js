import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import Save from './save';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';

registerBlockType( metadata.name, {
	title: __( 'QR Code', 'ablocks' ),
	attributes: metadata.attributes,
	icon: <span className="ablocks-icon ablocks-icon--qr-code"></span>,
	edit: Edit,
	save: Save,
} );
