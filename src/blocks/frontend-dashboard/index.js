import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import metadata from './block.json';
import { plugin_root_url } from '@Utils/helper';
import { __ } from '@wordpress/i18n';

registerBlockType( metadata.name, {
	title: __( 'Frontend Dashboard', 'ablocks' ),
	attributes: metadata.attributes,
	icon: (
		<span className="ablocks-icon ablocks-icon--frontend-dashboard"></span>
	),
	edit: Edit,
	save: () => {
		return null;
	},
} );
