const { defineConfig } = require('eslint/config')
const prettierConfig = require('eslint-config-prettier/flat')
const { default: turboConfig } = require('eslint-config-turbo/flat')
const tanstackQuery = require('@tanstack/eslint-plugin-query')
const tsparser = require('@typescript-eslint/parser')
const shadcnConfig = require('./shadcn')

// Custom Supabase rules
const noAwaitBeforeCopyToClipboard = require('./rules/no-await-before-copy-to-clipboard')
const requireExplicitTabIndex = require('./rules/require-explicit-tabindex')

const PLUGIN_FILES = ['**/*.{js,jsx,mjs,ts,tsx,mts,cts}']

// Custom Supabase ESLint plugin
const supabasePlugin = {
  rules: {
    'no-await-before-copy-to-clipboard': noAwaitBeforeCopyToClipboard,
    'require-explicit-tabindex': requireExplicitTabIndex,
  },
}

// TypeScript ESLint config for TypeScript files
const typescriptConfig = {
  name: 'typescript',
  files: ['**/*.ts', '**/*.tsx'],
  languageOptions: {
    parser: tsparser,
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
  },
  plugins: {
    supabase: supabasePlugin,
  },
  rules: {
    '@typescript-eslint/no-explicit-any': 'warn',
    'supabase/no-await-before-copy-to-clipboard': 'error',
    'supabase/require-explicit-tabindex': 'error',
  },
}

// Transitional helper that turns off all the React Compiler hook rules that come bundled
// with eslint-plugin-react-hooks v7 (including via core-web-vitals@16). We want to upgrade
// to get exhaustive-deps updates without blowing up our error count.
function getCompilerRulesOff(configs) {
  const compilerRulesOff = {}
  for (const cfg of configs) {
    for (const key of Object.keys(cfg.rules ?? {})) {
      if (
        key.startsWith('react-hooks/') &&
        key !== 'react-hooks/exhaustive-deps' &&
        key !== 'react-hooks/rules-of-hooks'
      ) {
        compilerRulesOff[key] = 'off'
      }
    }
  }
  return compilerRulesOff
}

const noRestrictedExportsConfig = {
  // check for default exports in all files except app and pages folders.
  ignores: [
    'pages/**/*.ts',
    'app/**/*.ts',
    'pages/**/*.tsx',
    'app/**/*.tsx',
    'components/interfaces/**/content/**/content.tsx',
    'vitest.config.ts',
    'postcss.config.js',
    'postcss.config.cjs',
    'velite.config.js',
  ],
  rules: {
    'no-restricted-exports': [
      'warn',
      {
        restrictDefaultExports: {
          direct: true,
        },
      },
    ],
  },
}

function createSupabaseConfig({ extraIgnores = [], frameworkConfigs = [], extraRules = {} }) {
  const compilerRulesOff = getCompilerRulesOff(frameworkConfigs)

  return defineConfig([
    // Global ignore for build output and static assets
    { ignores: ['dist', 'public', ...extraIgnores] },
    // Keep `.mts`/`.cts` unlinted so build/tooling scripts are excluded from the lint surface.
    { ignores: ['**/*.mts', '**/*.cts'] },
    turboConfig,
    prettierConfig,
    shadcnConfig,
    tanstackQuery.configs['flat/recommended'],
    {
      rules: {
        // Grants (FGA permission tokens) and connection strings don't change the returned data,
        // so keeping them out of query keys avoids splitting the cache.
        '@tanstack/query/exhaustive-deps': [
          'warn',
          { allowlist: { variables: ['grant', 'connectionString'] } },
        ],
      },
    },
    typescriptConfig,
    ...frameworkConfigs,
    {
      files: PLUGIN_FILES,
      linterOptions: {
        reportUnusedDisableDirectives: 'warn',
      },
      rules: {
        ...compilerRulesOff,
        ...extraRules,
        'react/jsx-key': 'off',
        'no-restricted-imports': [
          'warn',
          {
            name: 'react-data-grid',
            message: 'Please use @tanstack/react-table instead.',
          },
          {
            name: 'react-contexify',
            message: 'Please use ContextMenu from the ui package instead.',
          },
        ],
      },
    },
    noRestrictedExportsConfig,
  ])
}

module.exports = {
  PLUGIN_FILES,
  createSupabaseConfig,
}
