<?php
namespace ABlocks\Performance;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use ABlocks\Helper;
use ABlocks\Classes\FileUpload;
use ABlocks\Classes\ResponseFilter;

/**
 * Performance Suite — serve inlined stylesheet files from the browser cache.
 *
 * WordPress inlines small stylesheets into <head>: the block library and one
 * <style> per core block on the page. That CSS already exists as files shipped
 * with core, a theme or a plugin, but once inlined the browser downloads it
 * again with every page. This moves it into content-addressed files under
 * uploads, so it is cached once and every cached HTML page shrinks by the same
 * amount.
 *
 * ## Only shipped stylesheets
 *
 * A <style> can also carry CSS somebody typed: Additional CSS, theme.json
 * custom CSS, a block's Custom CSS. None of that may be written to a file, and
 * the markup does not say which is which. So only text that matches the
 * registered stylesheet file on disk is moved; whatever follows it in the same
 * <style>, and every other <style>, stays inline.
 *
 * ## Why per contiguous run, and not one bundle
 *
 * WordPress prints each stylesheet's <link> followed by its own inline <style>,
 * so the inline blocks are interleaved with <link> tags. Concatenating all of
 * them would move CSS across those boundaries and silently reorder the cascade.
 * Each run of adjacent blocks is therefore replaced, in place, by one <link> to
 * that run's CSS in its original order.
 *
 * Runs below a byte threshold are left inline: below roughly a couple of KB a
 * separate request costs more than the bytes saved.
 *
 * File names are a hash of their contents, so they are immutable and never need
 * invalidating. See docs/PAGE-CACHE-PLAN.md.
 */
class StyleConsolidator {

	const DIR_NAME = 'consolidated-css';

	/**
	 * Default minimum run size, in bytes, worth externalising.
	 */
	const DEFAULT_MIN_BYTES = 2048;

	public static function init() {
		if ( is_admin() ) {
			return;
		}

		$enabled = (bool) apply_filters(
			'ablocks/perf/perf_consolidate_css',
			(bool) Helper::get_settings( 'perf_consolidate_css', false )
		);
		if ( ! $enabled ) {
			return;
		}

		// Never reshape the document for a logged-in editor previewing the
		// frontend — consistent with the rest of the Performance Suite.
		if ( is_user_logged_in() && current_user_can( 'edit_posts' )
			&& (bool) apply_filters( 'ablocks/perf/bypass_optimizations_for_editors', true ) ) {
			return;
		}

		$self = new self();

		add_action( 'template_redirect', [ $self, 'filter_page' ] );
	}

	/**
	 * Ask for the finished page.
	 */
	public function filter_page() {
		if ( is_feed() || is_robots() || is_trackback() ) {
			return;
		}
		ResponseFilter::add( [ $this, 'process' ], ResponseFilter::PRIORITY_STYLES );
	}

