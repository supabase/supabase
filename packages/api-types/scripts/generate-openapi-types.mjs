import { identifier } from '@effect/openapi-generator/Utils'
import {
  Array as Arr,
  Codegen,
  JsonPointer,
  JsonSchema,
  Order,
  Predicate,
  Record,
  SchemaRepresentation,
  String,
} from 'effect'

const { code, deferred, docComment, join, literal, propertyKey } = Codegen

const HTTP_METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace']
const PARAMETER_LOCATIONS = ['query', 'header', 'path', 'cookie']
const UNKNOWN = { _tag: 'Unknown', checks: [] }

const sortedEntries = (record = {}) =>
  Arr.sortWith(Object.entries(record), ([key]) => key, Order.String)

// Renders [key, type] entries as an object type; nested entry arrays become nested object types.
// An optional third element marks the member optional (`?`) or deprecated.
const object = (entries) =>
  code`{\n${join(
    entries.map(
      ([key, type, { optional, deprecated } = {}]) =>
        code`${deprecated ? docComment('@deprecated') : ''}readonly ${key}${optional ? '?' : ''}: ${
          Array.isArray(type) ? object(type) : type
        }`
    ),
    '\n'
  )}\n}`

// Effect renders unconstrained schemas as `Schema.Json`, which would make every consumer of these
// types resolve Effect's declarations. `unknown` describes the same values without that dependency.
const withoutJson = (node) => {
  if (Array.isArray(node)) return node.map(withoutJson)
  if (!Predicate.isObject(node)) return node
  if (node._tag === 'Declaration' && node.representation?.id === 'effect/schema/Json')
    return UNKNOWN
  return Record.map(node, withoutJson)
}

const NULL_SCHEMA = { type: 'null' }
const SCHEMA_MAPS = new Set([
  'properties',
  'patternProperties',
  'dependentSchemas',
  '$defs',
  'definitions',
])
// Keyed by names rather than keywords, so their keys are kept and only their values converted.
const NAMED_MAPS = new Set([
  ...SCHEMA_MAPS,
  'schemas',
  'parameters',
  'requestBodies',
  'responses',
  'headers',
  'pathItems',
  'paths',
  'webhooks',
])
// Hold JSON literal values rather than schemas, so their contents must not be rewritten.
const LITERAL_KEYS = new Set(['const', 'enum', 'default'])
const EXCLUSIVE_BOUNDS = [
  ['minimum', 'exclusiveMinimum'],
  ['maximum', 'exclusiveMaximum'],
]

// Moving a resource's ID or definitions inside a combinator would break existing pointers.
function wrapSchema({ $id, $defs, ...branch }, wrap) {
  return {
    ...($id !== undefined ? { $id } : {}),
    ...($defs !== undefined ? { $defs } : {}),
    ...wrap(branch),
  }
}

// Adds `null` to a schema the way OpenAPI 3.0's `nullable: true` intends.
function withNull(schema) {
  const { type, anyOf, oneOf, allOf, $ref, enum: values } = schema
  // Combinators, $ref, and const constrain the whole value, so wrap the full non-null schema
  // rather than widening `type` alone (which leaves sibling constraints rejecting `null`).
  if (anyOf || oneOf || allOf?.length || $ref || 'const' in schema)
    return wrapSchema(schema, (branch) => ({ anyOf: [branch, NULL_SCHEMA] }))
  // An enum rejects `null` unless it lists it, whatever `type` allows.
  if (values && !values.includes(null)) return withNull({ ...schema, enum: [...values, null] })
  if (Predicate.isString(type)) return { ...schema, type: [type, 'null'] }
  if (Array.isArray(type))
    return type.includes('null') ? schema : { ...schema, type: [...type, 'null'] }
  if (schema.properties) return { ...schema, type: ['object', 'null'] }
  if (schema.items) return { ...schema, type: ['array', 'null'] }
  return schema
}

function mapChildren(node, visit) {
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => [
      key,
      LITERAL_KEYS.has(key)
        ? value
        : NAMED_MAPS.has(key) && Predicate.isObject(value) && !Array.isArray(value)
          ? Record.map(value, visit)
          : visit(value),
    ])
  )
}

