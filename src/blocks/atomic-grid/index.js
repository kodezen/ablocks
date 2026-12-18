import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import { isEnabledBlock } from '@Utils/helper';
import {
	makeContainerEdit,
	makeContainerSave,
} from '@Blocks/atomic-shared/container';
import styleHashDeprecation from '@Blocks/atomic-shared/deprecated';
import './style.css';
import { __ } from '@wordpress/i18n';

const BLOCK_CLASS = 'ablocks-atomic-grid';
const save = makeContainerSave( { blockClass: BLOCK_CLASS } );

if ( isEnabledBlock( metadata.name ) ) {
	registerBlockType( metadata.name, {
		title: __( 'Atomic Grid', 'ablocks' ),
		attributes: metadata.attributes,
		category: metadata.category,
		icon: <span className="ablocks-icon ablocks-icon--block-container"></span>,
		edit: makeContainerEdit( { blockClass: BLOCK_CLASS, layout: 'grid' } ),
		save,
		deprecated: [ styleHashDeprecation( metadata, save ) ],
	} );
}
