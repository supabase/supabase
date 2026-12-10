import { create, ThemeVars } from 'storybook/theming'
import { getPreferredColorScheme } from './get-preferred-color-scheme'
import { background, color, typography } from 'storybook/theming/emotion'

const darkTheme: ThemeVars = {
  base: 'dark',
  brandImage: 'https://supabase.com/brand-assets/supabase-logo-green-white-transparent.png',
  // Storybook-specific color palette
  colorPrimary: '#3ecf8e', // coral
  colorSecondary: '#3ecf8e',

  // UI
  appBg: 'oklch(.19 calc(.005 * .5) calc(157.5 + 0))',
  appContentBg: 'oklch(.19 calc(.005 * .5) calc(157.5 + 0))',
  appHoverBg:
    'oklch(from oklch(calc(.19 + calc(.95 - .19) * calc(1 - (1 - .9) * max(0, calc(calc((.5 - .5) / .5) * -1)))) calc(.005 * .55) calc(157.5 + 0)) l c h / calc(calc(.025 / max(calc(.95 - .19), calc(calc(.95 - .19) * -1))) * 1.5))',
  appPreviewBg: 'oklch(.19 calc(.005 * .5) calc(157.5 + 0))',
  appBorderColor: 'hsl(0 0% 100% / 0.1)',
  appBorderRadius: 4,

  // Fonts
  fontBase: typography.fonts.base,
  fontCode: typography.fonts.mono,

  // Text colors
  textColor: '#C9CCCF',
  textInverseColor: '#1B1C1D',
  textMutedColor: '#95999D',

  // Toolbar default and active colors
  barTextColor: '#95999D',
  barHoverColor: '#70B3FF',
  barSelectedColor: '#479DFF',
  barBg: '#222325',

  // Form colors
  buttonBg: '#1B1C1D',
  buttonBorder: 'hsl(0 0% 100% / 0.1)',
  booleanBg: '#1B1C1D',
  booleanSelectedBg: '#292B2E',
  inputBg: '#1B1C1D',
  inputBorder: 'hsl(0 0% 100% / 0.1)',
  inputTextColor: '#C9CCCF',
  inputBorderRadius: 4,
}

const lightTheme: ThemeVars = {
  base: 'light',
  brandImage: 'https://supabase.com/brand-assets/supabase-logo-green-black-transparent.png',
  // Storybook-specific color palette
  colorPrimary: '#3fcf8e',
  colorSecondary: '#3fcf8e',

  // UI
  appBg: 'oklch(.995 calc(0 * .5) calc(157.5 + 180))',
  appContentBg: 'oklch(.995 calc(0 * .5) calc(157.5 + 180))',
  appHoverBg: '#DBECFF',
  appPreviewBg: 'oklch(.995 calc(0 * .5) calc(157.5 + 180))',
  appBorderColor: color.border,
  appBorderRadius: 4,

  // Fonts
  fontBase: typography.fonts.base,
  fontCode: typography.fonts.mono,

  // Text colors
  textColor: color.darkest,
  textInverseColor: color.lightest,
  textMutedColor: color.dark,

  // Toolbar default and active colors
  barTextColor: color.dark,
  barHoverColor: '#005CC7',
  barSelectedColor: '#0063D6',
  barBg: color.lightest,

  // Form colors
  buttonBg: background.app,
  buttonBorder: color.medium,
  booleanBg: color.mediumlight,
  booleanSelectedBg: color.lightest,
  inputBg: color.lightest,
  inputBorder: color.border,
  inputTextColor: color.darkest,
  inputBorderRadius: 4,
}

const preferredColorScheme = getPreferredColorScheme()

export const theme = create({
  brandTitle: 'Supabase Design System',
  brandUrl: 'https://supabase.com',
  brandTarget: '_self',
  ...(preferredColorScheme === 'light' ? lightTheme : darkTheme),
})
