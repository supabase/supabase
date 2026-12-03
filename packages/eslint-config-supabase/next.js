const nextCoreWebVitals = require('eslint-config-next/core-web-vitals')
const { createSupabaseConfig } = require('./shared')

module.exports = createSupabaseConfig({
  extraIgnores: ['.next', '.contentlayer'],
  frameworkConfigs: nextCoreWebVitals,
  extraRules: {
    '@next/next/no-html-link-for-pages': 'off',
  },
})
