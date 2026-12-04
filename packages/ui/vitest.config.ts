import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const here = dirname(fileURLToPath(import.meta.url))

// ui-sdk's check for browser-generated events, found through `ui`, which depends on ui-sdk. The
// test setup swaps it out so Testing Library events count (see vitest.setup.ts).
const uiSdkCore = dirname(
  createRequire(resolve(here, './package.json')).resolve('@ui-sdk/core/package.json')
)

export default defineConfig({
  resolve: {
    alias: {
      'ui-sdk-trusted-events': resolve(uiSdkCore, 'dist/foundation/kernel/trusted.js'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    // Loaded through Vite so the setup can treat test events as trusted (see vitest.setup.ts).
    server: { deps: { inline: [/@ui-sdk\//] } },
    reporters: [['default']],
    coverage: {
      reporter: ['lcov'],
      exclude: ['**/*.test.ts', '**/*.test.tsx'],
      include: ['src/**/*.ts', 'src/**/*.tsx'],
    },
  },
})
