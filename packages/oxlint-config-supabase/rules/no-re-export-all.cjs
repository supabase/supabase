module.exports = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow `export *` re-exports that hurt tree-shaking',
    },
    messages: {
      avoidReExportAll:
        'Avoid re-exporting * from a module, it leads to unused imports and prevents treeshaking.',
    },
    schema: [],
  },
  create(context) {
    return {
      ExportAllDeclaration(node) {
        if (node.exportKind !== 'type') {
          context.report({ node, messageId: 'avoidReExportAll' })
        }
      },
    }
  },
}
