import { registerPlugin } from '@wordpress/plugins';
import BreakpointSwitcher from '@Components/breakpoint-switcher';

// Mounts the global responsive breakpoint switcher (floating bar + manage
// modal) into the block editor.
registerPlugin( 'ablocks-breakpoint-switcher', {
	render: BreakpointSwitcher,
} );
