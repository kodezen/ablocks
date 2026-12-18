// A Tabs block can sit inside a tab of another Tabs block. Its elements share
// every class with the outer block's, so a plain `{{WRAPPER}} .ablocks-block-tabs__tab`
// rule also styles the inner tabs (colors, padding, subtitle...).
//
// Everything of the block's own, the tab menu and its body, is outside the
// body of any nested block. Excluding what sits inside the block's body keeps
// each block's styles to itself. `:where()` keeps the selector's specificity
// unchanged. Keep in sync with Block::own() in includes/blocks/tabs/block.php.
export const OWN_ONLY = ':where(:not({{WRAPPER}} .ablocks-block-tabs__body *))';

/**
 * @param {string} selector One or more comma separated selectors starting
 *                          with the `{{WRAPPER}}` placeholder.
 * @return {string} The same selectors, matching only this block's own elements.
 */
export const ownTabs = ( selector ) =>
	selector
		.split( ',' )
		.map( ( part ) => part.trim() + OWN_ONLY )
		.join( ',' );
