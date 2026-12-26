<?php

namespace ABlocks\traits;

use ABlocks\Helper;
use ABlocks\import\ImageParserFactory;
use ABlocks\import\WP_Import;
use Plugin_Upgrader;
use Theme_Upgrader;
use WP_Ajax_Upgrader_Skin;
use WP_Error;

trait Importer {

	/**
	 * Check plugin installed and active.
	 *
	 * @param string $slug Plugin Slug.
	 *
	 * @return object
	 */
	public static function check_plugin( string $slug ): object {
		$installed = self::get_plugin_name( $slug );
		if ( is_wp_error( $installed ) ) {
			return (object) array(
				'installed' => false,
				'activated' => false,
			);
		}

		if ( is_plugin_active( $installed ) ) {
			return (object) array(
				'installed' => true,
				'activated' => true,
			);
		}

		return (object) array(
			'installed' => true,
			'activated' => false,
		);
	}

	/**
	 * Check theme installed and active.
	 *
	 * @param string $slug Theme Slug.
	 *
	 * @return object
	 */
	public static function check_theme( string $slug ): object {
		$installed_themes = wp_get_themes();
		if ( ! isset( $installed_themes[ $slug ] ) ) {
			return (object) array(
				'installed' => false,
				'activated' => false,
			);
		}

		if ( get_template() === $slug ) {
			return (object) array(
				'installed' => true,
				'activated' => true,
			);
		}

		return (object) array(
			'installed' => true,
			'activated' => false,
		);
	}

	/**
	 * Import template from XML file.
	 *
	 * @param string $file_path File path.
	 * @param bool   $with_attachments with attachments ?.
	 *
	 * @return true|WP_Error
	 */
	public static function import_template( string $file_path, bool $with_attachments = true ) {
		require_once ABSPATH . 'wp-admin/includes/class-wp-importer.php';

		if ( ! file_exists( $file_path ) ) {
			return new WP_Error(
				'invalid_file',
				__( 'Invalid content file location provided!', 'ablocks' ),
			);
		}

		// Import the XML file.
		$importer = new WP_Import();
		$result = $importer->import( $file_path, $with_attachments );

		// Delete the temporary file if it exists using wp_delete_file.
		if ( file_exists( $file_path ) && dirname( $file_path ) === sys_get_temp_dir() ) {
			wp_delete_file( $file_path );
		}

		if ( is_wp_error( $result ) ) {
			return $result;
		}

		return true;
	}

	public static function remote_to_tmp_file( string $file_url ) {
		$tmp_file = $file_url;
		if ( wp_http_validate_url( $file_url ) ) {
			$tmp_file = download_url( $file_url );
			if ( is_wp_error( $tmp_file ) ) {
				return $tmp_file;
			}
		}
		return $tmp_file;
	}

	/**
	 * Install/Activate Free Plugins.
	 *
	 * @param string $plugin_slug Slug that match on wp.org repo.
	 *
	 * @return true|WP_Error
	 */
	public static function install_and_active_plugin( string $plugin_slug ) {
		if ( ! current_user_can( 'install_plugins' ) ) {
			return new WP_Error( 'cap_install', __( 'You are not allowed to install plugins.', 'ablocks' ) );
		}
		if ( ! current_user_can( 'activate_plugins' ) ) {
			return new WP_Error( 'cap_activate', __( 'You are not allowed to activate plugins.', 'ablocks' ) );
		}

		// Include required WordPress files for plugin management.
		self::require_dependencies();
		require_once ABSPATH . 'wp-admin/includes/plugin-install.php';

		// Check if the plugin is already installed.
		$installed_plugins = get_plugins();
		foreach ( $installed_plugins as $plugin_file => $plugin_data ) {
			if ( strpos( $plugin_file, $plugin_slug . '/' ) === 0 ) {
				$activation = activate_plugin( $plugin_file, false, false, true );
				if ( is_wp_error( $activation ) ) {
					return $activation;
				}
				return true;
			}
		}

		// Get plugin information from WordPress.org
		$plugin_info = plugins_api('plugin_information', array(
			'slug' => $plugin_slug,
			'fields' => array(
				'sections' => false,
				'tested' => false,
			),
		));

		if ( is_wp_error( $plugin_info ) ) {
			return $plugin_info;
		}

		if ( empty( $plugin_info->download_link ) ) {
			return new WP_Error( 'no_download', __( 'No download link returned for the plugin.', 'ablocks' ) );
		}
		$download_url = (string) $plugin_info->download_link;
		if ( ! \ABlocks\Ajax\Dashboard::is_trusted_wporg_download( $download_url ) ) {
			return new WP_Error( 'untrusted_download', __( 'Refusing to install from an untrusted source.', 'ablocks' ) );
		}

		// Set up the installer
		$upgrader = new Plugin_Upgrader( new WP_Ajax_Upgrader_Skin() );
		$result = $upgrader->install( $download_url );

		if ( is_wp_error( $result ) ) {
			return $result;
		}

		// Activate the plugin.
		$plugin_name = self::get_plugin_name( $plugin_slug );
		if ( is_wp_error( $plugin_name ) ) {
			return $plugin_name;
		}

		if ( ! is_plugin_active( $plugin_name ) ) {
			$activation = activate_plugin( $plugin_name, false, false, true );

			if ( is_wp_error( $activation ) ) {
				return $activation;
			}
		}

		return true;
	}

