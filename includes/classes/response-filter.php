<?php
namespace ABlocks\Classes;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Lets features change the finished page without each opening a buffer.
 *
 * WordPress 6.9 buffers the template itself and passes the result through
 * `wp_template_enhancement_output_buffer`, so on 6.9+ this only adds a filter.
 * On 6.8 the template is included from templates/buffered-template.php, which
 * opens and closes one buffer in the same file.
 *
 * Either way every callback runs inside a single buffer, so their order is
 * their priority and does not depend on how buffers happen to be nested.
 */
class ResponseFilter {

	/** Move stylesheets first, so later callbacks see the final markup. */
	const PRIORITY_STYLES = 100;

	/** Hold scripts back for consent before anything stores the page. */
	const PRIORITY_CONSENT = 200;

	/** Store the page last, exactly as the visitor receives it. */
	const PRIORITY_CACHE = PHP_INT_MAX;

	const CORE_FILTER = 'wp_template_enhancement_output_buffer';

	/**
	 * Template held back while the wrapper is included in its place.
	 *
	 * @var string
	 */
	private static $template = '';

	/**
	 * Run a callback on the finished page. Call before the template loads.
	 *
	 * @param callable $callback Receives and returns the page's HTML.
	 * @param int      $priority One of the PRIORITY_* constants.
	 */
	public static function add( $callback, $priority ) {
		// On 6.8 the filter is the same one, only applied by this class.
		add_filter( self::CORE_FILTER, $callback, $priority );

		if ( ! function_exists( 'wp_start_template_enhancement_output_buffer' ) ) {
			add_filter( 'template_include', [ __CLASS__, 'wrap_template' ], PHP_INT_MAX );
		}
	}

	/**
	 * Swap the template for the wrapper that buffers it (WordPress 6.8).
	 *
	 * @param string $template Template path.
	 * @return string
	 */
	public static function wrap_template( $template ) {
		if ( ! is_string( $template ) || '' === $template || ! is_file( $template ) ) {
			return $template;
		}
		self::$template = $template;
		return ABLOCKS_ROOT_DIR_PATH . 'templates/buffered-template.php';
	}

	/**
	 * The template the wrapper has to include.
	 *
	 * @return string
	 */
	public static function template() {
		return self::$template;
	}

	/**
	 * Output-buffer callback for the wrapper (WordPress 6.8).
	 *
	 * @param string $html  Buffered page.
	 * @param int    $phase PHP_OUTPUT_HANDLER_* flags.
	 * @return string
	 */
	public static function apply( $html, $phase ) {
		if ( $phase & PHP_OUTPUT_HANDLER_CLEAN ) {
			return $html;
		}
		// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- Core's hook, applied here only where core does not have it yet.
		return (string) apply_filters( self::CORE_FILTER, $html, $html );
	}
}
