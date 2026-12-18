import { create, ThemeVars } from 'storybook/theming'
import { getPreferredColorScheme } from './get-preferred-color-scheme'
import { background, color, typography } from 'storybook/theming/emotion'

const darkTheme: ThemeVars = {
  base: 'dark',
  brandImage: 'https://supabase.com/brand-assets/supabase-logo-green-white-transparent.png',
  colorPrimary: '#4acd8b',
  colorSecondary: '#4acd8b',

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
  barTextColor: '#95999d',
  barHoverColor: '#4acd8b',
  barSelectedColor: '#4acd8b',
  barBg: '#222325',

  // Form colors
  buttonBg: '#1b1c1d',
  buttonBorder: 'hsl(0 0% 100% / 0.1)',
  booleanBg: '#1b1c1d',
  booleanSelectedBg: '#292b2e',
  inputBg: '#1b1c1d',
  inputBorder: 'hsl(0 0% 100% / 0.1)',
  inputTextColor: '#c9cccf',
  inputBorderRadius: 4,
}

const lightTheme: ThemeVars = {
  base: 'light',
  brandImage: 'https://supabase.com/brand-assets/supabase-logo-green-black-transparent.png',
  colorPrimary: '#0e7e4e',
  colorSecondary: '#0e7e4e',

  // UI
  appBg: '#fdfdfd',
  appContentBg: '#fdfdfd',
  appHoverBg: '#f4f4f4',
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
  barHoverColor: '#0e7e4e',
  barSelectedColor: '#0e7e4e',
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