// Supabase's specs declare OpenAPI 3.0 but already use Draft 2020-12 keywords (`const`,
// `propertyNames`, `$defs`), which Effect's 3.0 converter rejects. Lift the 3.0-only keywords
// (`nullable`, boolean exclusive bounds, `example`) so the spec can be read as OpenAPI 3.1.
// Examples are dropped because type-only output never uses them.
export function toOpenApi31(node) {
  if (Array.isArray(node)) return node.map(toOpenApi31)
  if (!Predicate.isObject(node)) return node

  const { nullable, example: _example, examples: _examples, ...rest } = node
  const out = mapChildren(rest, toOpenApi31)
  for (const [bound, exclusive] of EXCLUSIVE_BOUNDS) {
    if (typeof out[exclusive] !== 'boolean') continue
    const isExclusive = out[exclusive] && typeof out[bound] === 'number'
    delete out[exclusive]
    if (isExclusive) {
      out[exclusive] = out[bound]
      delete out[bound]
    }
  }
  return nullable === true ? withNull(out) : out
}

function resolveLocalRef(spec, value, seen = new Set()) {
  const ref = value?.$ref
  if (!Predicate.isString(ref)) return value
  const tokens = ref.startsWith('#') ? JsonPointer.parseUriFragment(ref) : undefined
  if (!tokens || tokens.length === 0) throw new Error(`Unsupported or invalid $ref: ${ref}`)
  if (seen.has(ref)) throw new Error(`Circular local $ref detected: ${ref}`)
  seen.add(ref)
  const target = tokens.reduce(
    (node, token) =>
      typeof node === 'object' && node !== null && Object.hasOwn(node, token)
        ? node[token]
        : undefined,
    spec
  )
  if (target === undefined) throw new Error(`Unresolvable local $ref: ${ref}`)
  const resolved = resolveLocalRef(spec, target, seen)
  const { $ref: _ref, ...siblings } = value
  return Object.keys(siblings).length > 0 && Predicate.isObject(resolved)
    ? { ...resolved, ...siblings }
    : resolved
}

const parameterSchema = (parameter) => {
  if (parameter.schema !== undefined) return parameter.schema
  const schemas = sortedEntries(parameter.content)
    .map(([, media]) => media?.schema)
    .filter((schema) => schema !== undefined)
  if (schemas.length === 1) return schemas[0]
  if (schemas.length > 1) return { anyOf: schemas }
  return {}
}

const schemaRef = (name) =>
  `#/components/schemas/${encodeURIComponent(JsonPointer.escapeToken(name))}`

