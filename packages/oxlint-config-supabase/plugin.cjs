const noAwaitBeforeCopyToClipboard = require('./rules/no-await-before-copy-to-clipboard.cjs')
const requireExplicitTabIndex = require('./rules/require-explicit-tabindex.cjs')
const noRestrictedSyntax = require('./rules/no-restricted-syntax.cjs')
const lucideIconImports = require('./rules/lucide-icon-imports.cjs')
const noReExportAll = require('./rules/no-re-export-all.cjs')

module.exports = {
  meta: { name: 'supabase' },
  rules: {
    'no-await-before-copy-to-clipboard': noAwaitBeforeCopyToClipboard,
    'require-explicit-tabindex': requireExplicitTabIndex,
    'no-restricted-syntax': noRestrictedSyntax,
    'lucide-icon-imports': lucideIconImports,
    'no-re-export-all': noReExportAll,
  },
}
