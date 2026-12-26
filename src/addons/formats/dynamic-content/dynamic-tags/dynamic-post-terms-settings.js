import React, { useState, useEffect, useCallback } from 'react';
import { __ } from '@wordpress/i18n';
import { subscribe, select, dispatch } from '@wordpress/data';
import { Spinner } from '@wordpress/components';
import ABlocksTextControl from '@Controls/text';
import ABlocksSelectControl from '@Controls/select';
import { makeRequest } from '@Utils/helper';

const noop = () => {};
const DynamicPostTermsSettings = ( props ) => {
	const [ taxonomiesOptions, setTaxonomiesOptions ] = useState( false );
	const [ isRequestBeingProcessed, setIsRequestBeingProcessed ] =
		useState( undefined );
	const { attributeName, attributeValue, setAttributes } = props;
	const { taxonomy, termsSeparator, source_type } = attributeValue;

	const postType =
		source_type || select( 'core/editor' ).getCurrentPostType();

	const setOptionsOfTaxonomies = useCallback(
		( data ) => {
			if ( ! data ) {
				return;
			}
			setTaxonomiesOptions( [
				{ label: '', value: undefined },
				...( data || [] ),
			] );
		},
		[ postType ]
	);

	const handleGetAllTaxonomies = useCallback(
		( taxonomiesData ) => {
			dispatch( 'ablocks/dynamic-content-store' ).setTaxonomies( {
				[ postType ]: taxonomiesData,
			} );
			setOptionsOfTaxonomies( taxonomiesData.data );
			setIsRequestBeingProcessed( false );
		},
		[ setOptionsOfTaxonomies ]
	);

	useEffect( () => {
		const taxonomiesData = select(
			'ablocks/dynamic-content-store'
		).getTaxonomies();
		if ( taxonomiesData?.[ postType ]?.data ) {
			setOptionsOfTaxonomies( taxonomiesData[ postType ].data );
		} else if ( ! taxonomiesData?.[ postType ]?.isRequestBeingProcessed ) {
			dispatch( 'ablocks/dynamic-content-store' ).setTaxonomies( {
				[ postType ]: { isRequestBeingProcessed: true },
			} );
			setIsRequestBeingProcessed( true );

			const taxonomiesData = { isRequestBeingProcessed: false };
			makeRequest( {
				action: 'ablocks/get_taxonomies_data',
				post_type: postType,
			} ).then(
				( res ) => {
					if ( res?.data?.success ) {
						taxonomiesData.data = res.data.data;
					}
					handleGetAllTaxonomies( taxonomiesData );
				},
				( e ) => {
					handleGetAllTaxonomies( taxonomiesData );
					console.log( 'error fetching taxonomies', { e } );
				}
			);
		}
	}, [ handleGetAllTaxonomies ] );

	useEffect( () => {
		if (
			! ( taxonomiesOptions || [] ).some(
				( item ) => 'post_tag' === item.value
			)
		) {
			return noop;
		}
		if ( ! taxonomy ) {
			setAttributes( {
				dynamicContentAttribute: {
					...attributeValue,
					taxonomy: 'post_tag',
				},
			} );
		}
	}, [ taxonomy, taxonomiesOptions ] );

	return isRequestBeingProcessed ? (
		<Spinner />
	) : (
		<>
			<ABlocksSelectControl
				label={ __( 'Taxonomy', 'ablocks' ) }
				isResponsive={ false }
				options={ taxonomiesOptions || [] }
				attributeValue={ taxonomy }
				onChangeHandler={ ( value ) =>
					setAttributes( {
						[ attributeName ]: {
							...attributeValue,
							taxonomy: value || '',
						},
					} )
				}
			/>
			<ABlocksTextControl
				label={ __( 'Separator', 'ablocks' ) }
				disableDynamicContent
				attributeValue={ termsSeparator }
				onChangeHandler={ ( value ) => {
					setAttributes( {
						[ attributeName ]: {
							...attributeValue,
							termsSeparator: value,
						},
					} );
				} }
			/>
		</>
	);
};

export default DynamicPostTermsSettings;
