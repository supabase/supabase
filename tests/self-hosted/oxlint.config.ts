import { defineConfig } from 'oxlint'
import { createSharedConfig } from 'oxlint-config-supabase/shared'

export default defineConfig(
  createSharedConfig({
    extraRules: {
      // The suite needs a live stack and runs outside turbo, so the variables
      // it reads are not turbo task inputs.
      'turbo/no-undeclared-env-vars': 'off',
    },
  })
)
