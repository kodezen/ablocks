import React, { useEffect, useMemo, useRef } from 'react';
import { __ } from '@wordpress/i18n';
import { select, dispatch, useSelect } from '@wordpress/data';
import { Spinner } from '@wordpress/components';
import ControlLabel from '@Components/control-label';
import ABlocksReactSelect from '@Components/ablocks-react-select';
import ABlocksTextControl from '@Controls/text';
import { makeRequest, third_party_plugin_status } from '@Utils/helper';

const STORE = 'ablocks/dynamic-content-store';

// Keys computed on the server rather than stored as post meta, listed ahead
// of the real meta keys for the post types they apply to.
const COMPUTED_KEYS = {
	alms_course_bundle: third_party_plugin_status?.academy_lms
		? [
				{
					label: __( 'Count Bundle Courses', 'ablocks' ),
					value: 'numberOfBundleCourses',
				},
		  ]
		: [],
};

const DynamicPostCustomFieldsSettings = ( props ) => {
	const { attributeName, attributeValue, setAttributes, context } = props;
	const { metaKey, source_type } = attributeValue;

	const postType = context?.postType
		? context?.postType
		: source_type || select( 'core/editor' ).getCurrentPostType();

	// Read from the store rather than once in an effect: this popover swaps its
	// whole form for a spinner while a value is being resolved, so the
	// component is removed and shown again mid-request. A one-shot read would
	// see "request in progress", skip fetching, and never hear about the result.
	const metaFieldsOfPostType = useSelect(
		( selectStore ) => selectStore( STORE ).getMetaFields()?.[ postType ],
		[ postType ]
	);
	const metaKeys = metaFieldsOfPostType?.data;
	const isRequestBeingProcessed =
		! metaKeys && !! metaFieldsOfPostType?.isRequestBeingProcessed;

	// One attempt per post type per instance, so a failing request is not
	// retried in a loop when its "finished" state lands in the store.
	const attemptedPostType = useRef( null );

	useEffect( () => {
		if (
			! postType ||
			metaKeys ||
			isRequestBeingProcessed ||
			attemptedPostType.current === postType
		) {
			return;
		}
		attemptedPostType.current = postType;

		dispatch( STORE ).setMetaFields( {
			[ postType ]: { isRequestBeingProcessed: true },
		} );

		const metaFields = { isRequestBeingProcessed: false };
		const finish = () =>
			dispatch( STORE ).setMetaFields( { [ postType ]: metaFields } );

		makeRequest( {
			action: 'ablocks/get_all_meta_keys_for_post_type',
			post_type: postType,
		} ).then(
			( res ) => {
				if ( res?.data?.success ) {
					metaFields.data = res.data.data;
				}
				finish();
			},
			// A failed request leaves no data; the next mount tries again.
			finish
		);
	}, [ postType, metaKeys, isRequestBeingProcessed ] );

	const keyOptions = useMemo(
		() => [
			...( COMPUTED_KEYS[ postType ] || [] ),
			...( metaKeys || [] ).map( ( item ) => ( {
				label: item,
				value: item,
			} ) ),
		],
		[ metaKeys, postType ]
	);
	const selectedOption = metaKey
		? keyOptions.find( ( item ) => item.value === metaKey ) || null
		: null;

	const setMetaKey = ( value ) =>
		setAttributes( {
			[ attributeName ]: {
				...attributeValue,
				metaKey: value || '',
			},
		} );

	if ( isRequestBeingProcessed ) {
		return <Spinner />;
	}

	return (
		<>
			<div className="ablocks-dynamic-tags-react-select-wrapper">
				<ControlLabel
					label={ __( 'Key', 'ablocks' ) }
					isResponsive={ false }
				/>
				<ABlocksReactSelect
					className="ablocks-dynamic-tags-react-select"
					isSearchable
					isClearable
					placeholder={ __( 'Select key', 'ablocks' ) }
					noOptionsMessage={ () => __( 'No keys found', 'ablocks' ) }
					options={ keyOptions }
					value={ selectedOption }
					onChange={ ( option ) => setMetaKey( option?.value ) }
				/>
			</div>

			{ ! selectedOption && (
				<ABlocksTextControl
					label={ __( 'Custom Key', 'ablocks' ) }
					disableDynamicContent
					attributeValue={ metaKey }
					onChangeHandler={ setMetaKey }
				/>
			) }
		</>
	);
};

export default DynamicPostCustomFieldsSettings;
