import React, { useLayoutEffect, useRef } from 'react';
import classNames from 'classnames';
import RenderChildContainer from '@Components/block-container/childRender';
import { useInnerBlocksProps } from '@wordpress/block-editor';
import metadata from './block.json';
import GetDeviceType from '@Utils/get-device-type';
import {
	FULL_WIDTH_CLASS,
	clearFullWidthMegaMenu,
	fitFullWidthMegaMenu,
} from './full-width';
const propTypes = {};

const defaultProps = {};

export default function Render( props ) {
	const deviceType = GetDeviceType();
	const { attributes, onMeasure } = props;
	const { block_id, fullWidth } = attributes;
	const panelRef = useRef();
	// Margins and borders move the edges the panel is fitted to; padding and
	// Content Width change the content box reported back for the readout.
	const geometry = JSON.stringify( [
		attributes.margin,
		attributes.border,
		attributes.padding,
		attributes.contentWidth,
	] );
	const onMeasureRef = useRef( onMeasure );
	onMeasureRef.current = onMeasure;

	useLayoutEffect( () => {
		const panel = panelRef.current;
		if ( ! fullWidth || ! panel ) {
			onMeasureRef.current?.( null );
			return;
		}
		const view = panel.ownerDocument.defaultView;
		const fit = () =>
			onMeasureRef.current?.( fitFullWidthMegaMenu( panel ) );
		fit();
		// The canvas resizing (device preview, sidebars), the menu moving
		// inside its header or that header changing size all move the edges
		// the panel and its content line up with.
		const observer = new view.ResizeObserver( fit );
		observer.observe( panel.ownerDocument.body );
		const menu = panel.closest( '.ablocks-block--menu' );
		if ( menu ) {
			observer.observe( menu );
			if ( menu.parentElement ) {
				observer.observe( menu.parentElement );
			}
		}
		return () => {
			observer.disconnect();
			clearFullWidthMegaMenu( panel );
			onMeasureRef.current?.( null );
		};
	}, [ fullWidth, deviceType, geometry ] );
	const allowedBlocks = [ 'ablocks/container' ];
	const template = [ [ 'ablocks/container' ] ];
	const { children, innerBlocksProps } = useInnerBlocksProps(
		{},
		{
			template,
			allowedBlocks,
		}
	);
	return (
		<RenderChildContainer
			blockId={ block_id }
			name={ metadata.name }
			attributes={ attributes }
			{ ...innerBlocksProps }
			className={ classNames(
				'ablocks-menu-child-mega--editor ablocks-menu-child-mega',
				{ [ FULL_WIDTH_CLASS ]: fullWidth }
			) }
			blockProps={ { ref: panelRef } }
			allowQuickEdit={ deviceType !== 'Mobile' && true }
		>
			{ children }
		</RenderChildContainer>
	);
}

Render.propTypes = propTypes;
Render.defaultProps = defaultProps;
