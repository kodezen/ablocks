import { deepEqual } from '@Utils/helper';

export const getFormatBoundary = ( value, format ) => {
	const formatType = typeof format === 'object' ? format.type : format;
	let { start, end } = value;
	const { formats } = value;

	const formatObj = formats?.[ start ]?.find?.(
		( item ) => formatType === item.type
	);

	for ( let i = start; i >= 0; i-- ) {
		const formatInIndex = formats?.[ i ]?.find?.(
			( item ) => formatType === item.type
		);
		if ( formatInIndex && deepEqual( formatObj, formatInIndex ) ) {
			continue;
		} else {
			start = i + 1;
			break;
		}
	}

	const textLength = formats.length;
	for ( let i = end; i <= textLength; i++ ) {
		const formatInIndex = formats?.[ i ]?.find?.(
			( item ) => formatType === item.type
		);
		if ( formatInIndex && deepEqual( formatObj, formatInIndex ) ) {
			continue;
		} else {
			end = i;
			break;
		}
	}

	return {
		start,
		end,
	};
};
