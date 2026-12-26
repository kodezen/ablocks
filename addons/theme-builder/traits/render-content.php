<?php
namespace ABlocksThemeBuilder\Traits;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use ABlocksThemeBuilder\TemplateMarkup;

trait RenderContent {
	/**
	 * A published template's HTML, escaped and ready to print.
	 *
	 * @param int|string $post_id Template ID.
	 * @return string
	 */
	public function get_rendered_block_content_by_id( $post_id ) {
		$post = get_post( $post_id );

		if (
			$post
			&& $post->post_status === 'publish'
			&& $post->post_type === 'ablocks_tb'
			&& empty( $post->post_password )
		) {
			return TemplateMarkup::render( $post->post_content );
		}

		return '';
	}
}
