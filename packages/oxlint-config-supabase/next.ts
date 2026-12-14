import { defineConfig } from 'oxlint'
import type { OxlintConfig } from 'oxlint'
import { createReactConfig } from 'oxlint-config-supabase/react'

export function createNextConfig(
  options: Parameters<typeof createReactConfig>[0] = {}
): OxlintConfig {
  const react = createReactConfig(options)

  return defineConfig({
    ...react,
    plugins: [...(react.plugins ?? []), 'nextjs'],
    ignorePatterns: [
      ...(react.ignorePatterns ?? []),
      '.next',
      '.contentlayer',
      '.next/**',
      'out/**',
      'build/**',
      'next-env.d.ts',
    ],
    rules: {
      ...react.rules,
      'nextjs/google-font-display': 'warn',
      'nextjs/google-font-preconnect': 'warn',
      'nextjs/next-script-for-ga': 'warn',
      'nextjs/no-async-client-component': 'warn',
      'nextjs/no-before-interactive-script-outside-document': 'warn',
      'nextjs/no-css-tags': 'warn',
      'nextjs/no-head-element': 'warn',
      'nextjs/no-html-link-for-pages': 'off',
      'nextjs/no-img-element': 'warn',
      'nextjs/no-page-custom-font': 'warn',
      'nextjs/no-styled-jsx-in-document': 'warn',
      'nextjs/no-sync-scripts': 'error',
      'nextjs/no-title-in-document-head': 'warn',
      'nextjs/no-typos': 'warn',
      'nextjs/no-unwanted-polyfillio': 'warn',
      'nextjs/inline-script-id': 'error',
      'nextjs/no-assign-module-variable': 'error',
      'nextjs/no-document-import-in-page': 'error',
      'nextjs/no-duplicate-head': 'error',
      'nextjs/no-head-import-in-document': 'error',
      'nextjs/no-script-component-in-head': 'error',
      ...options.extraRules,
    },
  })
}
