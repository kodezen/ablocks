<?php
namespace ABlocks\Classes;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Makes author-written CSS safe to wrap in a rule and print in a `<style>` tag.
 *
 * Wrapping custom CSS in `@scope (.block) { … }` only contains it while the
 * CSS cannot close that wrapper itself, and pattern matching cannot tell: a
 * brace inside a string, a comment or an unquoted `url()` is text, and the
 * same brace outside one ends the block. So the input is read the way a
 * browser reads it (CSS Syntax Level 3) and re-emitted balanced.
 *
 * Anything dropped is replaced by a space, never by nothing, so removing a
 * character cannot join its neighbours into a new token. For the same reason
 * `</` is dealt with token by token: rewriting it afterwards could turn the
 * start of a comment into plain text.
 */
class CustomCss {

	/** At-rules that load outside CSS or only make sense at the top of a file. */
	const BLOCKED_AT_RULES = [ 'import', 'charset', 'namespace' ];

	const CLOSERS = [
		'{' => '}',
		'(' => ')',
		'[' => ']',
	];

	/** A CSS escape: up to six hex digits, or any other single character. */
	const ESCAPE = '\\\\(?:[0-9a-fA-F]{1,6}[ \t\n]?|[^\n0-9a-fA-F])';

	/** Option prefix for the custom CSS a generated page stylesheet leaves out. */
	const PAGE_OPTION_PREFIX = 'ablocks_page_custom_css_';

	/**
	 * CSS set aside since start_collecting(), or null when not collecting.
	 *
	 * @var string|null
	 */
	private static $collected = null;

	/**
	 * Custom CSS saved during this request, by page.
	 *
	 * When two first visits compile the same page together, the option written by
	 * the other request can still look missing here.
	 *
	 * @var array<string, string>
	 */
	private static $saved = [];

	/**
	 * Start keeping user-entered CSS out of the CSS being compiled.
	 *
	 * The generated page stylesheets are files, and CSS somebody typed must not
	 * be written to one. It is saved with save_for_page() and printed inline.
	 */
	public static function start_collecting() {
		self::$collected = '';
	}

	/**
	 * Stop, and return what was set aside.
	 *
	 * @return string
	 */
	public static function stop_collecting() {
		$css             = (string) self::$collected;
		self::$collected = null;
		return $css;
	}

	/**
	 * Pass user-entered CSS through, or set it aside while collecting.
	 *
	 * @param string $css Sanitized CSS.
	 * @return string The CSS to compile in place.
	 */
	public static function emit( $css ) {
		if ( null === self::$collected || '' === $css ) {
			return $css;
		}
		self::$collected .= $css . "\n";
		return '';
	}

	/**
	 * Remember the custom CSS that belongs with a generated page stylesheet.
	 *
	 * @param string $page Stylesheet name without extension.
	 * @param string $css  Collected CSS.
	 */
	public static function save_for_page( $page, $css ) {
		self::$saved[ $page ] = trim( $css );
		if ( '' === trim( $css ) ) {
			delete_option( self::PAGE_OPTION_PREFIX . $page );
			return;
		}
		update_option( self::PAGE_OPTION_PREFIX . $page, $css, false );
	}

	/**
	 * The custom CSS to print next to a generated page stylesheet.
	 *
	 * @param string $page Stylesheet name without extension.
	 * @return string
	 */
	public static function get_for_page( $page ) {
		$css = isset( self::$saved[ $page ] ) ? self::$saved[ $page ] : get_option( self::PAGE_OPTION_PREFIX . $page, '' );
		return self::escape_end_tags( $css );
	}

	/**
	 * Forget the saved custom CSS of every page.
	 */
	public static function delete_for_all_pages() {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$names = $wpdb->get_col(
			$wpdb->prepare(
				"SELECT option_name FROM {$wpdb->options} WHERE option_name LIKE %s",
				$wpdb->esc_like( self::PAGE_OPTION_PREFIX ) . '%'
			)
		);
		foreach ( $names as $name ) {
			delete_option( $name );
		}
	}

	/**
	 * Stop CSS from closing the `<style>` element it is printed in.
	 *
	 * Every end tag needs a literal `</`. Writing it `<\/` keeps the meaning
	 * inside a CSS string or url (an escaped slash is a slash) and, unlike
	 * deleting the tag name, leaves nothing that can close up into a new one.
	 *
	 * @param mixed $css CSS text.
	 * @return string
	 */
	public static function escape_end_tags( $css ) {
		if ( ! is_scalar( $css ) ) {
			return '';
		}
		return str_replace( '</', '<\/', str_replace( "\0", '', (string) $css ) );
	}

	/**
	 * Reduce a selector to the characters a wrapper class selector needs.
	 *
	 * @param mixed $selector Selector.
	 * @return string
	 */
	public static function wrapper_selector( $selector ) {
		return is_scalar( $selector )
			? trim( (string) preg_replace( '/[^\w\-.#:\s>~+*,\x80-\xff]/', '', (string) $selector ) )
			: '';
	}

