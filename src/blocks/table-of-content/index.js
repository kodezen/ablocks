import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import metadata from './block.json';
import { isEnabledBlock } from '@Utils/helper';
import { __ } from '@wordpress/i18n';
if ( isEnabledBlock( metadata.name ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Table Of Content', 'ablocks' ),
		attributes: metadata.attributes,
		icon: (
			<span className=" ablocks-icon ablocks-icon--table-of-content"></span>
		),
		edit: Edit,
		save: () => {
			return null;
		},
	} );
}
