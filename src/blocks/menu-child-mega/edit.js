import React, { useMemo, useEffect, useState, useCallback } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import { getWrapperCSS, getWrapperHoverCSS } from './styling';

const sameLayout = ( a, b ) =>
	a === b ||
	( !! a &&
		!! b &&
		Object.keys( a ).every(
			( key ) => Math.abs( a[ key ] - b[ key ] ) < 0.5
		) );

export default function Edit( props ) {
	const { isSelected, attributes, setAttributes, clientId } = props;
	const { block_id } = attributes;
	// What full-width.js measured for the panel, for the Content Width readout.
	const [ layout, setLayout ] = useState( null );
	const onMeasure = useCallback(
		( next ) =>
			setLayout( ( current ) =>
				sameLayout( current, next ) ? current : next
			),
		[]
	);
	useEffect( () => {
		if ( ! block_id || block_id !== clientId ) {
			setAttributes( {
				block_id: clientId,
			} );
		}
	}, [ block_id, clientId ] );
	const generatedCSS = useMemo( () => {
		const cssGenerator = new CSSGenerator( attributes, clientId );
		cssGenerator.addClassStyles(
			'{{WRAPPER}}',
			getWrapperCSS( attributes ),
			getWrapperCSS( attributes, 'Tablet' ),
			getWrapperCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) =>
				getWrapperCSS( attributes, device )
			)
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}}:hover',
			getWrapperHoverCSS( attributes ),
			getWrapperHoverCSS( attributes, 'Tablet' ),
			getWrapperHoverCSS( attributes, 'Mobile' )
		);
		return cssGenerator.generateCSS();
	}, [ attributes ] );

	return (
		<>
			<style>{ generatedCSS }</style>
			{ isSelected && <Settings { ...props } layout={ layout } /> }
			<Render { ...props } onMeasure={ onMeasure } />
		</>
	);
}
