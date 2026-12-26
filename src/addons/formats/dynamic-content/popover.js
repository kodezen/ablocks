import React, { useEffect, useCallback, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Popover, Button } from '@wordpress/components';
import { Spinner } from '@wordpress/components';

import DynamicTags from './dynamic-tags';
import './popover.scss';
import { initialSettings } from './constants';

const DynamicContentPopover = ( props ) => {
	const {
		onClose,
		onApply,
		settings,
		setSettings,
		isProcessingData,
		value,
		isActive,
	} = props;
	const { source, source_id, group_item } = settings;
	const [ shouldButtonBeDisabled, setShouldButtonBeDisabled ] =
		useState( false );

	const getDynamicContentFormatAttributes = useCallback(
		() =>
			value.activeFormats?.find(
				( item ) => 'ablocks/dynamic-content' === item.type
			)?.attributes || {},
		[ value.start, value.end ]
	);

	useEffect( () => {
		const { source = '', field = '' } = getDynamicContentFormatAttributes();
		const dynamicContentAttribute = { ...initialSettings };
		dynamicContentAttribute.source = source;

		if ( 'current-date-time' === source ) {
			const fieldsArray = field.split( '|' );
			dynamicContentAttribute.TimeFormatOfCurrentDateTime =
				fieldsArray?.[ 0 ] || '';
			dynamicContentAttribute.DateFormatOfCurrentDateTime =
				fieldsArray?.[ 1 ] || '';
			dynamicContentAttribute.customFormatOfCurrentDateTime =
				fieldsArray?.[ 2 ] || '';
			dynamicContentAttribute.fallback = fieldsArray?.[ 3 ] || '';
		} else {
			const sourceCurrentOrPostType =
				source.match( /^(current|post-type)/i );
			if ( sourceCurrentOrPostType ) {
				const matchedSource = sourceCurrentOrPostType[ 0 ];
				dynamicContentAttribute.source = matchedSource;
				if ( 'post-type' === matchedSource ) {
					const [ , matchedSourceType, matchedSourceId ] =
						source.split( '|' );
					if ( matchedSourceType ) {
						dynamicContentAttribute.source_type = matchedSourceType;
					}
					if ( matchedSourceId ) {
						dynamicContentAttribute.source_id = matchedSourceId;
					}
				}
			}
			const [ group_item, fallback, ...optionsOfField ] =
				field.split( '|' );
			dynamicContentAttribute.group_item = group_item || '';
			dynamicContentAttribute.fallback = fallback || '';

			if ( ! source || sourceCurrentOrPostType ) {
				switch ( group_item ) {
					case 'post-custom-field': {
						dynamicContentAttribute.metaKey =
							optionsOfField[ 0 ] || '';

						break;
					}

					case 'post-date':
					case 'post-time': {
						dynamicContentAttribute.dateTimeType =
							optionsOfField[ 0 ] || '';

						dynamicContentAttribute.dateTimeFormat =
							optionsOfField[ 1 ] || '';

						dynamicContentAttribute.customDateTimeFormat =
							optionsOfField[ 2 ] || '';

						break;
					}

					case 'post-excerpt': {
						dynamicContentAttribute.excerptWords =
							optionsOfField[ 0 ]
								? parseInt( optionsOfField[ 0 ] )
								: '';

						break;
					}

					case 'post-terms': {
						dynamicContentAttribute.taxonomy =
							optionsOfField[ 0 ] || '';

						dynamicContentAttribute.termsSeparator =
							optionsOfField[ 1 ] || '';

						break;
					}
				}
			}
		}

		setSettings( { dynamicContentAttribute } );

		return () => {
			setSettings( { dynamicContentAttribute: initialSettings } );
		};
	}, [ getDynamicContentFormatAttributes ] );

	useEffect( () => {
		const sourceCurrentOrPostType = source.match( /^(current|post-type)/i );
		if (
			! source ||
			( sourceCurrentOrPostType && ! source.includes( 'current-' ) )
		) {
			const matchedSource = sourceCurrentOrPostType?.[ 0 ];
			let isDisableButton = false;
			if ( 'post-type' === matchedSource ) {
				isDisableButton = ! ( source_id && group_item );
			} else {
				isDisableButton = ! group_item;
			}
			setShouldButtonBeDisabled( isDisableButton );
		} else {
			setShouldButtonBeDisabled( false );
		}
	}, [ source, source_id, group_item ] );

	return (
		<Popover
			className="ablocks-richtext-dynamic-content--settings-popover"
			onClose={ onClose }
			// Anchored under the toolbar button, which on a phone sits well
			// right of centre; without `shift` the panel ran off the screen.
			shift
		>
			{ isProcessingData ? (
				<Spinner />
			) : (
				<DynamicTags
					settings={ settings }
					setSettings={ setSettings }
					attributeName={ 'dynamicContentAttribute' }
					attributeValue={ settings }
					setAttributes={ setSettings }
				/>
			) }
			{ ! shouldButtonBeDisabled && (
				<Button
					isPrimary
					onClick={ () => {
						onApply();
					} }
				>
					{ isActive
						? __( 'Update', 'ablocks' )
						: __( 'Apply', 'ablocks' ) }
				</Button>
			) }
		</Popover>
	);
};

export default DynamicContentPopover;
