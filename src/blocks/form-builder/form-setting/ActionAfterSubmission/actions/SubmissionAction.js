import React, { useMemo, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { submissionDataOption } from '../../../helper';

export default function SubmissionAction( { attributes, setAttributes } ) {
	const { formType } = attributes;
	const submissionMetaData = attributes?.submissionMetaData || [];
	const [ isOpen, setIsOpen ] = useState( true );

	const items = useMemo( () => {
		const descriptions = {
			userIp: __(
				'Automatically captured for security and verification purposes.',
				'ablocks'
			),
			userAgent: __(
				'Browser and device information collected to improve user experience and compatibility.',
				'ablocks'
			),
		};

		return submissionDataOption.map( ( opt ) => ( {
			value: opt.value,
			title: opt.label,
			description: descriptions[ opt.value ] || '',
		} ) );
	}, [] );

	const isMetaEnabled = ( value ) => submissionMetaData.includes( value );
	const toggleMeta = ( value ) => {
		const next = isMetaEnabled( value )
			? submissionMetaData.filter( ( v ) => v !== value )
			: [ ...submissionMetaData, value ];

		setAttributes( { submissionMetaData: next } );
	};

	return (
		<div className="ablocks-form-builder__submission ablocks-form-builder__submission--panel">
			<div className="ablocks-form-builder__submission__panel">
				<button
					type="button"
					className={ `ablocks-form-builder__submission__panel-header ${
						isOpen ? 'is-open' : 'is-collapsed'
					}` }
					onClick={ () => setIsOpen( ( v ) => ! v ) }
					aria-expanded={ isOpen }
				>
					<h3 className="ablocks-form-builder__submission__panel-title">
						{ __( 'Submission', 'ablocks' ) }
					</h3>
					<span
						className="ablocks-form-builder__submission__panel-chevron"
						aria-hidden="true"
					/>
				</button>

				<div
					className="ablocks-form-builder__submission__panel-body"
					hidden={ ! isOpen }
				>
					{ items.map( ( item ) => (
						<div
							className="ablocks-form-builder__submission__row"
							key={ item.value }
						>
							<div className="ablocks-form-builder__submission__row-text">
								<div className="ablocks-form-builder__submission__row-title">
									{ item.title }
								</div>
								<div className="ablocks-form-builder__submission__row-desc">
									{ item.description }
								</div>
							</div>
							<label className="ablocks-form-builder__submission__toggle">
								<input
									type="checkbox"
									checked={ isMetaEnabled( item.value ) }
									onChange={ () => toggleMeta( item.value ) }
									aria-label={ item.title }
								/>
								<span
									className="ablocks-form-builder__submission__toggle-ui"
									aria-hidden="true"
								/>
							</label>
						</div>
					) ) }

					{ formType === 'subscription' && (
						<div className="ablocks-form-builder__submission__row">
							<div className="ablocks-form-builder__submission__row-text">
								<div className="ablocks-form-builder__submission__row-title">
									{ __( 'Email Verification', 'ablocks' ) }
								</div>
								<div className="ablocks-form-builder__submission__row-desc">
									{ __(
										'A verification email has been sent to the provided address. Please confirm to complete your submission.',
										'ablocks'
									) }
								</div>
							</div>
							<label className="ablocks-form-builder__submission__toggle">
								<input
									type="checkbox"
									checked={ !! attributes?.emailVerification }
									onChange={ ( e ) =>
										setAttributes( {
											emailVerification: e.target.checked,
										} )
									}
									aria-label={ __(
										'Email Verification',
										'ablocks'
									) }
								/>
								<span
									className="ablocks-form-builder__submission__toggle-ui"
									aria-hidden="true"
								/>
							</label>
						</div>
					) }
				</div>
			</div>
		</div>
	);
}
