import { defineMain } from '@storybook/react-vite/node'

export default defineMain({
  framework: '@storybook/react-vite',
  stories: [
    '../src/**/*.mdx',
    '../../../packages/ui/src/**/*.docs.mdx',
    '../../../packages/ui-patterns/src/**/*.docs.mdx',
    '../../../packages/ui/src/**/*.stories.@(ts|tsx)',
    '../../../packages/ui-patterns/src/**/*.stories.@(ts|tsx)',
  ],
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest', '@storybook/addon-themes'],
  features: {
    experimentalTestSyntax: true,
  },
})
