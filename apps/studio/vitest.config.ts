import { createRequire } from 'node:module'
import { dirname as dirnameOf, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

// Some tools like Vitest VSCode extensions, have trouble with resolving relative paths,
// as they use the directory of the test file as `cwd`, which makes them believe that
// `setupFiles` live next to the test file itself. This forces them to always resolve correctly.
const dirname = fileURLToPath(new URL('.', import.meta.url))

const IS_CI = !!process.env.CI

// ui-sdk's check for browser-generated events, found through `ui`, which depends on ui-sdk. The
// test setup swaps it out so Testing Library events count (see tests/setup/dom.ts).
const uiSdkCore = dirnameOf(
  createRequire(resolve(dirname, '../../packages/ui/package.json')).resolve(
    '@ui-sdk/core/package.json'
  )
)

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: {
      '@ui': resolve(dirname, './../../packages/ui/src'),
      'ui-sdk-trusted-events': resolve(uiSdkCore, 'dist/foundation/kernel/trusted.js'),
    },
  },
  test: {
    globals: true,
    // Retry flaky tests in CI only; failures locally should surface immediately.
    retry: IS_CI ? 2 : 0,
    // Loaded through Vite so the setup can treat test events as trusted (see tests/setup/dom.ts).
    server: { deps: { inline: [/@ui-sdk\//] } },
    // The DOM setup file (`dom.ts`) no-ops when there's no jsdom environment.
    setupFiles: [
      resolve(dirname, './tests/setup/dom.ts'),
      resolve(dirname, './tests/vitestSetup.ts'),
    ],
    // jsdom costs ~1s of setup per file, so pure-logic `.test.ts` files run in node.
    // A `.test.ts` file that needs the DOM (e.g. `renderHook`) opts in with a
    // `// @vitest-environment jsdom` docblock at the top of the file.
    projects: [
      { extends: true, test: { name: 'node', environment: 'node', include: ['**/*.test.ts'] } },
      {
        extends: true,
        test: {
          name: 'jsdom',
          environment: 'jsdom',
          include: ['**/*.test.tsx'],
          exclude: [...configDefaults.exclude, '**/*.platform.test.tsx'],
        },
      },
      {
        extends: true,
        test: {
          name: 'jsdom-platform',
          environment: 'jsdom',
          include: ['**/*.platform.test.tsx'],
          env: { NEXT_PUBLIC_IS_PLATFORM: 'true' },
        },
      },
    ],
    reporters: [['default']],
    coverage: {
      reporter: ['text', 'text-summary', 'lcov'],
      exclude: [
        '**/*.test.ts',
        '**/*.test.tsx',
        '**/base64url.ts', // [Jordi] Tests for this file exist in https://github.com/supabase-community/base64url-js/blob/main/src/base64url.test.ts so we can ignore.
      ],
      include: ['lib/**/*.ts'],
    },
  },
})
