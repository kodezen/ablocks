/**
 * Shared inspector for every atomic block: the field wrappers that drive aBlocks'
 * own controls in controlled mode, the composed Style panels (Color / Background
 * / Border / Size / Spacing / Layout / Flex / Grid), the Classes + state/device
 * shell, the Interactions (animations) panel, the tabbed <AtomicInspector>, and
 * the editor preview-CSS builder. Blocks compose these — none re-implement them.
 */
import React, { useState } from 'react';
import { __, _n, sprintf } from '@wordpress/i18n';
import { InspectorControls } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import {
	PanelBody,
	TextControl,
	TextareaControl,
	ToggleControl,
	Button,
	Flex,
	FlexItem,
	TabPanel,
	Dropdown,
	Popover,
	Modal,
} from '@wordpress/components';
import classNames from 'classnames';
import ABlocksColorControl from '@Controls/color';
import ABlocksSelectControl from '@Controls/select';
import ABlocksButtonGroup from '@Components/button-group';
import './editor.scss';
import AnimationEditor from './animation-card';
import { animLabel, buildAnimationCss, MAX_ANIMATIONS } from './animations';
import {
	STATES,
	BORDER_STYLES,
	slug,
	stateToCss,
	wrapChildCss,
	flexChildCss,
} from './styles';
import { TRANSFORM_ORIGINS } from './effects';
import {
	mergeStateProps,
	stylesUseAny,
	stateHasStyles,
	hasAnyStyles,
} from './buckets';
import { BORDER_MEMBERS } from './styles-schema';
import BorderField from './border-field';
import MeasureField, {
	MeasureCell,
	MeasureRow,
	PanelRow,
	EdgeGlyph,
	atomicRange,
} from './measure-field';
import EffectField from './effect-field';
import SizeField from './size-field';
import TypographyField from './typography-field';
import SpacingField from './spacing-field';
import SortableList from './sortable-list';
import { useClassSaveState } from './class-library';
import {
	devicesApplyingAt,
	representativeWidth,
	RESPONSIVE_STORE,
} from '@Utils/responsive-device';
import { customBreakpoints } from '@Utils/css-custom-breakpoints';

// aBlocks controls require a setAttributes; a no-op keeps their propTypes happy
// without letting any write escape into the block attributes.
const noop = () => { };

/**
 * A state key as a CSS class fragment.
 *
 * Stored state keys ARE the pseudo-selectors ('', ':hover', ':focus-visible'),
 * which cannot go into a class name — `ablocks-dot--:hover` matches nothing, so
 * interpolating the raw key silently drops the styling.
 *
 * @param {string} key State key.
 * @return {string} A class-safe slug ('normal', 'hover', 'focus-visible'…).
 */
const stateSlug = (key) =>
	key === '' ? 'normal' : String(key).slice(1);

const DISPLAY_OPTIONS = [
	'',
	'block',
	'flex',
	'inline-flex',
	'grid',
	'inline-grid',
	'inline-block',
	'inline',
	'none',
].map((v) => ({ label: v || __('default', 'ablocks'), value: v }));
const FLEX_DIRECTION = [
	'',
	'row',
	'row-reverse',
	'column',
	'column-reverse',
].map((v) => ({ label: v || __('default', 'ablocks'), value: v }));
const FLEX_WRAP = ['', 'nowrap', 'wrap', 'wrap-reverse'].map((v) => ({
	label: v || __('default', 'ablocks'),
	value: v,
}));
const JUSTIFY = [
	'',
	'flex-start',
	'center',
	'flex-end',
	'space-between',
	'space-around',
	'space-evenly',
].map((v) => ({ label: v || __('default', 'ablocks'), value: v }));
const ALIGN = [
	'',
	'stretch',
	'flex-start',
	'center',
	'flex-end',
	'baseline',
].map((v) => ({ label: v || __('default', 'ablocks'), value: v }));
const GRID_FLOW = ['', 'row', 'column', 'row dense', 'column dense'].map(
	(v) => ({
		label: v || __('default', 'ablocks'),
		value: v,
	})
);
// Icon toggle-group options (reuse the existing aBlocks flex/align icon set).
const ic = (name) => (
	<span className={`ablocks-icon ablocks-icon--${name}`} />
);
const DIRECTION_ICONS = [
	{
		value: 'row',
		label: __('Row', 'ablocks'),
		icon: ic('direction-row-horizontal'),
	},
	{
		value: 'column',
		label: __('Column', 'ablocks'),
		icon: ic('direction-column-vertical'),
	},
	{
		value: 'row-reverse',
		label: __('Row reversed', 'ablocks'),
		icon: ic('direction-row-reversed'),
	},
	{
		value: 'column-reverse',
		label: __('Column reversed', 'ablocks'),
		icon: ic('direction-column-reversed'),
	},
];
const JUSTIFY_ICONS = [
	{
		value: 'flex-start',
		label: __('Start', 'ablocks'),
		icon: ic('justify-start'),
	},
	{
		value: 'center',
		label: __('Center', 'ablocks'),
		icon: ic('justify-Center'),
	},
	{
		value: 'flex-end',
		label: __('End', 'ablocks'),
		icon: ic('justify-end'),
	},
	{
		value: 'space-between',
		label: __('Space between', 'ablocks'),
		icon: ic('justify-spacebetween'),
	},
	{
		value: 'space-around',
		label: __('Space around', 'ablocks'),
		icon: ic('justify-spacearound'),
	},
	{
		value: 'space-evenly',
		label: __('Space evenly', 'ablocks'),
		icon: ic('justify-spaceevenly'),
	},
];
const ALIGN_ICONS = [
	{
		value: 'flex-start',
		label: __('Start', 'ablocks'),
		icon: ic('align-start'),
	},
	{
		value: 'center',
		label: __('Center', 'ablocks'),
		icon: ic('align-center'),
	},
	{
		value: 'flex-end',
		label: __('End', 'ablocks'),
		icon: ic('align-end'),
	},
	{
		value: 'stretch',
		label: __('Stretch', 'ablocks'),
		icon: ic('align-stretch'),
	},
];
const WRAP_ICONS = [
	{
		value: 'nowrap',
		label: __('No wrap', 'ablocks'),
		icon: ic('no-wrap'),
	},
	{ value: 'wrap', label: __('Wrap', 'ablocks'), icon: ic('wrap') },
];
/**
 * A small inline SVG icon.
 *
 * The aBlocks icon font has nothing that reads as "grow" or "shrink", and those
 * two are the whole point of the Flex Size toggle, so they are drawn here: two
 * bounds with a double arrow pushing out of them, or pulling into them.
 *
 * @param {string} paths The `d` attributes to stroke, space-separated by `|`.
 * @return {JSX.Element} The icon.
 */
const svgIc = (paths) => (
	// The wrapping `span.ablocks-icon` is not decoration: the button group's
	// stylesheet sizes icons and paints the selected state through
	// `span.ablocks-icon`, so a bare <svg> sat at the wrong size and stayed
	// unhighlighted when its segment was chosen.
	<span className="ablocks-icon ablocks-icon--inline-svg">
		<svg
			viewBox="0 0 20 20"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.4"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			{paths.split('|').map((d, i) => (
				<path key={i} d={d} />
			))}
		</svg>
	</span>
);

// Bounds, then arrows pushing outward (grow) or pulling inward (shrink).
const BOUNDS = 'M3 4.5v11|M17 4.5v11';
const GROW_ICON = svgIc(
	`${BOUNDS}|M9.5 10H5.5|M7.5 8 5.5 10l2 2|M10.5 10h4|M12.5 8 14.5 10l-2 2`
);
const SHRINK_ICON = svgIc(
	`${BOUNDS}|M5 10h4.5|M7.5 8 9.5 10l-2 2|M15 10h-4.5|M12.5 8 10.5 10l2 2`
);

// Elementor's sentinel order values, so "First"/"Last" beat any hand-typed
// order without needing to know what the siblings use.
const ORDER_FIRST = '-99999';
const ORDER_LAST = '99999';

const ORDER_ICONS = [
	{
		value: 'first',
		label: __('First', 'ablocks'),
		icon: ic('arrow-up'),
	},
	{ value: 'last', label: __('Last', 'ablocks'), icon: ic('arrow-down') },
	{ value: 'custom', label: __('Custom', 'ablocks'), icon: ic('edit') },
];

const FLEX_SIZE_ICONS = [
	{ value: 'grow', label: __('Grow', 'ablocks'), icon: GROW_ICON },
	{ value: 'shrink', label: __('Shrink', 'ablocks'), icon: SHRINK_ICON },
	{ value: 'custom', label: __('Custom', 'ablocks'), icon: ic('edit') },
];

const ALIGN_SELF_ICONS = [
	{ value: 'auto', label: __('Auto', 'ablocks'), icon: ic('justify') },
	{
		value: 'flex-start',
		label: __('Start', 'ablocks'),
		icon: ic('align-start'),
	},
	{
		value: 'center',
		label: __('Center', 'ablocks'),
		icon: ic('align-center'),
	},
	{
		value: 'flex-end',
		label: __('End', 'ablocks'),
		icon: ic('align-end'),
	},
	{
		value: 'stretch',
		label: __('Stretch', 'ablocks'),
		icon: ic('align-stretch'),
	},
];

/* --------------------------------------------------------------------------
 * Inherited-value affordance
 *
 * A control binds to the ACTIVE bucket's own value, so on Tablet a prop the
 * author never set there renders empty — indistinguishable from "explicitly
 * nothing" even though the block visibly takes the wider device's value. This
 * note closes that gap: it appears only when the active bucket does not
 * override the prop but something up the chain does.
 * ----------------------------------------------------------------------- */

// A bucket "owns" a value if it is a non-empty scalar, or an object with at
// least one non-empty member (Range / Dimensions).
const hasOwnValue = (v) => {
	if (v === undefined || v === null || v === '') {
		return false;
	}
	if (typeof v === 'object') {
		return Object.keys(v).some(
			(k) => v[k] !== '' && v[k] !== undefined && v[k] !== null
		);
	}
	return true;
};

// `swatch` adds a chip painted with the inherited value, for colour props: the
// colour control stays bound to this bucket (empty), so without the chip the
// note is the only place the inherited colour appears, and only as a code.
export function InheritedNote({ atomic, base, swatch = false }) {
	const { sd, resolved, bucketKey, activeState } = atomic;

	// Nothing can be inherited into the base device's normal state.
	if (bucketKey === '' && activeState === '') {
		return null;
	}
	if (hasOwnValue(sd(base))) {
		return null;
	}

	const inherited = resolved ? resolved(base) : undefined;
	if (!hasOwnValue(inherited)) {
		return null;
	}

	return (
		<span className="ablocks-elc__inherited">
			{__('Inherited', 'ablocks')}
			{typeof inherited !== 'object' && swatch && (
				<i
					className="ablocks-elc__inherited-swatch"
					style={{ background: String(inherited) }}
					aria-hidden="true"
				/>
			)}
			{typeof inherited !== 'object' && (
				<code>{String(inherited)}</code>
			)}
		</span>
	);
}

