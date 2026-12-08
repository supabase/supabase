import type { DesignToken, DesignTokenGroup } from './DesignTab.types'

export const DESIGN_OVERRIDES_STORAGE_KEY = 'dev-toolbar-design-overrides'
export const DESIGN_OVERRIDES_STYLE_ID = 'dev-toolbar-design-overrides'

export const DESIGN_TOKEN_GROUPS: DesignTokenGroup[] = [
  {
    id: 'color-system',
    label: 'Color system',
    description:
      'Inputs to the OKLCH color system. Every surface, text and border color is derived from these, per theme.',
  },
  {
    id: 'status-colors',
    label: 'Status colors',
    description: 'Warning, destructive and info fills. Lightness anchors are per theme.',
  },
  {
    id: 'semantic-colors',
    label: 'Semantic colors',
    description:
      'Replace a derived color outright. Anything derived from it (cards, hovers, borders) follows.',
  },
  {
    id: 'typography',
    label: 'Typography',
    description: 'Font families, the root size that every rem value scales from, and weights.',
  },
  {
    id: 'type-scale',
    label: 'Type scale',
    description: 'Font size and line height for each text-* utility.',
  },
  {
    id: 'letter-spacing',
    label: 'Letter spacing',
    description: 'Default letter spacing and the tracking-* utilities.',
  },
  {
    id: 'spacing',
    label: 'Spacing',
    description:
      'The base unit every p-*, m-*, gap-*, w-* and h-* utility multiplies, plus layout spacing.',
  },
  {
    id: 'radius',
    label: 'Radius',
    description: 'Corner radius for each rounded-* utility.',
  },
  {
    id: 'effects',
    label: 'Effects',
    description: 'Shadow strength for floating surfaces such as popovers and menus.',
  },
]

const FONT_SANS_PRESETS = [
  "'Inter', system-ui, 'Helvetica Neue', Helvetica, Arial, sans-serif",
  "'Manrope', system-ui, sans-serif",
  'system-ui, sans-serif',
  "'Helvetica Neue', Helvetica, Arial, sans-serif",
  'Georgia, serif',
]

const FONT_MONO_PRESETS = [
  "'Source Code Pro', 'Office Code Pro', Menlo, monospace",
  'ui-monospace, SFMono-Regular, Menlo, monospace',
  'Menlo, monospace',
]

// Sizes below are in rem so they keep scaling with the root font size.
const remSize = (
  name: string,
  label: string,
  defaultValue: number,
  group: DesignToken['group'] = 'type-scale'
): DesignToken => ({
  id: name,
  group,
  scope: 'global',
  label,
  target: { type: 'var' },
  control: { type: 'number', unit: 'rem', min: 0, max: 3, step: 0.03125, defaultValue },
})

const lineHeight = (name: string, label: string, defaultValue: number): DesignToken => ({
  id: name,
  group: 'type-scale',
  scope: 'global',
  label,
  target: { type: 'var' },
  control: { type: 'number', unit: '', min: 0.8, max: 2.5, step: 0.01, defaultValue },
})

const tracking = (name: string, label: string, defaultValue: number): DesignToken => ({
  id: name,
  group: 'letter-spacing',
  scope: 'global',
  label,
  target: { type: 'var' },
  control: { type: 'number', unit: 'em', min: -0.15, max: 0.3, step: 0.0025, defaultValue },
})

const radius = (name: string, label: string, defaultValue: number): DesignToken => ({
  id: name,
  group: 'radius',
  scope: 'global',
  label,
  target: { type: 'var' },
  control: { type: 'number', unit: 'rem', min: 0, max: 3, step: 0.0208333, defaultValue },
})

const semanticColor = (name: string, label: string, description?: string): DesignToken => ({
  id: name,
  group: 'semantic-colors',
  scope: 'theme',
  label,
  description,
  target: { type: 'var' },
  control: { type: 'color' },
})

/**
 * Every tweakable token. `id` is the CSS custom property for `var` targets, and a
 * stable key for `rule` targets (which set a plain CSS property on a selector).
 * `defaultValue` is only a fallback: the tab reads the live computed value when the
 * stylesheet declares a parseable literal.
 */
