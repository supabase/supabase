import { addons, type State } from 'storybook/manager-api'
import { theme } from 'config/storybook/theme'

addons.setConfig({
  theme,
  layoutCustomisations: {
    showSidebar(state: State, defaultValue: boolean) {
      return state.storyId === 'landing' ? false : defaultValue
    },
    showToolbar(state: State, defaultValue: boolean) {
      return state.viewMode === 'docs' ? false : defaultValue
    },
  },
})
