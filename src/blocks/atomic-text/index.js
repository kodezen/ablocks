import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import Save from './save';
import styleHashDeprecation from '@Blocks/atomic-shared/deprecated';
import metadata from './block.json';
import { isEnabledBlock } from '@Utils/helper';
import './style.css';
import { __ } from '@wordpress/i18n';

if ( isEnabledBlock( metadata.name ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Atomic Text', 'ablocks' ),
		attributes: metadata.attributes,
		category: metadata.category,
		icon: (
			<span className="ablocks-icon ablocks-icon--block-paragraph"></span>
		),
		edit: Edit,
		save: Save,
		deprecated: [ styleHashDeprecation( metadata, Save ) ],
	} );
}
