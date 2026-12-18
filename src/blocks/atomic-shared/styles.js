/**
 * Shared style model + compiler for every atomic block (text, image, svg, div,
 * flex, grid). One JS `stateToCss` for the editor preview that mirrors the PHP
 * `AtomicStyles` compiler on the frontend, plus the constants, empty-state
 * scaffolding and the save-pruner. Keeping this in one module is the whole
 * point — every atomic block stores and renders its look identically.
 */
import { getCSS as dimGetCSS } from '@Controls/dimensions/helper';
import { PROPS, BORDER_SIDES, BORDER_CORNERS } from './styles-schema';
import { effectToCss } from './effects';
import { overlayToPairs } from './background';
import {
	SCHEMA_VERSION,
	VERSION_KEY,
	isBreakpointKey,
	emptyStyles,
} from './buckets';

// The bucket namespace lives in ./buckets; re-exported here so the many
// existing importers of `STATES` / `emptyStyles` keep one import site.
export { STATES, emptyStyles } from './buckets';

export const BORDER_STYLES = [
	'solid',
	'dashed',
	'dotted',
	'double',
	'none',
].map((v) => ({
	label: v.charAt(0).toUpperCase() + v.slice(1),
	value: v,
}));


export const SIZE_UNITS = ['px', '%', 'em', 'rem', 'vw', 'vh'].map(
	(u) => ({
		label: u,
		value: u,
	})
);

export const PX_UNITS = ['px', 'em', 'rem', '%'].map((u) => ({
	label: u,
	value: u,
}));

// A Range carries no device keys under schema v3 — the bucket key is the
// device, so a Range is just a measurement and its unit.
export const RANGE_DEFAULT = {
	value: '',
	valueUnit: 'px',
};

// A backgroundColor value that is itself a gradient function (the Background
// tab's Color control can now produce one — see ABlocksColorControl's
// `isGradient` picker) is not valid CSS under `background-color`; it belongs
// under `background-image` instead, the same property the legacy
// `backgroundGradient` scalar and `backgroundOverlay` layers already use.
// Mirrors PHP `AtomicStyles::is_gradient_value()`.
export const isGradientValue = (v) =>
	typeof v === 'string' &&
	(v.startsWith('linear-gradient(') || v.startsWith('radial-gradient('));

export const slug = (s) =>
	s
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');

// A bucket starts empty; controls fill only the keys they touch, and the pruner
// keeps it that way. (Missing keys read as "unset" everywhere.)
export const emptyState = () => ({});

/**
 * The `typography` object -> declaration pairs.
 *
 * @param {Object} t The typography object.
 * @return {Array} `[ property, value ]` tuples.
 */
const typographyPairs = (t = {}) => {
	const rz = (base) => t[base];
	const ru = (base, def) => t[base] || def;
	const out = [];

	if (t.fontFamily) {
		out.push(['font-family', t.fontFamily]);
	}
	if (t.weight) {
		out.push(['font-weight', t.weight]);
	}
	if (t.transform) {
		out.push(['text-transform', t.transform]);
	}
	if (t.style) {
		out.push(['font-style', t.style]);
	}
	if (t.decoration) {
		out.push(['text-decoration', t.decoration]);
	}

	const fs = rz('fontSize');
	if (fs) {
		out.push(['font-size', `${fs}${ru('fontSizeUnit', 'px')}`]);
	}
	const lh = rz('lineHeight');
	if (lh) {
		// 'px', not 'em': the unit picker shows px when none is stored, and PHP
		// resolves the same unset unit to px too (Typography::get_css merges
		// get_attribute_default_value, where lineHeightUnit is 'px'). Defaulting
		// to em here made the editor disagree with BOTH — and since the style
		// class is a hash of these declarations, the class in the saved markup
		// stopped matching the rule PHP emits, so the block lost every atomic
		// style on the front end rather than merely rendering the wrong height.
		out.push([
			'line-height',
			`${lh}${ru('lineHeightUnit', 'px')}`,
		]);
	}
	const lsp = rz('letterSpacing');
	if (lsp) {
		out.push([
			'letter-spacing',
			`${lsp}${ru('letterSpacingUnit', 'px')}`,
		]);
	}
	const wsp = rz('wordSpacing');
	if (wsp) {
		out.push([
			'word-spacing',
			`${wsp}${ru('wordSpacingUnit', 'px')}`,
		]);
	}

	// Appended after the original members so anything saved before these existed
	// compiles byte-for-byte as it did — the style class is a hash of this
	// output. Mirrors the tail of Controls\Typography::get_css().
	if (t.columns !== undefined && t.columns !== '') {
		out.push(['column-count', String(t.columns)]);
	}
	if (t.direction) {
		out.push(['direction', t.direction]);
	}
	if (t.strokeWidth !== undefined && t.strokeWidth !== '') {
		out.push([
			'-webkit-text-stroke-width',
			`${t.strokeWidth}${ru('strokeWidthUnit', 'px')}`,
		]);
	}
	if (t.strokeColor) {
		out.push(['-webkit-text-stroke-color', t.strokeColor]);
	}

	return out;
};

