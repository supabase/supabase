import { fileURLToPath } from 'node:url'
import { defineConfig } from 'oxlint'
import { createNextConfig } from 'oxlint-config-supabase/next'

const noCrossZoneLinkPlugin = fileURLToPath(
  new URL('./oxlint-rules/no-cross-zone-link.cjs', import.meta.url)
)

export default defineConfig(
  createNextConfig({
    extraJsPlugins: [noCrossZoneLinkPlugin],
    overrides: [
      {
        files: [
          'components/Products/VectorAI/PGvectorImg.tsx',
          'components/Products/VectorAI/CustomersVisual.tsx',
        ],
        rules: { 'shadcn/no-raw-colors': 'off' },
      },
      {
        files: ['**/*.{js,jsx,mjs,ts,tsx,mts,cts}'],
        rules: {
          'react/rules-of-hooks': 'warn',
          'react/no-unescaped-entities': 'warn',
          'react/display-name': 'warn',
          'react/no-children-prop': 'warn',
        },
      },
      {
        files: ['**/*.{jsx,tsx}'],
        rules: { 'www/no-cross-zone-link': 'error' },
      },
    ],
  })
)
