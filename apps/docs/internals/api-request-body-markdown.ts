export type JsonSchema = {
  type?: string
  title?: string
  description?: string
  enum?: Array<unknown>
  const?: unknown
  default?: unknown
  format?: string
  items?: JsonSchema
  properties?: Record<string, JsonSchema>
  additionalProperties?: boolean | JsonSchema
  propertyNames?: JsonSchema
  required?: Array<string>
  allOf?: Array<JsonSchema>
  anyOf?: Array<JsonSchema>
  oneOf?: Array<JsonSchema>
  deprecated?: boolean
  nullable?: boolean
  minimum?: number
  maximum?: number
  exclusiveMinimum?: number
  exclusiveMaximum?: number
  minLength?: number
  maxLength?: number
  minItems?: number
  maxItems?: number
  pattern?: string
}

export type RequestBody = {
  required?: boolean
  content?: Record<string, { schema?: JsonSchema }>
}

const INDENT = '  '

function asArray(value: unknown): Array<JsonSchema> {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object') return [value as JsonSchema]
  return []
}

function isNullType(schema: JsonSchema): boolean {
  return schema.type === 'null'
}

function combinator(
  schema: JsonSchema
): { label: string; options: Array<JsonSchema>; nullable: boolean } | null {
  const found = schema.allOf
    ? { label: 'All of the following', options: asArray(schema.allOf) }
    : schema.anyOf
      ? { label: 'Any of the following', options: asArray(schema.anyOf) }
      : schema.oneOf
        ? { label: 'One of the following', options: asArray(schema.oneOf) }
        : null
  if (!found) return null
  const options = found.options.filter((option) => !isNullType(option))
  return { ...found, options, nullable: options.length < found.options.length }
}

function mapValueSchema(schema: JsonSchema): JsonSchema | null {
  const value = schema.additionalProperties
  return value && typeof value === 'object' && Object.keys(value).length ? value : null
}

function isNullable(schema: JsonSchema): boolean {
  return Boolean(schema.nullable || combinator(schema)?.nullable)
}

function typeName(schema: JsonSchema): string {
  const options = combinator(schema)
  if (options) {
    return Array.from(new Set(options.options.map(typeName))).join(' or ')
  }
  if (schema.type === 'array') {
    return schema.items ? `array of ${typeName(schema.items)}` : 'array'
  }
  const mapValue = mapValueSchema(schema)
  if (mapValue && !schema.properties) return `object of ${typeName(mapValue)}`
  return schema.type ?? (schema.properties || mapValue ? 'object' : 'any')
}

function constraints(schema: JsonSchema): Array<string> {
  const notes: Array<string> = []
  if (schema.format) notes.push(`format \`${schema.format}\``)
  if (schema.minimum !== undefined) notes.push(`minimum ${schema.minimum}`)
  if (schema.exclusiveMinimum !== undefined) notes.push(`greater than ${schema.exclusiveMinimum}`)
  if (schema.maximum !== undefined) notes.push(`maximum ${schema.maximum}`)
  if (schema.exclusiveMaximum !== undefined) notes.push(`less than ${schema.exclusiveMaximum}`)
  if (schema.minLength !== undefined) notes.push(`min length ${schema.minLength}`)
  if (schema.maxLength !== undefined) notes.push(`max length ${schema.maxLength}`)
  if (schema.minItems !== undefined) notes.push(`min items ${schema.minItems}`)
  if (schema.maxItems !== undefined) notes.push(`max items ${schema.maxItems}`)
  if (schema.pattern) notes.push(`pattern \`${schema.pattern}\``)
  if (schema.propertyNames?.pattern) {
    notes.push(`key pattern \`${schema.propertyNames.pattern}\``)
  }
  if (schema.propertyNames?.enum) {
    notes.push(`keys ${schema.propertyNames.enum.map((key) => `\`${String(key)}\``).join(', ')}`)
  }
  if (schema.type === 'array' && schema.items) {
    const itemLimits = constraints(schema.items)
    if (itemLimits.length) notes.push(`each item: ${itemLimits.join(', ')}`)
  }
  return notes
}

function enumValues(schema: JsonSchema): Array<unknown> | undefined {
  if (schema.enum) return schema.enum
  if (schema.const !== undefined) return [schema.const]
  if (schema.type === 'array' && schema.items) return enumValues(schema.items)
  return undefined
}

function formatValue(value: unknown): string {
  return `\`${typeof value === 'string' ? value : JSON.stringify(value)}\``
}

