import { defineConfig } from 'oxlint'
import { createNextConfig } from 'oxlint-config-supabase/next'

export default defineConfig(
  createNextConfig({
    extraIgnores: ['__registry__'],
    overrides: [
      {
        files: ['registry/**/*.tsx', 'app/**/*.tsx'],
        rules: {
          'no-restricted-exports': 'off',
        },
      },
    ],
  })
)
