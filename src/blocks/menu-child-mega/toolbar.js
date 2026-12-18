import { Toolbar } from '@wordpress/components';
import { BlockControls } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

export const MyToolbar = ( { handleNewBlock, handleMegaBlock } ) => {
	return (
		<BlockControls group="block">
			<Toolbar>
				<button onClick={ handleNewBlock }>
					{ __( 'Submenu', 'ablocks' ) }
				</button>
				<button onClick={ handleMegaBlock }>
					{ __( 'Mega Menu', 'ablocks' ) }
				</button>
			</Toolbar>
		</BlockControls>
	);
};