/**
 * One bucket's props -> `[ property, value ]` declaration pairs, in canonical
 * descriptor order.
 *
 * Mirrors PHP `AtomicStyles::state_declarations()` exactly — same props, same
 * CSS properties, same order, same border fallbacks — because the style hash is
 * computed from this output in the editor and matched on the front end.
 *
 * Props carry no device suffix: the bucket key IS the device. Resolving what a
 * given device renders as is the caller's job (`mergeStateProps`), which is the
 * one intentional difference from the frontend, where the CSS cascade does it.
 *
 * `inheritedBorderStyle` is the border type this bucket inherits through the
 * responsive/state cascade (see compileRules()). It only matters when the
 * bucket sets a width or colour but no type of its own — see borderPairs().
 *
 * @param {Object} props                The bucket's props.
 * @param {string} alignValue           Resolved alignment, emitted last so it wins.
 * @param {string} inheritedBorderStyle Inherited border type, or ''.
 * @return {Array} `[ property, value ]` tuples.
 */
export const stateToPairs = (
	props = {},
	alignValue = '',
	inheritedBorderStyle = ''
) => {
	const pairs = [];

	// An absent key means "inherit"; an explicit 0 is a real value.
	const scalar = (base) => {
		const v = props[base];
		return v === undefined || v === null || v === '' ? '' : v;
	};

	// aBlocks Range object ({ value, valueUnit }) -> "<value><unit>".
	const range = (base) => {
		const obj = props[base];
		if (obj && typeof obj === 'object') {
			const v = obj.value;
			if (v === undefined || v === null || v === '') {
				return '';
			}
			return `${v}${obj.valueUnit || 'px'}`;
		}
		return typeof obj === 'string' && obj !== '' ? obj : '';
	};

	// Whether the author set a left/right margin of their own — `common` covers
	// the linked case, where one value drives all four sides.
	const hasHorizontalMargin = () => {
		const m = props.margin;
		if (!m || typeof m !== 'object') {
			return false;
		}
		return ['common', 'left', 'right'].some(
			(k) => m[k] !== undefined && m[k] !== ''
		);
	};

	const spacingPairs = (base) => {
		const obj = props[base];
		if (!obj || typeof obj !== 'object' || !Object.keys(obj).length) {
			return [];
		}
		const css = dimGetCSS(obj, base, '');
		return Object.keys(css).map((prop) => [
			prop,
			String(css[prop]),
		]);
	};

	// CSS paints no border without a style, so a width OR a colour implies one.
	const borderPairs = () => {
		const out = [];
		const width = range('borderWidth');
		const style = scalar('borderStyle');
		const color = scalar('borderColor');
		const radius = range('borderRadius');

		// Per-side widths are overrides layered on the uniform one, so they are
		// emitted after it and win by cascade order.
		const sideWidths = BORDER_SIDES.map((side) => [
			side.toLowerCase(),
			range('borderWidth' + side),
		]);
		const hasSideWidth = sideWidths.some(([, v]) => v !== '');

		if (width !== '') {
			out.push(['border-width', width]);
		}
		sideWidths.forEach(([side, value]) => {
			if (value !== '') {
				out.push([`border-${side}-width`, value]);
			}
		});

		// A width on any single side needs a style too, or it paints nothing.
		// Without a type of its own the bucket carries the one it inherits:
		// this rule's border-style would otherwise override the wider device's
		// (or the normal state's) `dashed` with a `solid` nobody chose. `solid`
		// is only the default when nothing up the cascade sets a type either.
		if (width !== '' || hasSideWidth || color !== '') {
			out.push([
				'border-style',
				style !== '' ? style : inheritedBorderStyle || 'solid',
			]);
		} else if (style !== '') {
			out.push(['border-style', style]);
		}
		if (color !== '') {
			out.push(['border-color', color]);
		}
		if (radius !== '') {
			out.push(['border-radius', radius]);
		}
		BORDER_CORNERS.forEach(([corner, property]) => {
			const value = range('borderRadius' + corner);
			if (value !== '') {
				out.push([property, value]);
			}
		});
		return out;
	};

	PROPS.forEach(({ prop, css, kind }) => {
		switch (kind) {
			case 'typography':
				typographyPairs(props.typography).forEach((pair) =>
					pairs.push(pair)
				);
				break;

			case 'color': {
				const val = scalar(prop);
				if (val !== '') {
					// backgroundColor is the one colour prop whose value can be
					// a gradient function (see isGradientValue above); every
					// other colour prop (textColor, borderColor) keeps writing
					// its own CSS property as before.
					if (prop === 'backgroundColor' && isGradientValue(val)) {
						pairs.push(['background-image', val]);
					} else {
						pairs.push([css, val]);
					}
				}
				break;
			}

			case 'scalar': {
				const val = scalar(prop);
				if (val !== '') {
					pairs.push([css, val]);
				}
				break;
			}

			case 'range': {
				const val = range(prop);
				if (val !== '') {
					pairs.push([css, val]);
				}
				break;
			}

			case 'effect': {
				// Repeatable lists (shadow / transform / transition / filters).
				const val = effectToCss(prop, props[prop]);
				if (val !== '') {
					pairs.push([css, val]);
				}
				break;
			}

			case 'overlay':
				// Background overlay layers -> background-image + the four
				// positional properties, emitted together.
				overlayToPairs(props[prop]).forEach((pair) =>
					pairs.push(pair)
				);
				break;

			case 'clip': {
				// `background-clip: text` still needs the -webkit- longhand.
				const val = scalar(prop);
				if (val !== '') {
					pairs.push(['-webkit-' + css, val]);
					pairs.push([css, val]);
				}
				break;
			}

			case 'border':
				borderPairs().forEach((pair) => pairs.push(pair));
				break;

			case 'dimensions':
				spacingPairs(prop).forEach((pair) => pairs.push(pair));
				break;
		}
	});

	// NO `flex-shrink: 0` here, deliberately — and this is the third time this
	// declaration has moved, so the reasoning is worth keeping.
	//
	// It began as a blanket rule in the base stylesheets, which froze
	// containers that had no width at all; it then moved here, tied to the
	// width it exists to protect, so that "a width the author typed is the
	// width they get" survived a row too narrow for it. That promise turns out
	// to be the wrong one to keep absolutely: it is exactly what let a child
	// escape its parent. Two children at 60% in a nowrap row are each within
	// their own `max-width: 100%` cap, but nothing caps their SUM, and with
	// shrink pinned to 0 neither may give — measured 244px of overflow, and
	// 246px for two 400px children inside a 570px column, with the page
	// gaining a horizontal scrollbar (scrollWidth 1454 against a 1280 client).
	//
	// Leaving flex-shrink at its CSS default of 1 costs nothing the author can
	// see: `flex-basis: auto` is still emitted alongside the width just below,
	// so a child only ever shrinks when the line is genuinely over-subscribed
	// — measured, a 250px child in a row with room still renders at exactly
	// 250px. A width is a target for when there is room, which is the same
	// promise `max-width: 100%` on this rule already makes.
	//
	// An author who really does want a rigid box still has Flex shrink in the
	// inspector, and that value emits from PROPS like any other.

	// The same promise on the other axis. A flex item's default grow is 0, but a
	// container seeded to fill its row (see useAtomic) carries grow 1, and would
	// stretch past a width set on it afterwards. Emitting 0 alongside the width
	// keeps "this box is exactly this wide" true in both directions.
	if (range('width') !== '' && scalar('flexGrow') === '') {
		pairs.push(['flex-grow', '0']);
	}

	// And the third guard. The base stylesheets give every child of an atomic
	// container `flex-basis: 0%`, so a row is divided by grow alone and two
	// children holding different amounts of text still come out the same size.
	// flex-basis outranks `width` in the main axis, though — left alone, that
	// base rule would zero out the very width the two guards above are busy
	// protecting. `auto` hands the main size back to `width`, and only ever
	// for a block that set one.
	//
	// Skipped when the author set Flex basis themselves; their value wins, and
	// the schema loop above has already emitted it.
	if (range('width') !== '' && scalar('flexBasis') === '') {
		pairs.push(['flex-basis', 'auto']);
	}

	// A width is a target for when there is room, not a demand for room that is
	// not there: an author who types 1200px means "up to 1200px", and without
	// this the box holds that width past the edge of a container narrower than
	// it — full width at Desktop, then overflowing with a horizontal scrollbar
	// the moment the canvas switches to Tablet.
	//
	// This lived in the base stylesheets as a blanket `max-width: 100%`, and
	// had to carry !important there to out-rank the editor's own root-container
	// rule at 0-2-0. But !important beats a plain declaration whatever its
	// specificity, so it did not merely win that fight — it cancelled the
	// layout system's content-width cap outright, for EVERY atomic block
	// whether or not one had a width. Measured: a root atomic block rendered
	// 1300px in the editor and 1580px on the front end while a core paragraph
	// beside it sat at 645px, because `.is-root-container > :where(…)` and the
	// theme's `.is-layout-constrained > :where(…)` were both being overridden.
	//
	// Emitted with the width it exists to protect, it needs no importance at
	// all: this rule's selector is `.ablocks-block-<id>.ablocks-atomic-*`, the
	// same 0-2-0 as the editor's, and its <style> is injected after — the same
	// reason the author's `width` on this very rule already wins. A block with
	// no width now keeps the theme's column like every other block.
	//
	// Skipped when the author set Max width themselves; theirs wins (and would
	// anyway, since dedupePairs takes the last value for a repeated property).
	if (range('width') !== '' && range('maxWidth') === '') {
		pairs.push(['max-width', '100%']);
	}

	// A box narrower than the space it sits in has to be told where to go, and
	// the answer authors expect is the one the editor showed them — centred.
	// The editor's own root-container rule puts auto margins on every top-level
	// block, so a width looked centred there and then sat hard left once
	// published, wherever the theme did not happen to do the same.
	//
	// Max width counts as narrower just as much as width does, and it is the
	// one that matters for the boxed-content-in-a-full-bleed-section pattern:
	// an `alignfull` container carries the background edge to edge while a
	// child capped at, say, 1140px holds the content. Without this that child
	// sat hard left. It is what the classic Container block hardcodes for its
	// inner wrapper (`max-width: min(100%, N); margin-left/right: auto`), made
	// available to any atomic block instead of to one block's fixed markup.
	//
	// Inert without either: a box with no cap already fills its parent. Skipped
	// when the author has set horizontal margins of their own.
	if (
		(range('width') !== '' || range('maxWidth') !== '') &&
		!hasHorizontalMargin()
	) {
		pairs.push(['margin-left', 'auto'], ['margin-right', 'auto']);
	}

	// NOTE: a wrapping container's children need `flex-basis: auto`, or the
	// line can never be over-subscribed and `flex-wrap` never breaks one. That
	// is NOT emitted here. It was, briefly, as an inherited custom property
	// (`--ablocks-child-basis`) that the base child rule read — but a custom
	// property inherits down the WHOLE tree, not one level, so a wrapping
	// container silently re-sized the children of every non-wrapping container
	// nested inside it: measured, an inner container's children came out
	// `flex-basis: auto` (content-sized) where they should have been `0%`
	// (equal share), so they stopped sharing the row evenly.
	//
	// It is a statement about one container's own children, so it is emitted as
	// a child rule instead — see wrapChildCss() below and its PHP mirror
	// AtomicStyles::wrap_child_css(). Derived from the compiled pairs rather
	// than stored in the bucket, which also means it never reaches the style
	// hash and existing saved blocks keep the class they already carry.

	// Emitted last so an explicit alignment beats a textAlign style prop.
	if (alignValue) {
		pairs.push(['text-align', alignValue]);
	}

	return dedupePairs(pairs);
};

