import { defineConfig } from 'oxlint'
import { createShadcnConfig } from 'oxlint-config-supabase/shadcn'

export default defineConfig(
  createShadcnConfig({
    extraIgnores: ['dist', '.astro'],
  })
)
