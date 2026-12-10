const message =
  'Import Lucide icons with the Icon suffix (e.g. `CheckIcon`, not `Check` or `Check as CheckIcon`).'

module.exports = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Require the Icon suffix for named Lucide React icon imports',
    },
    messages: { lucideIconImports: message },
    schema: [],
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        if (node.source.value !== 'lucide-react') return
        if (node.importKind === 'type') return

        for (const specifier of node.specifiers) {
          if (specifier.type !== 'ImportSpecifier' || specifier.importKind === 'type') continue
          const name = specifier.imported.name ?? specifier.imported.value
          if (
            name.endsWith('Icon') ||
            name.startsWith('Lucide') ||
            name === 'icons' ||
            name.startsWith('create')
          ) {
            continue
          }
          context.report({ node: specifier, messageId: 'lucideIconImports' })
        }
      },
    }
  },
}
