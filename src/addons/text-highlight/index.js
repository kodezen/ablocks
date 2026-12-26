import { __ } from '@wordpress/i18n';
import {
	registerFormatType,
	applyFormat,
	removeFormat,
} from '@wordpress/rich-text';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarGroup, ToolbarButton } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import ABlocksColorControl from '@Controls/color';
const { RichTextShortcut } = wp.blockEditor;
import AblocksPopover from '@Components/popover';
import './editor.css';

const name = 'ablocks/mark';

const ablocksTestHighlight = {
	title: __( 'Text Highlight', 'ablocks' ),
	tagName: 'span',
	className: 'ablocks-text-highlight',
	edit( { isActive, value, onChange } ) {
		const [ isPopoverVisible, setIsPopoverVisible ] = useState( false );
		const [ selectedBackgroundColor, setSelectedBackgroundColor ] =
			useState( '' );
		const [ selectedTextColor, setSelectedTextColor ] = useState( '' );

		const selectedBlock = useSelect( ( select ) => {
			return select( 'core/block-editor' ).getSelectedBlock();
		}, [] );

		const hasRichText =
			selectedBlock && selectedBlock.name.startsWith( 'ablocks/' );
		if ( ! hasRichText ) {
			return null;
		}

		const onToggle = () => {
			const isFormatActive = value.activeFormats?.some(
				( format ) => format.type === name
			);

			if ( isFormatActive ) {
				onChange( removeFormat( value, name ) );
				setIsPopoverVisible( false );
			} else {
				setIsPopoverVisible( ! isPopoverVisible );
			}
		};

		const applyBackgroundColor = ( color ) => {
			setSelectedBackgroundColor( color );

			const activeFormat = value.activeFormats?.find(
				( format ) => format.type === name
			);
			const existingStyle = activeFormat?.attributes?.style || '';

			// Extract existing text color if present
			const textColorMatch = existingStyle.match( /color:\s*([^;]+)/ );
			const existingTextColor = textColorMatch ? textColorMatch[ 1 ] : '';

			// If it's a gradient, use `background`
			const bgProp = color?.includes( 'gradient' )
				? 'background'
				: 'background-color';

			const newStyle = `${ bgProp }: ${ color };${
				existingTextColor ? ` color: ${ existingTextColor };` : ''
			}`;

			onChange(
				applyFormat( value, {
					type: name,
					attributes: {
						style: newStyle,
					},
				} )
			);
		};

		const applyTextColor = ( color ) => {
			setSelectedTextColor( color );

			const activeFormat = value.activeFormats?.find(
				( format ) => format.type === name
			);
			if ( ! activeFormat ) {
				onChange(
					applyFormat( value, {
						type: name,
						attributes: {
							style: `color: ${ color };`,
						},
					} )
				);
				return;
			}

			const existingStyle = activeFormat.attributes?.style || '';

			// Match background or background-color
			const bgMatch = existingStyle.match(
				/background(-color)?:\s*([^;]+)/
			);
			const existingBg = bgMatch ? bgMatch[ 2 ] : '';

			const newStyle = `${
				existingBg ? `background: ${ existingBg }; ` : ''
			}color: ${ color };`;

			onChange(
				applyFormat( value, {
					type: name,
					attributes: {
						style: newStyle,
					},
				} )
			);
		};

		// Create a custom toggler component for the AblocksPopover
		const CustomToggler = ( { isVisible, toggleVisible } ) => (
			<ToolbarButton
				icon={
					<span className="ablocks-icon ablocks-icon--edit"></span>
				}
				title={ __( 'Text Highlight', 'ablocks' ) }
				onClick={ toggleVisible }
				shortcutType="access"
				shortcutCharacter="m"
				isActive={ isActive || isVisible }
				className={ `toolbar-button-with-text toolbar-button__${ name }` }
			/>
		);

		return (
			<>
				<RichTextShortcut
					type="primary"
					character="m"
					onUse={ onToggle }
				/>
				<BlockControls>
					<ToolbarGroup>
						<AblocksPopover
							label={ __( 'Text Highlight', 'ablocks' ) }
							CustomToggler={ CustomToggler }
							isVisible={ isPopoverVisible }
							toggleVisible={ setIsPopoverVisible }
							className="ablocks-highlight-popover"
						>
							<div className="ablocks-highlight-controls">
								<div className="ablocks-highlight-control">
									<ABlocksColorControl
										label={ __(
											'Background Color',
											'ablocks'
										) }
										isGradient={ true }
										attributeValue={
											selectedBackgroundColor
										}
										onChangeHandler={ ( name, value ) =>
											applyBackgroundColor( value )
										}
									/>
								</div>
								<div className="ablocks-highlight-control">
									<ABlocksColorControl
										label={ __( 'Text Color', 'ablocks' ) }
										attributeValue={ selectedTextColor }
										onChangeHandler={ ( name, value ) =>
											applyTextColor( value )
										}
									/>
								</div>
							</div>
						</AblocksPopover>
					</ToolbarGroup>
				</BlockControls>
			</>
		);
	},
};

registerFormatType( name, ablocksTestHighlight );
