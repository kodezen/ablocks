import { __ } from '@wordpress/i18n';

export const groupedDynamicTagOptions = [
	{
		label: __( 'Post', 'ablocks' ),
		value: 'post',
		options: [
			{
				label: __( 'Post Custom Field', 'ablocks' ),
				value: 'post-custom-field',
			},
			{ label: __( 'Post Date', 'ablocks' ), value: 'post-date' },
			{ label: __( 'Post Excerpt', 'ablocks' ), value: 'post-excerpt' },
			{ label: __( 'Post ID', 'ablocks' ), value: 'post-id' },
			{ label: __( 'Post Terms', 'ablocks' ), value: 'post-terms' },
			{ label: __( 'Post Time', 'ablocks' ), value: 'post-time' },
			{ label: __( 'Post Title', 'ablocks' ), value: 'post-title' },
		],
	},
	{
		label: __( 'Featured Image Data', 'ablocks' ),
		value: 'featured-image-media',
		options: [
			{
				label: __( 'Featured Image Title', 'ablocks' ),
				value: 'featured-image-title',
			},
			{
				label: __( 'Featured Image Alt', 'ablocks' ),
				value: 'featured-image-alt',
			},
			{
				label: __( 'Featured Image Caption', 'ablocks' ),
				value: 'featured-image-caption',
			},
			{
				label: __( 'Featured Image Description', 'ablocks' ),
				value: 'featured-image-description',
			},
			{
				label: __( 'Featured Image File URL', 'ablocks' ),
				value: 'featured-image-file-url',
			},
			{
				label: __( 'Featured Image Attachment URL', 'ablocks' ),
				value: 'featured-image-attachment-url',
			},
		],
	},
	{
		label: __( 'Author', 'ablocks' ),
		value: 'author',
		options: [
			{ label: __( 'Author Name', 'ablocks' ), value: 'author-name' },
			{ label: __( 'Author ID', 'ablocks' ), value: 'author-id' },
			{
				label: __( 'Author Posts Count', 'ablocks' ),
				value: 'author-posts-count',
			},
			{
				label: __( 'Author Posts URL', 'ablocks' ),
				value: 'author-posts-url',
			},
			{
				label: __( 'Author Profile Picture URL', 'ablocks' ),
				value: 'author-profile-picture-url',
			},
			{ label: __( 'Author Bio', 'ablocks' ), value: 'author-bio' },
			{ label: __( 'Author Email', 'ablocks' ), value: 'author-email' },
			{
				label: __( 'Author Website', 'ablocks' ),
				value: 'author-website',
			},
			{ label: __( 'Author Meta', 'ablocks' ), value: 'author-meta' },
			{
				label: __( 'Author First Name', 'ablocks' ),
				value: 'author-first-name',
			},
			{
				label: __( 'Author Last Name', 'ablocks' ),
				value: 'author-last-name',
			},
		],
	},
	{
		label: __( 'Comments', 'ablocks' ),
		value: 'comments',
		options: [
			{
				label: __( 'Comments Number', 'ablocks' ),
				value: 'comments-number',
			},
		],
	},
];
