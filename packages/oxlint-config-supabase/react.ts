import { defineConfig } from 'oxlint'
import type { OxlintConfig } from 'oxlint'
import { createSharedConfig } from 'oxlint-config-supabase/shared'
import type { SupabaseConfigOptions } from 'oxlint-config-supabase/shared'

export function createReactConfig(options: SupabaseConfigOptions = {}): OxlintConfig {
  const shared = createSharedConfig(options)

  return defineConfig({
    ...shared,
    rules: {
      ...shared.rules,
      'react/display-name': 'error',
      'react/jsx-no-comment-textnodes': 'error',
      'react/jsx-no-duplicate-props': 'error',
      'react/jsx-no-target-blank': 'off',
      'react/jsx-no-undef': 'error',
      'react/no-children-prop': 'error',
      'react/no-danger-with-children': 'error',
      'react/no-direct-mutation-state': 'error',
      'react/no-find-dom-node': 'error',
      'react/no-is-mounted': 'error',
      'react/no-render-return-value': 'error',
      'react/no-string-refs': 'error',
      'react/no-unescaped-entities': 'error',
      'react/no-unknown-property': 'off',
      // Enforces deprecated legacy class lifecycles natively; removed React 19 APIs (ReactDOM.render,
      // createClass, PropTypes) are caught by TypeScript, avoiding the `eslint-plugin-react` JS bridge.
      'react/no-unsafe': ['error', { checkAliases: true }],
      'react/react-in-jsx-scope': 'off',
      'react/require-render-return': 'error',
      'react/rules-of-hooks': 'error',
      'react/exhaustive-deps': 'warn',
      'jsx-a11y/alt-text': ['warn', { elements: ['img'], img: ['Image'] }],
      'jsx-a11y/aria-props': 'warn',
      'jsx-a11y/aria-proptypes': 'warn',
      'jsx-a11y/aria-unsupported-elements': 'warn',
      'jsx-a11y/role-has-required-aria-props': 'warn',
      'jsx-a11y/role-supports-aria-props': 'warn',
      ...options.extraRules,
    },
  })
}
