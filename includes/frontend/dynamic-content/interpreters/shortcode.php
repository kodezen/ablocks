<?php
namespace ABlocks\Frontend\DynamicContent\Interpreters;

use ABlocks\Helper;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
class Shortcode extends Abstracts\Interpreter {
	protected string $shortcode;
	protected string $pre;
	protected string $post;
	protected string $default;

	public function __construct( string $name, array $setting, bool $is_richtext = false ) {
		parent::__construct( $name, $setting, $is_richtext );
		$this->shortcode = strval( $this->setting[0] ?? '' );
		$this->pre     = strval( $this->setting[3] ?? '' );
		$this->post    = strval( $this->setting[4] ?? '' );
		$this->default = strval( $this->setting[5] ?? '' );
	}
	public function content() : string {
		// Only registered shortcodes run. With none in the text it falls
		// through to the author-supplied default.
		$this->content = $this->render_shortcodes( $this->shortcode );
		// Shortcode HTML is fine in text, but in an attribute it would end
		// the attribute; flatten it there.
		$value = $this->content === '' ? $this->esc_label( $this->default ) : ( $this->in_attribute ? esc_attr( wp_strip_all_tags( $this->content ) ) : $this->content );
		return $this->esc_label( $this->pre ) . $value . $this->esc_label( $this->post );
	}

	/**
	 * Run the registered shortcodes in a string.
	 *
	 * `do_shortcode()` returns whatever is not a registered shortcode
	 * untouched, and this result is printed unescaped. So the text around the
	 * shortcodes, and the text an enclosing one wraps, is limited to the HTML
	 * a post may contain; only a shortcode's own output passes as it is.
	 *
	 * @param string $input Author-supplied text.
	 * @return string '' when no registered shortcode is present.
	 */
	private function render_shortcodes( string $input ) : string {
		global $shortcode_tags;
		if ( empty( $shortcode_tags ) || false === strpos( $input, '[' ) ) {
			return '';
		}

		if ( ! preg_match_all( '/' . get_shortcode_regex() . '/', $input, $matches, PREG_SET_ORDER | PREG_OFFSET_CAPTURE ) ) {
			return '';
		}

		$output = '';
		$offset = 0;
		foreach ( $matches as $match ) {
			list( $shortcode, $start ) = $match[0];
			$output .= wp_kses_post( substr( $input, $offset, $start - $offset ) );
			$offset  = $start + strlen( $shortcode );

			// Group 5 is the enclosed content.
			if ( isset( $match[5] ) && '' !== $match[5][0] && $match[5][1] >= 0 ) {
				$shortcode = substr_replace( $shortcode, wp_kses_post( $match[5][0] ), $match[5][1] - $start, strlen( $match[5][0] ) );
			}
			$output .= do_shortcode( $shortcode );
		}

		return $output . wp_kses_post( substr( $input, $offset ) );
	}
}