function indentContinuation(text: string, depth: number): string {
  return text
    .trim()
    .split('\n')
    .map((line, index) =>
      index === 0 || !line.trim() ? line : `${INDENT.repeat(depth + 1)}${line}`
    )
    .join('\n')
}

function renderChildren(
  schema: JsonSchema,
  depth: number,
  ancestors: Set<JsonSchema>
): Array<string> {
  if (ancestors.has(schema)) return []
  const nextAncestors = new Set(ancestors).add(schema)

  const options = combinator(schema)
  if (options) {
    if (options.options.length === 1) {
      return renderChildren(options.options[0], depth, nextAncestors)
    }
    return [
      `${INDENT.repeat(depth)}- ${options.label}:`,
      ...options.options.flatMap((option, index) => [
        `${INDENT.repeat(depth + 1)}- Option ${index + 1}${option.title ? `: ${option.title}` : ''} (${typeName(option)})${notesFor(option, depth + 1)}`,
        ...renderChildren(option, depth + 2, nextAncestors),
      ]),
    ]
  }

  if (schema.type === 'array' && schema.items) {
    return renderChildren(schema.items, depth, nextAncestors)
  }

  const lines = Object.entries(schema.properties ?? {}).flatMap(([name, property]) => [
    renderProperty(name, property, schema.required?.includes(name) ?? false, depth),
    ...renderChildren(property, depth + 1, nextAncestors),
  ])

  const mapValue = mapValueSchema(schema)
  if (mapValue) {
    lines.push(
      `${INDENT.repeat(depth)}- Any other key (${typeName(mapValue)}${
        isNullable(mapValue) ? ', nullable' : ''
      })${notesFor(mapValue, depth)}`,
      ...renderChildren(mapValue, depth + 1, nextAncestors)
    )
  }
  return lines
}

function notesFor(schema: JsonSchema, depth: number): string {
  const notes: Array<string> = []
  if (schema.description?.trim()) notes.push(indentContinuation(schema.description, depth))
  const values = enumValues(schema)
  if (values?.length) notes.push(`Accepted values: ${values.map(formatValue).join(', ')}.`)
  if (schema.default !== undefined) notes.push(`Default: ${formatValue(schema.default)}.`)
  const limits = constraints(schema)
  if (limits.length) notes.push(`Constraints: ${limits.join(', ')}.`)
  return notes.length ? `: ${notes.join(' ')}` : ''
}

function renderProperty(
  name: string,
  schema: JsonSchema,
  required: boolean,
  depth: number
): string {
  const details = [typeName(schema), required ? 'required' : 'optional']
  if (schema.deprecated) details.push('deprecated')
  if (isNullable(schema)) details.push('nullable')
  return `${INDENT.repeat(depth)}- \`${name}\` (${details.join(', ')})${notesFor(schema, depth)}`
}

export function renderRequestBodyMarkdown(requestBody: RequestBody | undefined): string | null {
  const entries = Object.entries(requestBody?.content ?? {}).filter(([, value]) => value?.schema)
  if (!entries.length) return null

  const blocks = entries.map(([contentType, { schema }]) => {
    const body = schema as JsonSchema
    const summary = `Content type \`${contentType}\` (${typeName(body)}${
      requestBody?.required ? ', required' : ''
    })${body.description?.trim() ? `: ${body.description.trim()}` : ''}`
    const lines = renderChildren(body, 0, new Set())
    if (!lines.length) {
      const values = enumValues(body)
      if (values?.length) lines.push(`Accepted values: ${values.map(formatValue).join(', ')}.`)
    }
    return [summary, lines.join('\n')].filter(Boolean).join('\n\n')
  })

  return `### Request body\n\n${blocks.join('\n\n')}`
}