/**
 * Collapse repeated properties the way PHP's declarations map does: the first
 * occurrence keeps its position and takes the last value. Without this, a
 * `textAlign` style prop plus an alignment attribute would emit `text-align`
 * twice — same rendered result, different hash.
 *
 * @param {Array} pairs `[ property, value ]` tuples.
 * @return {Array} Deduplicated tuples.
 */
export const dedupePairs = (pairs) => {
	const order = [];
	const values = new Map();
	(pairs || []).forEach(([prop, value]) => {
		if (!values.has(prop)) {
			order.push(prop);
		}
		values.set(prop, value);
	});
	return order.map((prop) => [prop, values.get(prop)]);
};

/**
 * A bucket that sets a solid background colour and no gradient of its own must
 * clear any gradient inherited from a lower-precedence bucket, since
 * background-color and background-image are separate properties. Skipped for
 * the base bucket, where a reset would also wipe an applied global class's
 * gradient. Mirrors PHP `AtomicStyles::apply_background_reset()`.
 *
 * @param {Array}   pairs        Declaration pairs.
 * @param {boolean} isBaseBucket Whether this is the base device/normal state.
 * @return {Array} Declaration pairs, possibly with a background reset.
 */
export const applyBackgroundReset = (pairs, isBaseBucket) => {
	if (isBaseBucket) {
		return pairs;
	}
	const has = (prop) =>
		pairs.some(([p, v]) => p === prop && v !== '');
	if (has('background-color') && !has('background-image')) {
		return [...pairs, ['background-image', 'unset']];
	}
	return pairs;
};