/* --------------------------------------------------------------------------
 * Field wrappers — thin bindings from a hook value to an aBlocks control.
 * ----------------------------------------------------------------------- */

// Scalar colour in the active bucket (textColor / backgroundColor / borderColor).
// `isGradient` opts a given usage into ABlocksColorControl's built-in
// Solid/Linear/Radial tabs; defaults to false so textColor and borderColor
// (where a gradient function is not a valid CSS value) are unaffected.
//
// `inline` shows an inherited colour inside the control itself, greyed, in
// place of the "Inherited" note above it — the way the width and radius fields
// show theirs as a placeholder. Display only: nothing is written until the
// author picks a colour, and the greyed state hides the clear button, which
// would have nothing of this bucket's own to clear.
export function ColorField({
	atomic,
	label,
	base,
	isGradient = false,
	inline = false,
}) {
	const { sd, setState, attributes, inherited } = atomic;
	const own = sd(base);
	const shown = inline && !hasOwnValue(own) ? inherited?.(base) : undefined;
	const control = (
		<ABlocksColorControl
			label={label}
			isGradient={isGradient}
			attributeName={base}
			attributeValue={shown !== undefined ? shown : own}
			setAttributes={noop}
			onChangeHandler={(name, value) =>
				setState({ [base]: value || '' })
			}
			resetHandler={() => setState({ [base]: '' })}
			showGlobal={false}
			allowGlobalColor={false}
			attributes={attributes}
		/>
	);
	if (inline) {
		return (
			<div
				className={classNames({
					'ablocks-elc__inherited-control': shown !== undefined,
				})}
			>
				{control}
			</div>
		);
	}
	return (
		<>
			<InheritedNote atomic={atomic} base={base} swatch />
			{control}
		</>
	);
}

// Scalar select in the active bucket (display / flexDirection / objectFit…).
// `inline` drops the "Inherited" note and greys the select instead while it
// shows an inherited value, so it does not read as chosen on this device.
export function SelectField({ atomic, label, base, options, inline = false }) {
	const { sd, setState, resolved } = atomic;
	const own = sd(base);
	const isInherited = inline && !own && !!resolved?.(base);
	return (
		<>
			{!inline && <InheritedNote atomic={atomic} base={base} />}
			<ABlocksSelectControl
				label={label}
				className={
					isInherited ? 'ablocks-elc__inherited-control' : ''
				}
				attributeValue={own || resolved?.(base) || ''}
				setAttributes={noop}
				onChangeHandler={(value) => setState({ [base]: value })}
				options={options}
			/>
		</>
	);
}

// Scalar in the active bucket as an icon toggle group (flex direction / justify …).
// `fallback` is what CSS already renders when nothing is stored, shown as the
// selected segment so the control does not claim "no direction" while the
// element is plainly laying out as one. Display only — it is never written, so
// compiled output and the style hash are untouched.
//
// An inherited value comes before that fallback. On Tablet a Flex container
// set to Column on Desktop stores no direction of its own, so the group used
// to light up `row` — the fallback — while the block rendered as a column,
// which read as the breakpoint having flipped the layout.
export function IconGroupField({ atomic, label, base, options, fallback = '' }) {
	const { sd, setState, resolved } = atomic;
	return (
		<>
			<InheritedNote atomic={atomic} base={base} />
			<ABlocksButtonGroup
				label={label}
				attributeName={base}
				attributeValue={sd(base) || resolved?.(base) || fallback}
				setAttributes={noop}
				onChangeHandler={(value) =>
					setState({ [base]: value || '' })
				}
				options={options}
				isResponsive={false}
				isInline={true}
			/>
		</>
	);
}

/* --------------------------------------------------------------------------
 * Composed panels.
 * ----------------------------------------------------------------------- */

export function ColorPanel({ atomic, open = false }) {
	return (
		<PanelBody
			title={panelTitle(atomic, __('Color', 'ablocks'), 'color')}
			initialOpen={open}
		>
			<ColorField
				atomic={atomic}
				label={__('Text', 'ablocks')}
				base="textColor"
			/>
			<ColorField
				atomic={atomic}
				label={__('Background', 'ablocks')}
				base="backgroundColor"
			/>
		</PanelBody>
	);
}

// background-clip. `text` is the interesting one — it paints the background
// through the glyphs, which needs a transparent text colour to show.
const BACKGROUND_CLIPS = [
	'',
	'border-box',
	'padding-box',
	'content-box',
	'text',
].map( ( v ) => ( {
	label: v
		? v.charAt( 0 ).toUpperCase() + v.slice( 1 )
		: __( 'Default', 'ablocks' ),
	value: v,
} ) );

export function BackgroundPanel({ atomic, open = false }) {
	const { sd, setState } = atomic;
	const legacyGradient = sd('backgroundGradient') || '';
	const clip = sd('backgroundClip') || '';
	return (
		<PanelBody
			title={panelTitle(
				atomic,
				__('Background', 'ablocks'),
				'background'
			)}
			initialOpen={open}
		>
			{ /* Stacked image / gradient layers, painted over the colour —
			     first row is the top layer, as in CSS. */ }
			<EffectField atomic={atomic} prop="backgroundOverlay" />
			{ /* `isGradient` opts this one usage into ABlocksColorControl's
			     built-in Solid/Linear/Radial tabs (the same control and prop
			     already used for background colour on dozens of classic
			     blocks — see isGradient usages elsewhere in src/blocks).
			     A gradient value written here compiles to background-image
			     instead of background-color (styles.js/AtomicStyles
			     isGradientValue()), so it still layers correctly under any
			     Overlay layer above and is fully cleared by
			     apply_background_reset() when a later bucket switches back
			     to a solid colour. */ }
			<ColorField
				atomic={atomic}
				label={__('Color', 'ablocks')}
				base="backgroundColor"
				isGradient
			/>
			<SelectField
				atomic={atomic}
				label={__('Clipping', 'ablocks')}
				base="backgroundClip"
				options={BACKGROUND_CLIPS}
			/>
			{clip === 'text' && (
				<p className="ablocks-field-hint">
					{__(
						'Clipping to text only shows once the text colour is transparent.',
						'ablocks'
					)}
				</p>
			)}
			{ /* Pre-overlay content stored a raw CSS background-image here. Kept
			     so it stays editable; an overlay layer wins over it. */ }
			{legacyGradient !== '' && (
				<TextControl
					label={__('Gradient / image (CSS)', 'ablocks')}
					value={legacyGradient}
					onChange={(v) => setState({ backgroundGradient: v })}
					placeholder="linear-gradient(…)"
					help={__(
						'Legacy raw CSS value. Any overlay layer above replaces it.',
						'ablocks'
					)}
					__nextHasNoMarginBottom
				/>
			)}
		</PanelBody>
	);
}

/**
 * Typography — shared by every atomic block, because Elementor puts it on
 * containers too: a font set on a Div is inherited by everything inside it,
 * which is how you style a card's text once instead of on each child.
 *
 * Writes into the active bucket via `setState`, so it is per-breakpoint and
 * per-state like every other atomic prop.
 *
 * @param {Object}  root0        Props.
 * @param {Object}  root0.atomic The shared atomic hook value.
 * @param {boolean} root0.open   Whether the panel starts open.
 * @return {JSX.Element} The Typography panel.
 */
export function TypographyPanel({ atomic, open = false }) {
	return (
		<PanelBody
			title={panelTitle(
				atomic,
				__('Typography', 'ablocks'),
				'typography'
			)}
			initialOpen={open}
		>
			<TypographyField atomic={atomic} />
		</PanelBody>
	);
}

/**
 * Link — shared by every atomic block. Elementor lets any element be a link,
 * including containers, which is what makes a whole card clickable.
 *
 * @param {Object}   root0               Props.
 * @param {Object}   root0.attributes    Block attributes.
 * @param {Function} root0.setAttributes Attribute writer.
 * @param {boolean}  root0.open          Whether the panel starts open.
 * @return {JSX.Element} The Link panel.
 */
export function LinkPanel({ attributes, setAttributes, open = false }) {
	const { link = {} } = attributes;
	const setLink = (patch) =>
		setAttributes({ link: { ...link, ...patch } });
	return (
		<PanelBody title={__('Link', 'ablocks')} initialOpen={open}>
			<TextControl
				label={__('URL', 'ablocks')}
				value={link.url || ''}
				onChange={(url) => setLink({ url })}
				placeholder="https://…"
				__nextHasNoMarginBottom
			/>
			{!!link.url && (
				<>
					<ToggleControl
						label={__('Open in new tab', 'ablocks')}
						checked={!!link.newTab}
						onChange={(v) => setLink({ newTab: v })}
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={__('Add nofollow', 'ablocks')}
						checked={!!link.noFollow}
						onChange={(v) => setLink({ noFollow: v })}
						__nextHasNoMarginBottom
					/>
				</>
			)}
		</PanelBody>
	);
}

export function BorderPanel({ atomic, open = false }) {
	const { sd, setState, resolved, inherited } = atomic;

	// `border-style: double` draws two lines with a gap, so CSS needs at least
	// 3px to have anything to divide — below that it paints one line and looks
	// exactly like `solid`. An unset width is not a problem: with no
	// border-width emitted the browser uses `medium` (3px) and double shows. So
	// only say something when an explicit width is set too small to work.
	const borderWidth = resolved('borderWidth');
	const doubleTooThin =
		resolved('borderStyle') === 'double' &&
		borderWidth &&
		typeof borderWidth === 'object' &&
		borderWidth.value !== '' &&
		borderWidth.value !== undefined &&
		(borderWidth.valueUnit || 'px') === 'px' &&
		parseFloat(borderWidth.value) < 3;
	// Only one split popover open at a time — two overlapping cards in a 280px
	// sidebar are unreadable.
	const [splitOpen, setSplitOpen] = useState(null);

	// Border width and radius are Range objects ({ value, valueUnit }); the
	// per-side and per-corner overrides are the same shape under their own prop
	// names, so one reader/writer pair drives them all.
	const readRange = (prop) => {
		const v = sd(prop);
		return v && typeof v === 'object' ? v : {};
	};
	const writeRange = (prop, next) => setState({ [prop]: next });

	return (
		<PanelBody
			title={panelTitle(atomic, __('Border', 'ablocks'), 'border')}
			initialOpen={open}
		>
			<BorderField
				read={readRange}
				write={writeRange}
				inherited={inherited}
				openFor={splitOpen}
				setOpen={setSplitOpen}
			/>
			<ColorField
				atomic={atomic}
				label={__('Border color', 'ablocks')}
				base="borderColor"
				inline
			/>
			<SelectField
				atomic={atomic}
				label={__('Border type', 'ablocks')}
				base="borderStyle"
				options={BORDER_STYLE_OPTIONS}
				inline
			/>
			{doubleTooThin && (
				<p className="ablocks-field-hint">
					{__(
						'A double border needs a width of at least 3px to draw two lines.',
						'ablocks'
					)}
				</p>
			)}
		</PanelBody>
	);
}

