const rawTurbo = require('eslint-plugin-turbo')
const turbo = rawTurbo.default ?? rawTurbo

// `eslint-plugin-turbo` walks up to `package.json` and reloads workspace `turbo.jsonc` configs
// inside `create(context)` and `Program()` for every linted file. Skip files that cannot reference
// `process.env` or `import.meta.env`.
const originalRule = turbo.rules['no-undeclared-env-vars']
const fastNoUndeclaredEnvVars = {
  ...originalRule,
  create(context) {
    const text = context.sourceCode.text
    if (!text.includes('env') || (!text.includes('process') && !text.includes('import'))) {
      return {}
    }
    return originalRule.create(context)
  },
}

module.exports = {
  ...turbo,
  rules: {
    ...turbo.rules,
    'no-undeclared-env-vars': fastNoUndeclaredEnvVars,
  },
}
