import { __ } from '@wordpress/i18n';

export const videoSourceOption = [
	{
		label: __( 'Youtube', 'ablocks' ),
		value: 'youtube',
	},
	{
		label: __( 'Audio', 'ablocks' ),
		value: 'audio',
	},
	{
		label: __( 'Self hosted', 'ablocks' ),
		value: 'selfHosted',
	},
	{
		label: __( 'Vimeo', 'ablocks' ),
		value: 'vimeo',
	},
];
export function getYouTubeVideoId( url = '' ) {
	const match = url?.match(
		/(?:youtu\.be\/|youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
	);
	return match ? match[ 1 ] : null;
}
export function getVimeoVideoId( url ) {
	const match = url?.match( /vimeo\.com\/(\d+)/ );
	return match && match[ 1 ];
}

export const handleStartAndEndTimeSelfHostedVideo = (
	videoStartTime,
	videoEndTime
) => {
	const formattedStartTime = videoStartTime || 0;
	const formattedEndTime = videoEndTime || '';

	let isVideoTimeSet;
	if ( formattedStartTime && formattedEndTime ) {
		isVideoTimeSet = `#t=${ formattedStartTime },${ formattedEndTime }`;
	} else {
		isVideoTimeSet = formattedStartTime ? `#t=${ formattedStartTime }` : '';
	}

	return isVideoTimeSet;
};
