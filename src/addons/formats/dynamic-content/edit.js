import React, { useState, useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import { applyFormat, insert, remove } from '@wordpress/rich-text';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarButton } from '@wordpress/components';
import { useDynamicData } from './use-format-dynamic-data';
import DynamicContentPopover from './popover';
import { initialSettings } from './constants';
import { getFormatBoundary } from '../helper';

const edit = ( props ) => {
	const { isActive, onChange, value } = props;
	const [ showSettingsPopover, setShowSettingsPopover ] = useState( false );

	const [ settings, setSettings ] = useState( {
		dynamicContentAttribute: initialSettings,
	} );

	const { data: dynamicValue, isProcessingData } = useDynamicData( {
		attributes: settings,
	} );

	const { dynamicContentAttribute } = settings;

	const {
		source,
		source_type,
		source_id,
		group_item,
		fallback,
		excerptWords,
		dateTimeType,
		dateTimeFormat,
		customDateTimeFormat,
		taxonomy,
		termsSeparator,
		metaKey,
		DateFormatOfCurrentDateTime = '',
		customFormatOfCurrentDateTime = '',
		TimeFormatOfCurrentDateTime = '',
	} = dynamicContentAttribute;

	useEffect( () => {
		const handleInteraction = ( e ) => {
			if ( e.target.closest( '.ablocks-richtext-dynamic-content' ) ) {
				setShowSettingsPopover( true );
			}
		};

		document.addEventListener( 'mousedown', handleInteraction );
		document.addEventListener( 'pointerdown', handleInteraction );

		return () => {
			document.removeEventListener( 'mousedown', handleInteraction );
			document.removeEventListener( 'pointerdown', handleInteraction );
		};
	}, [] );

	return (
		<BlockControls group="other">
			<ToolbarButton
				icon={ isActive ? 'database-remove' : 'database-add' }
				title={ __( 'Ablocks Dynamic Content', 'ablocks' ) }
				isActive={ isActive }
				onClick={ () => {
					setShowSettingsPopover( true );
				} }
			/>
			{ showSettingsPopover && (
				<DynamicContentPopover
					value={ value }
					isProcessingData={ isProcessingData }
					onChange={ onChange }
					settings={ dynamicContentAttribute }
					setSettings={ setSettings }
					isActive={ isActive }
					onClose={ () => {
						setShowSettingsPopover( false );
					} }
					onApply={ () => {
						const attributes = {};

						let dataSource = source || '';
						let dataField = '';
						if ( 'post-type' === source || 'current' === source ) {
							if ( 'post-type' === source ) {
								dataSource += `|${ source_type }|${ source_id }`;
							}

							dataField = `${ group_item }|${ fallback }`;
							switch ( group_item ) {
								case 'post-custom-field': {
									dataField += `|${ metaKey }`;
									break;
								}

								case 'post-date':
								case 'post-time': {
									dataField += `|${ dateTimeType }|${ dateTimeFormat }|${ customDateTimeFormat }`;
									break;
								}

								case 'post-excerpt': {
									dataField += `|${ excerptWords }`;
									break;
								}

								case 'post-terms': {
									dataField += `|${ taxonomy }|${ termsSeparator }`;
									break;
								}
							}
						} else if ( 'site-tagline' === source ) {
							dataField = `|${ fallback }`;
						} else if ( 'site-title' === source ) {
							dataField = `|${ fallback }`;
						} else if ( 'current-date-time' === source ) {
							dataField = `${ TimeFormatOfCurrentDateTime }|${ DateFormatOfCurrentDateTime }|${ customFormatOfCurrentDateTime }|${ fallback }`;
						}

						attributes.source = dataSource;
						attributes.field = dataField;
						attributes.editable = 'false';

						const formatType = 'ablocks/dynamic-content';
						const format = {
							type: formatType,
							attributes,
						};

						let newValue = value;
						if ( ! isActive ) {
							if ( value.start !== value.end ) {
								newValue = remove(
									value,
									value.start,
									value.end
								);
							}
							newValue = insert( newValue, dynamicValue );
							newValue = {
								...newValue,
								start: value.start,
							};
						} else {
							const { start, end } = getFormatBoundary(
								value,
								formatType
							);
							newValue = {
								...value,
								start: start + 1,
								end,
							};
							newValue = remove( newValue, start, end );
							newValue = insert( newValue, dynamicValue );
							newValue = {
								...newValue,
								start,
							};
						}

						onChange( applyFormat( newValue, format ) );
					} }
				/>
			) }
		</BlockControls>
	);
};

export default edit;
