import React, { useEffect, useRef, useState } from 'react';
import { __ } from '@wordpress/i18n';
import RenderContainer from '@Components/block-container/render2';
import { BlockControls } from '@wordpress/block-editor';
import { Spinner } from '@wordpress/components';
import metadata from './block.json';
import { getRenderDomElement } from '@Utils/helper';

export default function Render( props ) {
	const { attributes, setAttributes } = props;
	const {
		block_id,
		data,
		options,
		chartType,
		chartHeight,
		chartWidth,
		chartBG,
	} = attributes;

	const [ isLoading, setIsLoading ] = useState( false );

	// Reference for the canvas
	const chartRef = useRef( null );

	const chartInstanceRef = useRef( null );

	useEffect( () => {
		let active = true;
		setIsLoading( true );

		// Clean up any previous chart instance.
		if ( chartInstanceRef.current ) {
			chartInstanceRef.current.destroy();
			chartInstanceRef.current = null;
		}

		// Load Chart.js on demand so it stays out of the main editor bundle.
		// NOTE: the <canvas> stays mounted while loading (spinner is an overlay),
		// so it's still in the DOM when this resolves.
		import( /* webpackChunkName: "ablocks-chart" */ './chart' ).then(
			( { default: Chart } ) => {
				if ( ! active ) {
					return;
				}
				const element = getRenderDomElement(
					`.ablocks-block-${ block_id }.ablocks-block--chart canvas`
				);
				if ( element ) {
					const ctx = element.getContext( '2d' );
					chartInstanceRef.current = new Chart(
						element,
						attributes,
						ctx
					);
				}
				setIsLoading( false );
			}
		);

		return () => {
			active = false;
			if ( chartInstanceRef.current ) {
				chartInstanceRef.current.destroy();
			}
		};
	}, [ data, options, chartType ] );
	useEffect( () => {
		const updatedHeight = {
			...chartHeight,
			value: ( chartWidth.value * 620 ) / 100,
			valueTablet: ( chartWidth.valueTablet * 620 ) / 100,
			valueMobile: ( chartWidth.valueMobile * 620 ) / 100,
			valueUnit: 'px',
			valueUnitTablet: 'px',
			valueUnitMobile: 'px',
		};

		setAttributes( { chartHeight: updatedHeight } );
	}, [ chartType, chartWidth ] );

	return (
		<React.Fragment>
			<BlockControls></BlockControls>
			<RenderContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
			>
				{ isLoading && <Spinner /> }
				<canvas
					className="ablocks-chart-canvas"
					ref={ chartRef }
					style={ {
						display: 'block',
						boxSizing: 'border-box',
						background: chartBG,
					} }
				></canvas>
			</RenderContainer>
		</React.Fragment>
	);
}
