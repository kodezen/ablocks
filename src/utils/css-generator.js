import { applyFilters } from '@wordpress/hooks';
import {
	getWrapperCSS,
	getContainerCSS,
	getContainerBeforeCSS,
	getContainerBeforeHoverCSS,
	getWrapperHoverCSS,
	getContainerHoverCSS,
	getWrapperDeviceResponsiveCSS,
	getWrapperDeviceResponsiveInnerCSS,
} from '@Global/AdvancedSettings/styling';
import { loadGoogleFontsInEditor, extractFontsFromAttributes } from '@Controls/typography/helper';
import {
	customDeviceMap,
	customBreakpointBlocks,
	customBreakpointHideCSS,
} from '@Utils/css-custom-breakpoints';

/**
 * Mirror of \ABlocks\Helper::esc_css_selector(). The composed selector is
 * emitted verbatim into inline <style> on the editor side as well, so the
 * same sink-side guard against CVE-2026-40804 belongs here. See the docblock
 * on the PHP helper for what each stripped character defends against.
 */
function escCssSelector( selector ) {
	if ( typeof selector !== 'string' && typeof selector !== 'number' ) {
		return '';
	}
	// Protect the `{{WRAPPER}}` placeholder so stripping braces doesn't
	// destroy it. Same technique as \ABlocks\Helper::esc_css_selector().
	const placeholder = '\u0000WRAPPER\u0000';
	return String( selector )
		.replaceAll( '{{WRAPPER}}', placeholder )
		.replace( /[<{};\\`\r\n]/g, '' )
		.replaceAll( placeholder, '{{WRAPPER}}' );
}

class CSSGenerator {
	customCSS = '';
	constructor( attributes = {}, clientId ) {
		attributes.block_id = clientId; // don't touch it. it's for fallback
		this.parentClass = `.editor-styles-wrapper .ablocks-block-${ clientId }`;
		this.classStyles = [];
		this.attributes = attributes;
		if ( attributes?._custom_css ) {
			this.customCSS = attributes?._custom_css;
		}
		
		// Load Google Fonts in editor
		const fonts = extractFontsFromAttributes( attributes );
		if ( Object.keys( fonts ).length > 0 ) {
			const editorEl = document.querySelector( '.editor-styles-wrapper' );
			if ( editorEl ) {
				loadGoogleFontsInEditor( fonts, editorEl );
			}
		}
		
		// Alert - don't touch here
		if ( attributes?._margin ) {
			// check has advanced tab or not
			this.addClassStyles(
				'{{WRAPPER}}',
				getWrapperCSS( attributes ),
				getWrapperCSS( attributes, 'Tablet' ),
				getWrapperCSS( attributes, 'Mobile' ),
				this.customDeviceMap( ( device ) =>
					getWrapperCSS( attributes, device )
				)
			);
			this.addClassStyles(
				'{{WRAPPER}}:hover',
				getWrapperHoverCSS( attributes ),
				getWrapperHoverCSS( attributes, 'Tablet' ),
				getWrapperHoverCSS( attributes, 'Mobile' )
			);
			this.addClassStyles(
				'{{WRAPPER}}.ablocks-hide-on-desktop,{{WRAPPER}}.ablocks-hide-on-tablet,{{WRAPPER}}.ablocks-hide-on-mobile',
				getWrapperDeviceResponsiveCSS( attributes ),
				getWrapperDeviceResponsiveCSS( attributes, 'Tablet' ),
				getWrapperDeviceResponsiveCSS( attributes, 'Mobile' )
			);

			this.addClassStyles(
				'{{WRAPPER}}::before',
				getContainerBeforeCSS( attributes ),
				getContainerBeforeCSS( attributes, 'Tablet' ),
				getContainerBeforeCSS( attributes, 'Mobile' )
			);

			this.addClassStyles(
				'{{WRAPPER}}:hover::before',
				getContainerBeforeHoverCSS( attributes ),
				getContainerBeforeHoverCSS( attributes, 'Tablet' ),
				getContainerBeforeHoverCSS( attributes, 'Mobile' )
			);

			this.addClassStyles(
				'{{WRAPPER}}:hover > .ablocks-block-container',
				getContainerHoverCSS( attributes ),
				getContainerHoverCSS( attributes, 'Tablet' ),
				getContainerHoverCSS( attributes, 'Mobile' )
			);
			this.addClassStyles(
				'{{WRAPPER}} > .ablocks-block-container',
				getContainerCSS( attributes ),
				getContainerCSS( attributes, 'Tablet' ),
				getContainerCSS( attributes, 'Mobile' ),
				this.customDeviceMap( ( device ) =>
					getContainerCSS( attributes, device )
				)
			);
			this.addClassStyles(
				'{{WRAPPER}}.ablocks-hide-on-desktop .ablocks-block-container,{{WRAPPER}}.ablocks-hide-on-tablet .ablocks-block-container,{{WRAPPER}}.ablocks-hide-on-mobile .ablocks-block-container',
				getWrapperDeviceResponsiveInnerCSS( attributes ),
				getWrapperDeviceResponsiveInnerCSS( attributes, 'Tablet' ),
				getWrapperDeviceResponsiveInnerCSS( attributes, 'Mobile' )
			);
		}

		// eslint-disable-next-line
		let editorInlineGlobalCSSExtend = applyFilters(
			`ablocks.global.editorInlineCSS`,
			null,
			attributes,
			this
		);
		if (
			editorInlineGlobalCSSExtend &&
			editorInlineGlobalCSSExtend.length
		) {
			// eslint-disable-next-line
			editorInlineGlobalCSSExtend.map((item) => {
				this.addClassStyles(
					item?.className,
					item?.desktopStyles,
					item?.tabletStyles ?? {},
					item?.mobileStyles ?? {}
				);
			} );
		}
	}

	addClassStyles(
		className,
		desktopStyles,
		tabletStyles = {},
		mobileStyles = {},
		responsiveStyles = {}
	) {
		this.classStyles.push( {
			className: escCssSelector( className ),
			desktopStyles,
			tabletStyles,
			mobileStyles,
			responsiveStyles,
		} );
	}

	// Custom-breakpoint style map from a per-device builder (see
	// css-custom-breakpoints.js).
	customDeviceMap( builder ) {
		return customDeviceMap( builder );
	}
	generateCSS() {
		let cssString = this.classStyles
			.map(
				( {
					className,
					desktopStyles,
					tabletStyles,
					mobileStyles,
					responsiveStyles,
				} ) => {
					const filteredTablet = this.filterResponsiveStyles(
						desktopStyles,
						tabletStyles
					);
					const filteredMobile = this.filterResponsiveStyles(
						{ ...desktopStyles, ...filteredTablet },
						mobileStyles
					);

					const desktopRaw = this.generateCSSForMediaQuery(
						'desktop',
						desktopStyles
					);
					const tabletRaw = this.generateCSSForMediaQuery(
						'tablet',
						filteredTablet
					);
					const mobileRaw = this.generateCSSForMediaQuery(
						'mobile',
						filteredMobile
					);

					const desktopCSS = this.minifyCSS( desktopRaw );
					const tabletCSS = this.minifyCSS( tabletRaw );
					const mobileCSS = this.minifyCSS( mobileRaw );

					const selectorWithParent =
						this.getParentSelector( className );

					const cssBlocks = [];

					if ( desktopCSS ) {
						cssBlocks.push(
							`${ selectorWithParent } { ${ desktopCSS } }`
						);
					}

					if (
						! responsiveStyles ||
						Object.keys( responsiveStyles ).length === 0
					) {
						// Standard path (no custom breakpoints) — unchanged.
						if ( tabletRaw !== desktopRaw && tabletCSS ) {
							cssBlocks.push(
								`@media screen and (max-width: ${ this.getBreakpoint(
									'tablet'
								) }) { ${ selectorWithParent } { ${ tabletCSS } } }`
							);
						}

						if ( mobileRaw !== tabletRaw && mobileCSS ) {
							cssBlocks.push(
								`@media screen and (max-width: ${ this.getBreakpoint(
									'mobile'
								) }) { ${ selectorWithParent } { ${ mobileCSS } } }`
							);
						}
					} else {
						// Custom breakpoints present: every breakpoint widest
						// first, each deduped against what it inherits.
						cssBlocks.push(
							...customBreakpointBlocks(
								this,
								selectorWithParent,
								desktopStyles,
								tabletStyles,
								mobileStyles,
								responsiveStyles
							)
						);
					}

					return cssBlocks.join( '\n\n' );
				}
			)
			.join( '\n\n' );

		if ( this.attributes?._margin ) {
			cssString += customBreakpointHideCSS(
				this.attributes._hide_on_custom,
				this.parentClass
			);
		}
		cssString += this.getCustomCSS();

		return cssString.replace( /\s+/g, ' ' );
	}
	getCustomCSS() {
		return this.customCSS.replace( /\bselector\b/g, this.parentClass );
	}
	generateCSSForMediaQuery( mediaQuery, styles ) {
		if ( Object.keys( styles ).length === 0 ) {
			return '';
		}

		const cssString = Object.keys( styles )
			.map( ( property ) => `${ property }: ${ styles[ property ] };` )
			.join( '\n' );

		return cssString;
	}

	getBreakpoint( mediaQuery ) {
		const bp =
			( typeof window !== 'undefined' &&
				window.ABlocksGlobal &&
				window.ABlocksGlobal.breakpoints ) ||
			{};
		switch ( mediaQuery ) {
			case 'tablet':
				return `${ bp.tablet || 800 }px`;
			case 'mobile':
				return `${ bp.mobile || 480 }px`;
			default:
				return '1200px';
		}
	}

	minifyCSS( cssString ) {
		// Remove comments (/* ... */)
		cssString = cssString.replace( /\/\*[\s\S]*?\*\//g, '' );
		// Remove newlines and multiple spaces
		cssString = cssString.replace( /\s+/g, ' ' );
		// Remove spaces around colons, semicolons, curly braces, and commas
		cssString = cssString.replace( /\s?([:,;{}])\s?/g, '$1' );
		return cssString;
	}

	getParentSelector( className ) {
		return this.parentClass
			? className.replaceAll( '{{WRAPPER}}', this.parentClass )
			: className;
	}
	filterResponsiveStyles( base, responsive ) {
		const filtered = {};
		for ( const key in responsive ) {
			if ( ! ( key in base ) || base[ key ] !== responsive[ key ] ) {
				filtered[ key ] = responsive[ key ];
			}
		}
		return filtered;
	}
}

export default CSSGenerator;
