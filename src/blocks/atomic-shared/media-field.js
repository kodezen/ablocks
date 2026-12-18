/**
 * The media picker every atomic block uses.
 *
 * The blocks used to expose a bare "Replace image" button with a destructive
 * text link under it, which showed nothing about what was actually selected and
 * looked nothing like the rest of the inspector. This is the usual editor
 * pattern instead: a click-to-choose preview tile, the file's name, and Replace
 * / Remove as real actions under it.
 */
import React from 'react';
import { __ } from '@wordpress/i18n';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';

/**
 * The filename at the end of a media URL, for the caption line.
 *
 * @param {string} url Media URL.
 * @return {string} The filename, or ''.
 */
export const mediaName = ( url ) =>
	url ? decodeURIComponent( String( url ).split( '/' ).pop() ) : '';

/**
 * @param {Object}   root0              Props.
 * @param {string}   root0.label        Field label.
 * @param {string}   root0.url          Current media URL.
 * @param {number}   root0.id           Current attachment id.
 * @param {Function} root0.onSelect     Called with the chosen attachment.
 * @param {Function} root0.onRemove     Called when the selection is cleared;
 *                                      omit it to hide the Remove action.
 * @param {string}   root0.removeLabel  Text of the Remove action.
 * @param {Array}    root0.allowedTypes Media types the picker offers.
 * @param {string}   root0.placeholder  Empty-state text on the tile.
 * @param {boolean}  root0.preview      Whether the tile shows the file itself.
 * @return {JSX.Element} The field.
 */
export default function MediaField( {
	label,
	url,
	id,
	onSelect,
	onRemove,
	removeLabel = __( 'Remove', 'ablocks' ),
	allowedTypes = [ 'image' ],
	placeholder = __( 'Select image', 'ablocks' ),
	preview = true,
} ) {
	return (
		<div className="ablocks-media-field">
			{ label && (
				<span className="ablocks-media-field__label">{ label }</span>
			) }
			<MediaUploadCheck>
				<MediaUpload
					onSelect={ onSelect }
					allowedTypes={ allowedTypes }
					value={ id }
					render={ ( { open } ) => (
						<button
							type="button"
							className="ablocks-media-field__tile"
							onClick={ open }
							aria-label={ url ? mediaName( url ) : placeholder }
						>
							{ url && preview ? (
								<img src={ url } alt="" />
							) : (
								<span className="ablocks-media-field__empty">
									{ url ? mediaName( url ) : placeholder }
								</span>
							) }
						</button>
					) }
				/>
			</MediaUploadCheck>

			{ !! url && (
				<>
					<span
						className="ablocks-media-field__name"
						title={ mediaName( url ) }
					>
						{ mediaName( url ) }
					</span>
					<div className="ablocks-media-field__actions">
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ onSelect }
								allowedTypes={ allowedTypes }
								value={ id }
								render={ ( { open } ) => (
									<Button
										variant="secondary"
										onClick={ open }
									>
										{ __( 'Replace', 'ablocks' ) }
									</Button>
								) }
							/>
						</MediaUploadCheck>
						{ onRemove && (
							<Button
								variant="tertiary"
								isDestructive
								onClick={ onRemove }
							>
								{ removeLabel }
							</Button>
						) }
					</div>
				</>
			) }
		</div>
	);
}