	/**
	 * Rewrite the document head, replacing large runs of inlined stylesheets with links.
	 *
	 * Must never throw and must always return usable HTML: a failure here should
	 * cost the optimisation, not the page.
	 *
	 * @param string $html Buffered output.
	 * @return string
	 */
	public function process( $html ) {
		if ( ! is_string( $html ) || '' === $html ) {
			return $html;
		}

		try {
			$head_end = stripos( $html, '</head>' );
			if ( false === $head_end ) {
				return $html;
			}

			$head = substr( $html, 0, $head_end );
			$rest = substr( $html, $head_end );

			$runs = $this->find_runs( $head );
			if ( empty( $runs ) ) {
				return $html;
			}

			$min = (int) apply_filters(
				'ablocks/perf/consolidate_css/min_bytes',
				(int) Helper::get_settings( 'perf_consolidate_css_min', self::DEFAULT_MIN_BYTES )
			);

			// Replace from the end backwards so earlier offsets stay valid.
			foreach ( array_reverse( $runs ) as $run ) {
				if ( strlen( $run['css'] ) < $min ) {
					continue;
				}
				$url = $this->store_css( $run['css'] );
				if ( null === $url ) {
					continue;
				}
				// phpcs:ignore WordPress.WP.EnqueuedResources.NonEnqueuedStylesheet -- Replaces an enqueued style in the finished page.
				$tag  = '<link rel="stylesheet" href="' . esc_url( $url ) . '" media="all" />' . $run['tail'];
				$head = substr_replace( $head, $tag, $run['start'], $run['end'] - $run['start'] );
			}

			return $head . $rest;
		} catch ( \Throwable $e ) {
			if ( defined( 'WP_DEBUG' ) && WP_DEBUG ) {
				error_log( 'aBlocks style consolidator: ' . $e->getMessage() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log
			}
			return $html;
		}//end try
	}

	/**
	 * Locate maximal runs of adjacent <style> blocks holding shipped CSS.
	 *
	 * Two blocks belong to the same run only when nothing but whitespace sits
	 * between them. Anything else — a <link>, or CSS that has to stay inline —
	 * ends the run, because merging across it would change the cascade.
	 *
	 * @param string $head Document head.
	 * @return array<int, array{start:int, end:int, css:string, tail:string}>
	 */
	private function find_runs( $head ) {
		$pattern = '#(<style[^>]*\bid=["\']([^"\']+)-inline-css["\'][^>]*>)(.*?)</style>#is';
		if ( ! preg_match_all( $pattern, $head, $matches, PREG_OFFSET_CAPTURE | PREG_SET_ORDER ) ) {
			return [];
		}

		$skip = (array) apply_filters( 'ablocks/perf/consolidate_css/skip_handles', [] );

		$runs     = [];
		$current  = null;
		$prev_end = null;

		foreach ( $matches as $match ) {
			$start  = $match[0][1];
			$end    = $start + strlen( $match[0][0] );
			$open   = $match[1][0];
			$handle = $match[2][0];

			// A media query other than "all" changes when the CSS applies; it
			// cannot be folded in with unconditional rules.
			$conditional = preg_match( '#\bmedia=["\']([^"\']+)["\']#i', $open, $media ) && 'all' !== strtolower( trim( $media[1] ) );

			$parts = $conditional || in_array( $handle, $skip, true ) || in_array( $handle . '-inline-css', $skip, true )
				? null
				: $this->split_shipped_css( $handle, $match[3][0] );

			$adjacent = null !== $prev_end && '' === trim( substr( $head, $prev_end, $start - $prev_end ) );
			if ( null !== $current && ( null === $parts || ! $adjacent ) ) {
				$runs[]  = $current;
				$current = null;
			}
			$prev_end = $end;

			if ( null === $parts ) {
				continue;
			}

			if ( null === $current ) {
				$current = [
					'start' => $start,
					'css'   => '',
				];
			}
			$current['end']  = $end;
			$current['css'] .= $parts['shipped'] . "\n";
			$current['tail'] = '';

			// The rest of the block is printed right after the link, where it was,
			// and nothing may be merged past it.
			if ( '' !== $parts['rest'] ) {
				$current['tail'] = $open . "\n" . $parts['rest'] . "\n</style>";
				$runs[]          = $current;
				$current         = null;
			}
		}//end foreach

		if ( null !== $current ) {
			$runs[] = $current;
		}

		return $runs;
	}

	/**
	 * Separate a stylesheet WordPress inlined from anything added after it.
	 *
	 * @param string $handle Style handle.
	 * @param string $css    Contents of its <style>.
	 * @return array{shipped:string, rest:string}|null Null when the block does
	 *                                                 not begin with the file.
	 */
	private function split_shipped_css( $handle, $css ) {
		$path = wp_styles()->get_data( $handle, 'path' );
		if ( ! is_string( $path ) || '.css' !== substr( $path, -4 ) || ! is_readable( $path ) ) {
			return null;
		}

		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local stylesheet.
		$shipped = trim( (string) file_get_contents( $path ) );
		$css     = trim( $css );

		// A file whose relative URLs core rewrote no longer matches and stays
		// inline, which is also what keeps those URLs correct.
		if ( '' === $shipped || 0 !== strpos( $css, $shipped ) ) {
			return null;
		}

		$rest = trim( substr( $css, strlen( $shipped ) ) );
		// Core notes where inlined CSS came from; on its own that is no CSS.
		if ( preg_match( '~^/\*# sourceURL=[^*]*\*/$~', $rest ) ) {
			$rest = '';
		}

		return [
			'shipped' => $shipped,
			'rest'    => $rest,
		];
	}

	/**
	 * Write CSS to a content-addressed file and return its URL.
	 *
	 * The name is a hash of the contents, so the file is immutable: changed CSS
	 * yields a different name rather than a stale file, and no invalidation
	 * hook is needed anywhere.
	 *
	 * @param string $css Contents of shipped stylesheets, never CSS a user entered.
	 * @return string|null Public URL, or null on failure.
	 */
	private function store_css( $css ) {
		$hash = substr( sha1( $css ), 0, 20 );
		$dir  = self::base_dir();
		$file = $dir . '/' . $hash . '.css';

		if ( ! file_exists( $file ) ) {
			if ( ! is_dir( $dir ) && ! wp_mkdir_p( $dir ) ) {
				return null;
			}
			self::protect_dir();

			// Written through the page-cache store so both features share one
			// atomic write-then-rename implementation.
			if ( ! \ABlocks\Classes\PageCache\Store::put_file( $file, $css ) ) {
				return null;
			}
		}

		return self::base_url() . '/' . $hash . '.css';
	}

	/**
	 * Absolute path to the consolidated CSS directory.
	 *
	 * @return string
	 */
	public static function base_dir() {
		$upload = new FileUpload();
		return untrailingslashit( $upload->get_upload_dir() ) . '/' . self::DIR_NAME;
	}

	/**
	 * Public URL of the consolidated CSS directory.
	 *
	 * @return string
	 */
	public static function base_url() {
		$upload = new FileUpload();
		return untrailingslashit( $upload->get_upload_url() ) . '/' . self::DIR_NAME;
	}

	/**
	 * Drop an index.php guard so the directory cannot be browsed.
	 */
	private static function protect_dir() {
		$index = self::base_dir() . '/index.php';
		if ( ! file_exists( $index ) ) {
			\ABlocks\Classes\PageCache\Store::put_file( $index, "<?php\n// Silence is golden.\n" );
		}
	}

	/**
	 * Delete consolidated files untouched for longer than $days.
	 *
	 * Files are content-addressed and referenced by cached HTML, so they must
	 * never be purged alongside the page cache — doing so would leave cached
	 * pages pointing at stylesheets that no longer exist. Age-based collection
	 * is the safe way to reclaim space.
	 *
	 * @param int $days Age threshold.
	 * @return int Files removed.
	 */
	public static function prune( $days = 30 ) {
		$dir = self::base_dir();
		if ( ! is_dir( $dir ) ) {
			return 0;
		}
		$cutoff  = time() - ( max( 1, (int) $days ) * DAY_IN_SECONDS );
		$removed = 0;
		// phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- Return value is checked; a directory vanishing mid-sweep is normal.
		$entries = @scandir( $dir );
		if ( false === $entries ) {
			return 0;
		}
		foreach ( $entries as $entry ) {
			if ( '.css' !== substr( $entry, -4 ) ) {
				continue;
			}
			$path = $dir . '/' . $entry;
			if ( filemtime( $path ) < $cutoff ) {
				wp_delete_file( $path );
				$removed++;
			}
		}
		return $removed;
	}
}
