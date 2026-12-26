import { permissions, is_admin_user } from '@Utils/helper';

/**
 * Editor-side permission checks.
 *
 * The site decides, per role or per user, how much of the editor somebody sees
 * — the full inspector, or the content controls with styling hidden. See
 * Settings → Roles & Permissions, and docs/ROLE-PERMISSIONS-PLAN.md.
 *
 * This layer is about keeping people out of controls they should not be
 * reaching for, not about defending against them. A user who can edit a post
 * can post any block attribute they like; nothing here changes that, exactly as
 * the design system lock in design-lock.js is honest about its own scope. The
 * server enforces which *screens* and *endpoints* somebody can reach — that is
 * the part that has to hold — and this hides controls that would only produce a
 * change they are not supposed to make.
 */

const granted = Array.isArray( permissions ) ? permissions : [];

/**
 * Whether the current user holds a capability.
 *
 * Administrators short-circuit. So does an empty permission list: that means
 * the editor data was localized without permissions (an older build, or a
 * context that does not export them), and hiding every control because a key
 * is missing would be a far worse failure than showing them.
 *
 * @param {string} capability Capability slug.
 * @return {boolean} True when the control should be available.
 */
const can = ( capability ) => {
	if ( is_admin_user || ! granted.length ) {
		return true;
	}
	return granted.includes( capability );
};

export const canUseEditor = () => can( 'ablocks_use_editor' );

/**
 * Styling controls: colours, typography, backgrounds, borders.
 *
 * Off means the Style tab collapses away and the block shows content controls
 * only — the "content only" role in every page builder that has this feature.
 */
export const canStyle = () => can( 'ablocks_edit_style' );

/**
 * Spacing, position, responsive visibility, animation.
 */
export const canAdvanced = () => can( 'ablocks_edit_advanced' );

/**
 * Custom CSS and custom attributes.
 *
 * Separate from the advanced controls on purpose: everything else there is a
 * design decision, and this one injects code into the page.
 */
export const canCustomCss = () => can( 'ablocks_edit_custom_css' );

export const canCopyPasteStyle = () => can( 'ablocks_copy_paste_style' );

/**
 * The site's responsive breakpoints. They apply to every page, so the server
 * only accepts changes from someone who can change the plugin's settings.
 */
export const canManageBreakpoints = () => can( 'ablocks_manage_settings' );

export default can;
