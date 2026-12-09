import { defineConfig } from 'oxlint'
import { createShadcnConfig } from 'oxlint-config-supabase/shadcn'

// Oxlint does not run JS plugins (`@shadcn/lint`) on `.astro` files, so this checks `.ts`/`.tsx` only.
export default defineConfig(
  createShadcnConfig({
    extraIgnores: ['dist', '.astro'],
  })
)
