import { useSelect } from '@wordpress/data';
import { RESPONSIVE_STORE } from '@Utils/responsive-device';

/**
 * The active responsive device as an attribute-key SUFFIX
 * ('' | 'Tablet' | 'Mobile' | 'Bp<Custom>'). A non-Desktop native device from
 * WP's own preview switcher wins; otherwise the shared custom-device selection.
 * Returns the suffix (Desktop -> '') so existing controls keep working unchanged.
 */
const GetDeviceType = () => {
	const { wpDevice, customDevice, devices } = useSelect( ( select ) => {
		return {
			wpDevice:
				select( 'core/edit-post' )?.__experimentalGetPreviewDeviceType() ||
				'Desktop',
			customDevice: select( RESPONSIVE_STORE )?.getCustomDevice() || null,
			devices: select( RESPONSIVE_STORE )?.getDevices() || [],
		};
	}, [] );

	const activeId =
		wpDevice !== 'Desktop' ? wpDevice : customDevice || 'Desktop';
	const device = devices.find( ( d ) => d.id === activeId );
	return device ? device.suffix : activeId === 'Desktop' ? '' : activeId;
};
export default GetDeviceType;
