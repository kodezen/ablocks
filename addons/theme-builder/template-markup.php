<?php
/**
 * Escapes a rendered template right before it is printed.
 *
 * `wp_kses_post()` would remove the forms, SVG and styles that blocks are made
 * of, so the HTML goes through `wp_kses()` with a list written for blocks.
 * `<style>` and `<script>` hold no HTML and kses cannot read them; they are
 * taken out first and rebuilt one by one:
 *
 *  - CSS cannot open or close a tag.
 *  - JSON must be valid and cannot open or close a tag.
 *  - Code is kept only when it was typed into the saved content (WordPress lets
 *    only users with `unfiltered_html` do that) or came from another plugin's
 *    block or shortcode. A script that shows up in an aBlocks block's own
 *    output is dropped: our blocks enqueue theirs.
 *
 * Event handler attributes and `javascript:` links are always removed.
 *
 * @package ABlocks
 */

namespace ABlocksThemeBuilder;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class TemplateMarkup extends \WP_HTML_Tag_Processor {

	/**
	 * Blocks that print other saved content. The blocks inside them are seen
	 * one by one, so their combined output is not trusted as a whole.
	 */
	const NESTING_BLOCKS = [ 'core/block', 'core/post-content', 'core/template-part', 'core/pattern' ];

	/**
	 * Scripts seen in a trusted place during the current render.
	 *
	 * @var array<string,bool>|null Null when nothing is being rendered.
	 */
	private static $known_scripts = null;

	/**
	 * Render saved block content and return it escaped.
	 *
	 * @param string $post_content Saved content.
	 * @return string
	 */
	public static function render( $post_content ) {
		$outer               = self::$known_scripts;
		self::$known_scripts = [];

		if ( null === $outer ) {
			add_filter( 'render_block', [ __CLASS__, 'learn_from_block' ], PHP_INT_MAX, 2 );
			add_filter( 'do_shortcode_tag', [ __CLASS__, 'learn_from_shortcode' ], PHP_INT_MAX );
		}

		try {
			$html = self::clean( (string) apply_filters( 'the_content', $post_content ) );
		} finally {
			// A template can hold the shortcode of another one.
			self::$known_scripts = null === $outer ? null : $outer + self::$known_scripts;
			if ( null === $outer ) {
				remove_filter( 'render_block', [ __CLASS__, 'learn_from_block' ], PHP_INT_MAX );
				remove_filter( 'do_shortcode_tag', [ __CLASS__, 'learn_from_shortcode' ], PHP_INT_MAX );
			}
		}

		return $html;
	}

	/**
	 * @param string $output Rendered block.
	 * @param array  $block  Parsed block.
	 * @return string The output, unchanged.
	 */
	public static function learn_from_block( $output, $block ) {
		self::learn( isset( $block['innerHTML'] ) ? $block['innerHTML'] : '' );

		$name = isset( $block['blockName'] ) ? (string) $block['blockName'] : '';
		if ( '' !== $name
			&& 0 !== strpos( $name, 'ablocks/' )
			&& empty( $block['innerBlocks'] )
			&& ! in_array( $name, self::NESTING_BLOCKS, true )
		) {
			self::learn( $output );
		}

		return $output;
	}

	/**
	 * @param string $output Shortcode output.
	 * @return string The output, unchanged.
	 */
	public static function learn_from_shortcode( $output ) {
		self::learn( $output );
		return $output;
	}

	/**
	 * @param mixed $html HTML from a trusted place.
	 */
	private static function learn( $html ) {
		if ( ! is_string( $html ) || false === stripos( $html, '<script' ) ) {
			return;
		}
		foreach ( ( new self( $html ) )->raw_elements() as $element ) {
			if ( 'SCRIPT' === $element['tag'] ) {
				self::$known_scripts[ self::script_key( $element ) ] = true;
			}
		}
	}

	/**
	 * Identifies a script. Spacing and case are ignored, because `the_content`
	 * filters may change both.
	 *
	 * @param array $element Element from raw_elements().
	 * @return string
	 */
	private static function script_key( array $element ) {
		$src = isset( $element['attributes']['src'] ) ? $element['attributes']['src'] : '';
		return md5( $src . "\n" . strtolower( (string) preg_replace( '/\s+/', '', $element['text'] ) ) );
	}

	/**
	 * Escape rendered HTML.
	 *
	 * @param string $html Rendered blocks.
	 * @return string
	 */
	public static function clean( $html ) {
		$out  = '';
		$from = 0;
		foreach ( ( new self( $html ) )->raw_elements() as $element ) {
			$out .= self::kses( substr( $html, $from, $element['start'] - $from ) );
			$out .= 'STYLE' === $element['tag'] ? self::style_tag( $element ) : self::script_tag( $element );
			$from = $element['start'] + $element['length'];
		}

		return $out . self::kses( substr( $html, $from ) );
	}

