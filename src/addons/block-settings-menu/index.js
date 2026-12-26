import { useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import { useDispatch } from '@wordpress/data';
import { registerPlugin } from '@wordpress/plugins';
import { PluginBlockSettingsMenuItem } from '@wordpress/edit-post';
import {
	store as keyboardShortcutsStore,
	useShortcut,
} from '@wordpress/keyboard-shortcuts';
import { stylesCopyHandler, stylesPasteHandler } from './helper';
import { settings } from '@Utils/helper';
import { canCopyPasteStyle } from '@Utils/permissions';
import { ATOMIC_BLOCKS } from './atomic-styles';

const allABlocks = [
	// Atomic blocks share one style schema: styles paste across all of them.
	...ATOMIC_BLOCKS,
	'ablocks/academy-courses',
	'ablocks/container',
	'ablocks/heading',
	'ablocks/button',
	'ablocks/icon',
	'ablocks/image',
	'ablocks/image-scroll',
	'ablocks/star-ratings',
	'ablocks/divider',
	'ablocks/paragraph',
	'ablocks/spacer',
	'ablocks/video',
	'ablocks/counter',
	'ablocks/tabs',
	'ablocks/tabs-child',
	'ablocks/accordion',
	'ablocks/single-accordion',
	'ablocks/image-comparison',
	'ablocks/toggle',
	'ablocks/toggle-child',
	'ablocks/lists',
	'ablocks/lottie-animation',
	'ablocks/countdown',
	'ablocks/news-ticker',
	'ablocks/modal',
	'ablocks/social-shares',
	'ablocks/content-timeline',
	'ablocks/content-timeline-child',
	'ablocks/carousel',
	'ablocks/chart',
	'ablocks/dual-button',
	'ablocks/price-menu',
	'ablocks/price-menu-item',
	'ablocks/table',
	'ablocks/table-cell',
	'ablocks/table-row',
	'ablocks/table-of-content',
	'ablocks/map',
	'ablocks/svg-draw',
	'ablocks/menu',
	'ablocks/menu-child-mega',
	'ablocks/menu-child-sub',
	'ablocks/menu-item',
	'ablocks/info-box',
	'ablocks/filterable-cards',
	'ablocks/filterable-cards-item',
	'ablocks/advance-lists',
	'ablocks/advance-list-item',
	// Form Builder
	'ablocks/form',
	'ablocks/form-name',
	'ablocks/form-email',
	'ablocks/form-textarea',
];

const ABlocksSettingsMenuCopyPasteStyles = () => {
	const { registerShortcut } = useDispatch( keyboardShortcutsStore );

	useEffect( () => {
		registerShortcut( {
			name: 'ablocks/copy-styles',
			category: 'block',
			description: __( 'Copy Block Styles', 'ablocks' ),
			keyCombination: {
				modifier: 'primaryShift',
				character: 'c',
			},
		} );

		registerShortcut( {
			name: 'ablocks/paste-styles',
			category: 'block',
			description: __( 'Paste Block Styles', 'ablocks' ),
			keyCombination: {
				modifier: 'primaryShift',
				character: 'v',
			},
		} );
	}, [] );

	useShortcut( 'ablocks/copy-styles', ( e ) => {
		stylesCopyHandler();
		e.preventDefault();
	} );

	useShortcut( 'ablocks/paste-styles', ( e ) => {
		stylesPasteHandler();
		e.preventDefault();
	} );

	return (
		<>
			<PluginBlockSettingsMenuItem
				allowedBlocks={ allABlocks }
				icon="admin-page"
				label={ __( 'aBlocks Copy Styles', 'ablocks' ) }
				onClick={ stylesCopyHandler }
			/>
			<PluginBlockSettingsMenuItem
				allowedBlocks={ allABlocks }
				icon="admin-appearance"
				label={ __( 'aBlocks Paste Styles', 'ablocks' ) }
				onClick={ stylesPasteHandler }
			/>
		</>
	);
};
if ( settings?.enabled_block_copy_paste_style && canCopyPasteStyle() ) {
	registerPlugin( 'ablocks-block-copy-paste-styles', {
		render: ABlocksSettingsMenuCopyPasteStyles,
	} );
}
