const reactHookForm = require('eslint-plugin-react-hook-form')

// eslint-plugin-react-hook-form 0.3.1 still calls the ESLint 8 `context.getScope()`
// API. Oxlint exposes the same scope analysis through `sourceCode.getScope(node)`,
// so adapt the plugin without retaining an ESLint compatibility package.
function wrapRule(rule) {
  return {
    ...rule,
    create(context) {
      if (!/\b(?:useForm|useFormContext|useFormState)\b/.test(context.sourceCode.text)) {
        return {}
      }
      const nodeStack = []
      const compatContext = Object.create(context, {
        getScope: {
          value: (node) => context.sourceCode.getScope(node ?? nodeStack[nodeStack.length - 1]),
        },
      })
      const visitor = rule.create(compatContext)

      return Object.fromEntries(
        Object.entries(visitor).map(([selector, handler]) => [
          selector,
          (node, ...args) => {
            nodeStack.push(node)
            try {
              return handler(node, ...args)
            } finally {
              nodeStack.pop()
            }
          },
        ])
      )
    },
  }
}

module.exports = {
  meta: { name: 'react-hook-form' },
  rules: Object.fromEntries(
    Object.entries(reactHookForm.rules).map(([name, rule]) => [name, wrapRule(rule)])
  ),
}