export function SizePanel({ atomic, open = false, height = true }) {
	return (
		<PanelBody
			title={panelTitle(atomic, __('Size', 'ablocks'), 'size')}
			initialOpen={open}
		>
			<SizeField atomic={atomic} height={height} />
		</PanelBody>
	);
}

export function SpacingPanel({ atomic, open = false }) {
	const { dimValue, inheritedDim, setState } = atomic;
	const group = (base, label) => (
		<>
			<InheritedNote atomic={atomic} base={base} />
			<SpacingField
				label={label}
				value={dimValue(base)}
				inherited={inheritedDim(base)}
				onChange={(next) => setState({ [base]: next })}
			/>
		</>
	);
	return (
		<PanelBody
			title={panelTitle(
				atomic,
				__('Spacing', 'ablocks'),
				'spacing'
			)}
			initialOpen={open}
		>
			{group('margin', __('Margin', 'ablocks'))}
			{group('padding', __('Padding', 'ablocks'))}
		</PanelBody>
	);
}

const DISPLAY_TOGGLE = [
	{ value: 'block', label: __('Block', 'ablocks') },
	{ value: 'flex', label: __('Flex', 'ablocks') },
	{ value: 'grid', label: __('Grid', 'ablocks') },
	{ value: 'none', label: __('None', 'ablocks') },
];

// The inline displays sit behind a chevron rather than in the row: they are the
// less-used half, and five or six segments do not fit the sidebar legibly.
const DISPLAY_MORE = [
	{ value: 'inline-block', label: __('Inline-block', 'ablocks') },
	{ value: 'inline-flex', label: __('Inline-flex', 'ablocks') },
	{ value: 'inline-grid', label: __('Inline-grid', 'ablocks') },
];

/**
 * The Display row: the four common displays as a segmented control, with the
 * inline variants behind a chevron. A chosen inline value takes over the last
 * segment so the row still shows what is set.
 *
 * `value` is the STORED display, not the effective one: with nothing stored no
 * segment is highlighted, matching Elementor. Highlighting the block's
 * intrinsic display instead made every block look like it had an explicit
 * `display` set, so there was no way to tell "not set" from "set to Block" —
 * and clicking the already-lit segment cleared a value that was never there.
 *
 * @param {Object}   root0          Props.
 * @param {string}   root0.value    The stored display ('' when unset).
 * @param {Function} root0.onChange Display writer.
 * @return {JSX.Element} The row.
 */
function DisplayToggle({ value, onChange }) {
	const more = DISPLAY_MORE.find((o) => o.value === value);
	const options = more ? [...DISPLAY_TOGGLE, more] : DISPLAY_TOGGLE;

	return (
		<div className="ablocks-display-toggle">
			{ /* The label is rendered here rather than by the button group so the
			     group and the chevron can share one bordered container — as they
			     do in Elementor. Left to the group, the label would have been
			     inside that container too. */ }
			<span className="ablocks-display-toggle__label">
				{__('Display', 'ablocks')}
			</span>
			<div className="ablocks-display-toggle__row">
				<ABlocksButtonGroup
					label=""
					attributeName="display"
					attributeValue={value}
					setAttributes={noop}
					onChangeHandler={(next) => onChange(next || '')}
					options={options}
					isResponsive={false}
					isInline={false}
				/>
				<Dropdown
					className="ablocks-display-toggle__more"
					popoverProps={{ placement: 'bottom-end' }}
					renderToggle={({ isOpen, onToggle }) => (
						<Button
							icon="arrow-down-alt2"
							label={__('More displays', 'ablocks')}
							showTooltip
							aria-expanded={isOpen}
							onClick={onToggle}
						/>
					)}
					renderContent={({ onClose }) => (
						<div className="ablocks-display-toggle__menu">
							{DISPLAY_MORE.map((option) => (
								<Button
									key={option.value}
									variant={
										value === option.value
											? 'primary'
											: 'tertiary'
									}
									onClick={() => {
										onChange(option.value);
										onClose();
									}}
								>
									{option.label}
								</Button>
							))}
						</div>
					)}
				/>
			</div>
		</div>
	);
}

// The flex CONTAINER controls (how this element lays out its own children).
function FlexControls({ atomic }) {
	return (
		<>
			{ /* `row` is flex-direction's initial value, so a container that has
			     just been switched to flex is already laying out as a row —
			     showing no active segment made that look unset. */ }
			<IconGroupField
				atomic={atomic}
				label={__('Direction', 'ablocks')}
				base="flexDirection"
				options={DIRECTION_ICONS}
				fallback="row"
			/>
			<IconGroupField
				atomic={atomic}
				label={__('Justify content', 'ablocks')}
				base="justifyContent"
				options={JUSTIFY_ICONS}
			/>
			<IconGroupField
				atomic={atomic}
				label={__('Align items', 'ablocks')}
				base="alignItems"
				options={ALIGN_ICONS}
			/>
			<IconGroupField
				atomic={atomic}
				label={__('Wrap', 'ablocks')}
				base="flexWrap"
				options={WRAP_ICONS}
			/>
			<MeasureRow
				atomic={atomic}
				label={__('Gap', 'ablocks')}
				prop="gap"
			/>
		</>
	);
}

function GridControls({ atomic }) {
	const { sd, setState } = atomic;
	return (
		<>
			<TextControl
				label={__('Template columns', 'ablocks')}
				value={sd('gridTemplateColumns') || ''}
				onChange={(v) => setState({ gridTemplateColumns: v })}
				placeholder="repeat(3, minmax(0, 1fr))"
				__nextHasNoMarginBottom
			/>
			<TextControl
				label={__('Template rows', 'ablocks')}
				value={sd('gridTemplateRows') || ''}
				onChange={(v) => setState({ gridTemplateRows: v })}
				placeholder="auto"
				__nextHasNoMarginBottom
			/>
			<SelectField
				atomic={atomic}
				label={__('Auto flow', 'ablocks')}
				base="gridAutoFlow"
				options={GRID_FLOW}
			/>
			<MeasureRow
				atomic={atomic}
				label={__('Gap', 'ablocks')}
				prop="gap"
			/>
			<IconGroupField
				atomic={atomic}
				label={__('Justify items', 'ablocks')}
				base="justifyContent"
				options={JUSTIFY_ICONS}
			/>
			<IconGroupField
				atomic={atomic}
				label={__('Align items', 'ablocks')}
				base="alignItems"
				options={ALIGN_ICONS}
			/>
		</>
	);
}

// The flex-CHILD controls (how this element behaves inside its flex/grid parent).
/**
 * A label-left / small-input-right number row, so the Flex child fields that a
 * toggle reveals sit on the same grid as the toggles above them instead of
 * dropping into full-width WordPress text fields.
 *
 * @param {Object}   root0          Props.
 * @param {string}   root0.label    Field label.
 * @param {*}        root0.value    Current value.
 * @param {Function} root0.onChange Value writer.
 * @param {string}   root0.type     Input type.
 * @param {string}   root0.hint     Placeholder shown when unset.
 * @return {JSX.Element} The row.
 */
function InlineNumberField({
	label,
	value,
	onChange,
	type = 'number',
	hint,
}) {
	return (
		<div className="ablocks-inline-field">
			<span className="ablocks-inline-field__label">{label}</span>
			<input
				className="ablocks-inline-field__input"
				type={type}
				value={value ?? ''}
				placeholder={hint}
				onChange={(e) => onChange(e.target.value)}
				aria-label={label}
			/>
		</div>
	);
}

const isBlank = (v) => v === undefined || v === null || v === '';

/**
 * Which Order preset the stored value corresponds to.
 *
 * @param {*} value Stored `order`.
 * @return {string} 'first' | 'last' | 'custom' | ''.
 */
const orderModeOf = (value) => {
	if (isBlank(value)) {
		return '';
	}
	if (String(value) === ORDER_FIRST) {
		return 'first';
	}
	if (String(value) === ORDER_LAST) {
		return 'last';
	}
	return 'custom';
};

/**
 * Which Flex Size preset the stored grow/shrink/basis trio corresponds to.
 *
 * @param {*} grow   Stored `flexGrow`.
 * @param {*} shrink Stored `flexShrink`.
 * @param {*} basis  Stored `flexBasis`.
 * @return {string} 'grow' | 'shrink' | 'custom' | ''.
 */
const flexSizeModeOf = (grow, shrink, basis) => {
	if (isBlank(grow) && isBlank(shrink) && isBlank(basis)) {
		return '';
	}
	if (
		isBlank(basis) &&
		String(grow) === '1' &&
		String(shrink) === '0'
	) {
		return 'grow';
	}
	if (
		isBlank(basis) &&
		String(grow) === '0' &&
		String(shrink) === '1'
	) {
		return 'shrink';
	}
	return 'custom';
};

/**
 * The flex-child props, as Elementor presents them: three icon toggles, with
 * Custom revealing the raw numbers underneath.
 *
 * Order and Flex Size are PRESETS OVER EXISTING PROPS, not props of their own —
 * "Grow" is just `flex-grow:1; flex-shrink:0`. Deriving the active toggle from
 * the stored values keeps one source of truth, so a value typed into Custom
 * still lights the matching preset and nothing can drift out of sync.
 *
 * @param {Object}  root0        Props.
 * @param {Object}  root0.atomic The shared atomic hook value.
 * @param {boolean} root0.grid   Whether the parent lays out as a grid.
 * @return {JSX.Element} The controls.
 */
