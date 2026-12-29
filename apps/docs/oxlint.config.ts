import { defineConfig } from 'oxlint'
import { createNextConfig } from 'oxlint-config-supabase/next'

export default defineConfig(
  createNextConfig({
    overrides: [
      {
        // copies of standalone examples do not use the docs app theme
        files: ['examples/**/*.{js,jsx,ts,tsx}'],
        rules: {
          'shadcn/no-unknown-classes': 'off',
          'shadcn/no-arbitrary-values': 'off',
          'shadcn/no-raw-colors': 'off',
        },
      },
      {
        // cover mark has its own authored SVG palette
        files: ['components/DocsCoverLogo.tsx'],
        rules: { 'shadcn/no-raw-colors': 'off' },
      },
    ],
  })
)