	/**
	 * Every `<style>` and `<script>` element, in order.
	 *
	 * @return array[]
	 */
	private function raw_elements() {
		$found = [];
		while ( $this->next_tag() ) {
			$tag = $this->get_tag();
			if ( 'STYLE' !== $tag && 'SCRIPT' !== $tag ) {
				continue;
			}

			$attributes = [];
			foreach ( (array) $this->get_attribute_names_with_prefix( '' ) as $name ) {
				$attributes[ $name ] = $this->get_attribute( $name );
			}

			$this->set_bookmark( 'element' );
			$span    = $this->bookmarks['element'];
			$found[] = [
				'tag'        => $tag,
				'start'      => $span->start,
				'length'     => $span->length,
				'attributes' => $attributes,
				'text'       => $this->get_modifiable_text(),
			];
		}
		return $found;
	}

	/**
	 * @param array $element Element from raw_elements().
	 * @return string
	 */
	private static function style_tag( array $element ) {
		$tag = '<style';
		foreach ( [ 'id', 'class', 'media' ] as $name ) {
			if ( isset( $element['attributes'][ $name ] ) && is_string( $element['attributes'][ $name ] ) ) {
				$tag .= sprintf( ' %s="%s"', $name, esc_attr( $element['attributes'][ $name ] ) );
			}
		}

		// `\3c ` is a `<` inside a CSS string or url. A `<` that cannot start a
		// tag, as in `(width <= 600px)`, stays as it is.
		return $tag . '>' . preg_replace( '#<(?=[a-z/!?])#i', '\\\\3c ', $element['text'] ) . '</style>';
	}

	/**
	 * @param array $element Element from raw_elements().
	 * @return string
	 */
	private static function script_tag( array $element ) {
		$attributes = array_filter(
			$element['attributes'],
			static function ( $name ) {
				return 0 !== strpos( $name, 'on' );
			},
			ARRAY_FILTER_USE_KEY
		);
		$type       = isset( $attributes['type'] ) && is_string( $attributes['type'] ) ? strtolower( trim( $attributes['type'] ) ) : '';

		if ( preg_match( '#^application/([\w.-]+\+)?json$#', $type ) ) {
			json_decode( $element['text'] );
			if ( JSON_ERROR_NONE !== json_last_error() ) {
				return '';
			}
			// In valid JSON a `<` can only be part of a string.
			return wp_get_inline_script_tag( str_replace( '<', '\u003c', trim( $element['text'] ) ), $attributes );
		}

		/**
		 * Whether a script in a Theme Builder template is printed.
		 *
		 * @param bool   $keep       True when the script was typed into the
		 *                           content or came from another plugin.
		 * @param array  $attributes Attributes of the script tag.
		 * @param string $code       Its code.
		 */
		$keep = apply_filters(
			'ablocks/theme_builder/keep_script',
			isset( self::$known_scripts[ self::script_key( $element ) ] ),
			$attributes,
			$element['text']
		);
		if ( ! $keep ) {
			return '';
		}

		return empty( $attributes['src'] )
			? wp_get_inline_script_tag( $element['text'], $attributes )
			: wp_get_script_tag( $attributes );
	}

	/**
	 * @param string $html HTML without style and script elements.
	 * @return string
	 */
	private static function kses( $html ) {
		if ( '' === trim( $html ) ) {
			return $html;
		}

		// Inline images are fine, other `data:` addresses are not, and kses can
		// only allow the whole scheme. Give images a scheme of their own that
		// nobody can guess, and only where they are shown as an image.
		$scheme = 'img' . strtolower( wp_generate_password( 12, false ) );
		$html   = (string) preg_replace_callback(
			'#<(?:img|image|source|video|input|div|section|span|figure|a|header|footer|main|article|aside|li|ul|p|button|picture)\b[^>]*>#i',
			static function ( $tag ) use ( $scheme ) {
				return 0 === stripos( $tag[0], '<a ' )
					? preg_replace( '#(url\(\s*(?:["\']|&quot;|&\#0?39;)?)data:image/#i', '$1' . $scheme . ':image/', $tag[0] )
					: str_ireplace( 'data:image/', $scheme . ':image/', $tag[0] );
			},
			$html
		);

		// Property names cannot do harm; the values are checked below.
		$properties = static function ( $names ) use ( $html ) {
			preg_match_all( '#(?<![\w-])-?[a-z][a-z-]+(?=\s*:)#i', $html, $found );
			return array_diff( array_unique( array_merge( $names, $found[0] ) ), [ 'behavior', '-moz-binding' ] );
		};
		// Core does not check where these two lead.
		$links = static function ( $names ) {
			return array_merge( $names, [ 'xlink:href', 'ping' ] );
		};
		add_filter( 'wp_kses_uri_attributes', $links );
		add_filter( 'safe_style_css', $properties );
		add_filter( 'safecss_filter_attr_allow_css', [ __CLASS__, 'allow_css_value' ], 10, 2 );

		$html = wp_kses( $html, self::allowed_html(), array_merge( wp_allowed_protocols(), [ $scheme, 'whatsapp', 'viber', 'skype', 'tg', 'fb-messenger' ] ) );

		remove_filter( 'wp_kses_uri_attributes', $links );
		remove_filter( 'safe_style_css', $properties );
		remove_filter( 'safecss_filter_attr_allow_css', [ __CLASS__, 'allow_css_value' ], 10 );

		return str_replace( $scheme . ':image/', 'data:image/', $html );
	}