function FlexChildControls({ atomic, grid = false }) {
	const { sd, setState } = atomic;

	const order = sd('order');
	const grow = sd('flexGrow');
	const shrink = sd('flexShrink');
	const basis = sd('flexBasis');

	const orderMode = orderModeOf(order);
	const sizeMode = flexSizeModeOf(grow, shrink, basis);

	// Choosing Custom has to open the fields before anything is stored, which no
	// stored value can express — hence the local flag, OR-ed with the derived
	// mode so a block that already has custom values opens showing them.
	const [orderCustom, setOrderCustom] = useState(false);
	const [sizeCustom, setSizeCustom] = useState(false);

	const pickOrder = (mode) => {
		if (mode === 'custom') {
			setOrderCustom(true);
			return;
		}
		setOrderCustom(false);
		if (!mode) {
			setState({ order: '' });
			return;
		}
		setState({ order: mode === 'first' ? ORDER_FIRST : ORDER_LAST });
	};

	const pickSize = (mode) => {
		if (mode === 'custom') {
			setSizeCustom(true);
			return;
		}
		setSizeCustom(false);
		if (!mode) {
			setState({ flexGrow: '', flexShrink: '', flexBasis: '' });
			return;
		}
		setState(
			mode === 'grow'
				? { flexGrow: '1', flexShrink: '0', flexBasis: '' }
				: { flexGrow: '0', flexShrink: '1', flexBasis: '' }
		);
	};

	return (
		<>
			<p className="ablocks-layout-subhead">
				{__('Flex child', 'ablocks')}
			</p>

			<IconGroupField
				atomic={atomic}
				label={__('Align self', 'ablocks')}
				base="alignSelf"
				options={ALIGN_SELF_ICONS}
			/>

			<InheritedNote atomic={atomic} base="order" />
			<ABlocksButtonGroup
				label={__('Order', 'ablocks')}
				attributeName="order"
				attributeValue={
					orderCustom && orderMode === '' ? 'custom' : orderMode
				}
				setAttributes={noop}
				onChangeHandler={(value) => pickOrder(value || '')}
				options={ORDER_ICONS}
				isResponsive={false}
				isInline={true}
			/>
			{(orderMode === 'custom' || orderCustom) && (
				<InlineNumberField
					label={__('Order', 'ablocks')}
					value={orderMode === 'custom' ? order : ''}
					hint="0"
					onChange={(v) => setState({ order: v })}
				/>
			)}

			{ /* Grid items have no flex-grow/shrink/basis, so the whole Flex Size
			     group is meaningless there. */ }
			{!grid && (
				<>
					<InheritedNote atomic={atomic} base="flexGrow" />
					<ABlocksButtonGroup
						label={__('Flex size', 'ablocks')}
						attributeName="flexSize"
						attributeValue={
							sizeCustom && sizeMode === '' ? 'custom' : sizeMode
						}
						setAttributes={noop}
						onChangeHandler={(value) => pickSize(value || '')}
						options={FLEX_SIZE_ICONS}
						isResponsive={false}
						isInline={true}
					/>
					{(sizeMode === 'custom' || sizeCustom) && (
						<>
							<InlineNumberField
								label={__('Grow', 'ablocks')}
								value={grow}
								hint="0"
								onChange={(v) =>
									setState({ flexGrow: v })
								}
							/>
							<InlineNumberField
								label={__('Shrink', 'ablocks')}
								value={shrink}
								hint="1"
								onChange={(v) =>
									setState({ flexShrink: v })
								}
							/>
							<InlineNumberField
								label={__('Basis', 'ablocks')}
								type="text"
								value={basis}
								hint="auto / 50% / 200px"
								onChange={(v) =>
									setState({ flexBasis: v })
								}
							/>
						</>
					)}
				</>
			)}
		</>
	);
}

/**
 * Elementor-style Layout panel present on every atomic block: pick this block's
 * own Display (Block / Flex / Grid / None, plus the inline variants behind the
 * chevron) — turning it into a flex or grid container reveals the container
 * controls — followed by the flex-child controls, which are always available.
 * `defaultDisplay` is the block's intrinsic display, used only to decide which
 * container controls apply; it never highlights a segment.
 * @param root0
 * @param root0.atomic
 * @param root0.defaultDisplay
 * @param root0.open
 */
export function LayoutPanel({
	atomic,
	defaultDisplay = 'block',
	open = false,
}) {
	const { sd, resolved, setState } = atomic;

	// Two different questions, and conflating them was the bug:
	//   `stored`    — what THIS bucket overrides. Drives the toggle, so nothing
	//                 is highlighted until the user actually picks something.
	//   `effective` — what the element renders as: this bucket, then the chain
	//                 up to the base device, then the block's intrinsic display.
	//                 Drives which container controls apply, so an Atomic Flex
	//                 offers them before anyone touches this panel, and a block
	//                 made flex on desktop keeps them on tablet.
	const stored = sd('display') || '';
	const effective = resolved('display') || defaultDisplay;

	return (
		<PanelBody
			title={panelTitle(atomic, __('Layout', 'ablocks'), 'layout')}
			initialOpen={open}
		>
			<InheritedNote atomic={atomic} base="display" />
			<DisplayToggle
				value={stored}
				onChange={(value) => setState({ display: value })}
			/>
			{ /* The inline variants lay their children out identically, so they
			     get the same container controls. */ }
			{(effective === 'flex' || effective === 'inline-flex') && (
				<FlexControls atomic={atomic} />
			)}
			{(effective === 'grid' || effective === 'inline-grid') && (
				<GridControls atomic={atomic} />
			)}
			{ /* Always present, as in Elementor. These props only take effect
			     inside a flex or grid parent, but hiding them until the editor
			     could prove the parent was one meant they were missing exactly
			     when an author went looking for them — a parent turned flex
			     after the child was placed, a wrapper that is a plain Div, or a
			     block sitting at the document root. `grid` only trims the
			     flex-specific fields, which do nothing on a grid item. */ }
			<FlexChildControls atomic={atomic} grid={atomic.parentIsGrid} />
		</PanelBody>
	);
}

const POSITION_OPTIONS = [
	'',
	'relative',
	'absolute',
	'fixed',
	'sticky',
	'static',
].map((v) => ({
	label: v
		? v.charAt(0).toUpperCase() + v.slice(1)
		: __('Default', 'ablocks'),
	value: v,
}));

/**
 * Which style props each panel owns, so its title can say whether the block has
 * anything saved in it — the affordance that tells you where to look on a block
 * someone else styled.
 *
 * Listed explicitly rather than derived from the schema: the schema groups
 * props by what they compile to, and a panel is a grouping by what an author is
 * trying to do, which is not the same cut.
 */
const PANEL_PROPS = {
	layout: [
		'display',
		'flexDirection',
		'flexWrap',
		'justifyContent',
		'alignItems',
		'alignContent',
		'gridTemplateColumns',
		'gridTemplateRows',
		'gridAutoFlow',
		'gridAutoColumns',
		'gridAutoRows',
		'gap',
		'rowGap',
		'columnGap',
		'flexBasis',
		'flexGrow',
		'flexShrink',
		'order',
		'alignSelf',
	],
	spacing: ['padding', 'margin'],
	size: [
		'width',
		'maxWidth',
		'minWidth',
		'height',
		'minHeight',
		'maxHeight',
		'aspectRatio',
		'overflow',
		'objectFit',
		'objectPosition',
	],
	position: [
		'position',
		'top',
		'right',
		'bottom',
		'left',
		'zIndex',
		'anchorOffset',
	],
	typography: ['typography', 'textColor', 'textAlign', 'textShadow'],
	background: [
		'backgroundColor',
		'backgroundGradient',
		'backgroundOverlay',
		'backgroundClip',
		'backgroundRepeat',
		'backgroundSize',
		'backgroundPosition',
		'backgroundAttachment',
	],
	border: BORDER_MEMBERS,
	effects: [
		'mixBlendMode',
		'isolation',
		'opacity',
		'cursor',
		'boxShadow',
		'transform',
		'transformOrigin',
		'transition',
		'filter',
		'backdropFilter',
	],
	color: ['textColor', 'backgroundColor', 'fill', 'stroke', 'strokeWidth'],
};

/**
 * A panel title carrying the "has settings" dot.
 *
 * Reads the styles being edited — the block's own, or an applied global class's
 * — so the indicator follows whatever the panels are actually writing to.
 *
 * @param {Object} atomic The shared atomic hook value.
 * @param {string} label  Panel title.
 * @param {string} key    Key into PANEL_PROPS.
 * @return {JSX.Element} The title.
 */
export const panelTitle = (atomic, label, key) => (
	<span className="ablocks-ptitle">
		{label}
		{stylesUseAny(atomic?.currentStyles, PANEL_PROPS[key]) && (
			<i className="ablocks-ptitle__dot" aria-hidden="true" />
		)}
	</span>
);

// The four inset properties, in CSS shorthand order.
const OFFSET_SIDES = [
	{ prop: 'top', label: __('Top', 'ablocks') },
	{ prop: 'right', label: __('Right', 'ablocks') },
	{ prop: 'bottom', label: __('Bottom', 'ablocks') },
	{ prop: 'left', label: __('Left', 'ablocks') },
];
const BLEND_MODES = [
	'',
	'normal',
	'multiply',
	'screen',
	'overlay',
	'darken',
	'lighten',
	'color-dodge',
	'color-burn',
	'hard-light',
	'soft-light',
	'difference',
	'exclusion',
	'hue',
	'saturation',
	'color',
	'luminosity',
].map( ( v ) => ( {
	label: v
		? v.charAt( 0 ).toUpperCase() + v.slice( 1 )
		: __( 'Default', 'ablocks' ),
	value: v,
} ) );
// The Border type select. BORDER_STYLES has no "unset" entry — it is the list
// of real CSS values — so the default is prepended here.
const BORDER_STYLE_OPTIONS = [
	{ label: __('Default', 'ablocks'), value: '' },
	...BORDER_STYLES,
];
const ISOLATION_MODES = ['', 'auto', 'isolate'].map( ( v ) => ( {
	label: v
		? v.charAt( 0 ).toUpperCase() + v.slice( 1 )
		: __( 'Default', 'ablocks' ),
	value: v,
} ) );
// The empty entry (no override) and the literal CSS value `default` both read
// as "default" under the usual `v || __('default')` mapping every other select
// here uses — indistinguishable in the list. `default` gets its own label
// naming what it actually renders (the plain arrow), so only the "no
// override" entry keeps the shared "default" wording.
const CURSORS = [
	{ label: __( 'default', 'ablocks' ), value: '' },
	{ label: __( 'pointer', 'ablocks' ), value: 'pointer' },
	{ label: __( 'arrow (default)', 'ablocks' ), value: 'default' },
	{ label: __( 'text', 'ablocks' ), value: 'text' },
	{ label: __( 'move', 'ablocks' ), value: 'move' },
	{ label: __( 'grab', 'ablocks' ), value: 'grab' },
	{ label: __( 'not-allowed', 'ablocks' ), value: 'not-allowed' },
	{ label: __( 'wait', 'ablocks' ), value: 'wait' },
	{ label: __( 'help', 'ablocks' ), value: 'help' },
	{ label: __( 'zoom-in', 'ablocks' ), value: 'zoom-in' },
	{ label: __( 'crosshair', 'ablocks' ), value: 'crosshair' },
].map( ( option ) => ( {
	...option,
	label:
		option.label.charAt( 0 ).toUpperCase() +
		option.label.slice( 1 ),
} ) );


