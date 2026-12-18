import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import metadata from './block.json';
import './styles.scss';

import { isEnabledBlock } from '@Utils/helper';
import { __ } from '@wordpress/i18n';
if ( isEnabledBlock( metadata.name ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Map', 'ablocks' ),
		attributes: metadata.attributes,
		edit: Edit,
		save: () => {
			return null;
		},
		icon: <span className="ablocks-icon ablocks-icon--map"></span>,
	} );
}