	/**
	 * Return the CSS with balanced blocks and without blocked at-rules.
	 *
	 * @param mixed $css Author-written CSS.
	 * @return string
	 */
	public static function sanitize( $css ) {
		if ( ! is_scalar( $css ) ) {
			return '';
		}

		$css    = str_replace( [ "\0", "\r\n", "\r", "\f" ], [ '', "\n", "\n", "\n" ], (string) $css );
		$ident  = '/\G(?:[A-Za-z0-9_\-\x80-\xff]|' . self::ESCAPE . ')++/';
		$length = strlen( $css );
		$out    = '';
		$stack  = [];
		$i      = 0;

		while ( $i < $length ) {
			$char = $css[ $i ];

			// Comment.
			if ( '/' === $char && '*' === substr( $css, $i + 1, 1 ) ) {
				$end = strpos( $css, '*/', $i + 2 );
				if ( false === $end ) {
					break;
				}
				$out .= str_replace( '<', ' ', substr( $css, $i, $end + 2 - $i ) );
				$i    = $end + 2;
				continue;
			}

			// String. One that is never closed becomes an empty one; leaving only
			// a space would turn `url("…` into the start of an unquoted url().
			if ( '"' === $char || "'" === $char ) {
				$inside = '"' === $char ? '[^"\\\\\n]' : "[^'\\\\\n]";
				$body   = self::match( '/\G' . $char . '(?:' . $inside . '++|\\\\.)*+/s', $css, $i );
				$i     += max( 1, strlen( $body ) );
				if ( '' !== $body && $i < $length && $css[ $i ] === $char ) {
					$out .= self::escape_end_tags( $body ) . $char;
					$i++;
				} else {
					$out .= '""';
				}
				continue;
			}

			// At-rule keyword.
			if ( '@' === $char ) {
				$name = self::match( $ident, $css, $i + 1 );
				if ( '' !== $name && ! self::is_number_start( $name ) ) {
					$i += 1 + strlen( $name );
					if ( in_array( self::decode( $name ), self::BLOCKED_AT_RULES, true ) ) {
						$i   += strlen( self::match( '/\G(?:[^;"\'{}()\\\\]++|"[^"\\\\\n]*+"|\'[^\'\\\\\n]*+\'|\((?:"[^"\\\\\n]*+"|\'[^\'\\\\\n]*+\'|[^)"\'\\\\]++)*+\))*+;?/', $css, $i ) );
						$out .= ' ';
					} else {
						$out .= '@' . self::escape_name( $name );
					}
					continue;
				}
			}

			// Name, number or function.
			$name = self::match( $ident, $css, $i );
			if ( '' !== $name ) {
				$previous = $i > 0 ? $css[ $i - 1 ] : '';
				$i       += strlen( $name );
				$is_url   = '(' === substr( $css, $i, 1 )
					&& '#' !== $previous
					&& ! self::is_number_start( $name )
					&& 'url' === self::decode( $name );

				if ( $is_url && ! preg_match( '/\G\([ \t\n]*+["\']/', $css, $m, 0, $i ) ) {
					// An unquoted url() is a single token, so quotes and braces
					// in it are not quotes and braces.
					$url = self::match( '/\G\([ \t\n]*+(?:[^\\\\()"\'\s\x00-\x1f\x7f]++|' . self::ESCAPE . ')*+[ \t\n]*+\)/', $css, $i );
					if ( '' !== $url ) {
						$out .= 'url' . self::escape_end_tags( $url );
						$i   += strlen( $url );
					} else {
						// Malformed: a browser discards it up to the next `)`.
						$i   += strlen( self::match( '/\G(?:[^)\\\\]++|\\\\.|\\\\$)*+\)?/s', $css, $i ) );
						$out .= ' ';
					}
					continue;
				}//end if

				$out .= self::escape_name( $name );
				continue;
			}

			$i++;

			if ( isset( self::CLOSERS[ $char ] ) ) {
				$stack[] = self::CLOSERS[ $char ];
				$out    .= $char;
			} elseif ( '}' === $char || ')' === $char || ']' === $char ) {
				// Only the bracket that is actually open may be closed.
				if ( $stack && end( $stack ) === $char ) {
					array_pop( $stack );
					$out .= $char;
				} else {
					$out .= ' ';
				}
			} elseif ( '\\' === $char ) {
				$out .= ' ';
			} elseif ( '<' === $char ) {
				// Range media queries, `(width < 600px)`, are the only use.
				$out .= preg_match( '/\G[\s=\d]/', $css, $m, 0, $i ) ? '<' : ' ';
			} else {
				$out .= $char;
			}
		}//end while

		return $out . implode( '', array_reverse( $stack ) );
	}

	/**
	 * The text a pattern matches at an offset, or ''.
	 *
	 * @param string $pattern Pattern anchored with \G.
	 * @param string $css     Subject.
	 * @param int    $offset  Where to match.
	 * @return string
	 */
	private static function match( $pattern, $css, $offset ) {
		return 1 === preg_match( $pattern, $css, $m, 0, $offset ) ? $m[0] : '';
	}

	/**
	 * Whether a run of name characters begins a number (`1url`), not a name.
	 *
	 * @param string $name Raw characters.
	 * @return bool
	 */
	private static function is_number_start( $name ) {
		return 1 === preg_match( '/^-?\d/', $name );
	}

	/**
	 * Spell an escaped `<` in a name as a hex escape, so a `/` after it cannot
	 * complete an end tag.
	 *
	 * @param string $name Raw name.
	 * @return string
	 */
	private static function escape_name( $name ) {
		return str_replace( '\\<', '\\3c ', $name );
	}

	/**
	 * Resolve escapes so `\69mport` compares equal to `import`.
	 *
	 * @param string $name Raw name.
	 * @return string Lowercase name.
	 */
	private static function decode( $name ) {
		$name = preg_replace_callback(
			'/\\\\(?:([0-9a-fA-F]{1,6})[ \t\n]?|(.))/s',
			static function ( $m ) {
				if ( isset( $m[2] ) ) {
					return $m[2];
				}
				$code = hexdec( $m[1] );
				return $code > 0 && $code < 128 ? chr( $code ) : '?';
			},
			$name
		);
		return strtolower( (string) $name );
	}
}
