import { createContext, useContext } from '@wordpress/element';

/**
 * Editor-only state of a Multi-Step Form: which step the canvas shows.
 *
 * It lives in React state of the parent block (not in an attribute), so
 * switching steps while editing never changes saved content or the frontend,
 * where multiForm.js drives navigation and validation on its own. Step blocks
 * are rendered inside the parent's inner blocks, so they read it from here.
 */
export const MultiStepEditorContext = createContext( { activeStep: 0 } );

export const useMultiStepEditor = () => useContext( MultiStepEditorContext );

/**
 * Index of the step block that is, or contains, `selectedClientId`.
 *
 * @param {string[]} stepClientIds    Client ids of the step blocks, in order.
 * @param {?string}  selectedClientId Selected block.
 * @param {string[]} selectedParents  Ancestors of the selected block.
 * @return {number} Step index, or -1 when the selection is outside the steps.
 */
export function getStepIndexForSelection(
	stepClientIds,
	selectedClientId,
	selectedParents = []
) {
	if ( ! selectedClientId ) {
		return -1;
	}
	return stepClientIds.findIndex(
		( id ) => id === selectedClientId || selectedParents.includes( id )
	);
}

/**
 * Keep the shown step inside the range of existing steps (after a step is
 * removed, for example).
 *
 * @param {number} step  Requested step index.
 * @param {number} total Number of steps.
 * @return {number} A valid index (0 when there are no steps).
 */
export function clampStep( step, total ) {
	if ( total <= 0 ) {
		return 0;
	}
	return Math.min( Math.max( step, 0 ), total - 1 );
}