// Position: position + offsets + z-index.
export function PositionPanel({ atomic, open = false }) {
	const { sd, setState } = atomic;
	const pos = sd('position') || '';
	const offset = pos && pos !== 'static';
	return (
		<PanelBody
			title={panelTitle(
				atomic,
				__('Position', 'ablocks'),
				'position'
			)}
			initialOpen={open}
		>
			<InheritedNote atomic={atomic} base="position" />
			<PanelRow label={__('Position', 'ablocks')}>
				<ABlocksSelectControl
					label=""
					attributeValue={pos}
					setAttributes={noop}
					onChangeHandler={(value) =>
						setState({ position: value })
					}
					options={POSITION_OPTIONS}
				/>
			</PanelRow>
			{pos === 'sticky' && (
				<p className="ablocks-field-hint">
					{__(
						'Sticky needs an offset below, and it only sticks inside its own parent — a parent that is no taller than this block, or any ancestor with overflow set, gives it nothing to stick against.',
						'ablocks'
					)}
				</p>
			)}
			{ /* Offsets do nothing on a statically-positioned element, so they
			     appear only once the element is taken out of normal flow. */ }
			{offset && (
				<div className="ablocks-mgrid">
					{OFFSET_SIDES.map((side) => (
						<MeasureCell
							key={side.prop}
							label={side.label}
							field={{
								glyph: <EdgeGlyph side={side.prop} />,
								...atomicRange(atomic, side.prop, side.label),
							}}
						/>
					))}
				</div>
			)}
			<PanelRow label={__('Z-index', 'ablocks')}>
				<input
					className="ablocks-prow__number"
					type="number"
					value={sd('zIndex') ?? ''}
					aria-label={__('Z-index', 'ablocks')}
					onChange={(e) => setState({ zIndex: e.target.value })}
				/>
			</PanelRow>

			<hr className="ablocks-prule" />

			<MeasureRow
				atomic={atomic}
				label={__('Anchor offset', 'ablocks')}
				prop="anchorOffset"
			/>
		</PanelBody>
	);
}

/**
 * Effects: blend + opacity + cursor as rows, then the repeatable lists.
 *
 * Opacity is stored as the CSS value (0–1) but edited as a percentage, which is
 * how designers talk about it and what Elementor shows. Converting in the UI
 * rather than in storage keeps `opacity: 0.5` compiling exactly as it always
 * did — changing the stored form would silently turn every existing 0.5 into a
 * fully opaque 50.
 *
 * @param {Object}  root0        Props.
 * @param {Object}  root0.atomic The shared atomic hook value.
 * @param {boolean} root0.open   Whether the panel starts open.
 * @return {JSX.Element} The panel.
 */
export function EffectsPanel({ atomic, open = false }) {
	const { sd, setState } = atomic;
	const [originOpen, setOriginOpen] = useState(false);

	const rawOpacity = sd('opacity');
	const blend = sd('mixBlendMode') || '';
	const opacityPercent =
		rawOpacity === '' || rawOpacity === undefined
			? ''
			: Math.round(parseFloat(rawOpacity) * 100);

	const writeOpacity = (percent) => {
		if (percent === '') {
			setState({ opacity: '' });
			return;
		}
		const ratio =
			Math.min(100, Math.max(0, parseFloat(percent))) / 100;
		// Trim float noise: 33% must store "0.33", not "0.33000000000000002".
		setState({ opacity: String(parseFloat(ratio.toFixed(4))) });
	};

	const selectRow = (label, base, options) => (
		<PanelRow label={label}>
			<ABlocksSelectControl
				label=""
				attributeValue={sd(base) || ''}
				setAttributes={noop}
				onChangeHandler={(value) => setState({ [base]: value })}
				options={options}
			/>
		</PanelRow>
	);

	return (
		<PanelBody
			title={panelTitle(
				atomic,
				__('Effects', 'ablocks'),
				'effects'
			)}
			initialOpen={open}
		>
			{selectRow(
				__('Blend mode', 'ablocks'),
				'mixBlendMode',
				BLEND_MODES
			)}
			{ /* Blending is relative to the nearest stacking context, so without
			     this a blended child mixes with the whole page instead of with
			     its container — the usual "blend mode does nothing" case. */ }
			{selectRow(
				__('Isolation', 'ablocks'),
				'isolation',
				ISOLATION_MODES
			)}
			{blend !== '' && blend !== 'normal' && (
				<p className="ablocks-field-hint">
					{__(
						'A blend mode mixes this element with what is painted behind it. Set Isolation to "isolate" on the parent to keep the mix inside that container.',
						'ablocks'
					)}
				</p>
			)}

			<PanelRow label={__('Opacity', 'ablocks')}>
				<MeasureField
					value={opacityPercent}
					staticUnit="%"
					min={0}
					max={100}
					ariaLabel={__('Opacity', 'ablocks')}
					onValue={writeOpacity}
				/>
			</PanelRow>

			{selectRow(__('Cursor', 'ablocks'), 'cursor', CURSORS)}

			<hr className="ablocks-prule" />

			{ /* Repeatable effects — `+` adds an entry, each row opens its own
			     editor. Stored as arrays and compiled by effects.js. */ }
			<EffectField atomic={atomic} prop="boxShadow" />
			<EffectField
				atomic={atomic}
				prop="transform"
				action={
					<Dropdown
						open={originOpen}
						onToggle={setOriginOpen}
						popoverProps={{ placement: 'bottom-end' }}
						renderToggle={({ isOpen, onToggle }) => (
							<Button
								icon="admin-generic"
								label={__('Transform origin', 'ablocks')}
								showTooltip
								aria-expanded={isOpen}
								onClick={onToggle}
							/>
						)}
						renderContent={() => (
							<div className="ablocks-eff__settings">
								<PanelRow
									label={__(
										'Transform origin',
										'ablocks'
									)}
								>
									<ABlocksSelectControl
										label=""
										attributeValue={
											sd('transformOrigin') || ''
										}
										setAttributes={noop}
										onChangeHandler={(value) =>
											setState({
												transformOrigin: value,
											})
										}
										options={TRANSFORM_ORIGINS}
									/>
								</PanelRow>
							</div>
						)}
					/>
				}
			/>
			<EffectField atomic={atomic} prop="transition" />
			{ /* A transition stored on a hover/focus bucket only applies while
			     that state is active, so the element snaps back when it ends.
			     It belongs on Normal, which is easy to get wrong. */ }
			{atomic.activeState !== '' && (
				<p className="ablocks-field-hint">
					{__(
						'Transitions set here apply only while this state is active. Add them on Normal so the change eases both ways.',
						'ablocks'
					)}
				</p>
			)}
			<EffectField atomic={atomic} prop="filter" />
			<EffectField atomic={atomic} prop="backdropFilter" />
		</PanelBody>
	);
}

/* --------------------------------------------------------------------------
 * Shared "Advanced" tab — common, block-agnostic settings that every atomic
 * block gets from one place (mirrors how classic aBlocks reuse AdvancedSettings).
 * Phase 1: responsive visibility + free-form Custom CSS. Both are attribute-level
 * (not per-state) and compile on the frontend via AtomicBlockBase::build_css.
 * ----------------------------------------------------------------------- */
const HIDE_DEVICES = [
	{ key: 'desktop', label: __('Hide on desktop', 'ablocks') },
	{ key: 'tablet', label: __('Hide on tablet', 'ablocks') },
	{ key: 'mobile', label: __('Hide on mobile', 'ablocks') },
];

export function AdvancedPanels({ atomic }) {
	const { attributes, setAttributes } = atomic;
	const devices = useSelect(
		(select) => select(RESPONSIVE_STORE).getDevices(),
		[]
	);
	const { customCSS = '', hideOn = {} } = attributes;
	const setHide = (key, val) =>
		setAttributes({ hideOn: { ...hideOn, [key]: val } });

	return (
		<>
			<PanelBody
				title={__('Responsive visibility', 'ablocks')}
				initialOpen={true}
			>
				<p className="ablocks-adv-hint">
					{__(
						'Hide this block on the chosen devices (front end only).',
						'ablocks'
					)}
				</p>
				{HIDE_DEVICES.map((d) => (
					<ToggleControl
						key={d.key}
						label={d.label}
						checked={!!hideOn[d.key]}
						onChange={(v) => setHide(d.key, v)}
						__nextHasNoMarginBottom
					/>
				))}
				{customBreakpoints(devices).map((d) => (
					<ToggleControl
						key={d.suffix}
						label={sprintf(
							/* translators: %s: custom breakpoint name. */
							__('Hide on %s', 'ablocks'),
							d.label
						)}
						checked={!!hideOn[d.suffix]}
						onChange={(v) => setHide(d.suffix, v)}
						__nextHasNoMarginBottom
					/>
				))}
			</PanelBody>
			<PanelBody
				title={__('Custom CSS', 'ablocks')}
				initialOpen={false}
			>
				<TextareaControl
					value={customCSS}
					onChange={(v) => setAttributes({ customCSS: v })}
					rows={8}
					placeholder={
						'selector {\n  color: #006bff;\n}\nselector:hover {\n  opacity: .8;\n}'
					}
					__nextHasNoMarginBottom
				/>
				<p className="ablocks-adv-hint">
					{__('Use', 'ablocks')} <code>selector</code>{' '}
					{__(
						'to target this block (or its own class).',
						'ablocks'
					)}
				</p>
			</PanelBody>
		</>
	);
}

/* --------------------------------------------------------------------------
 * Classes + state/device shell (top of the Style tab).
 * ----------------------------------------------------------------------- */

