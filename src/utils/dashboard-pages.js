/**
 * Dashboard screens contributed by another plugin.
 *
 * aBlocks Pro ships entire screens of its own — Roles & Permissions is the first
 * — and they should look and behave like the rest of the dashboard: the same
 * top bar, the same admin menu, the same notifications. So rather than mounting
 * a second React app on its own admin page, Pro registers a component here and
 * the dashboard router renders it in place, inside the tree that already has
 * all of that.
 *
 * The registry lives on `window` on purpose. Pro's bundle resolves this module
 * through its own webpack alias, so it holds a separate copy of it; a
 * module-scoped object would leave each copy talking to itself.
 *
 * Registered components are rendered with a `notify( message, type )` prop, so
 * Pro can raise a dashboard notification without reaching into a Redux store
 * that only exists inside this bundle.
 */

const registry = () => {
	if ( ! window.ABlocksDashboardPages ) {
		window.ABlocksDashboardPages = {};
	}
	return window.ABlocksDashboardPages;
};

/**
 * Claim an admin page slug.
 *
 * @param {string}   slug      Admin page slug, e.g. 'ablocks-permissions'.
 * @param {Function} component Component to render for it.
 */
export const registerDashboardPage = ( slug, component ) => {
	registry()[ slug ] = component;
};

/**
 * @param {string} slug Admin page slug.
 * @return {Function|null} The registered component, if there is one.
 */
export const getDashboardPage = ( slug ) => registry()[ slug ] || null;
