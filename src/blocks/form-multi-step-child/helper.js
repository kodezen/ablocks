import {
	alignLeft,
	alignJustify,
	alignCenter,
	alignRight,
} from '@wordpress/icons';
import { __ } from '@wordpress/i18n';
export const TOOLBAR_ALIGNMENT_OPTIONS = [
	{
		icon: alignLeft,
		title: __( 'Align text left', 'ablocks' ),
		align: 'left',
	},
	{
		icon: alignCenter,
		title: __( 'Align text center', 'ablocks' ),
		align: 'center',
	},
	{
		icon: alignRight,
		title: __( 'Align text right', 'ablocks' ),
		align: 'right',
	},
	{
		icon: alignJustify,
		title: __( 'Align text justify', 'ablocks' ),
		align: 'justify',
	},
];

export const formTypeOption = [
	{ label: __( 'Contact form', 'ablocks' ), value: 'contactForm' },
	{ label: __( 'Subscription form', 'ablocks' ), value: 'subscriptionForm' },
	{ label: __( 'RSVP form', 'ablocks' ), value: 'RSVPForm' },
	{ label: __( 'Blank', 'ablocks' ), value: 'blank' },
];
