<?php
namespace ABlocksThemeBuilder;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use ABlocksThemeBuilder\Traits\RenderContent;

abstract class AbstractCompatibilityBase {
	use RenderContent;
	protected $theme;
	protected $header_hook = 'ablocks/templates/theme_builder/header';
	protected $footer_hook = 'ablocks/templates/theme_builder/footer';
	protected $before_footer_hook = 'ablocks/templates/theme_builder/footer';
	protected $enabled_header;
	protected $enabled_before_footer;
	protected $enabled_footer;

	public function __construct( $theme ) {
		$this->theme = $theme;
	}

	public function init() {
		$this->enabled_header = $this->enabled_header();
		// Header
		if ( $this->enabled_header ) {
			add_action( 'get_header', [ $this, 'header_template' ] );
			add_action( $this->header_hook, [ $this, 'render_header' ] );
		}

		// Footer
		$this->enabled_footer = $this->enabled_footer();
		$this->enabled_before_footer = $this->enabled_before_footer();
		if ( $this->enabled_footer ) {
			add_action( 'get_footer', [ $this, 'footer_template' ] );
			add_action( $this->footer_hook, [ $this, 'render_footer' ] );
		}
		// Before Footer. On its own it is printed ahead of the theme's footer,
		// which stays; only a footer template replaces that.
		if ( $this->enabled_before_footer ) {
			$hook = $this->enabled_footer ? $this->before_footer_hook : 'get_footer';
			add_action( $hook, [ $this, 'render_before_footer' ], 5 );
		}

		do_action('ablocks_theme_builder_after_dispatch', [
			'header' => $this->enabled_header,
			'before_footer' => $this->enabled_before_footer,
			'footer' => $this->enabled_footer,
		]);
	}

	public function enabled_header() {
		return $this->get_settings( 'header' );
	}

	public function enabled_footer() {
		return $this->get_settings( 'footer' );
	}

	public function enabled_before_footer() {
		return $this->get_settings( 'before-footer' );
	}

	public function get_settings( $type ) {
		return Helper::get_template_id( $type );
	}

	public function header_template() {
		require ABLOCKS_ROOT_DIR_PATH . $this->get_template_path( 'header.php' );
		$this->discard_theme_template( 'header.php', 'wp_head' );
	}
	public function footer_template() {
		require ABLOCKS_ROOT_DIR_PATH . $this->get_template_path( 'footer.php' );
		$this->discard_theme_template( 'footer.php', 'wp_footer' );
	}

	/**
	 * Load the theme's own header or footer without printing it.
	 *
	 * WordPress loads that file with require_once right after this action, so
	 * loading it here first is what keeps it off the page. The template printed
	 * in its place has already run $hook, so the hook is emptied while the file
	 * loads to avoid running it twice, and put back afterwards.
	 *
	 * @param string $template Template file name.
	 * @param string $hook     Action the template file fires.
	 */
	private function discard_theme_template( $template, $hook ) {
		global $wp_filter;

		$callbacks = isset( $wp_filter[ $hook ] ) ? $wp_filter[ $hook ] : null;
		unset( $wp_filter[ $hook ] );

		ob_start();
		locate_template( [ $template ], true );
		ob_end_clean();

		if ( null !== $callbacks ) {
			// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Restores the callbacks set aside above.
			$wp_filter[ $hook ] = $callbacks;
		}
	}

	public function get_template_path( $suffix ) {
		$prefix = ! empty( $this->theme ) ? "{$this->theme}-" : '';
		return "templates/theme-builder/{$prefix}{$suffix}";
	}
	// To be overridden by specific themes
	abstract public function render_header();
	abstract public function render_footer();
	abstract public function render_before_footer();
}
