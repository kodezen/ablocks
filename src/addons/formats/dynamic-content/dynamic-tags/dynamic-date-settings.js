import React from 'react';
import { __ } from '@wordpress/i18n';

import ABlocksTextControl from '@Controls/text';
import ABlocksSelectControl from '@Controls/select';
import { formatDateTime } from '@Utils/helper';

const dateTypeOptions = [
	{
		label: __( 'Post Published', 'ablocks' ),
		value: 'post_published',
	},
	{
		label: __( 'Post Modified', 'ablocks' ),
		value: 'post_modified',
	},
];

const now = Date.now();

const dateFormatOptions = [
	{ value: '', label: __( 'default', 'ablocks' ) },
	{ value: 'F j, Y', label: formatDateTime( now, 'F j, Y' ) },
	{ value: 'Y-m-d', label: formatDateTime( now, 'Y-m-d' ) },
	{ value: 'm/d/Y', label: formatDateTime( now, 'm/d/Y' ) },
	{ value: 'd/m/Y', label: formatDateTime( now, 'd/m/Y' ) },
	{ value: 'custom', label: __( 'custom', 'ablocks' ) },
];

const originalTimeFormatOptions = [
	{ value: '', label: __( 'default', 'ablocks' ) },
	{ value: 'g:i a', label: formatDateTime( now, 'g:i a' ) },
	{ value: 'g:i A', label: formatDateTime( now, 'g:i A' ) },
	{ value: 'H:i', label: formatDateTime( now, 'H:i' ) },
	{ value: 'custom', label: __( 'Custom', 'ablocks' ) },
];

const DynamicDateSettings = ( props ) => {
	const { attributeName, attributeValue, setAttributes, isForTime } = props;
	const {
		source,
		dateTimeType,
		dateTimeFormat,
		customDateTimeFormat,
		group_item,
		DateFormatOfCurrentDateTime,
		customFormatOfCurrentDateTime,
		TimeFormatOfCurrentDateTime,
	} = attributeValue;

	let isTime = 'post-time' === group_item;
	let timeFormatOptions = originalTimeFormatOptions;
	let dateTimeFormatValue = dateTimeFormat;
	let customDateTimeFormatValue = customDateTimeFormat;
	let dateTimeFormatAttributeName = 'dateTimeFormat';
	let customDateTimeFormatAttributeName = 'customDateTimeFormat';

	const isCurrentDateTime = 'current-date-time' === source;
	if ( isCurrentDateTime ) {
		isTime = isForTime;
		customDateTimeFormatValue = customFormatOfCurrentDateTime;
		customDateTimeFormatAttributeName = 'customFormatOfCurrentDateTime';
		if ( isTime ) {
			dateTimeFormatValue = TimeFormatOfCurrentDateTime;
			dateTimeFormatAttributeName = 'TimeFormatOfCurrentDateTime';
			timeFormatOptions = [ ...originalTimeFormatOptions ];
			timeFormatOptions.pop();
		} else {
			dateTimeFormatValue = DateFormatOfCurrentDateTime;
			dateTimeFormatAttributeName = 'DateFormatOfCurrentDateTime';
		}
	}

	const dateTimeOptions = isTime ? timeFormatOptions : dateFormatOptions;
	const dateTimeLabel = isCurrentDateTime
		? isTime
			? __( 'Time Format', 'ablocks' )
			: __( 'Date Format', 'ablocks' )
		: __( 'Format', 'ablocks' );

	return (
		<>
			{ ! isCurrentDateTime && (
				<ABlocksSelectControl
					label={ __( 'Type', 'ablocks' ) }
					isResponsive={ false }
					options={ dateTypeOptions }
					attributeValue={ dateTimeType }
					onChangeHandler={ ( value ) =>
						setAttributes( {
							[ attributeName ]: {
								...attributeValue,
								dateTimeType: value,
							},
						} )
					}
				/>
			) }
			<ABlocksSelectControl
				label={ dateTimeLabel }
				isResponsive={ false }
				options={ dateTimeOptions }
				attributeValue={ dateTimeFormatValue }
				onChangeHandler={ ( value ) =>
					setAttributes( {
						[ attributeName ]: {
							...attributeValue,
							[ dateTimeFormatAttributeName ]: value,
						},
					} )
				}
			/>
			{ 'custom' === dateTimeFormatValue && (
				<>
					<ABlocksTextControl
						label={ __( 'Custom Format', 'ablocks' ) }
						attributeValue={ customDateTimeFormatValue }
						disableDynamicContent
						onChangeHandler={ ( value ) => {
							setAttributes( {
								[ attributeName ]: {
									...attributeValue,
									[ customDateTimeFormatAttributeName ]:
										value,
								},
							} );
						} }
					/>

					<a
						href="https://wordpress.org/documentation/article/customize-date-and-time-format/"
						className="ablocks-settings-help-link ablocks-settings-help-link-date-time-doc"
						target="_blank"
						rel="noreferrer"
					>
						{ __(
							'Documentation on date and time formatting',
							'ablocks'
						) }
					</a>
				</>
			) }
		</>
	);
};

export default DynamicDateSettings;
