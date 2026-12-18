import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import { isEnabledBlock } from '@Utils/helper';
import Edit from './edit';
import Save from './save';
import './style.css';
import { __ } from '@wordpress/i18n';

if ( isEnabledBlock( metadata.name ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Atomic List', 'ablocks' ),
		attributes: {
			...metadata.attributes,
			// A new list starts with three empty items. The editor shows
			// a placeholder in each; nothing is saved until they have text.
			items: {
				...metadata.attributes.items,
				default: [ 1, 2, 3 ].map( () => ( {
					content: '',
					marker: '',
				} ) ),
			},
		},
		category: metadata.category,
		icon: <span className="ablocks-icon ablocks-icon--block-list"></span>,
		edit: Edit,
		save: Save,
	} );
}
