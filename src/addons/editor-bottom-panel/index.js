import { useEffect } from 'react';
import { subscribe, dispatch, select } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';
import { registerPlugin } from '@wordpress/plugins';
import './editor.scss';

const EditorBottomPanel = () => {
	useEffect( () => {
		const postType = select( 'core/editor' ).getCurrentPostType();
		if ( ! [ 'post', 'page' ].includes( postType ) ) {
			return () => {};
		}

		const unsubscribe = subscribe( () => {
			const addEditorBottomPanelSection = () => {
				const blocksRootContainer = document.querySelector(
					'.block-editor-block-list__layout, .is-root-container'
				);
				if ( ! blocksRootContainer ) {
					return;
				}
				let bottomPanelSection = document.getElementById(
					'ablocks-add-section'
				);
				if ( ! bottomPanelSection ) {
					bottomPanelSection = document.createElement( 'div' );
					bottomPanelSection.id = 'ablocks-add-section';
					bottomPanelSection.className = 'ablocks-add-section';

					const sectionWrap = document.createElement( 'div' );
					sectionWrap.className = 'ablocks-add-section-wrapper';

					const containerButton = document.createElement( 'button' );
					containerButton.innerHTML = `<span class='ablocks-icon ablocks-icon--block-container'></span>`;
					containerButton.onclick = () => {
						dispatch( 'core/block-editor' ).insertBlock(
							createBlock( 'ablocks/container' )
						);
					};
					sectionWrap.append( containerButton );

					const headingButton = document.createElement( 'button' );
					headingButton.innerHTML = `<span class='ablocks-icon ablocks-icon--block-heading'></span>`;
					headingButton.onclick = () => {
						dispatch( 'core/block-editor' ).insertBlock(
							createBlock( 'ablocks/heading' )
						);
					};
					sectionWrap.append( headingButton );

					const buttonBlockIcon = document.createElement( 'button' );
					buttonBlockIcon.innerHTML = `<span class='ablocks-icon ablocks-icon--block-button'></span>`;
					buttonBlockIcon.onclick = () => {
						dispatch( 'core/block-editor' ).insertBlock(
							createBlock( 'ablocks/button' )
						);
					};
					sectionWrap.append( buttonBlockIcon );

					const infoBoxIcon = document.createElement( 'button' );
					infoBoxIcon.innerHTML = `<span class='ablocks-icon ablocks-icon--info-box'></span>`;
					infoBoxIcon.onclick = () => {
						dispatch( 'core/block-editor' ).insertBlock(
							createBlock( 'ablocks/info-box' )
						);
					};
					sectionWrap.append( infoBoxIcon );

					const addButton = document.createElement( 'button' );
					addButton.innerHTML = `<span class='ablocks-icon ablocks-icon--add'></span>`;
					addButton.onclick = () => {
						const inserterButton = document.querySelector(
							'.block-editor-inserter__toggle'
						);

						if ( inserterButton ) {
							inserterButton.click();
						} else {
							dispatch( 'core/edit-post' ).setIsInserterOpened(
								true
							);
						}
					};
					sectionWrap.append( addButton );

					const pipeIcon = document.createElement( 'span' );
					pipeIcon.className = 'ablocks-footer-section--pipe';
					pipeIcon.onclick = () => {};
					sectionWrap.append( pipeIcon );

					const libraryButton = document.createElement( 'button' );
					libraryButton.id = 'ablocks-demo-importer-bottom-btn';
					libraryButton.innerHTML = `<span class='ablocks-icon ablocks-icon--performance'></span>`;
					libraryButton.onclick = () => {};
					sectionWrap.append( libraryButton );

					bottomPanelSection.append( sectionWrap );
					blocksRootContainer.append( bottomPanelSection );
				} else {
					const childrenEls = blocksRootContainer.children;
					const childrenLength = childrenEls.length;
					const lastChild = childrenEls[ childrenLength - 1 ];

					if ( 'ablocks-add-section' !== lastChild.id ) {
						const cleanBottomPanel = document.getElementById(
							'ablocks-add-section'
						);
						cleanBottomPanel.removeAttribute( 'id' );
						cleanBottomPanel?.remove?.();
						addEditorBottomPanelSection();
					}
				}
			};
			addEditorBottomPanelSection();
		} );

		return () => {
			unsubscribe();
		};
	}, [] );

	return <></>;
};

registerPlugin( 'ablocks-editor-bottom-panel-section', {
	render: EditorBottomPanel,
} );