/**
 * The value a declaration is emitted with — its compiled value, except for the
 * centring guard's auto margins (see stateToPairs()).
 *
 * Those centre a width-capped box in normal flow, but in a flex row an auto
 * margin swallows the free space on the main axis and overrides the parent's
 * justify-content: two 180px children of a centred, 24px-gap row came out
 * ~116px apart, the leftover space split into all four margins. Emitted
 * through a custom property instead, which the parent resolves for its own
 * children (flexChildCss()) and which falls back to the same `auto`
 * everywhere else. An `auto` here can only be the guard's: the Dimensions
 * control always appends a unit, and the guard stands down when the author
 * set a horizontal margin.
 *
 * Applied at emission only — the hash is taken over stateToPairs(), so the
 * class in already-saved markup is unaffected. Mirrors PHP
 * `AtomicStyles::emitted_value()`.
 *
 * @param {string} prop  The CSS property.
 * @param {string} value The compiled value.
 * @return {string} The value to emit.
 */
export const emittedValue = (prop, value) =>
	value === 'auto' && (prop === 'margin-left' || prop === 'margin-right')
		? 'var(--ablocks-center-margin,auto)'
		: value;

/**
 * The same compilation as `stateToPairs`, joined into a declaration string.
 *
 * @param {Object} props                The bucket's props.
 * @param {string} alignValue           Resolved alignment.
 * @param {string} inheritedBorderStyle Inherited border type, or ''.
 * @return {string} A CSS declaration string.
 */
