/**
 * Per-breakpoint image selection for the Atomic Image block.
 *
 * The base (Desktop) image keeps living in the top-level `src` / `imageId` /
 * `sizeSlug` attributes, exactly as every block saved before this existed
 * stores it. Every other breakpoint gets its own entry in `responsiveImages`,
 * keyed by the same bucket key the atomic `styles` attribute uses
 * (`deviceBucketKey()` — '@tablet', '@mobile', '@bpWide' …), so a custom
 * breakpoint needs no extra registration and survives a label rename:
 *
 *   responsiveImages: {
 *     '@tablet': { src, imageId, sizeSlug },
 *     '@mobile': { src, imageId, sizeSlug },
 *   }
 *
 * Each breakpoint writes only its own key, so replacing one image can never
 * touch another. A breakpoint with no entry inherits, following the same
 * widest-first fallback chain the styles use (and that the frontend
 * `<picture>` reproduces with its `<source>` order — see
 * includes/blocks/atomic-image/block.php).
 *
 * Alt text stays shared: the frontend renders one <img> whatever source the
 * browser picks, so there is only one alt to give it.
 */
import { deviceBucketKey } from '@Blocks/atomic-shared/buckets';

/**
 * A breakpoint's own image, or null when it stores none.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} bucket     Breakpoint bucket key ('' for the base device).
 * @return {?Object} `{ src, imageId, sizeSlug }`, or null.
 */
export const ownImage = ( attributes, bucket ) => {
	if ( bucket === '' ) {
		return attributes.src
			? {
					src: attributes.src,
					imageId: attributes.imageId || 0,
					sizeSlug: attributes.sizeSlug || '',
			  }
			: null;
	}
	const entry = ( attributes.responsiveImages || {} )[ bucket ];
	return entry && entry.src ? entry : null;
};

/**
 * The image a device actually renders, and the device it comes from.
 *
 * The last applicable device (widest-first, so the narrowest) that stores an
 * image wins — the same precedence the CSS cascade gives styles, and the one
 * the frontend `<picture>` source order encodes.
 *
 * @param {Object} attributes        Block attributes.
 * @param {Array}  applicableDevices Devices that apply here, widest-first.
 * @return {Object} `{ image, device }`; `image` is null when nothing is set.
 */
export const resolveImage = ( attributes, applicableDevices ) => {
	let out = { image: null, device: null };
	( applicableDevices || [] ).forEach( ( device ) => {
		const image = ownImage( attributes, deviceBucketKey( device ) );
		if ( image ) {
			out = { image, device };
		}
	} );
	return out;
};

/**
 * `responsiveImages` with one breakpoint's entry replaced — or removed, when
 * `image` is empty — leaving every other breakpoint's entry untouched.
 *
 * @param {Object}  current The stored `responsiveImages` object.
 * @param {string}  bucket  Breakpoint bucket key (never '').
 * @param {?Object} image   `{ src, imageId, sizeSlug }`, or null to clear.
 * @return {Object} A new `responsiveImages` object.
 */
export const writeImage = ( current, bucket, image ) => {
	const next = { ...( current || {} ) };
	if ( image && image.src ) {
		next[ bucket ] = {
			src: image.src,
			imageId: image.imageId || 0,
			sizeSlug: image.sizeSlug || '',
		};
	} else {
		delete next[ bucket ];
	}
	return next;
};