	/**
	 * Allow CSS functions such as transform or filter ones in style attributes.
	 *
	 * @param bool   $allow Whether core allows the declaration.
	 * @param string $css   The declaration, without the urls core has checked.
	 * @return bool
	 */
	public static function allow_css_value( $allow, $css ) {
		return $allow || ! preg_match( '#[\\\\<>{}]|/\*|url\s*\(|expression\s*\(|script\s*:#i', $css );
	}

	/**
	 * What a template may contain, in the format of wp_kses().
	 *
	 * @return array
	 */
	public static function allowed_html() {
		static $allowed = null;
		if ( null === $allowed ) {
			$allowed = self::build_allowed_html();
		}

		/**
		 * Tags and attributes allowed in Theme Builder templates.
		 *
		 * @param array $allowed Tags and attributes, in the format of wp_kses().
		 */
		return apply_filters( 'ablocks/theme_builder/allowed_html', $allowed );
	}

	/**
	 * @return array
	 */
	private static function build_allowed_html() {
		$list   = static function ( $names ) {
			return array_fill_keys( preg_split( '/\s+/', $names, -1, PREG_SPLIT_NO_EMPTY ), true );
		};
		$global = $list(
			'accesskey autocapitalize autofocus class contenteditable data-* dir draggable enterkeyhint hidden id inert
			inputmode itemid itemprop itemref itemscope itemtype lang part popover role slot spellcheck style tabindex title translate xml:lang
			aria-activedescendant aria-atomic aria-autocomplete aria-braillelabel aria-brailleroledescription aria-busy aria-checked
			aria-colcount aria-colindex aria-colspan aria-controls aria-current aria-describedby aria-description aria-details aria-disabled
			aria-errormessage aria-expanded aria-flowto aria-haspopup aria-hidden aria-invalid aria-keyshortcuts aria-label aria-labelledby
			aria-level aria-live aria-modal aria-multiline aria-multiselectable aria-orientation aria-owns aria-placeholder aria-posinset
			aria-pressed aria-readonly aria-relevant aria-required aria-roledescription aria-rowcount aria-rowindex aria-rowspan
			aria-selected aria-setsize aria-sort aria-valuemax aria-valuemin aria-valuenow aria-valuetext'
		);

		$field = 'autocomplete disabled form name readonly required';
		$media = 'autoplay controls controlslist crossorigin height loop muted playsinline poster preload src width';
		$html  = [
			'a'        => 'download href hreflang ping referrerpolicy rel rev target type name',
			'audio'    => $media,
			'button'   => $field . ' formaction formmethod formnovalidate popovertarget popovertargetaction type value',
			'canvas'   => 'height width',
			'data'     => 'value',
			'datalist' => '',
			'details'  => 'name open',
			'dialog'   => 'open',
			'fieldset' => 'disabled form name',
			'form'     => 'accept accept-charset action autocomplete enctype method name novalidate rel target',
			'iframe'   => 'allow allowfullscreen allowtransparency frameborder height loading marginheight marginwidth name referrerpolicy sandbox scrolling src width',
			'img'      => 'align alt border crossorigin decoding fetchpriority height ismap loading longdesc referrerpolicy sizes src srcset usemap width',
			'input'    => $field . ' accept align alt capture checked height list max maxlength min minlength multiple pattern placeholder size src step type value width',
			'label'    => 'for form',
			'legend'   => '',
			'link'     => 'crossorigin href media rel type',
			'meta'     => 'content name property',
			'meter'    => 'high low max min optimum value',
			'noscript' => '',
			'optgroup' => 'disabled label',
			'option'   => 'disabled label selected value',
			'output'   => 'for form name',
			'picture'  => '',
			'progress' => 'max value',
			'search'   => '',
			'select'   => $field . ' multiple size',
			'slot'     => 'name',
			'source'   => 'height media sizes src srcset type width',
			'template' => '',
			'textarea' => $field . ' cols maxlength minlength placeholder rows wrap',
			'time'     => 'datetime',
			'track'    => 'default kind label src srclang',
			'video'    => $media . ' disablepictureinpicture',
			'wbr'      => '',
		];

		// Names are compared in lower case; the output keeps `viewBox` as it is.
		$svg_shared = 'xmlns xmlns:xlink xml:space version transform transform-origin fill fill-opacity fill-rule stroke stroke-dasharray
			stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width opacity color display visibility
			clip-path clip-rule mask filter vector-effect paint-order shape-rendering focusable pathlength cx cy r rx ry x y x1 y1 x2 y2 dx dy
			width height d points viewbox preserveaspectratio offset stop-color stop-opacity gradientunits gradienttransform spreadmethod fx fy
			clippathunits maskunits maskcontentunits patternunits patterncontentunits patterntransform filterunits primitiveunits
			markerwidth markerheight markerunits refx refy orient marker-start marker-mid marker-end in in2 result stddeviation mode operator
			k1 k2 k3 k4 values type tablevalues slope intercept amplitude exponent radius scale xchannelselector ychannelselector basefrequency
			numoctaves seed stitchtiles flood-color flood-opacity lighting-color surfacescale specularconstant specularexponent diffuseconstant azimuth elevation
			color-interpolation-filters font-family font-size font-weight font-style letter-spacing text-anchor dominant-baseline
			alignment-baseline baseline-shift startoffset textlength lengthadjust rotate method spacing side enable-background';
		$svg_links  = 'href xlink:href';
		$svg        = [
			'svg'            => '',
			'g'              => '',
			'defs'           => '',
			'symbol'         => '',
			'title'          => '',
			'desc'           => '',
			'use'            => $svg_links,
			'image'          => $svg_links,
			'path'           => '',
			'rect'           => '',
			'circle'         => '',
			'ellipse'        => '',
			'line'           => '',
			'polyline'       => '',
			'polygon'        => '',
			'text'           => '',
			'tspan'          => '',
			'textpath'       => $svg_links,
			'lineargradient' => $svg_links,
			'radialgradient' => $svg_links,
			'stop'           => '',
			'pattern'        => $svg_links,
			'clippath'       => '',
			'mask'           => '',
			'marker'         => '',
			'filter'         => '',
		];
		foreach ( [ 'blend', 'colormatrix', 'componenttransfer', 'composite', 'convolvematrix', 'diffuselighting', 'displacementmap', 'distantlight', 'dropshadow', 'flood', 'funca', 'funcb', 'funcg', 'funcr', 'gaussianblur', 'merge', 'mergenode', 'morphology', 'offset', 'pointlight', 'specularlighting', 'spotlight', 'tile', 'turbulence' ] as $effect ) {
			$svg[ 'fe' . $effect ] = '';
		}

		$allowed = [];
		foreach ( wp_kses_allowed_html( 'post' ) as $tag => $attributes ) {
			$allowed[ $tag ] = (array) $attributes + $global;
		}
		// Read by the Filterable Cards script.
		$html['div'] = 'itemshows';
		foreach ( $html as $tag => $names ) {
			$allowed[ $tag ] = $list( $names ) + ( isset( $allowed[ $tag ] ) ? $allowed[ $tag ] : [] ) + $global;
		}
		foreach ( $svg as $tag => $names ) {
			$allowed[ $tag ] = $list( $svg_shared . ' ' . $names ) + ( isset( $allowed[ $tag ] ) ? $allowed[ $tag ] : [] ) + $global;
		}

		// Animations may move and color things, never change where a link goes.
		$timing = $list( 'attributetype begin dur end min max restart repeatcount repeatdur fill calcmode values keytimes keysplines from to by additive accumulate type path rotate' );
		foreach ( [ 'animate', 'animatetransform', 'animatemotion' ] as $tag ) {
			$allowed[ $tag ] = $timing + $global;

			$allowed[ $tag ]['attributename'] = [
				'values' => [ 'd', 'points', 'transform', 'opacity', 'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stop-color', 'stop-opacity', 'offset', 'visibility', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'viewbox', 'gradienttransform', 'startoffset', 'stddeviation' ],
			];
		}

		$allowed['link']['rel'] = [ 'values' => [ 'stylesheet', 'preload', 'prefetch', 'preconnect', 'dns-prefetch' ] ];

		return $allowed;
	}
}
