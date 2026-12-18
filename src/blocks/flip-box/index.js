import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import Save from './save';
import metadata from './block.json';
import { isEnabledBlock } from '@Utils/helper';
if ( isEnabledBlock( metadata.name ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Flip Box', 'ablocks' ),
		icon: (
			<span className="ablocks-icon ablocks-icon--block-flipbox"></span>
		),
		attributes: metadata.attributes,
		edit: Edit,
		save: Save,
	} );
}