// A class pill (local or a global). Click the label to edit that class; the
// "\u22ef" menu holds class actions only (state now lives in its own selector).
// Global pills support inline rename (double-click or menu) and remove.
function ClassPill({ atomic, label, target, id, isLocal }) {
	const {
		activeTarget,
		setActiveTarget,
		removeClass,
		setConvName,
		renameClass,
		duplicateClass,
		activeState,
		setActiveState,
		stateLabel,
		library,
		styles,
	} = atomic;

	// Whether this chip has anything saved behind it. A bar of identical chips
	// gave no clue which of them were actually carrying styles.
	const pillStyles = isLocal
		? styles
		: library?.find((c) => c.id === id)?.styles;
	const pillHasStyles = hasAnyStyles(pillStyles);
	const [isRenaming, setIsRenaming] = React.useState(false);
	const [draft, setDraft] = React.useState(label);
	const inputRef = React.useRef(null);
	const openedAt = React.useRef(0);
	React.useEffect(() => setDraft(label), [label]);

	const startRename = () => {
		openedAt.current = Date.now();
		setDraft(label);
		setIsRenaming(true);
	};
	const commit = () => {
		renameClass && renameClass(id, draft);
		setIsRenaming(false);
	};
	const cancel = () => {
		setDraft(label);
		setIsRenaming(false);
	};

	if (isRenaming) {
		return (
			<span className="ablocks-elc__pill ablocks-elc__pill--editing is-active">
				<input
					type="text"
					ref={inputRef}
					className="ablocks-elc__pill-input"
					value={draft}
					size={Math.max(draft.length, 4)}
					// eslint-disable-next-line jsx-a11y/no-autofocus
					autoFocus
					onFocus={(e) => e.target.select()}
					onChange={(e) => setDraft(e.target.value)}
					onBlur={() => {
						// The double-click that opens rename can fire a spurious blur
						// right after the input mounts; keep editing if so.
						if (Date.now() - openedAt.current < 300) {
							inputRef.current && inputRef.current.focus();
							return;
						}
						commit();
					}}
					onKeyDown={(e) => {
						if (e.key === 'Enter') {
							e.preventDefault();
							commit();
						} else if (e.key === 'Escape') {
							e.preventDefault();
							cancel();
						}
					}}
				/>
			</span>
		);
	}

	return (
		<span
			className={classNames('ablocks-elc__pill', {
				'ablocks-elc__pill--local': isLocal,
				'ablocks-elc__pill--global': !isLocal,
				'is-active': activeTarget === target,
				'has-styles': pillHasStyles,
			})}
		>
			<button
				type="button"
				className="ablocks-elc__pill-label"
				onClick={() => setActiveTarget(target)}
				onDoubleClick={() => !isLocal && startRename()}
			>
				{isLocal && (
					<span className="dashicons dashicons-admin-site-alt3 ablocks-elc__pill-globe" />
				)}
				{label}
			</button>
			{ /* The state being edited is shown inline on the active pill (Normal
			   shows nothing) — the class name carries its own state label. */ }
			{activeTarget === target && activeState !== '' && (
				<span
					className={classNames(
						'ablocks-elc__pill-state',
						`is-${stateSlug(activeState)}`
					)}
				>
					{stateLabel}
					<button
						type="button"
						className="ablocks-elc__pill-state-x"
						onClick={(e) => {
							e.stopPropagation();
							setActiveState('');
						}}
						title={__('Back to normal', 'ablocks')}
					>
						<span className="dashicons dashicons-no-alt" />
					</button>
				</span>
			)}
			<Dropdown
				className="ablocks-elc__pillmenu"
				popoverProps={{ placement: 'bottom-start' }}
				renderToggle={({ isOpen, onToggle }) => (
					<button
						type="button"
						className="ablocks-elc__pill-dots"
						onClick={onToggle}
						aria-expanded={isOpen}
						title={__('Options', 'ablocks')}
					>
						<span className="dashicons dashicons-ellipsis" />
					</button>
				)}
				renderContent={({ onClose }) => (
					<div className="ablocks-elc__menu">
						<div className="ablocks-elc__menuhead">
							{__('Class', 'ablocks')}
						</div>
						{isLocal ? (
							<button
								type="button"
								className="ablocks-elc__menuitem"
								onClick={() => {
									setConvName('');
									onClose();
								}}
							>
								<span className="dashicons dashicons-migrate ablocks-elc__menuicon" />
								<span className="ablocks-elc__menulabel">
									{__('Convert to global', 'ablocks')}
								</span>
							</button>
						) : (
							<>
								<button
									type="button"
									className="ablocks-elc__menuitem"
									onClick={() => {
										startRename();
										onClose();
									}}
								>
									<span className="dashicons dashicons-edit ablocks-elc__menuicon" />
									<span className="ablocks-elc__menulabel">
										{__('Rename', 'ablocks')}
									</span>
								</button>
								<button
									type="button"
									className="ablocks-elc__menuitem"
									onClick={() => {
										duplicateClass && duplicateClass(id);
										onClose();
									}}
								>
									<span className="dashicons dashicons-admin-page ablocks-elc__menuicon" />
									<span className="ablocks-elc__menulabel">
										{__('Duplicate', 'ablocks')}
									</span>
								</button>
								<button
									type="button"
									className="ablocks-elc__menuitem ablocks-elc__menuitem--danger"
									onClick={() => {
										removeClass(id);
										onClose();
									}}
								>
									<span className="dashicons dashicons-no-alt ablocks-elc__menuicon" />
									<span className="ablocks-elc__menulabel">
										{__('Remove', 'ablocks')}
									</span>
								</button>
							</>
						)}
						<div className="ablocks-elc__menudiv" />
						<div className="ablocks-elc__menuhead">
							{__('States', 'ablocks')}
						</div>
						{STATES.map((st) => (
							<button
								type="button"
								key={st.key}
								className={classNames(
									'ablocks-elc__menuitem',
									{
										'is-active': activeState === st.key,
									}
								)}
								onClick={() => {
									setActiveTarget(target);
									setActiveState(st.key);
									onClose();
								}}
							>
								<span
									className={`ablocks-dot ablocks-dot--${stateSlug(
										st.key
									)}`}
								/>
								<span className="ablocks-elc__menulabel">
									{st.label}
									{ /* Styled, as opposed to merely selected —
									     the tick below marks the state you are
									     editing, which is a different question
									     from which ones you have styled. */ }
									{stateHasStyles(
										atomic.currentStyles,
										st.key
									) && (
										<i
											className="ablocks-elc__menudot"
											aria-hidden="true"
											title={__(
												'Has styles',
												'ablocks'
											)}
										/>
									)}
								</span>
								{activeState === st.key && (
									<span className="dashicons dashicons-yes ablocks-elc__menucheck" />
								)}
							</button>
						))}
					</div>
				)}
			/>
		</span>
	);
}

// Elementor-style class manager: search, rename and delete every global class
// in the library from one modal.
function ClassManager({ atomic, onClose }) {
	const {
		library,
		renameClass,
		deleteGlobalClass,
		selectExisting,
		globalClasses,
	} = atomic;
	const [query, setQuery] = React.useState('');
	const [renamingId, setRenamingId] = React.useState(null);
	const [draft, setDraft] = React.useState('');
	// Ids ticked for deletion. Deleting a class is the one irreversible action
	// in here, so it is opt-in per class and never follows from anything else
	// the author does — selecting, renaming and applying all leave it alone.
	const [selected, setSelected] = React.useState([]);

	// How many blocks in the document currently carry each class. A class that
	// is still in use must not be deleted out from under those blocks, so this
	// is what the delete action refuses on — counted from the editor's own
	// block tree rather than tracked, so it cannot drift.
	const usage = useSelect((select) => {
		const counts = {};
		const walk = (blocks) =>
			(blocks || []).forEach((bl) => {
				(bl.attributes?.globalClasses || []).forEach((id) => {
					counts[id] = (counts[id] || 0) + 1;
				});
				walk(bl.innerBlocks);
			});
		walk(select('core/block-editor').getBlocks());
		return counts;
	}, []);

	const q = query.trim().toLowerCase();
	const items = library
		.filter(
			(c) =>
				!q ||
				(c.label || '').toLowerCase().includes(q) ||
				c.id.includes(q)
		)
		.slice()
		.sort((a, b) =>
			(a.label || a.id).localeCompare(b.label || b.id)
		);

	const startRename = (c) => {
		setRenamingId(c.id);
		setDraft(c.label || c.id);
	};
	const commit = (id) => {
		renameClass(id, draft);
		setRenamingId(null);
	};

	const isSelected = (id) => selected.includes(id);
	const toggleSelected = (id) =>
		setSelected((prev) =>
			prev.includes(id)
				? prev.filter((x) => x !== id)
				: [...prev, id]
		);

	// Only the unused ones can go. The rest stay ticked and are named back to
	// the author, so a bulk delete never silently strips a class off blocks
	// that are still using it.
	const inUse = (id) => (usage[id] || 0) > 0;
	const deletable = selected.filter((id) => !inUse(id));
	const blocked = selected.filter(inUse);

	const deleteSelected = () => {
		if (!deletable.length) {
			return;
		}
		if (
			// eslint-disable-next-line no-alert
			!window.confirm(
				sprintf(
					/* translators: %d: number of classes. */
					_n(
						'Delete %d class? This cannot be undone.',
						'Delete %d classes? This cannot be undone.',
						deletable.length,
						'ablocks'
					),
					deletable.length
				)
			)
		) {
			return;
		}
		deletable.forEach((id) => deleteGlobalClass(id));
		setSelected(blocked);
	};

	return (
		<Modal
			title={__('Class manager', 'ablocks')}
			onRequestClose={onClose}
			className="ablocks-clm"
			size="medium"
		>
			<p className="ablocks-clm__intro">
				{__(
					'Global classes are shared by every block that applies them — editing one here changes all of them.',
					'ablocks'
				)}
			</p>
			<div className="ablocks-clm__search">
				<span className="dashicons dashicons-search ablocks-clm__search-icon" />
				<input
					type="text"
					className="ablocks-clm__search-input"
					value={query}
					// eslint-disable-next-line jsx-a11y/no-autofocus
					autoFocus
					placeholder={__('Search classes…', 'ablocks')}
					onChange={(e) => setQuery(e.target.value)}
				/>
			</div>
			{items.length > 0 && (
				<p className="ablocks-clm__count">
					{sprintf(
						/* translators: %d: number of global classes listed. */
						_n('%d class', '%d classes', items.length, 'ablocks'),
						items.length
					)}
				</p>
			)}
			{selected.length > 0 && (
				<div className="ablocks-clm__bulk">
					<span className="ablocks-clm__bulkcount">
						{sprintf(
							/* translators: %d: number of classes. */
							_n(
								'%d selected',
								'%d selected',
								selected.length,
								'ablocks'
							),
							selected.length
						)}
					</span>
					{blocked.length > 0 && (
						<span className="ablocks-clm__bulknote">
							{sprintf(
								/* translators: %d: number of classes. */
								_n(
									'%d still in use and will be kept',
									'%d still in use and will be kept',
									blocked.length,
									'ablocks'
								),
								blocked.length
							)}
						</span>
					)}
					<button
						type="button"
						className="ablocks-clm__bulkclear"
						onClick={() => setSelected([])}
					>
						{__('Clear', 'ablocks')}
					</button>
					<button
						type="button"
						className="ablocks-clm__bulkdelete"
						disabled={deletable.length === 0}
						onClick={deleteSelected}
					>
						{sprintf(
							/* translators: %d: number of classes. */
							_n(
								'Delete %d',
								'Delete %d',
								deletable.length,
								'ablocks'
							),
							deletable.length
						)}
					</button>
				</div>
			)}
			<div className="ablocks-clm__list">
				{items.length === 0 && (
					<p className="ablocks-clm__empty">
						{q
							? __('No classes match.', 'ablocks')
							: __('No global classes yet.', 'ablocks')}
					</p>
				)}
				{items.map((c) => (
					<div
						key={c.id}
						className={classNames('ablocks-clm__row', {
							'is-applied': globalClasses.includes(c.id),
							'is-picked': isSelected(c.id),
						})}
					>
						<input
							type="checkbox"
							className="ablocks-clm__pick"
							checked={isSelected(c.id)}
							onChange={() => toggleSelected(c.id)}
							aria-label={sprintf(
								/* translators: %s: class name. */
								__('Select %s for deletion', 'ablocks'),
								c.label || c.id
							)}
						/>
						{renamingId === c.id ? (
							<input
								type="text"
								className="ablocks-clm__rename"
								value={draft}
								// eslint-disable-next-line jsx-a11y/no-autofocus
								autoFocus
								onChange={(e) => setDraft(e.target.value)}
								onBlur={() => commit(c.id)}
								onKeyDown={(e) => {
									if (e.key === 'Enter') {
										e.preventDefault();
										commit(c.id);
									} else if (e.key === 'Escape') {
										setRenamingId(null);
									}
								}}
							/>
						) : (
							// Applying is the common action, so the row itself
							// does it; renaming and deleting live in the menu.
							<button
								type="button"
								className="ablocks-clm__name"
								title={__(
									'Apply to the selected block',
									'ablocks'
								)}
								onClick={() => selectExisting(c.id)}
								onDoubleClick={() => startRename(c)}
							>
								<span className="ablocks-clm__chip">
									.{slug(c.label || c.id)}
								</span>
							</button>
						)}
						{globalClasses.includes(c.id) && (
							<span className="ablocks-clm__applied">
								{__('Applied', 'ablocks')}
							</span>
						)}
						{inUse(c.id) && (
							<span
								className="ablocks-clm__usage"
								title={__(
									'Still in use, so it cannot be deleted.',
									'ablocks'
								)}
							>
								{sprintf(
									/* translators: %d: number of blocks. */
									_n(
										'%d block',
										'%d blocks',
										usage[c.id],
										'ablocks'
									),
									usage[c.id]
								)}
							</span>
						)}
						<Dropdown
							className="ablocks-clm__rowmenu"
							popoverProps={{ placement: 'bottom-end' }}
							renderToggle={({ isOpen, onToggle }) => (
								<button
									type="button"
									className="ablocks-elc__pill-dots"
									onClick={onToggle}
									aria-expanded={isOpen}
									title={__('Options', 'ablocks')}
								>
									<span className="dashicons dashicons-ellipsis" />
								</button>
							)}
							renderContent={({ onClose: closeMenu }) => (
								<div className="ablocks-elc__menu">
									<button
										type="button"
										className="ablocks-elc__menuitem"
										onClick={() => {
											selectExisting(c.id);
											closeMenu();
										}}
									>
										<span className="dashicons dashicons-plus-alt2 ablocks-elc__menuicon" />
										<span className="ablocks-elc__menulabel">
											{__(
												'Apply to selection',
												'ablocks'
											)}
										</span>
									</button>
									<button
										type="button"
										className="ablocks-elc__menuitem"
										onClick={() => {
											startRename(c);
											closeMenu();
										}}
									>
										<span className="dashicons dashicons-edit ablocks-elc__menuicon" />
										<span className="ablocks-elc__menulabel">
											{__('Rename', 'ablocks')}
										</span>
									</button>
									<div className="ablocks-elc__menudiv" />
									{ /* Same protection as the bulk action: a
									     class blocks are still using cannot be
									     deleted out from under them. */ }
									<button
										type="button"
										className="ablocks-elc__menuitem ablocks-elc__menuitem--danger"
										disabled={inUse(c.id)}
										title={
											inUse(c.id)
												? __(
														'Still in use, so it cannot be deleted.',
														'ablocks'
												  )
												: undefined
										}
										onClick={() => {
											if (inUse(c.id)) {
												return;
											}
											// eslint-disable-next-line no-alert
											if (
												window.confirm(
													__(
														'Delete this class everywhere? This cannot be undone.',
														'ablocks'
													)
												)
											) {
												deleteGlobalClass(c.id);
											}
											closeMenu();
										}}
									>
										<span className="dashicons dashicons-trash ablocks-elc__menuicon" />
										<span className="ablocks-elc__menulabel">
											{__('Delete', 'ablocks')}
										</span>
									</button>
								</div>
							)}
						/>
					</div>
				))}
			</div>
		</Modal>
	);
}