export const DESIGN_TOKENS: DesignToken[] = [
  // Color system (theme-scoped: dark and light declare different inputs)
  {
    id: '--hue',
    group: 'color-system',
    scope: 'theme',
    label: 'Primary hue',
    description: 'Spot color hue. Surfaces and status colors follow it.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 360, step: 0.5, defaultValue: 157.5 },
  },
  {
    id: '--surface-hue-offset',
    group: 'color-system',
    scope: 'theme',
    label: 'Surface hue offset',
    description: 'Neutral ramp hue relative to the primary hue.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 360, step: 1, defaultValue: 0 },
  },
  {
    id: '--chroma',
    group: 'color-system',
    scope: 'theme',
    label: 'Neutral chroma',
    description: 'How tinted backgrounds, text and borders are. 0 is pure gray.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 0.08, step: 0.001, defaultValue: 0.005 },
  },
  {
    id: '--surface',
    group: 'color-system',
    scope: 'theme',
    label: 'Surface lightness',
    description: 'Lightness of the page background.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 1, step: 0.005, defaultValue: 0.19 },
  },
  {
    id: '--elevation-step',
    group: 'color-system',
    scope: 'theme',
    label: 'Elevation step',
    description: 'Lightness change per surface level (card, popover, secondary). 0 is flat.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: -0.08, max: 0.08, step: 0.001, defaultValue: 0.025 },
  },
  {
    id: '--contrast',
    group: 'color-system',
    scope: 'theme',
    label: 'Contrast',
    description: 'Global contrast for text and borders. 0.5 is the baseline.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 1, step: 0.01, defaultValue: 0.5 },
  },
  {
    id: '--foreground-lightness',
    group: 'color-system',
    scope: 'theme',
    label: 'Foreground lightness',
    description: 'Lightness of primary text at baseline contrast.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 1, step: 0.005, defaultValue: 0.95 },
  },
  {
    id: '--muted-foreground-level',
    group: 'color-system',
    scope: 'theme',
    label: 'Muted text level',
    description: 'Where text-foreground-light sits between surface (0) and foreground (1).',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 1, step: 0.01, defaultValue: 0.8 },
  },
  {
    id: '--tertiary-foreground-level',
    group: 'color-system',
    scope: 'theme',
    label: 'Tertiary text level',
    description: 'Where text-foreground-lighter sits between surface (0) and foreground (1).',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 1, step: 0.01, defaultValue: 0.65 },
  },
  {
    id: '--field-alpha',
    group: 'color-system',
    scope: 'theme',
    label: 'Input field depth',
    description: 'Opacity of the dark wash behind text inputs.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 0.4, step: 0.005, defaultValue: 0.12 },
  },
  {
    id: '--button-fill-hover-delta',
    group: 'color-system',
    scope: 'theme',
    label: 'Hover lightness shift',
    description: 'How much solid fills lighten (dark) or darken (light) on hover.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 0.2, step: 0.005, defaultValue: 0.04 },
  },

  // Status colors
  {
    id: '--expressive-chroma',
    group: 'status-colors',
    scope: 'theme',
    label: 'Status chroma',
    description: 'Saturation shared by warning, destructive and info.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 0.3, step: 0.005, defaultValue: 0.14 },
  },
  {
    id: '--status-hue-pull',
    group: 'status-colors',
    scope: 'theme',
    label: 'Status hue pull',
    description: 'How far status hues lean toward the primary hue. 0 keeps them fixed.',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 1, step: 0.01, defaultValue: 0.15 },
  },
  {
    id: '--warning-lightness',
    group: 'status-colors',
    scope: 'theme',
    label: 'Warning lightness',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 1, step: 0.005, defaultValue: 0.8 },
  },
  {
    id: '--destructive-lightness',
    group: 'status-colors',
    scope: 'theme',
    label: 'Destructive lightness',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 1, step: 0.005, defaultValue: 0.55 },
  },
  {
    id: '--info-lightness',
    group: 'status-colors',
    scope: 'theme',
    label: 'Info lightness',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 1, step: 0.005, defaultValue: 0.7 },
  },

  // Semantic colors
  semanticColor('--background', 'Background', 'Page canvas. Cards and popovers step from it.'),
  semanticColor('--foreground', 'Foreground', 'Primary text.'),
  semanticColor('--muted-foreground', 'Muted foreground', 'text-foreground-light'),
  semanticColor('--tertiary-foreground', 'Tertiary foreground', 'text-foreground-lighter'),
  semanticColor('--primary', 'Primary', 'Branded text and small indicators.'),
  semanticColor('--primary-solid', 'Primary solid', 'Primary button fill.'),
  semanticColor('--primary-solid-foreground', 'Primary solid foreground'),
  semanticColor('--border', 'Border'),
  semanticColor('--input', 'Input border'),
  semanticColor('--ring', 'Focus ring'),
  semanticColor('--warning', 'Warning'),
  semanticColor('--destructive', 'Destructive'),
  semanticColor('--info', 'Info'),

  // Typography
  {
    id: 'root-font-size',
    group: 'typography',
    scope: 'global',
    label: 'Root font size',
    description: 'Scales every rem-based value: text, spacing, radius. The overall UI density.',
    target: { type: 'rule', selector: 'html', property: 'font-size' },
    control: { type: 'number', unit: 'px', min: 10, max: 22, step: 0.5, defaultValue: 16 },
  },
  {
    id: '--font-sans',
    group: 'typography',
    scope: 'global',
    label: 'Body font',
    target: { type: 'var' },
    control: { type: 'text', presets: FONT_SANS_PRESETS },
  },
  {
    id: '--font-heading',
    group: 'typography',
    scope: 'global',
    label: 'Heading font',
    target: { type: 'var' },
    control: { type: 'text', presets: FONT_SANS_PRESETS },
  },
  {
    id: '--font-source-code-pro',
    group: 'typography',
    scope: 'global',
    label: 'Mono font',
    description: 'Backs the font-mono utility.',
    target: { type: 'var' },
    control: { type: 'text', presets: FONT_MONO_PRESETS },
  },
  {
    id: 'body-font-weight',
    group: 'typography',
    scope: 'global',
    label: 'Body font weight',
    description: 'Weight of text without a font-* utility.',
    target: { type: 'rule', selector: 'body, .main', property: 'font-weight' },
    control: { type: 'number', unit: '', min: 100, max: 900, step: 10, defaultValue: 450 },
  },
  {
    id: '--font-weight-normal',
    group: 'typography',
    scope: 'global',
    label: 'font-normal',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 100, max: 900, step: 10, defaultValue: 450 },
  },
  {
    id: '--font-weight-medium',
    group: 'typography',
    scope: 'global',
    label: 'font-medium',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 100, max: 900, step: 10, defaultValue: 500 },
  },
  {
    id: '--font-weight-semibold',
    group: 'typography',
    scope: 'global',
    label: 'font-semibold',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 100, max: 900, step: 10, defaultValue: 600 },
  },
  {
    id: 'body-line-height',
    group: 'typography',
    scope: 'global',
    label: 'Body line height',
    description: 'Line height of text without a text-* or leading-* utility.',
    target: { type: 'rule', selector: 'body', property: 'line-height' },
    control: { type: 'number', unit: '', min: 0.8, max: 2.5, step: 0.01, defaultValue: 1.5 },
  },

  // Type scale (defaults match apps/studio/styles/globals.css, Tailwind for xs)
  remSize('--text-xs', 'text-xs', 0.75),
  lineHeight('--text-xs--line-height', 'text-xs line height', 1 / 0.75),
  remSize('--text-sm', 'text-sm', 0.8125),
  lineHeight('--text-sm--line-height', 'text-sm line height', 1.25 / 0.875),
  remSize('--text-base', 'text-base', 0.9375),
  lineHeight('--text-base--line-height', 'text-base line height', 1.5),
  remSize('--text-lg', 'text-lg', 1),
  lineHeight('--text-lg--line-height', 'text-lg line height', 1.75 / 1.125),
  remSize('--text-xl', 'text-xl', 1.125),
  lineHeight('--text-xl--line-height', 'text-xl line height', 1.75 / 1.25),
  remSize('--text-2xl', 'text-2xl', 1.375),
  remSize('--text-3xl', 'text-3xl', 1.75),
  remSize('--text-4xl', 'text-4xl', 2.125),

  // Letter spacing
  {
    id: 'body-letter-spacing',
    group: 'letter-spacing',
    scope: 'global',
    label: 'Body letter spacing',
    description: 'Default for all text without a tracking-* utility.',
    target: { type: 'rule', selector: 'body', property: 'letter-spacing' },
    control: { type: 'number', unit: 'em', min: -0.15, max: 0.3, step: 0.0025, defaultValue: 0 },
  },
  {
    id: 'heading-letter-spacing',
    group: 'letter-spacing',
    scope: 'global',
    label: 'Heading letter spacing',
    description: 'h1 to h6.',
    target: { type: 'rule', selector: ':is(h1, h2, h3, h4, h5, h6)', property: 'letter-spacing' },
    control: { type: 'number', unit: 'em', min: -0.15, max: 0.3, step: 0.0025, defaultValue: 0 },
  },
  tracking('--tracking-tighter', 'tracking-tighter', -0.05),
  tracking('--tracking-tight', 'tracking-tight', -0.025),
  tracking('--tracking-wide', 'tracking-wide', 0.025),
  tracking('--tracking-wider', 'tracking-wider', 0.05),
  tracking('--tracking-widest', 'tracking-widest', 0.1),

  // Spacing
  {
    id: '--spacing',
    group: 'spacing',
    scope: 'global',
    label: 'Spacing unit',
    description: 'p-4 is 4 × this. Scales padding, margins, gaps and fixed sizes together.',
    target: { type: 'var' },
    control: { type: 'number', unit: 'rem', min: 0.1, max: 0.5, step: 0.005, defaultValue: 0.25 },
  },
  remSize('--header-height', 'Header height', 3, 'spacing'),
  remSize('--padding-x-sm', 'Card padding', 1, 'spacing'),
  remSize('--padding-x-md', 'Card padding (md)', 1.5, 'spacing'),

  // Radius (defaults match apps/studio/styles/globals.css)
  radius('--radius-xs', 'rounded-xs', 0.166667),
  radius('--radius-sm', 'rounded-sm', 0.333333),
  radius('--radius', 'rounded', 0.333333),
  radius('--radius-md', 'rounded-md', 0.5),
  radius('--radius-lg', 'rounded-lg', 0.666667),
  radius('--radius-xl', 'rounded-xl', 1),
  radius('--radius-2xl', 'rounded-2xl', 1.333333),

  // Effects
  {
    id: '--floating-shadow-strength',
    group: 'effects',
    scope: 'theme',
    label: 'Floating shadow strength',
    target: { type: 'var' },
    control: { type: 'number', unit: '', min: 0, max: 10, step: 0.1, defaultValue: 1 },
  },
]