	/**
	 * Install a free theme. Activating it is left to the user.
	 *
	 * @param string $theme_slug Slug that match on wp.org repo.
	 *
	 * @return true|WP_Error True when the theme is already the active one.
	 */
	public static function install_and_active_theme( string $theme_slug ) {
		if ( ! current_user_can( 'install_themes' ) ) {
			return new WP_Error( 'cap_install', __( 'You are not allowed to install themes.', 'ablocks' ) );
		}

		// Include required WordPress files for theme management.
		require_once ABSPATH . 'wp-admin/includes/theme.php';
		self::require_dependencies();

		// Check if the theme is already installed.
		$installed_themes = wp_get_themes();
		if ( isset( $installed_themes[ $theme_slug ] ) ) {
			return self::theme_activation_status( $theme_slug );
		}

		// Fetch theme information from wp.org repo.
		$theme_info = themes_api('theme_information', array(
			'slug' => $theme_slug,
			'fields' => array(
				'sections' => false,
				'tested' => false,
			),
		));

		if ( is_wp_error( $theme_info ) ) {
			return $theme_info;
		}

		// Only honor downloads that come back from the wp.org theme API
		// over HTTPS on the wp.org CDN. A tampered response could otherwise
		// swap in a third-party package.
		if ( empty( $theme_info->download_link ) ) {
			return new WP_Error( 'no_download', __( 'No download link returned for the theme.', 'ablocks' ) );
		}
		$download_url = (string) $theme_info->download_link;
		if ( ! \ABlocks\Ajax\Dashboard::is_trusted_wporg_download( $download_url ) ) {
			return new WP_Error( 'untrusted_download', __( 'Refusing to install from an untrusted source.', 'ablocks' ) );
		}

		// Set up the installer.
		$upgrader = new Theme_Upgrader( new WP_Ajax_Upgrader_Skin() );
		$result = $upgrader->install( $download_url );

		if ( is_wp_error( $result ) ) {
			return $result;
		}

		return self::theme_activation_status( $theme_slug );
	}

	/**
	 * Whether an installed theme is in use, or what the user has to do about it.
	 *
	 * Changing the active theme is the site owner's decision, so the import
	 * stops and points at the Themes screen instead of switching.
	 *
	 * @param string $theme_slug Theme slug.
	 *
	 * @return true|WP_Error
	 */
	private static function theme_activation_status( string $theme_slug ) {
		if ( in_array( $theme_slug, [ get_template(), get_stylesheet() ], true ) ) {
			return true;
		}

		return new WP_Error(
			'theme_not_active',
			sprintf(
				/* translators: %s: theme name. */
				__( 'The %s theme is installed. Activate it from Appearance > Themes, then run the import again.', 'ablocks' ),
				wp_get_theme( $theme_slug )->get( 'Name' )
			)
		);
	}

	/**
	 * Get plugin name from directory name.
	 *
	 * @param string $directory Directory/slug.
	 *
	 * @return WP_Error|string
	 */
	public static function get_plugin_name( string $directory ) {
		$plugin_data = get_plugins( '/' . $directory );
		$plugin_root_file = count( $plugin_data ) > 0 ? array_key_first( $plugin_data ) : false;
		if ( ! $plugin_root_file ) {
			return new WP_Error( 400, 'Invalid plugin folder!' );
		}

		return $directory . '/' . $plugin_root_file;
	}

	/**
	 * Get theme demos config with raw demo data.
	 *
	 * @return false|array
	 */
	public static function get_theme_demo_config() {
		return apply_filters( 'ablocks/register_theme', [
			'menu_title' => __( 'aBlocks Templates', 'ablocks' ),
			'page_title' => __( 'aBlocks Templates', 'ablocks' ),
			'menu_slug'  => ABLOCKS_PLUGIN_SLUG . '-demo-import',
			'preloaded_demo' => true,
			'preloaded_demo_category' => [], // set blank array for all.
			'demos' => [],
		] );
	}

	/**
	 * Parse remote images from serialized blocks content.
	 *
	 * @param string $block_content Serialized block content.
	 *
	 * @return string
	 */
	public static function parse_remote_images( string $block_content ): string {
		$blocks = parse_blocks( $block_content );
		$blocks = ImageParserFactory::instance()->parse( $blocks );

		$serialized_blocks = '';
		foreach ( $blocks as $block ) {
			$serialized_blocks .= serialize_block( $block );
		}
		return $serialized_blocks;
	}

	/**
	 * Emit a Server-Sent Events message.
	 *
	 * @param mixed $data Data to be JSON-encoded and sent in the message.
	 */
	public static function emit_sse_message( $data ) {
		echo "event: message\n";
		echo 'data: ' . wp_json_encode( $data ) . "\n\n";

		// Extra padding.
		echo esc_html( ':' . str_repeat( ' ', 2048 ) . "\n\n" );

		flush();
	}

	/**
	 * Commonly used dependencies here.
	 *
	 * @return void
	 */
	private static function require_dependencies() {
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/class-wp-upgrader.php';
	}

}
