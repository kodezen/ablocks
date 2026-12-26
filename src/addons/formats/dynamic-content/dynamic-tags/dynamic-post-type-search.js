import React, { useState, useEffect, useCallback } from 'react';
import { __ } from '@wordpress/i18n';
import { select, dispatch } from '@wordpress/data';
import { useEntityRecord } from '@wordpress/core-data';
import { decodeEntities } from '@wordpress/html-entities';
import { makeRequest } from '@Utils/helper';
import ControlLabel from '@Components/control-label';
import ABlocksReactSelect from '@Components/ablocks-react-select';
import PostSearchOptionLabel from '@Components/dynamic-tags/post-search-option';

let prevSearchTerm;
const DynamicPostTypeSearch = ( props ) => {
	const { attributeValue, setAttributes, attributeName } = props;
	const [ options, setOptions ] = useState(
		select( 'ablocks/dynamic-content-store' ).getRecentPosts() || []
	);
	const [ loading, setLoading ] = useState( false );
	const [ searchTerm, setSearchTerm ] = useState( '' );
	const [ debouncedSearchTerm, setDebouncedSearchTerm ] = useState( '' );

	const { source_id, source_type } = attributeValue;

	const { record: post, isResolving } = useEntityRecord(
		'postType',
		source_type,
		source_id
	);

	useEffect( () => {
		const handler = setTimeout( () => {
			setDebouncedSearchTerm( searchTerm );
		}, 800 );

		return () => clearTimeout( handler );
	}, [ searchTerm ] );

	const fetchPosts = useCallback( async () => {
		const recentPostsInStore = select(
			'ablocks/dynamic-content-store'
		).getRecentPosts();

		if ( debouncedSearchTerm ) {
			if (
				options.some( ( item ) =>
					item.label
						.toLowerCase()
						.includes( debouncedSearchTerm.toLowerCase() )
				)
			) {
				return false;
			}
		} else if ( options.length > 0 || recentPostsInStore ) {
			return false;
		}

		if ( prevSearchTerm !== debouncedSearchTerm ) {
			prevSearchTerm = debouncedSearchTerm;
		} else {
			return false;
		}

		setLoading( true );
		makeRequest( {
			action: 'ablocks/search_posts',
			query: encodeURIComponent( debouncedSearchTerm ),
		} ).then(
			( response ) => {
				if ( response?.data?.success ) {
					const clonedOptions = [ ...options ];
					const transformedOptions = ( response.data.data || [] )
						.filter( ( post ) => {
							const indexOfPostInOptions =
								clonedOptions.findIndex(
									( item ) => item.value == post.ID
								);

							if ( indexOfPostInOptions === -1 ) {
								return true;
							}
							clonedOptions.splice( indexOfPostInOptions, 1 );
							return false;
						} )
						.map( ( post ) => ( {
							value: post.ID,
							label: decodeEntities( post.post_title ),
							post_type: post.post_type,
						} ) );
					const newOptions = [
						...clonedOptions,
						...transformedOptions,
					];
					if ( '' === debouncedSearchTerm ) {
						dispatch(
							'ablocks/dynamic-content-store'
						).setRecentPosts( newOptions );
					}
					dispatch( 'ablocks/dynamic-content-store' ).setRecentPosts(
						newOptions
					);
					setOptions( newOptions );
				}
				setLoading( false );
			},
			( e ) => {
				console.log( 'error searching post', { e } );
				setLoading( false );
			}
		);
	}, [ debouncedSearchTerm, options ] );

	useEffect( () => {
		fetchPosts();
	}, [ fetchPosts ] );

	const handleChange = ( selectedOption ) => {
		const newAttribute = {
			[ attributeName ]: {
				...attributeValue,
				source_id: selectedOption ? selectedOption.value : '',
				source_type: selectedOption ? selectedOption.post_type : '',
			},
		};
		setAttributes( newAttribute );
	};

	// `null` until a post resolves, so react-select shows its placeholder. An
	// object with an undefined label counts as a selected value and hides it.
	const selectValue = post
		? {
				// The search endpoint returns IDs as strings; react-select
				// matches the selected row with `===`.
				value: String( post.id ),
				label: decodeEntities( post.title?.rendered || '' ),
				post_type: post.type,
		  }
		: null;

	return (
		<div className="dynamic-post-type-search">
			<ControlLabel
				label={ __( 'Search Posts', 'ablocks' ) }
				isResponsive={ false }
			/>
			<ABlocksReactSelect
				value={ selectValue }
				className="dynamic-post-type-select"
				isSearchable
				isLoading={ loading || isResolving }
				placeholder={ __( 'Search Posts…', 'ablocks' ) }
				onInputChange={ setSearchTerm }
				onChange={ handleChange }
				options={ options }
				menuClassName="ablocks-post-search-menu"
				formatOptionLabel={ PostSearchOptionLabel }
				noOptionsMessage={ () => (
					<span className="ablocks-post-search-message">
						{ __( 'No posts found', 'ablocks' ) }
					</span>
				) }
				loadingMessage={ () => (
					<span className="ablocks-post-search-message">
						{ __( 'Searching…', 'ablocks' ) }
					</span>
				) }
				filterOption={ ( option, rawInput ) => {
					const isAllowed = option.data.label
						.toLowerCase()
						.includes( rawInput.toLowerCase() );
					return isAllowed;
				} }
			/>
		</div>
	);
};

export default DynamicPostTypeSearch;
