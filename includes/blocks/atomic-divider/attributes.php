<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$attributes = include __DIR__ . '/../atomic-shared/attributes.php';
// Hides the line from assistive technology when it is purely visual.
$attributes['decorative'] = [ 'type' => 'boolean', 'default' => false ];

return $attributes;
