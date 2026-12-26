<?php
/**
 * WordPress 6.8 only: includes the real template inside one output buffer, the
 * way WordPress 6.9 and later do by themselves. See Classes\ResponseFilter.
 *
 * A file rather than a method so that the template still runs in the global
 * scope, as themes expect.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ablocks_buffer_level = ob_get_level();

ob_start(
	[ \ABlocks\Classes\ResponseFilter::class, 'apply' ],
	0,
	PHP_OUTPUT_HANDLER_STDFLAGS ^ PHP_OUTPUT_HANDLER_FLUSHABLE
);

include \ABlocks\Classes\ResponseFilter::template();

// Close this buffer and any the template left open above it, nothing below.
while ( ob_get_level() > $ablocks_buffer_level && ob_end_flush() ) {
	continue;
}
