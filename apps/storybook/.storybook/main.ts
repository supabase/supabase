import { defineMain } from '@storybook/react-vite/node'
import remarkGfm from 'remark-gfm'

export default defineMain({
  framework: '@storybook/react-vite',
  stories: [
    '../src/**/*.mdx',
    '../../../packages/ui/src/**/*.docs.mdx',
    '../../../packages/ui-patterns/src/**/*.docs.mdx',
    '../../../packages/ui/src/**/*.stories.@(ts|tsx)',
    '../../../packages/ui-patterns/src/**/*.stories.@(ts|tsx)',
  ],
  addons: [
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
    '@storybook/addon-themes',
    {
      name: '@storybook/addon-docs',
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm],
          },
        },
      },
    },
  ],
  managerHead(config, options) {
    if (process.env.PROD) {
      return `${config}
      <link rel="stylesheet" href="/docs.css"></link>
      `
    }
    return config
  },
  features: {
    experimentalTestSyntax: true,
  },
  tags: {
    // Hide tests in storybook production build (public documentation)
    _test: {
      defaultFilterSelection: process.env.PROD ? 'exclude' : undefined,
    },
  },
})
