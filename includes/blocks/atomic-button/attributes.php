<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$attributes = include __DIR__ . '/../atomic-shared/attributes.php';
$attributes['text']      = [ 'type' => 'string', 'default' => 'Click here' ];
$attributes['ariaLabel'] = [ 'type' => 'string', 'default' => '' ];

return $attributes;
