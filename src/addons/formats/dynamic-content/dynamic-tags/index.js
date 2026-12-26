import React, { useEffect } from 'react';
import Select from 'react-select';
import { __ } from '@wordpress/i18n';
import ControlLabel from '@Components/control-label';
import ABlocksTextControl from '@Controls/text';
import ABlocksRangeControl from '@Controls/range';
import ABlocksSelectControl from '@Controls/select';
import ABlocksToggleControl from '@Controls/toggleButton';
import { groupedDynamicTagOptions } from './helper';
import DynamicDateTimeSettings from './dynamic-date-settings';
import DynamicPostCustomFieldsSettings from './dynamic-post-custom-fields-settings';
import DynamicPostTermsSettings from './dynamic-post-terms-settings';
import DynamicPostTypeSearch from './dynamic-post-type-search';
import ABlocksReactSelect from '@Components/ablocks-react-select';

import './styles.scss';

const sourcesOptions = [
	{ label: __( 'Current', 'ablocks' ), value: 'current' },
	{ label: __( 'Post Type', 'ablocks' ), value: 'post-type' },

	// //
	// { label: 'Archive Title', value: 'archive-title' },
	// { label: 'Archive Description', value: 'archive-description' },
	// { label: 'Archive Meta', value: 'archive-meta' },

	// //
	{ label: __( 'Site Tagline', 'ablocks' ), value: 'site-tagline' },
	{ label: __( 'Site Title', 'ablocks' ), value: 'site-title' },
	{
		label: __( 'Current Date Time', 'ablocks' ),
		value: 'current-date-time',
	},
	// { label: 'Request Parameter', value: 'request-parameter' },
	// { label: 'Shortcode', value: 'shortcode' },
	// { label: 'User Info', value: 'user-info' },
];

const DynamicTags = ( props ) => {
	const { attributeName, attributeValue, setAttributes, context } = props;
	const {
		group_item,
		excerptWords,
		source,
		source_id,
		includeContext,
		archiveMetaKey,
		authorMetaKey,
		DateFormatOfCurrentDateTime,
	} = attributeValue;

	const findSelectedOption = ( group_item ) => {
		let result = null;
		for ( const group of groupedDynamicTagOptions ) {
			const option = group.options.find(
				( item ) => item.value === group_item
			);
			if ( option ) {
				result = option;
				break;
			}
		}
		return result;
	};

	useEffect( () => {
		if ( ! source ) {
			setAttributes( {
				[ attributeName ]: {
					...attributeValue,
					source: 'current',
				},
			} );
		}
	}, [ source, attributeName, attributeValue, setAttributes ] );

	return (
		<div className="ablocks-react-select-control-wrapper">
			<ABlocksSelectControl
				label={ __( 'Data Source', 'ablocks' ) }
				isResponsive={ false }
				options={ sourcesOptions }
				attributeValue={ source }
				onChangeHandler={ ( value ) =>
					setAttributes( {
						[ attributeName ]: {
							...attributeValue,
							source: value,
						},
					} )
				}
			/>

			{ ( 'current' === source || 'post-type' === source ) && (
				<>
					{ 'post-type' === source && (
						<DynamicPostTypeSearch { ...props } />
					) }

					<div className="ablocks-dynamic-tags-react-select-wrapper">
						<ControlLabel
							label={ __( 'Dynamic Tag', 'ablocks' ) }
							isResponsive={ false }
						/>
						<ABlocksReactSelect
							className="ablocks-dynamic-tags-react-select"
							isSearchable
							placeholder={ __( 'Dynamic Tags', 'ablocks' ) }
							options={ groupedDynamicTagOptions }
							value={ findSelectedOption(
								attributeValue.group_item
							) }
							onChange={ ( selectedItem ) => {
								let result = null;
								for ( const group of groupedDynamicTagOptions ) {
									const option = group.options.find(
										( item ) =>
											item.value === selectedItem?.value
									);
									if ( option ) {
										result = group;
										break;
									}
								}

								const newAttribute = {
									[ attributeName ]: {
										...attributeValue,
										group: result?.value,
										group_item: selectedItem?.value,
									},
								};
								setAttributes( newAttribute );
							} }
						/>
					</div>

					{ ( () => {
						if ( 'post-type' === source && ! source_id ) {
							return <></>;
						}
						switch ( group_item ) {
							case 'post-custom-field':
								return (
									<DynamicPostCustomFieldsSettings
										{ ...props }
										context={ context }
									/>
								);

							case 'post-date':
							case 'post-time':
								return <DynamicDateTimeSettings { ...props } />;

							case 'post-excerpt':
								return (
									<ABlocksRangeControl
										label={ __(
											'Max Number Of Words',
											'ablocks'
										) }
										min={ 1 }
										max={ 100 }
										step={ 1 }
										isInline={ false }
										isResponsive={ false }
										attributeValue={ excerptWords }
										onChangeHandler={ ( rangeValue ) => {
											setAttributes( {
												[ attributeName ]: {
													...attributeValue,
													excerptWords: rangeValue,
												},
											} );
										} }
									/>
								);

							case 'post-terms':
								return (
									<DynamicPostTermsSettings { ...props } />
								);

							case 'author-meta':
								return (
									<ABlocksTextControl
										label={ __( 'Meta Key', 'ablocks' ) }
										disableDynamicContent
										attributeValue={ authorMetaKey }
										onChangeHandler={ ( value ) => {
											setAttributes( {
												[ attributeName ]: {
													...attributeValue,
													authorMetaKey: value,
												},
											} );
										} }
									/>
								);
						}
					} )() }
				</>
			) }

			{ ( () => {
				switch ( source ) {
					case 'current-date-time':
						return (
							<>
								<DynamicDateTimeSettings { ...props } />
								{ 'custom' !== DateFormatOfCurrentDateTime && (
									<DynamicDateTimeSettings
										{ ...props }
										isForTime
									/>
								) }
							</>
						);
					case 'archive-title':
						return (
							<ABlocksToggleControl
								isResponsive={ false }
								label={ __( 'Include Context', 'ablocks' ) }
								attributeValue={ includeContext }
								onChangeHandler={ ( value ) => {
									setAttributes( {
										[ attributeName ]: {
											...attributeValue,
											includeContext: value,
										},
									} );
								} }
							/>
						);

					case 'archive-meta':
						return (
							<ABlocksTextControl
								label={ __( 'Key', 'ablocks' ) }
								disableDynamicContent
								attributeValue={ archiveMetaKey }
								onChangeHandler={ ( value ) => {
									setAttributes( {
										[ attributeName ]: {
											...attributeValue,
											archiveMetaKey: value || '',
										},
									} );
								} }
							/>
						);
				}
			} )() }

			<ABlocksTextControl
				label={ __( 'Fallback', 'ablocks' ) }
				attributeValue={ attributeValue.fallback }
				disableDynamicContent
				onChangeHandler={ ( value ) => {
					setAttributes( {
						[ attributeName ]: {
							...attributeValue,
							fallback: value,
						},
					} );
				} }
			/>
		</div>
	);
};

export default DynamicTags;