// Effect rewrites component pointers to #/$defs/... and extracts root $defs. Qualify local
// pointers first so they cannot accidentally resolve to a component with the same name.
function scopeDefinitions(schema, name) {
  const visit = (node) => {
    if (Array.isArray(node)) return node.map(visit)
    if (!Predicate.isObject(node)) return node
    // A nested resource owns its fragment identifiers.
    if (node !== schema && Predicate.isString(node.$id) && /^[^#]/.test(node.$id)) return node
    const out = mapChildren(node, visit)
    for (const key of ['$ref', '$dynamicRef']) {
      const ref = out[key]
      if (Predicate.isString(ref) && ref.startsWith('#/$defs/')) {
        out[key] = `${schemaRef(name)}${ref.slice(1)}`
      }
    }
    return out
  }
  // This root is about to become a definition in the shared document. Its qualified
  // pointers must resolve against that document, even if it originally had its own ID.
  const { $id, ...scoped } = visit(schema)
  return scoped
}

// Effect only imports primitive literals. A closed tuple also needs minItems because
// prefixItems alone permits every shorter prefix of the literal.
function literalSchema(value) {
  if (Array.isArray(value)) {
    return {
      type: 'array',
      prefixItems: value.map(literalSchema),
      minItems: value.length,
      items: false,
    }
  }
  if (!Predicate.isObject(value)) return { const: value }
  const required = Object.keys(value)
  if (!required.length) return { type: 'object', additionalProperties: false }
  return {
    type: 'object',
    properties: Record.map(value, literalSchema),
    required,
    additionalProperties: false,
  }
}

const SCHEMA_ARRAYS = new Set(['allOf', 'anyOf', 'oneOf', 'prefixItems'])
const SUBSCHEMAS = new Set(['items', 'additionalProperties', 'propertyNames', 'contentSchema'])
const VALIDATION_ONLY = new Set([
  'contains',
  'minContains',
  'maxContains',
  'not',
  'if',
  'then',
  'else',
  'dependentRequired',
  'dependentSchemas',
  'unevaluatedItems',
  'unevaluatedProperties',
])

const isStructuredLiteral = (value) => Array.isArray(value) || Predicate.isObject(value)

function lowerForEffect(schema) {
  if (!Predicate.isObject(schema)) return schema
  // Check before lowering: dropping constraints inside a nonempty "not" could turn it into never.
  const isAlwaysFalseNot =
    schema.not === true || (Predicate.isObject(schema.not) && Object.keys(schema.not).length === 0)
  // Only omit unsupported refinements at schema positions, never in property maps or literals.
  const rest = Record.filter(schema, (_, key) => !VALIDATION_ONLY.has(key))
  if (isAlwaysFalseNot) rest.not = {}

  // Draft-07 uses items for the tuple prefix and additionalItems for its rest schema.
  if (Array.isArray(rest.items) && !Object.hasOwn(rest, 'prefixItems')) {
    rest.prefixItems = rest.items
    if (Object.hasOwn(rest, 'additionalItems')) {
      rest.items = rest.additionalItems
      delete rest.additionalItems
    } else {
      delete rest.items
    }
  }
  const out = Record.map(rest, (value, key) => {
    if (SCHEMA_MAPS.has(key)) return Record.map(value, lowerForEffect)
    if (SCHEMA_ARRAYS.has(key)) return value.map(lowerForEffect)
    if (SUBSCHEMAS.has(key)) return lowerForEffect(value)
    return value
  })
  const constraints = []
  if (isStructuredLiteral(out.const)) {
    constraints.push(literalSchema(out.const))
    delete out.const
  }
  if (out.enum?.some(isStructuredLiteral)) {
    constraints.push({ anyOf: out.enum.map(literalSchema) })
    delete out.enum
  }
  if (!constraints.length) return out
  return wrapSchema(out, (siblings) => {
    if (Object.keys(siblings).length) constraints.unshift(siblings)
    return constraints.length === 1 ? constraints[0] : { allOf: constraints }
  })
}

function convertSchema(schema) {
  // Effect's OpenAPI importer expects an object and would turn false into {}.
  if (typeof schema === 'boolean') return schema
  const doc = JsonSchema.fromSchemaOpenApi3_1(lowerForEffect(schema))
  if (Object.keys(doc.definitions).length === 0) return doc.schema
  return { ...doc.schema, $defs: doc.definitions }
}

/**
 * Generates OpenAPI `.d.ts` declarations (`paths`, `operations`, `components`) in the shape
 * openapi-fetch expects. Effect's `Codegen` renders every schema and allocates every declaration
 * name; inline schemas are named after their operation so adding an endpoint never renames
 * existing types.
 */
export function generateOpenApiTypesSource(openApiSpec) {
  const spec = toOpenApi31(openApiSpec)
  const components = spec.components?.schemas ?? {}
  const resolve = (value) => resolveLocalRef(spec, value)

  // Every component and inline schema becomes a root of one JSON Schema document. Bindings render
  // lazily because the module only allocates names once every inline schema has been collected.
  const roots = Record.map(components, (_, name) => ({ $ref: schemaRef(name) }))
  const definitions = Record.map(components, (schema, name) =>
    schema.$defs ? scopeDefinitions(schema, name) : schema
  )
  const uniqueName = (name) => {
    let unique = name
    let suffix = 2
    while (Object.hasOwn(roots, unique) || Object.hasOwn(definitions, unique)) {
      unique = `${name}${suffix++}`
    }
    return unique
  }

  // A schema with local definitions needs a stable pointer even when it becomes a property
  // of a parameter group. Effect only emits the definitions reached by a reference.
  const inlineSchema = (schema, name) => {
    if (!schema?.$defs) return schema
    const { $defs, ...root } = scopeDefinitions(schema, name)
    definitions[name] = { $defs }
    return root
  }
  let bindings
  const binding = (name) => deferred((render) => render(bindings.get(name)))

  const componentRef = (value, kind) => {
    if (!Predicate.isString(value?.$ref) || Object.keys(value).length !== 1) return
    const tokens = JsonPointer.parseUriFragment(value.$ref)
    if (tokens?.length !== 3 || tokens[0] !== 'components' || tokens[1] !== kind) return
    if (Object.hasOwn(spec.components?.[kind] ?? {}, tokens[2])) return tokens[2]
  }

  const entryType = (kind, value, prefix, build) => {
    const name = componentRef(value, kind)
    return name === undefined
      ? build(resolve(value), prefix)
      : code`components[${literal(kind)}][${literal(name)}]`
  }

  const schemaType = (name, schema) => {
    if (!Predicate.isObject(schema)) return schema === false ? 'never' : 'unknown'
    const component = componentRef(schema, 'schemas')
    if (component !== undefined) return binding(component)
    const unique = uniqueName(name)
    roots[unique] = inlineSchema(schema, unique)
    return binding(unique)
  }

  const contentTypes = (prefix, content) =>
    sortedEntries(content).map(([mediaType, media]) => [
      propertyKey(mediaType),
      schemaType(`${prefix}${identifier(mediaType)}`, media?.schema),
    ])

  const parameterGroups = (prefix, pathParameters, operationParameters = []) => {
    const parameters = new Map()
    for (const parameter of [...pathParameters, ...operationParameters.map(resolve)]) {
      if (parameter?.name && parameter.in) {
        parameters.set(`${parameter.in}:${parameter.name}`, parameter)
      }
    }

    return PARAMETER_LOCATIONS.map((location) => {
      const group = Arr.sortWith(
        [...parameters.values()].filter((parameter) => parameter.in === location),
        (parameter) => parameter.name,
        Order.String
      )
      if (group.length === 0) return [location, 'never', { optional: true }]

      const required = group.filter((p) => p.required || location === 'path').map((p) => p.name)
      const name = `${prefix}${String.capitalize(location)}`
      const properties = group.map((parameter) => {
        const schema = parameterSchema(parameter)
        const key = uniqueName(`${name}${identifier(parameter.name)}`)
        return [parameter.name, inlineSchema(schema, key)]
      })
      const schema = {
        type: 'object',
        properties: Object.fromEntries(properties),
        ...(required.length > 0 ? { required } : {}),
      }
      return [location, schemaType(name, schema), { optional: required.length === 0 }]
    })
  }

  const parameterEntryType = (parameter, prefix) => {
    const schema = parameterSchema(parameter)
    // Keep simple header and parameter values inline. Constraints such as enum and const
    // still need Effect's schema conversion to preserve their narrower types.
    if (
      Object.keys(schema).every((key) =>
        ['type', 'format', 'minimum', 'maximum', 'description'].includes(key)
      )
    ) {
      if (schema.type === 'integer' || schema.type === 'number') return 'number'
      if (schema.type === 'string' || schema.type === 'boolean') return schema.type
    }
    return schemaType(prefix, schema)
  }

  const responseHeaders = (headers, prefix) => [
    ...sortedEntries(headers).map(([name, header]) => {
      const resolved = resolve(header)
      return [
        propertyKey(name),
        entryType('headers', header, `${prefix}Header${identifier(name)}`, parameterEntryType),
        { optional: resolved?.required !== true, deprecated: resolved?.deprecated === true },
      ]
    }),
    ['[name: string]', 'unknown'],
  ]

  const responseType = (response, prefix) => {
    const content = contentTypes(prefix, response.content)
    return [
      ['headers', responseHeaders(response.headers, prefix)],
      content.length > 0 ? ['content', content] : ['content', 'never', { optional: true }],
    ]
  }

  const requestBodyType = (body, prefix) => [['content', contentTypes(prefix, body.content)]]

  const operationType = (operation, prefix, pathParameters) => {
    const parameters = parameterGroups(prefix, pathParameters, operation.parameters)
    const body = operation.requestBody
    const requestBody = body
      ? entryType('requestBodies', body, `${prefix}Request`, requestBodyType)
      : 'never'
    const responses = sortedEntries(operation.responses)
      .filter(([status, response]) => !status.startsWith('x-') && Predicate.isObject(response))
      .map(([status, response]) => [
        // openapi-fetch matches status codes as numeric keys.
        /^\d+$/.test(status) ? status : propertyKey(status),
        entryType('responses', response, `${prefix}${String.capitalize(status)}`, responseType),
      ])
    return [
      ['parameters', parameters],
      ['requestBody', requestBody, { optional: resolve(body)?.required !== true }],
      ['responses', responses],
    ]
  }

  const operations = []
  const operationIds = new Set()
  const pathItemType = (pathItem, path) => {
    const pathParameters = (pathItem.parameters ?? []).map(resolve)
    const methods = HTTP_METHODS.map((method) => {
      const operation = pathItem[method]
      if (!Predicate.isObject(operation)) return [method, 'never', { optional: true }]

      const { operationId, deprecated } = operation
      const prefix = identifier(operationId || `${method} ${path}`)
      const type = operationType(operation, prefix, pathParameters)
      const options = { deprecated: deprecated === true }
      if (!operationId || operationIds.has(operationId)) return [method, type, options]

      operationIds.add(operationId)
      operations.push([propertyKey(operationId), type, options])
      return [method, code`operations[${literal(operationId)}]`, options]
    })

    return [['parameters', parameterGroups(identifier(path), pathParameters)], ...methods]
  }

  const pathItems = (items, include = () => true) =>
    sortedEntries(items)
      .filter(([name, item]) => include(name) && Predicate.isObject(item))
      .map(([name, item]) => [propertyKey(name), entryType('pathItems', item, name, pathItemType)])
  const paths = pathItems(spec.paths, (name) => !name.startsWith('x-'))
  const webhooks = pathItems(spec.webhooks)

  // Collect inline schemas from reusable components before Codegen allocates names.
  const componentMap = (kind, build) => {
    const entries = sortedEntries(spec.components?.[kind]).map(([name, value]) => [
      propertyKey(name),
      kind === 'schemas' ? binding(name) : build(resolve(value), identifier(name)),
    ])
    return [kind, entries.length ? entries : 'never']
  }
  const componentTypes = [
    componentMap('schemas'),
    componentMap('responses', responseType),
    componentMap('parameters', parameterEntryType),
    componentMap('requestBodies', requestBodyType),
    componentMap('headers', parameterEntryType),
    componentMap('pathItems', pathItemType),
  ]

  const module = new Codegen.Module([
    'paths',
    'webhooks',
    'components',
    '$defs',
    'operations',
    'Record',
    'globalThis',
  ])
  const names = Object.keys(roots)
  if (names.length > 0) {
    const schemas = SchemaRepresentation.fromJsonSchemaMultiDocument(
      {
        dialect: 'draft-2020-12',
        schemas: names.map((name) => convertSchema(roots[name])),
        definitions: Record.map(definitions, convertSchema),
      },
      // Types never enforce patterns, so they are not compiled.
      { patterns: 'ignore', closeObjects: true }
    )
    const { representations, references } = withoutJson(
      SchemaRepresentation.toRepresentations(schemas.map((schema) => schema.ast))
    )
    bindings = module.addSchemas(
      Object.fromEntries(names.map((name, index) => [name, representations[index]])),
      { references, typeOnly: true }
    )
  }

  module.add(code`export interface paths ${object(paths)}

${webhooks.length ? code`export interface webhooks ${object(webhooks)}` : 'export type webhooks = Record<string, never>'}

export interface components ${object(componentTypes)}

export type $defs = Record<string, never>

export interface operations ${object(operations)}
`)

  return `/**
 * This file was auto-generated from the OpenAPI specification by Effect Codegen.
 * Do not make direct changes to the file.
 */

${module.print()}`
}
