/**
 * Box alignment for a block-level atomic element narrower than its parent
 * (Button, Divider). Stored as the block prop `boxAlign` in the active device
 * + state bucket — see block-props.js — so it is responsive like every other
 * atomic control.
 */
import React from 'react';
import { __ } from '@wordpress/i18n';
import ABlocksButtonGroup from '@Components/button-group';
import { InheritedNote } from './inspector';

const ic = ( name ) => (
	<span className={ `ablocks-icon ablocks-icon--${ name }` } />
);

const OPTIONS = [
	{ value: 'left', label: __( 'Left', 'ablocks' ), icon: ic( 'align-left' ) },
	{
		value: 'center',
		label: __( 'Center', 'ablocks' ),
		icon: ic( 'align-center' ),
	},
	{
		value: 'right',
		label: __( 'Right', 'ablocks' ),
		icon: ic( 'align-right' ),
	},
	{
		value: 'justify',
		label: __( 'Full width', 'ablocks' ),
		icon: ic( 'align-stretch' ),
	},
];

/**
 * @param {Object} root0        Props.
 * @param {Object} root0.atomic From useAtomic().
 * @param {Object} root0.own    From ownProps().
 * @return {JSX.Element} The alignment toggle group.
 */
export default function AlignField( { atomic, own } ) {
	return (
		<>
			<InheritedNote
				atomic={ { ...atomic, sd: own.own, resolved: own.resolved } }
				base="boxAlign"
			/>
			<ABlocksButtonGroup
				label={ __( 'Alignment', 'ablocks' ) }
				attributeName="boxAlign"
				attributeValue={ own.resolved( 'boxAlign' ) || '' }
				setAttributes={ () => {} }
				onChangeHandler={ ( value ) =>
					own.set( { boxAlign: value || '' } )
				}
				options={ OPTIONS }
				isResponsive={ false }
				isInline={ true }
			/>
		</>
	);
}
