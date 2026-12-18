import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import metadata from './block.json';
import { plugin_root_url } from '@Utils/helper';
import { isEnabledBlock } from '@Utils/helper';
import { __ } from '@wordpress/i18n';
if ( isEnabledBlock( metadata.name, '', 'easy_content_manager' ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Bookmark Button', 'ablocks' ),
		attributes: metadata.attributes,
		icon: (
			<img
				className="ablocks-img-icon"
				src={ plugin_root_url + 'assets/images/ecm-Icon.svg' }
				alt="logo"
			/>
		),
		edit: Edit,
		save: () => {
			return null;
		},
	} );
}
