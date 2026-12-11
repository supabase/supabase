module.exports = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow syntax selected by ESTree selectors',
    },
    schema: {
      type: 'array',
      items: {
        anyOf: [
          { type: 'string' },
          {
            type: 'object',
            properties: {
              selector: { type: 'string' },
              message: { type: 'string' },
            },
            required: ['selector'],
            additionalProperties: false,
          },
        ],
      },
    },
  },
  create(context) {
    const restrictions = context.options.map((option) =>
      typeof option === 'string' ? { selector: option } : option
    )
    const bySelector = new Map()
    for (const { selector, message } of restrictions) {
      const list = bySelector.get(selector) ?? []
      list.push(message ?? `Unexpected syntax: ${selector}`)
      bySelector.set(selector, list)
    }

    const visitors = {}
    for (const [selector, messages] of bySelector) {
      visitors[selector] = (node) => {
        for (const message of messages) {
          context.report({ node, message })
        }
      }
    }

    return visitors
  },
}