// Elementor-style class + state control.
export function ClassesShell({ atomic }) {
	const {
		globalClasses,
		library,
		activeClassId,
		activeClass,
		newClass,
		setNewClass,
		convName,
		setConvName,
		comboFocus,
		setComboFocus,
		comboMatches,
		comboExact,
		removeClass,
		addClassByName,
		doConvert,
		selectExisting,
		activeDevice,
		stateLabel,
	} = atomic;

	const comboQuery = newClass.trim().toLowerCase();
	const comboCanCreate = !!comboQuery && !comboExact;
	const [managerOpen, setManagerOpen] = React.useState(false);
	// Class styles live outside the post, so the editor's own Save button never
	// reflects them and a slow write looked exactly like a lost one.
	const { saving: classSaving } = useClassSaveState();

	return (
		<PanelBody
			title={__('Classes & state', 'ablocks')}
			initialOpen={true}
		>
			<div className="ablocks-elc">
				<div className="ablocks-elc__head">
					<span className="ablocks-elc__head-label">
						{__('Classes', 'ablocks')}
					</span>
					{classSaving && (
						<span className="ablocks-elc__saving">
							{__('Saving…', 'ablocks')}
						</span>
					)}
					<button
						type="button"
						className="ablocks-elc__manage"
						onClick={() => setManagerOpen(true)}
						title={__('Class manager', 'ablocks')}
					>
						<span className="dashicons dashicons-open-folder" />
					</button>
				</div>
				<div className="ablocks-elc__bar">
					<ClassPill
						atomic={atomic}
						label={__('local', 'ablocks')}
						target="local"
						isLocal
					/>
					{globalClasses.map((id) => {
						const c = library.find((x) => x.id === id);
						return (
							<ClassPill
								key={id}
								atomic={atomic}
								label={c?.label || id}
								target={`gc:${id}`}
								id={id}
							/>
						);
					})}
					<input
						type="text"
						className="ablocks-elc__input"
						value={newClass}
						aria-label={__('Add class', 'ablocks')}
						onChange={(e) => setNewClass(e.target.value)}
						onFocus={() => setComboFocus(true)}
						onBlur={() =>
							setTimeout(() => setComboFocus(false), 150)
						}
						onKeyDown={(e) => {
							if (e.key === 'Enter') {
								e.preventDefault();
								if (comboMatches.length) {
									selectExisting(comboMatches[0].id);
								} else if (comboCanCreate) {
									addClassByName();
								}
							} else if (e.key === 'Escape') {
								setComboFocus(false);
							} else if (
								e.key === 'Backspace' &&
								newClass === '' &&
								globalClasses.length
							) {
								removeClass(
									globalClasses[globalClasses.length - 1]
								);
							}
						}}
					/>
				</div>

				{comboFocus &&
					(comboMatches.length > 0 || comboCanCreate) && (
						<div className="ablocks-elc__combo">
							{comboMatches.length > 0 && (
								<div className="ablocks-elc__combohead">
									{__('Apply a global class', 'ablocks')}
								</div>
							)}
							{comboMatches.map((c) => (
								<button
									type="button"
									key={c.id}
									className="ablocks-elc__comboitem"
									onMouseDown={(e) => e.preventDefault()}
									onClick={() => selectExisting(c.id)}
								>
									<span className="ablocks-elc__combodot" />
									<span className="ablocks-elc__comboitemlabel">
										{c.label || c.id}
									</span>
									<span className="ablocks-elc__combotag">
										{__('global', 'ablocks')}
									</span>
								</button>
							))}
							{comboCanCreate && (
								<>
									<div className="ablocks-elc__combohead">
										{__(
											'Create a new class',
											'ablocks'
										)}
									</div>
									<button
										type="button"
										className="ablocks-elc__comboitem ablocks-elc__combocreate"
										onMouseDown={(e) =>
											e.preventDefault()
										}
										onClick={addClassByName}
									>
										<span className="ablocks-elc__comboplus">
											<span className="dashicons dashicons-plus-alt2" />
										</span>
										{__('Create', 'ablocks')}{' '}
										{`"${newClass.trim()}"`}
									</button>
								</>
							)}
						</div>
					)}

				{convName !== null && (
					<Flex gap={2} style={{ marginTop: 8 }}>
						<FlexItem isBlock>
							<TextControl
								value={convName}
								onChange={setConvName}
								placeholder={__(
									'Global class name',
									'ablocks'
								)}
								onKeyDown={(e) => {
									if (e.key === 'Enter') {
										e.preventDefault();
										doConvert();
									}
								}}
								__nextHasNoMarginBottom
							/>
						</FlexItem>
						<FlexItem>
							<Button
								variant="primary"
								onClick={doConvert}
								disabled={!(convName || '').trim()}
							>
								{__('Save', 'ablocks')}
							</Button>
						</FlexItem>
					</Flex>
				)}

				<p className="ablocks-field-hint">
					{activeClassId
						? `${__('Editing', 'ablocks')} .${activeClass?.label || activeClassId
						} \u00b7 ${stateLabel} \u00b7 ${activeDevice.label
						}`
						: `${__(
							'Editing this block',
							'ablocks'
						)} \u00b7 ${stateLabel} \u00b7 ${activeDevice.label
						}`}
				</p>
				{managerOpen && (
					<ClassManager
						atomic={atomic}
						onClose={() => setManagerOpen(false)}
					/>
				)}
			</div>
		</PanelBody>
	);
}

/**
 * Interactions: a list of animations with the editor for the selected one
 * below it.
 *
 * Each animation used to be its own collapsible PanelBody — a panel inside a
 * panel, which buried the list under chrome and made the order hard to read.
 * The list is now flat summary rows like the effect repeaters, and only the
 * selected row opens an editor.
 *
 * @param {Object} root0        Props.
 * @param {Object} root0.atomic The shared atomic hook value.
 * @return {JSX.Element} The panel.
 */
export function InteractionsPanels({ atomic }) {
	const {
		animations,
		setAnimations,
		addAnimation,
		updateAnimation,
		removeAnimation,
		RESPONSIVE_DEVICES,
	} = atomic;
	const [openId, setOpenId] = useState(null);
	const atLimit = animations.length >= MAX_ANIMATIONS;

	return (
		<PanelBody title={__('Interactions', 'ablocks')}>
			<div className="ablocks-eff__head">
				<span className="ablocks-eff__label">
					{__('Animations', 'ablocks')}
				</span>
				{animations.length > 0 && (
					<span className="ablocks-eff__dot" aria-hidden="true" />
				)}
				<Button
					className="ablocks-eff__add"
					icon="plus-alt2"
					label={
						atLimit
							? __('Animation limit reached', 'ablocks')
							: __('Add animation', 'ablocks')
					}
					showTooltip
					disabled={atLimit}
					onClick={() => addAnimation()}
				/>
			</div>

			{animations.length === 0 && (
				<p className="ablocks-anim-empty">
					{__(
						'Add one or more animations. Each can run on a page-load, scroll, hover or click trigger, and per breakpoint.',
						'ablocks'
					)}
				</p>
			)}

			{ /* Animations run in list order, so the list is drag-sortable. */}
			<SortableList
				id="ablocks-animations"
				items={animations}
				onReorder={setAnimations}
				getId={(a) => a.id}
				onDragStart={() => setOpenId(null)}
				renderItem={(a, i, handleProps) => (
					<div className="ablocks-eff__item">
						<span className="ablocks-eff__grip" {...handleProps}>
							<span className="dashicons dashicons-menu" />
						</span>
						<button
							type="button"
							className="ablocks-eff__summary"
							aria-expanded={openId === a.id}
							onClick={() =>
								setOpenId(openId === a.id ? null : a.id)
							}
						>
							{animLabel(a)}
						</button>
						<Button
							className="ablocks-eff__remove"
							icon="no-alt"
							label={__('Remove', 'ablocks')}
							showTooltip
							onClick={() => {
								removeAnimation(a.id);
								if (openId === a.id) {
									setOpenId(null);
								}
							}}
						/>
						{openId === a.id && (
							<Popover
								className="ablocks-eff__popover"
								// Opens toward the outside of the sidebar
								// rather than over the row that triggered
								// it, so the Settings/Details toggle and the
								// rest of the panel stay visible while the
								// editor is open — matching the same
								// left-first preference the Effects entry
								// popover (`effect-field.js`) and the colour
								// picker (`AblocksPopover`'s `left-end`
								// default) already use. `flip` falls back to
								// the right when there's no room on the left.
								placement="left-start"
								offset={8}
								resize
								flip
								shift
								onClose={() => setOpenId(null)}
								focusOnMount="firstElement"
							>
								<div className="ablocks-eff__popover-inner ablocks-anim-popover">
									<AnimationEditor
										anim={a}
										devices={RESPONSIVE_DEVICES}
										onChange={(next) =>
											updateAnimation(a.id, next)
										}
									/>
								</div>
							</Popover>
						)}
					</div>
				)}
			/>
		</PanelBody>
	);
}

