import React from 'react';
import classNames from 'classnames';
import SaveChildContainer from '@Components/block-container/childSave';
import { useInnerBlocksProps } from '@wordpress/block-editor';
import metadata from './block.json';
import { FULL_WIDTH_CLASS } from './full-width';

const propTypes = {};

export default function Save( props ) {
	const { attributes } = props;
	const { block_id, fullWidth } = attributes;
	const { innerBlocksProps, children } = useInnerBlocksProps.save();
	return (
		<React.Fragment>
			<SaveChildContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
				{ ...innerBlocksProps }
				className={ classNames( 'ablocks-menu-child-mega', {
					[ FULL_WIDTH_CLASS ]: fullWidth,
				} ) }
				tagName="ul"
			>
				{ children }
			</SaveChildContainer>
		</React.Fragment>
	);
}

Save.propTypes = propTypes;