export const stateToCss = (
	props = {},
	alignValue = '',
	inheritedBorderStyle = ''
) =>
	stateToPairs(props, alignValue, inheritedBorderStyle)
		.map(([p, v]) => `${p}:${emittedValue(p, v)}`)
		.join(';');

/**
 * The child combinator both compilers append for a wrapping container. Scoped
 * to container children only, matching the base stylesheets — a leaf block is
 * sized by its own block, not by the row it sits in.
 */
export const WRAP_CHILD_SELECTOR =
	'>:where(.ablocks-atomic-div,.ablocks-atomic-flex,.ablocks-atomic-grid)';

/**
 * The child rule a wrapping container needs, or ''.
 *
 * `:where()` keeps this at the same specificity as the base stylesheets' own
 * child rule, and the compiled <style> is injected after them, so it wins on
 * order alone. Mirrors PHP `AtomicStyles::wrap_child_css()`.
 *
 * @param {Object} props    The bucket's props.
 * @param {string} selector The already-composed selector for this bucket.
 * @return {string} A CSS rule, or ''.
 */
export const wrapChildCss = (props = {}, selector = '') => {
	const wrap = props.flexWrap;
	if (wrap !== 'wrap' && wrap !== 'wrap-reverse') {
		return '';
	}
	return `${selector}${WRAP_CHILD_SELECTOR}{flex-basis:auto;}`;
};

