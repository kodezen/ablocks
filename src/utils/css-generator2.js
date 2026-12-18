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
	mediaCondition,
	customBreakpointBlocks,
	customBreakpointHideCSS,
} from '@Utils/css-custom-breakpoints';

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
				'{{WRAPPER}}:hover',
				{
					...getWrapperHoverCSS( attributes ),
					...getContainerHoverCSS( attributes ),
				},
				{
					...getWrapperHoverCSS( attributes, 'Tablet' ),
					...getContainerHoverCSS( attributes, 'Tablet' ),
				},
				{
					...getWrapperHoverCSS( attributes, 'Mobile' ),
					...getContainerHoverCSS( attributes, 'Mobile' ),
				}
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
				'{{WRAPPER}}.ablocks-hide-on-desktop,{{WRAPPER}}.ablocks-hide-on-tablet,{{WRAPPER}}.ablocks-hide-on-mobile',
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
		// Sink-side selector sanitizer — see escCssSelector in css-generator.js
		// and the matching PHP helper. Defense in depth for CVE-2026-40804.
		// The `{{WRAPPER}}` placeholder is protected before stripping braces
		// so the frontend's `str_replace('{{WRAPPER}}', …)` still matches.
		let safeClass = '';
		if ( typeof className === 'string' || typeof className === 'number' ) {
			const placeholder = '\u0000WRAPPER\u0000';
			safeClass = String( className )
				.replaceAll( '{{WRAPPER}}', placeholder )
				.replace( /[<{};\\`\r\n]/g, '' )
				.replaceAll( placeholder, '{{WRAPPER}}' );
		}
		this.classStyles.push( {
			className: safeClass,
			desktopStyles,
			tabletStyles,
			mobileStyles,
			responsiveStyles,
		} );
	}

	// Custom-breakpoint style map from a per-device builder (see
	// css-custom-breakpoints.js). Kept as a method: blocks call it.
	customDeviceMap( builder ) {
		return customDeviceMap( builder );
	}

	// Compose a CSS media condition (no @media keyword) from min/max px.
	mediaCondition( min, max ) {
		return mediaCondition( min, max );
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
					const filteredDesktopStyles =
						this.removeEmptyCss( desktopStyles );

					const filteredTablet = this.filterResponsiveStyles(
						filteredDesktopStyles,
						tabletStyles
					);
					const filteredMobile = this.filterResponsiveStyles(
						{ ...filteredDesktopStyles, ...filteredTablet },
						mobileStyles
					);

					const desktopRaw = this.generateCSSForMediaQuery(
						'desktop',
						filteredDesktopStyles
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
								filteredDesktopStyles,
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

	removeEmptyCss( baseStyles ) {
		if ( ! baseStyles || typeof baseStyles !== 'object' ) {
			return {};
		}

		const styles = {};

		for ( const prop in baseStyles ) {
			const value = baseStyles[ prop ];

			if ( typeof value !== 'string' ) {
				continue;
			}

			const trimmed = value.trim();

			// Skip if empty or only a unit (like 'px', 'em', '%', etc.)
			if (
				trimmed === '' ||
				/^(px|em|rem|vh|vw|vmin|vmax|cm|mm|in|pt|pc|%)$/i.test(
					trimmed
				)
			) {
				continue;
			}

			styles[ prop ] = trimmed;
		}

		return styles;
	}

	filterResponsiveStyles( base, responsive ) {
		const filtered = {};
		for ( const key in responsive ) {
			let value = responsive[ key ];

			if ( typeof value !== 'string' ) {
				continue;
			}

			value = value.trim();

			// Skip if empty or only a unit (like 'px', 'em', '%', etc.)
			if (
				value === '' ||
				/^(px|em|rem|vh|vw|vmin|vmax|cm|mm|in|pt|pc|%)$/i.test( value )
			) {
				continue;
			}

			if ( ! ( key in base ) || base[ key ] !== value ) {
				filtered[ key ] = value;
			}
		}
		return filtered;
	}
}

export default CSSGenerator;
