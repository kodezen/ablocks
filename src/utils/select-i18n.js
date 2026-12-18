import { __ } from '@wordpress/i18n';

/**
 * Translated defaults for react-select's built-in English strings
 * ("Select...", "Loading...", "No options").
 *
 * Spread it BEFORE the caller's own props so an explicit placeholder or
 * message still wins:
 *
 *   <Select { ...getSelectI18nProps() } { ...props } />
 *
 * It is a function (not a constant) so `__()` runs at render time, when the
 * locale data is guaranteed to be loaded.
 */
export const getSelectI18nProps = () => ( {
	placeholder: __( 'Select…', 'ablocks' ),
	loadingMessage: () => __( 'Loading…', 'ablocks' ),
	noOptionsMessage: () => __( 'No options', 'ablocks' ),
} );

export default getSelectI18nProps;
