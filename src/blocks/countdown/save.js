import React from 'react';
import SaveContainer from '@Components/block-container/save2';
import metadata from './block.json';
import { CountDownItem, CountDownSeparator } from './countdown-components';
const propTypes = {};

export default function Save( props ) {
	const { attributes } = props;
	const {
		targetTime,
		dayLabel,
		hourLabel,
		minuteLabel,
		secondLabel,
		block_id,
		action,
		actionMessage,
		actionRedirectURL,

		showSeparator,
		separator,

		showDay,
		showHour,
		showMinute,
		showSecond,
		showLabels,
		evergreen,
		evergreenDays,
		evergreenHours,
		evergreenMinutes,
		evergreenRestart,
	} = attributes;
	const hasNextVisibleUnit = ( currentUnit ) => {
		switch ( currentUnit ) {
			case 'day':
				return showHour || showMinute || showSecond;
			case 'hour':
				return showMinute || showSecond;
			case 'minute':
				return showSecond;
			default:
				return false;
		}
	};
	return (
		<React.Fragment>
			<SaveContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
				blockProps={ {
					'data-target-time': targetTime,
					'data-action': action,
					'data-action-message': actionMessage,
					'data-action-redirect-url': actionRedirectURL,
					'data-evergreen': evergreen ? 'true' : 'false',
					'data-evergreen-days': evergreenDays || 0,
					'data-evergreen-hours': evergreenHours || 0,
					'data-evergreen-minutes': evergreenMinutes || 0,
					'data-evergreen-restart': evergreenRestart ? 'true' : 'false',
					'data-block-id': block_id,
					'data-evergreen-version': `${ evergreenDays }-${ evergreenHours }-${ evergreenMinutes }`,
				} }
			>
				{ showDay && (
					<>
						<CountDownItem
							label="day"
							value="00"
							showLabel={ showLabels }
						>
							{ dayLabel }
						</CountDownItem>
						{ showSeparator && hasNextVisibleUnit( 'day' ) && (
							<CountDownSeparator>
								{ separator }
							</CountDownSeparator>
						) }
					</>
				) }
				{ showHour && (
					<>
						<CountDownItem
							label="hour"
							value="00"
							showLabel={ showLabels }
						>
							{ hourLabel }
						</CountDownItem>
						{ showSeparator && hasNextVisibleUnit( 'hour' ) && (
							<CountDownSeparator>
								{ separator }
							</CountDownSeparator>
						) }
					</>
				) }
				{ showMinute && (
					<>
						<CountDownItem
							label="minute"
							value="00"
							showLabel={ showLabels }
						>
							{ minuteLabel }
						</CountDownItem>
						{ showSeparator && hasNextVisibleUnit( 'minute' ) && (
							<CountDownSeparator>
								{ separator }
							</CountDownSeparator>
						) }
					</>
				) }
				{ showSecond && (
					<CountDownItem
						label="second"
						value="00"
						showLabel={ showLabels }
					>
						{ secondLabel }
					</CountDownItem>
				) }
			</SaveContainer>
		</React.Fragment>
	);
}

Save.propTypes = propTypes;
