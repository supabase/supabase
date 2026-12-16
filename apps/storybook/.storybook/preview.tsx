/// <reference types="vite/client" />
import preview from 'config/storybook/preview'

import './globals.css'

export const parameters = preview.input.parameters
export const decorators = preview.input.decorators
export default preview
