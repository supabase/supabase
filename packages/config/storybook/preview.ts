import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y'
import addonVitest from '@storybook/addon-vitest'
import addonDocs from '@storybook/addon-docs'
import addonThemes, { withThemeByDataAttribute } from '@storybook/addon-themes'
import { clearAllMocks } from 'storybook/test'
import { theme } from './theme'
import { getPreferredColorScheme } from './get-preferred-color-scheme'

const DEFAULT_ELEMENT_SELECTOR = 'html'
const DEFAULT_DATA_ATTRIBUTE = 'data-theme'

const preferredColorScheme = getPreferredColorScheme()

export default definePreview({
  addons: [addonThemes(), addonA11y(), addonVitest(), addonDocs()],
  decorators: [
    (storyFn, context) => {
      // In documentation mode, we want the stories to be in the storybook app theme, not the last selected story theme.
      // Otherwise we might get stories in another theme than the docs theme.
      if (context.viewMode === 'docs') {
        const parentElement = document.querySelector(DEFAULT_ELEMENT_SELECTOR)

        if (parentElement) {
          parentElement.setAttribute(DEFAULT_DATA_ATTRIBUTE, preferredColorScheme)
        }
        return storyFn()
      }

      return withThemeByDataAttribute({
        themes: {
          light: 'light',
          dark: 'dark',
        },
        defaultTheme: preferredColorScheme,
      })(storyFn, context)
    },
  ],
  parameters: {
    backgrounds: { disable: true },
    themes: { disable: false },
    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
    docs: {
      theme,
    },
  },
  beforeEach: () => {
    // This is normally done automatically by Storybook but it didn't work for some reason
    clearAllMocks()
  },
})
