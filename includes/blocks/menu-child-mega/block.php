<?php
namespace ABlocks\Blocks\MenuChildMega;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use ABlocks\Classes\BlockBaseAbstract;
use ABlocks\Classes\CssGenerator;
use ABlocks\Controls\Border;
use ABlocks\Controls\Color;
use ABlocks\Controls\Dimensions;
use ABlocks\Controls\Range;

class Block extends BlockBaseAbstract {
	protected $parent_block_name = 'menu';
	protected $block_name = 'menu-child-mega';

	public function build_css( $attributes ) {

		$css_generator = new CssGenerator( $attributes, $this->block_name );
		// Wrapper CSS
		$css_generator->add_class_styles(
			'{{WRAPPER}}',
			$this->get_wrapper_css( $attributes, '' ),
			$this->get_wrapper_css( $attributes, 'Tablet' ),
			$this->get_wrapper_css( $attributes, 'Mobile' ),
			$css_generator->custom_device_map( function ( $device ) use ( $attributes ) { return $this->get_wrapper_css( $attributes, $device ); } )
		);
		$css_generator->add_class_styles(
			'{{WRAPPER}}:hover',
			$this->get_wrapper_hover_css( $attributes, '' ),
			$this->get_wrapper_hover_css( $attributes, 'Tablet' ),
			$this->get_wrapper_hover_css( $attributes, 'Mobile' )
		);
		return $css_generator->generate_css();
	}

	private function get_wrapper_css( $attributes, $device = '' ) {
		$css = [];
		if ( isset( $attributes['height'] ) && $attributes['height'] > 0 ) {
			$css['overflow-y'] = 'auto';
			$css['overflow-x'] = 'hidden';
		}
		// A full-width panel is sized and placed by full-width.js instead.
		$placement_css = [];
		if ( empty( $attributes['fullWidth'] ) ) {
			$placement_css = array_merge(
				Range::get_css([
					'attributeValue' => $attributes['width'],
					'attribute_object_key' => 'value',
					'isResponsive' => true,
					'defaultValue' => 100,
					'hasUnit' => true,
					'unitDefaultValue' => '%',
					'property' => 'width',
					'device' => $device,
				]),
				Range::get_css([
					'attributeValue' => $attributes['positionX'],
					'attribute_object_key' => 'value',
					'isResponsive' => true,
					'defaultValue' => 0,
					'property' => 'left',
					'unitDefaultValue' => '%',
					'hasUnit' => true,
					'device' => $device,
				])
			);
		}
		$background = Color::get_css( $attributes['background'] ?? '' );
		return array_merge(
			$placement_css,
			Range::get_css([
				'attributeValue' => $attributes['height'],
				'attribute_object_key' => 'value',
				'isResponsive' => true,
				'hasUnit' => true,
				'unitDefaultValue' => 'px',
				'property' => 'height',
				'device' => $device,
			]),
			$background ? [ 'background' => $background ] : [],
			Border::get_css( $attributes['border'] ?? [], '', $device ),
			Dimensions::get_css( $attributes['margin'] ?? [], 'margin', $device ),
			$this->get_padding_css( $attributes, $device ),
			$this->get_gutter_css( $attributes, $device ),
			$css
		);
	}

	private function get_wrapper_hover_css( $attributes, $device = '' ) {
		return Border::get_hover_css( $attributes['border'] ?? [], '', $device );
	}

	/**
	 * The panel's padding is assembled in style.css from custom properties, so
	 * the full-width gutters can be added to the padding the author set.
	 * Mirrors getPaddingCSS() in src/blocks/menu-child-mega/styling.js.
	 */
	private function get_padding_css( $attributes, $device = '' ) {
		$vars = [];
		foreach ( Dimensions::get_css( $attributes['padding'] ?? [], 'padding', $device ) as $property => $value ) {
			$sides = 'padding' === $property ? [ 'top', 'right', 'bottom', 'left' ] : [ str_replace( 'padding-', '', $property ) ];
			foreach ( $sides as $side ) {
				$vars[ '--ablocks-mega-menu-padding-' . $side ] = $value;
			}
		}
		return $vars;
	}

	/**
	 * Full width: keeps the content within Content Width, centred in the panel.
	 * --ablocks-mega-menu-inner-width is set by full-width.js; while it is unset
	 * the gutters are invalid and style.css falls back to 0. With no Content
	 * Width, full-width.js measures gutters that line the content up with the
	 * menu's container instead. Mirrors getGutterCSS() in styling.js.
	 */
	private function get_gutter_css( $attributes, $device = '' ) {
		if ( empty( $attributes['fullWidth'] ) ) {
			return [];
		}
		$content_width = Range::get_css([
			'attributeValue' => $attributes['contentWidth'] ?? [],
			'attributeObjectKey' => 'value',
			'isResponsive' => true,
			'hasUnit' => true,
			'property' => 'value',
			'unitDefaultValue' => 'px',
			'device' => $device,
		]);
		if ( ! isset( $content_width['value'] ) || '' === (string) $content_width['value'] ) {
			return [];
		}
		$panel = 'var(--ablocks-mega-menu-inner-width)';
		$width = '%' === $content_width['valueUnit']
			? "calc({$panel} * {$content_width['value']} / 100)"
			: $content_width['value'] . $content_width['valueUnit'];
		$gutter = "calc(({$panel} - min({$panel}, {$width})) / 2)";
		return [
			'--ablocks-mega-menu-gutter-left' => $gutter,
			'--ablocks-mega-menu-gutter-right' => $gutter,
		];
	}
}
