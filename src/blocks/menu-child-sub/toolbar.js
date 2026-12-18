import { Toolbar } from '@wordpress/components';
import { BlockControls } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

export const MyToolbar = ( { handleNewBlock } ) => {
	return (
		<BlockControls group="block">
			<Toolbar>
				<button onClick={ handleNewBlock }>
					{ __( 'Add New Item', 'ablocks' ) }
				</button>
			</Toolbar>
		</BlockControls>
	);
};