/**
 * The child rule a bucket that sets `display` or `flex-direction` needs, or
 * ''. Resolves --ablocks-center-margin (see emittedValue()) for this
 * container's own children: 0 across a flex row's main axis, the `auto`
 * fallback in a flex column (horizontal is the cross axis there, so centring
 * cannot open a gap) and in any other display.
 *
 * Display and direction are separate variables because they may come from
 * different breakpoints — a row at Desktop turned into a column at Tablet
 * only compiles `flex-direction` there — and the front-end cascade has to
 * combine them. The inner var() is substituted on the child itself, so it
 * reads the direction set for that same child.
 *
 * Custom properties inherit, so the grandchildren are reset to the
 * guaranteed-invalid value; `:where()` keeps that at 0-0-0, below any nested
 * container's own child rule. Grid is left alone on purpose: an auto margin
 * there centres an item in its own cell and opens no gap.
 *
 * Mirrors PHP `AtomicStyles::flex_child_css()`.
 *
 * @param {Object} props    The bucket's props.
 * @param {string} selector The already-composed selector for this bucket.
 * @return {string} A CSS rule, or ''.
 */
export const flexChildCss = (props = {}, selector = '') => {
	let decls = '';
	const { display, flexDirection } = props;
	if (display !== undefined && display !== null && display !== '') {
		decls +=
			display === 'flex' || display === 'inline-flex'
				? '--ablocks-center-margin:var(--ablocks-column-margin,0);'
				: '--ablocks-center-margin:initial;';
	}
	if (
		flexDirection !== undefined &&
		flexDirection !== null &&
		flexDirection !== ''
	) {
		decls +=
			flexDirection === 'column' || flexDirection === 'column-reverse'
				? '--ablocks-column-margin:auto;'
				: '--ablocks-column-margin:initial;';
	}
	if (!decls) {
		return '';
	}
	return (
		`${selector}>*{${decls}}` +
		`:where(${selector}>*>*){--ablocks-center-margin:initial;--ablocks-column-margin:initial;}`
	);
};

// --- Keep saved data lean --------------------------------------------------
// Gutenberg only omits TOP-LEVEL attributes equal to their block.json default,
// not nested keys — so an untouched styles object would serialise dozens of
// empty/unit-default fields into the post. Prune the tree before it is stored.
const isBlankValue = (v) =>
	v === '' ||
	v === null ||
	v === undefined ||
	(Array.isArray(v) && v.length === 0) ||
	(v &&
		typeof v === 'object' &&
		!Array.isArray(v) &&
		Object.keys(v).length === 0);

const pruneStyleObject = (obj) => {
	if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
		return obj;
	}
	const out = {};
	Object.keys(obj).forEach((k) => {
		let v = obj[k];
		if (v && typeof v === 'object' && !Array.isArray(v)) {
			v = pruneStyleObject(v);
		}
		if (isBlankValue(v)) {
			return;
		}
		out[k] = v;
	});
	// NOTE: only genuinely blank values are dropped (above). We deliberately KEEP a
	// unit key even when its paired measurement is still blank — the user picked
	// that unit and the control must keep reflecting it. Stripping it here is what
	// made a freshly-chosen unit vanish before a value was entered.
	return out;
};

/**
 * Prune the bucket tree before it is stored.
 *
 * Walks two levels: the top level is keyed by state or breakpoint, and a
 * breakpoint's value is keyed by state. Buckets that end up empty are dropped
 * entirely rather than persisted as `{}`, and the schema marker is always
 * (re)stamped so a saved object is self-describing even if every bucket was
 * cleared. Reserved `-` buckets are pruned like any other state bucket and kept
 * if they hold anything.
 *
 * @param {Object} stylesObj The styles object being edited.
 * @return {Object} A pruned styles object carrying the schema version.
 */
export const pruneStyles = (stylesObj) => {
	const out = emptyStyles();

	Object.keys(stylesObj || {}).forEach((key) => {
		if (key === VERSION_KEY) {
			return;
		}

		if (isBreakpointKey(key)) {
			const level = stylesObj[key];
			if (!level || typeof level !== 'object') {
				return;
			}
			const inner = {};
			Object.keys(level).forEach((state) => {
				const pruned = pruneStyleObject(level[state]);
				if (!isBlankValue(pruned)) {
					inner[state] = pruned;
				}
			});
			if (Object.keys(inner).length) {
				out[key] = inner;
			}
			return;
		}

		const pruned = pruneStyleObject(stylesObj[key]);
		if (!isBlankValue(pruned)) {
			out[key] = pruned;
		}
	});

	return out;
};

/** Re-exported so callers can assert a styles object is at the current schema. */
export { SCHEMA_VERSION };
