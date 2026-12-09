const valtio = require('eslint-plugin-valtio')

// `eslint-plugin-valtio` calls `sourceCode.getScope(node)` on every Identifier in every file,
// even though both enabled rules only match files calling `proxy`, `proxyWithComputed`, or
// `useSnapshot`. Skip files that don't contain those identifiers.
function wrapRule(rule, pattern) {
  return {
    ...rule,
    create(context) {
      if (!pattern.test(context.sourceCode.text)) return {}
      return rule.create(context)
    },
  }
}

module.exports = {
  meta: { name: 'valtio' },
  rules: {
    'state-snapshot-rule': wrapRule(
      valtio.rules['state-snapshot-rule'],
      /\b(?:proxy|proxyWithComputed|useSnapshot)\b/
    ),
    'avoid-this-in-proxy': wrapRule(valtio.rules['avoid-this-in-proxy'], /\bproxy\b/),
  },
}
