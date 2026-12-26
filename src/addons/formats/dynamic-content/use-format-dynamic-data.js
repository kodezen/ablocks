import { __ } from '@wordpress/i18n';
import { makeRequest, parseAndGetDateTimeValue } from '@Utils/helper';
import { useEntityRecord } from '@wordpress/core-data';
import { dispatch, select, resolveSelect } from '@wordpress/data';
import { useCallback, useEffect, useState } from 'react';

const noop = () => {};

export const useDynamicData = ( { attributes } ) => {
	const [ data, setData ] = useState( null );
	const [ isProcessingData, setIsProcessingData ] = useState( false );

	const { dynamicContentAttribute } = attributes;

	const {
		source,
		source_type,
		source_id,
		group_item,
		fallback,
		excerptWords,
		taxonomy,
		termsSeparator,
		metaKey,
		includeContext,
		dateTimeType,
		dateTimeFormat,
		customDateTimeFormat,
		archiveMetaKey,
		authorMetaKey,
		DateFormatOfCurrentDateTime,
		customFormatOfCurrentDateTime,
		TimeFormatOfCurrentDateTime,
	} = dynamicContentAttribute || {};

	const currentPostId = select( 'core/editor' ).getCurrentPostId();
	const currentPostType = select( 'core/editor' ).getCurrentPostType();

	const entityKind =
		'post-type' === source || 'current' === source ? 'postType' : source;
	const entityName = source_type || currentPostType;
	const entityRecordId = source_id || currentPostId;

	const {
		record: post,
		isResolving,
		hasResolved,
	} = useEntityRecord( entityKind, entityName, entityRecordId );

	const setDynamicData = useCallback(
		( value ) => {
			if ( value ) {
				setData( `${ value }` );
			} else {
				setData( fallback );
			}
		},
		[ fallback ]
	);

	const setTermsData = useCallback(
		( termsData ) => {
			const stateData = ( termsData || [] )
				.map( ( item ) => item.name )
				.join( termsSeparator );

			setDynamicData( stateData );
		},
		[ setDynamicData, termsSeparator ]
	);

	const handlePostTerms = useCallback( () => {
		if ( ! taxonomy ) {
			return noop;
		}

		const postTermsRelations = select(
			'ablocks/dynamic-content-store'
		).getPostTermsRelations();

		const termsDataFromStore =
			postTermsRelations?.[ entityRecordId ]?.[ taxonomy ];
		if ( termsDataFromStore ) {
			setTermsData( termsDataFromStore );
			return noop;
		}

		setIsProcessingData( true );
		makeRequest( {
			action: 'ablocks/get_terms_for_post',
			post_id: entityRecordId,
			taxonomy,
		} ).then(
			( res ) => {
				const responseData = res?.data?.data;
				dispatch(
					'ablocks/dynamic-content-store'
				).setPostTermsRelations(
					entityRecordId,
					taxonomy,
					responseData
				);
				setTermsData( responseData );
				setIsProcessingData( false );
			},
			( e ) => {
				dispatch( 'ablocks/dynamic-content-store' ).setTaxonomies( {
					isRequestBeingProcessed: false,
				} );
				setIsProcessingData( false );
			}
		);
	}, [ taxonomy, entityRecordId, setTermsData ] );

	const handlePostCustomField = useCallback( () => {
		if ( ! metaKey ) {
			setDynamicData( false );
			return noop;
		}
		const metaPostRelations = select(
			'ablocks/dynamic-content-store'
		).getPostMetaRelations();
		const postMetaDataInStore =
			metaPostRelations?.[ entityRecordId ]?.[ metaKey ];
		const metaValueInStore = postMetaDataInStore?.value;
		if ( metaValueInStore || '' === metaValueInStore ) {
			setDynamicData( metaValueInStore );
			return noop;
		}
		setIsProcessingData( true );
		if ( postMetaDataInStore?.isRequestBeingProcessed ) {
			return noop;
		}
		dispatch( 'ablocks/dynamic-content-store' ).setPostMetaRelations(
			entityRecordId,
			{
				[ metaKey ]: {
					isRequestBeingProcessed: true,
				},
			}
		);
		makeRequest( {
			action: 'ablocks/get_post_meta',
			post_id: entityRecordId,
			meta_key: metaKey,
		} ).then(
			( res ) => {
				const responseData = res?.data?.data;
				setDynamicData( responseData );
				dispatch(
					'ablocks/dynamic-content-store'
				).setPostMetaRelations( entityRecordId, {
					[ metaKey ]: {
						value: responseData,
						isRequestBeingProcessed: false,
					},
				} );
				setIsProcessingData( false );
			},
			( e ) => {
				dispatch(
					'ablocks/dynamic-content-store'
				).setPostMetaRelations( entityRecordId, {
					[ metaKey ]: {
						value: '',
						isRequestBeingProcessed: false,
					},
				} );
				setIsProcessingData( false );
				console.log( 'error fetching meta field', { e } );
			}
		);
	}, [ setDynamicData, metaKey, entityRecordId ] );

	const handleAuthorMeta = useCallback( () => {
		if ( ! authorMetaKey ) {
			return setDynamicData( '' );
		}

		const authorsMeta = select(
			'ablocks/dynamic-content-store'
		).getAuthorsMeta();

		if ( authorsMeta.isRequestBeingProcessed ) {
			setIsProcessingData( true );
			return setDynamicData( '' );
		}

		const authorMetaValue =
			authorsMeta?.[ post?.author ]?.[ authorMetaKey ];
		if ( authorMetaValue ) {
			return setDynamicData( authorMetaValue );
		}

		dispatch( 'ablocks/dynamic-content-store' ).setAuthorsMeta( {
			isRequestBeingProcessed: true,
		} );
		setIsProcessingData( true );
		makeRequest( {
			action: 'ablocks/get_author_meta',
			author_id: post?.author,
			meta_key: authorMetaKey,
		} ).then(
			( res ) => {
				let data = false;
				if ( res?.data?.success ) {
					data = res.data.data;
				}
				dispatch( 'ablocks/dynamic-content-store' ).setAuthorsMeta( {
					authorID: post?.author,
					[ authorMetaKey ]: data,
					isRequestBeingProcessed: false,
				} );
				setIsProcessingData( false );
				setDynamicData( data || '' );
			},
			( e ) => {
				dispatch( 'ablocks/dynamic-content-store' ).setAuthorsMeta( {
					isRequestBeingProcessed: false,
				} );
				setIsProcessingData( false );
				console.log( 'error fetching author data', { e } );
			}
		);
	}, [ authorMetaKey, setDynamicData, group_item, post?.id ] );

	const handleAuthorData = useCallback( () => {
		if ( 'author-meta' === group_item ) {
			handleAuthorMeta();
			return false;
		}

		const authors = select(
			'ablocks/dynamic-content-store'
		).getAuthorsData();

		const fieldKey = group_item.replaceAll( '-', '_' );
		const authorId = post?.author;

		const authorValueFromStore = authors?.[ authorId ];
		if ( authorValueFromStore ) {
			setDynamicData( authorValueFromStore?.[ fieldKey ] || '' );
			return false;
		}

		setIsProcessingData( true );
		makeRequest( {
			action: 'ablocks/get_author_data',
			post_id: post?.id,
			authorID: post?.author,
		} ).then(
			( res ) => {
				let data = false;
				if ( res?.data?.success ) {
					data = res.data.data;
				}
				dispatch( 'ablocks/dynamic-content-store' ).setAuthorsData( {
					authorID: post?.author,
					data,
				} );
				setIsProcessingData( false );
				setDynamicData( data?.[ fieldKey ] || '' );
			},
			( e ) => {
				setIsProcessingData( false );
				console.log( 'error fetching author data', { e } );
			}
		);
	}, [ handleAuthorMeta ] );

	const handleCommentsCount = useCallback( () => {
		const postsCommentsCount = select(
			'ablocks/dynamic-content-store'
		).getPostsCommentsCount();

		if ( postsCommentsCount?.[ post?.id ] ) {
			return setDynamicData( postsCommentsCount?.[ post?.id ] );
		}

		setIsProcessingData( true );
		makeRequest( {
			action: 'ablocks/get_post_comments_count',
			postID: post?.id,
		} ).then(
			( res ) => {
				let data = false;
				if ( res?.data?.success ) {
					data = res.data.data;
				}
				dispatch(
					'ablocks/dynamic-content-store'
				).setPostsCommentsCount( {
					postID: post?.id,
					commentsCount: data,
				} );
				setIsProcessingData( false );
				setDynamicData( data || '' );
			},
			( e ) => {
				setIsProcessingData( false );
				console.log( 'error fetching author data', { e } );
			}
		);
	}, [ setDynamicData, group_item, post?.id ] );

	const handleBundleCourseCount = useCallback( () => {
		const bundleKey = 'numberOfBundleCourses';
		const storeData = select(
			'ablocks/dynamic-content-store'
		).getPostMetaRelations()?.[ entityRecordId ]?.[ bundleKey ];
		if ( storeData && undefined !== storeData.value ) {
			return setDynamicData( storeData.value );
		}

		setIsProcessingData( true );
		makeRequest( {
			action: 'ablocks/get_academy_course_data',
			post_id: entityRecordId,
			meta_key: bundleKey,
		} ).then(
			( res ) => {
				const value = res?.data?.success ? res.data.data : '';
				dispatch(
					'ablocks/dynamic-content-store'
				).setPostMetaRelations( entityRecordId, {
					[ bundleKey ]: {
						value,
						isRequestBeingProcessed: false,
					},
				} );
				setIsProcessingData( false );
				setDynamicData( value );
			},
			( e ) => {
				setIsProcessingData( false );
				// eslint-disable-next-line no-console
				console.error( 'error fetching bundle course count', { e } );
			}
		);
	}, [ setDynamicData, entityRecordId ] );

	const handleFeaturedImageData = useCallback( () => {
		const featuredMediaStoreData = select(
			'ablocks/dynamic-content-store'
		).getFeaturedMediasData();

		const featuredMediaData = featuredMediaStoreData?.[ post?.id ];
		const dataKey = group_item.replaceAll( '-', '_' );

		if ( featuredMediaData ) {
			return setDynamicData( featuredMediaData?.[ dataKey ] || '' );
		}

		setIsProcessingData( true );
		makeRequest( {
			action: 'ablocks/get_featured_media_data',
			postID: post?.id,
		} ).then(
			( res ) => {
				let data = false;
				if ( res?.data?.success ) {
					data = res.data.data;
				}
				dispatch(
					'ablocks/dynamic-content-store'
				).setFeaturedMediasData( {
					postID: post?.id,
					data,
				} );
				setIsProcessingData( false );
				setDynamicData( data?.[ dataKey ] || '' );
			},
			( e ) => {
				setIsProcessingData( false );
				console.log( 'error fetching author data', { e } );
			}
		);
	}, [ setDynamicData, group_item, post?.id ] );

	useEffect( () => {
		if ( 'postType' === entityKind ) {
			if ( isResolving || ! hasResolved || ! post ) {
				setData( null );
				return noop;
			}

			let result;
			switch ( group_item ) {
				case 'post-custom-field': {
					handlePostCustomField();
					return noop;
				}
				case 'post-date':
					{
						result = parseAndGetDateTimeValue( {
							dynamicContentAttribute,
							post,
						} );
					}
					break;

				case 'post-title':
					result = post?.title?.rendered;
					break;

				case 'post-excerpt':
					{
						const { raw, rendered } = post?.excerpt || {};
						if ( ! raw ) {
							if ( ! rendered ) {
								result = '';
							} else {
								const dom = new DOMParser().parseFromString(
									rendered,
									'text/html'
								);
								result =
									dom.body.textContent ||
									dom.body.innerText ||
									'';
							}
						} else {
							result = raw;
						}
						result = excerptWords
							? result.split( ' ', excerptWords ).join( ' ' )
							: result;
					}
					break;

				case 'post-id':
					result = post?.id;
					break;

				case 'post-terms': {
					handlePostTerms();
					return noop;
				}

				case 'post-time':
					{
						result = parseAndGetDateTimeValue( {
							dynamicContentAttribute,
							post,
							isTime: true,
						} );
					}
					break;

				case 'author-name':
				case 'author-id':
				case 'author-posts-count':
				case 'author-posts-url':
				case 'author-profile-picture-url':
				case 'author-bio':
				case 'author-email':
				case 'author-website':
				case 'author-meta':
				case 'author-first-name':
				case 'author-last-name': {
					handleAuthorData();
					return noop;
				}

				case 'comments-number': {
					handleCommentsCount();
					return noop;
				}

				case 'numberOfBundleCourses': {
					handleBundleCourseCount();
					return noop;
				}

				case 'featured-image-title':
				case 'featured-image-alt':
				case 'featured-image-caption':
				case 'featured-image-description':
				case 'featured-image-file-url':
				case 'featured-image-attachment-url': {
					handleFeaturedImageData();
					return noop;
				}
			}

			setDynamicData( result );
		} else if ( 'site-tagline' === entityKind ) {
			setIsProcessingData( true );
			resolveSelect( 'core' )
				.getSite()
				.then( ( data ) => {
					const tagline = data?.description;
					setDynamicData( tagline || '' );
					setIsProcessingData( false );
				} )
				.catch( ( err ) => {
					setIsProcessingData( false );
					console.log( '---error resolving site tagline', { err } );
				} );
		} else if ( 'site-title' === entityKind ) {
			setIsProcessingData( true );
			resolveSelect( 'core' )
				.getSite()
				.then( ( data ) => {
					const siteTitle = data?.title;
					setDynamicData( siteTitle || '' );
					setIsProcessingData( false );
				} )
				.catch( ( err ) => {
					console.log( '---error resolving site tagline', { err } );
				} );
		} else if ( 'current-date-time' === source ) {
			const result = parseAndGetDateTimeValue( {
				dynamicAttributeValue: dynamicContentAttribute,
			} );
			setDynamicData( result );
		} else if ( 'archive-title' === entityKind ) {
			setData(
				includeContext
					? __( 'Archive type: Name', 'ablocks' )
					: __( 'Archive Title', 'ablocks' )
			);
		} else if (
			'archive-meta' === entityKind ||
			'archive-Description' === entityKind
		) {
			setData( __( 'loading…', 'ablocks' ) );
		}
		return () => setIsProcessingData( false );
	}, [
		entityKind,
		entityName,
		isResolving,
		hasResolved,
		entityName,
		includeContext,
		excerptWords,
		dateTimeType,
		dateTimeFormat,
		customDateTimeFormat,
		archiveMetaKey,
		handlePostTerms,
		handlePostCustomField,
		handleAuthorData,
		handleCommentsCount,
		handleBundleCourseCount,
		handleFeaturedImageData,
		DateFormatOfCurrentDateTime,
		customFormatOfCurrentDateTime,
		TimeFormatOfCurrentDateTime,
	] );

	return {
		data,
		isProcessingData,
	};
};