/**
 * The full tabbed inspector. `general` / `style` are block-specific nodes; the
 * Classes + state shell and the Interactions tab are shared.
 * @param root0
 * @param root0.atomic
 * @param root0.general
 * @param root0.style
 * @param root0.alignValue
 * @param root0.defaultDisplay
 */
/**
 * A standing reminder of which state the Style panels are writing to.
 *
 * The state is picked from a class pill's "…" menu and was signalled only by a
 * small chip on that one pill, so it was easy to keep styling — and to keep
 * storing values on — a state you had forgotten was active. This sits above the
 * panels doing the writing and carries the way back. Normal shows nothing, so
 * the ordinary case is unchanged.
 *
 * @param {Object} root0        Props.
 * @param {Object} root0.atomic The shared atomic hook value.
 * @return {JSX.Element|null} The banner, or null on Normal.
 */
function StateBanner({ atomic }) {
	const { activeState, setActiveState } = atomic;
	if (activeState === '') {
		return null;
	}
	const label =
		STATES.find((s) => s.key === activeState)?.label || activeState;
	return (
		<div className="ablocks-state-banner">
			<span
				className={`ablocks-dot ablocks-dot--${stateSlug(
					activeState
				)}`}
			/>
			<span className="ablocks-state-banner__text">
				{sprintf(
					/* translators: %s: interaction state name, e.g. Hover. */
					__( 'Editing the %s state', 'ablocks' ),
					label
				)}
			</span>
			<Button
				variant="link"
				className="ablocks-state-banner__reset"
				onClick={() => setActiveState('')}
			>
				{__('Back to Normal', 'ablocks')}
			</Button>
		</div>
	);
}

/**
 * `flexDirection` -> "Flex direction". Good enough to name a handful of style
 * props in a sentence without a translated label table for all of them.
 *
 * @param {string} prop Style prop name.
 * @return {string} A readable name.
 */
const propLabel = (prop) => {
	const spaced = String(prop).replace(/([A-Z])/g, ' $1').toLowerCase();
	return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

/**
 * Why editing a class sometimes appears to do nothing.
 *
 * A block's own rule outranks any class it carries, so a property set on both
 * shows the block's value — which is what an author wants for a one-off tweak,
 * and baffling when the block got its value from a layout preset it never chose
 * by hand. A Flex container started from "2 columns" arrives with display,
 * direction and gap of its own, so those three controls go dead the moment a
 * class is selected. This says which ones, and clears them on request.
 *
 * @param {Object} root0        Props.
 * @param {Object} root0.atomic The atomic hook.
 * @return {JSX.Element|null} The banner, or nothing when nothing is shadowed.
 */
function OverrideBanner({ atomic }) {
	const { activeClass, activeClassId, shadowedProps, clearShadowed } =
		atomic;

	if (!activeClassId) {
		return null;
	}

	const shadowed = shadowedProps();
	if (!shadowed.length) {
		return null;
	}

	return (
		<div className="ablocks-override-banner">
			<span className="dashicons dashicons-info-outline ablocks-override-banner__icon" />
			<span className="ablocks-override-banner__text">
				{sprintf(
					/* translators: 1: global class name, 2: comma-separated style property names. */
					__(
						'This block sets %2$s itself, so “%1$s” cannot change it here.',
						'ablocks'
					),
					activeClass?.label || activeClassId,
					shadowed.map(propLabel).join(', ')
				)}
			</span>
			<Button
				variant="link"
				className="ablocks-override-banner__clear"
				onClick={clearShadowed}
			>
				{_n(
					'Clear the block value',
					'Clear the block values',
					shadowed.length,
					'ablocks'
				)}
			</Button>
		</div>
	);
}

export function AtomicInspector({
	atomic,
	general = null,
	style = null,
	alignValue = '',
	defaultDisplay = 'block',
}) {
	return (
		<InspectorControls>
			<div className="ablocks-atomic-panel">
				<TabPanel
					className="ablocks-atomic-tabs ablocks-inspector-tabs"
					activeClass="ablocks-inspector-tab__item--active"
					tabs={[
						{
							name: 'general',
							title: __('General', 'ablocks'),
							className: 'ablocks-inspector-tab__item',
						},
						{
							name: 'style',
							title: __('Style', 'ablocks'),
							className: 'ablocks-inspector-tab__item',
						},
						{
							name: 'advanced',
							title: __('Advanced', 'ablocks'),
							className: 'ablocks-inspector-tab__item',
						},
					]}
				>
					{(tabObj) => (
						<>
							{tabObj.name === 'general' && <>{general}</>}
							{tabObj.name === 'style' && (
								<>
									<ClassesShell
										atomic={atomic}
										alignValue={alignValue}
									/>
									<StateBanner atomic={atomic} />
									<OverrideBanner atomic={atomic} />
									<LayoutPanel
										atomic={atomic}
										defaultDisplay={defaultDisplay}
									/>
									{style}
									<PositionPanel atomic={atomic} />
									<EffectsPanel atomic={atomic} />
								</>
							)}
							{tabObj.name === 'advanced' && (
								<>
									<InteractionsPanels atomic={atomic} />
									<AdvancedPanels atomic={atomic} />
								</>
							)}
						</>
					)}
				</TabPanel>
			</div>
		</InspectorControls>
	);
}

/**
 * Editor preview CSS: applied global classes (all states) + the block's own
 * local styles on a higher-specificity selector + the design-time preview of the
 * state being edited + interaction animations. Mirrors the PHP frontend output.
 * @param root0
 * @param root0.atomic
 * @param root0.attributes
 * @param root0.blockClass
 * @param root0.alignValue
 */
export function buildPreviewCss({
	atomic,
	attributes,
	blockClass,
	alignValue = '',
}) {
	const {
		library,
		activeDevice,
		activeState,
		currentStyles,
		animations,
		RESPONSIVE_DEVICES,
	} = atomic;
	const {
		block_id,
		styles = {},
		globalClasses = [],
		customCSS = '',
	} = attributes;

	// The canvas renders one device with no media queries, so each state's
	// buckets are flattened across every device that applies at the active one
	// (widest-first, narrower winning). The frontend instead emits each bucket
	// and lets the CSS cascade combine them — that is the one intentional
	// difference between the two compilers.
	const applicable = devicesApplyingAt(representativeWidth(activeDevice));

	// The merge already carries a wider device's border type into this one; a
	// state bucket also inherits the normal state's, or a hover that only
	// recolours a dashed border would preview solid (see borderPairs()).
	const normalBorderStyle = (stylesObj) =>
		mergeStateProps(stylesObj, applicable, '').borderStyle || '';

	const variantsCss = (base, stylesObj, align = '') =>
		STATES.map(({ key: state }) => {
			const props = mergeStateProps(stylesObj, applicable, state);
			const decls = stateToCss(
				props,
				state === '' ? align : '',
				state === '' ? '' : normalBorderStyle(stylesObj)
			);
			// A wrapping container's own children need `flex-basis: auto`,
			// emitted as a child rule rather than an inherited custom property
			// — see wrapChildCss() in atomic-shared/styles.js for why.
			// And every container resolves the centring guard's margin for
			// its own children — see flexChildCss() for why.
			const childRule =
				wrapChildCss(props, `${base}${state}`) +
				flexChildCss(props, `${base}${state}`);
			return (decls ? `${base}${state}{${decls}}` : '') + childRule;
		}).join('');

	// Emit the applied global classes in LIBRARY order, mirroring the PHP
	// frontend (GlobalClasses::compiled_css iterates the library, not the
	// block's own `globalClasses` list). Iterating `globalClasses` here instead
	// made the canvas cascade between two conflicting global classes depend on
	// the order they were applied in — so a block could preview differently
	// from the published page. Filtering the library keeps the relative order
	// identical to the front end on both sides.
	// Most blocks carry no global class at all, and the library can hold
	// hundreds — so skip the walk entirely when there is nothing to find, and
	// stop as soon as every applied class has been emitted.
	let css = '';
	if (globalClasses.length) {
		const appliedClasses = new Set(globalClasses);
		let remaining = appliedClasses.size;
		for (const c of library) {
			if (!appliedClasses.has(c.id)) {
				continue;
			}
			css += c.styles
				? variantsCss(`.ablocks-gc-${c.id}`, c.styles)
				: c.css
					? `.ablocks-gc-${c.id}{${c.css}}`
					: '';
			remaining -= 1;
			if (remaining === 0) {
				break;
			}
		}
	}
	const selfSel = `.ablocks-block-${block_id}.${blockClass}`;
	css += variantsCss(selfSel, styles, alignValue);

	// Design-time preview of the state being edited (forced onto the element).
	if (activeState !== '') {
		const stateProps = mergeStateProps(
			currentStyles,
			applicable,
			activeState
		);
		const decls = stateToCss(
			stateProps,
			'',
			normalBorderStyle(currentStyles)
		);
		if (decls) {
			css += `${selfSel}{${decls}}`;
		}
		// The forced preview needs the wrapping container's child rule too, or
		// previewing a state that turns wrapping on would lay out differently
		// from the state itself.
		css += wrapChildCss(stateProps, selfSel);
		css += flexChildCss(stateProps, selfSel);
	}

	css += buildAnimationCss(selfSel, animations, RESPONSIVE_DEVICES);

	// Free-form Custom CSS — `selector` resolves to this block. Mirrors the PHP
	// frontend output so the editor preview matches.
	if (customCSS && customCSS.trim()) {
		css += customCSS.replace(/selector/g, selfSel);
	}
	return css;
}
