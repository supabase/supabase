import { create, ThemeVars } from 'storybook/theming'
import { getPreferredColorScheme } from './get-preferred-color-scheme'
import { background, color, typography } from 'storybook/theming/emotion'

const darkTheme: ThemeVars = {
  base: 'dark',
  brandImage: 'https://supabase.com/brand-assets/supabase-logo-green-white-transparent.png',
  colorPrimary: '#3ecf8e',
  colorSecondary: '#3ecf8e',

  // UI
  appBg: '#131413',
  appContentBg: '#131413',
  appHoverBg: '#212221',
  appPreviewBg: '#131413',
  appBorderColor: color.border,
  appBorderRadius: 4,

  // Fonts
  fontBase: typography.fonts.base,
  fontCode: typography.fonts.mono,

  // Text colors
  textColor: '#ffffff',
  textInverseColor: '#000000',
  textMutedColor: '#ffffff',

  // Toolbar default and active colors
  barTextColor: '#95999D',
  barHoverColor: '#3ecf8e',
  barSelectedColor: '#3ecf8e',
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
  colorPrimary: '#3fcf8e',
  colorSecondary: '#3fcf8e',

  // UI
  appBg: '#fdfdfd',
  appContentBg: '#fdfdfd',
  appHoverBg: '#DBECFF',
  appPreviewBg: '#fdfdfd',
  appBorderColor: color.border,
  appBorderRadius: 4,

  // Fonts
  fontBase: typography.fonts.base,
  fontCode: typography.fonts.mono,

  // Text colors
  textColor: '#000000',
  textInverseColor: '#ffffff',
  textMutedColor: '#000000',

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
