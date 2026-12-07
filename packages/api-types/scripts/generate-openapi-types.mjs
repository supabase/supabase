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
const COMPONENT_KINDS = ['responses', 'parameters', 'requestBodies', 'headers', 'pathItems']
const UNKNOWN = { _tag: 'Unknown', checks: [] }

const sortedEntries = (record = {}) =>
  Arr.sortWith(Object.entries(record), ([key]) => key, Order.String)

// Renders [key, type] entries as an object type; nested entry arrays become nested object types.
// An optional third element marks the member optional (`?`) or deprecated.
const object = (entries) =>
  code`{\n${join(
    entries.map(
      ([key, type, { optional, deprecated } = {}]) =>
        code`${deprecated ? docComment('@deprecated') : ''}${key}${optional ? '?' : ''}: ${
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
// Keyed by names rather than keywords, so their keys are kept and only their values converted.
const NAMED_MAPS = new Set([
  'properties',
  'patternProperties',
  'dependentSchemas',
  '$defs',
  'definitions',
  'schemas',
  'parameters',
  'requestBodies',
  'responses',
  'headers',
  'pathItems',
])
// Hold JSON literal values rather than schemas, so their contents must not be rewritten.
const LITERAL_KEYS = new Set(['const', 'enum', 'default'])
const EXCLUSIVE_BOUNDS = [
  ['minimum', 'exclusiveMinimum'],
  ['maximum', 'exclusiveMaximum'],
]

// Adds `null` to a schema the way OpenAPI 3.0's `nullable: true` intends.
function withNull(schema) {
  const { type, anyOf, oneOf, allOf, $ref, enum: values } = schema
  // An enum rejects `null` unless it lists it, whatever `type` allows.
  if (values && !values.includes(null)) return withNull({ ...schema, enum: [...values, null] })
  if (Predicate.isString(type)) return { ...schema, type: [type, 'null'] }
  if (Array.isArray(type))
    return type.includes('null') ? schema : { ...schema, type: [...type, 'null'] }
  if (anyOf) return { ...schema, anyOf: [...anyOf, NULL_SCHEMA] }
  if (oneOf) return { ...schema, oneOf: [...oneOf, NULL_SCHEMA] }
  if (allOf?.length)
    return {
      ...Record.remove(schema, 'allOf'),
      anyOf: [allOf.length === 1 ? allOf[0] : { allOf }, NULL_SCHEMA],
    }
  if ($ref) return { ...Record.remove(schema, '$ref'), anyOf: [{ $ref }, NULL_SCHEMA] }
  if ('const' in schema)
    return { ...Record.remove(schema, 'const'), anyOf: [{ const: schema.const }, NULL_SCHEMA] }
  if (schema.properties) return { ...schema, type: ['object', 'null'] }
  if (schema.items) return { ...schema, type: ['array', 'null'] }
  return schema
}

// Supabase's specs declare OpenAPI 3.0 but already use Draft 2020-12 keywords (`const`,
// `propertyNames`, `$defs`), which Effect's 3.0 converter rejects. Lift the 3.0-only keywords
// (`nullable`, boolean exclusive bounds, `example`) so the spec can be read as OpenAPI 3.1.
// Examples are dropped because type-only output never uses them.
export function toOpenApi31(node) {
  if (Array.isArray(node)) return node.map(toOpenApi31)
  if (!Predicate.isObject(node)) return node

  const { nullable, example: _example, examples: _examples, ...rest } = node
  const out = Object.fromEntries(
    Object.entries(rest).map(([key, value]) => [
      key,
      LITERAL_KEYS.has(key)
        ? value
        : NAMED_MAPS.has(key) && Predicate.isObject(value) && !Array.isArray(value)
          ? Record.map(value, toOpenApi31)
          : toOpenApi31(value),
    ])
  )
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
  const tokens = Predicate.isString(ref) ? JsonPointer.parseUriFragment(ref) : undefined
  if (!tokens) return value
  if (seen.has(ref)) throw new Error(`Circular local $ref detected: ${ref}`)
  seen.add(ref)
  const target = tokens.reduce((node, token) => node?.[token], spec)
  return target === undefined ? value : resolveLocalRef(spec, target, seen)
}

const parameterSchema = (parameter) => {
  if (parameter.schema) return parameter.schema
  const schemas = sortedEntries(parameter.content)
    .map(([, media]) => media?.schema)
    .filter(Boolean)
  if (schemas.length === 1) return schemas[0]
  if (schemas.length > 1) return { anyOf: schemas }
  return {}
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
  const roots = Record.map(components, (_, name) => ({ $ref: `#/components/schemas/${name}` }))
  let bindings
  const binding = (name) => deferred((render) => render(bindings.get(name)))

  const componentRef = (schema) => {
    if (Object.keys(schema).length !== 1 || !Predicate.isString(schema.$ref)) return undefined
    const [root, kind, name, ...rest] = JsonPointer.parseUriFragment(schema.$ref) ?? []
    const isComponent = root === 'components' && kind === 'schemas' && rest.length === 0
    return isComponent && Object.hasOwn(components, name) ? name : undefined
  }

  const schemaType = (name, schema) => {
    if (!schema) return 'unknown'
    const component = componentRef(schema)
    if (component) return binding(component)
    let unique = name
    for (let suffix = 2; Object.hasOwn(roots, unique); suffix++) unique = `${name}${suffix}`
    roots[unique] = schema
    return binding(unique)
  }

  const contentTypes = (prefix, content) =>
    sortedEntries(content).map(([mediaType, media]) => [
      propertyKey(mediaType),
      schemaType(`${prefix}${identifier(mediaType)}`, media?.schema),
    ])

  const operationType = (operation, prefix, pathParameters) => {
    const parameters = new Map()
    for (const parameter of [...pathParameters, ...(operation.parameters ?? []).map(resolve)]) {
      if (parameter?.name && parameter.in) {
        parameters.set(`${parameter.in}:${parameter.name}`, parameter)
      }
    }

    const parameterTypes = PARAMETER_LOCATIONS.map((location) => {
      const group = Arr.sortWith(
        [...parameters.values()].filter((parameter) => parameter.in === location),
        (parameter) => parameter.name,
        Order.String
      )
      if (group.length === 0) return [location, 'never', { optional: true }]

      const required = group.filter((p) => p.required || location === 'path').map((p) => p.name)
      const schema = {
        type: 'object',
        properties: Object.fromEntries(group.map((p) => [p.name, parameterSchema(p)])),
        ...(required.length > 0 ? { required } : {}),
      }
      const name = `${prefix}${String.capitalize(location)}`
      return [location, schemaType(name, schema), { optional: required.length === 0 }]
    })

    const requestBody = resolve(operation.requestBody)
    const requestBodyContent = contentTypes(`${prefix}Request`, requestBody?.content)
    const requestBodyType =
      requestBodyContent.length > 0
        ? [
            'requestBody',
            [['content', requestBodyContent]],
            { optional: requestBody.required !== true },
          ]
        : ['requestBody', 'never', { optional: true }]

    const responseTypes = sortedEntries(operation.responses).map(([status, response]) => {
      const content = contentTypes(
        `${prefix}${String.capitalize(status)}`,
        resolve(response)?.content
      )
      return [
        // openapi-fetch matches status codes as numeric keys.
        /^\d+$/.test(status) ? status : propertyKey(status),
        [
          ['headers', [['[name: string]', 'unknown']]],
          content.length > 0 ? ['content', content] : ['content', 'never', { optional: true }],
        ],
      ]
    })

    return [['parameters', parameterTypes], requestBodyType, ['responses', responseTypes]]
  }

  const paths = []
  const operations = []
  const operationIds = new Set()
  for (const [path, rawPathItem] of sortedEntries(spec.paths)) {
    const pathItem = resolve(rawPathItem)
    if (!Predicate.isObject(pathItem)) continue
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

    const pathParameterTypes = PARAMETER_LOCATIONS.map((location) => [
      location,
      'never',
      { optional: true },
    ])
    paths.push([propertyKey(path), [['parameters', pathParameterTypes], ...methods]])
  }

  const module = new Codegen.Module(['paths', 'webhooks', 'components', '$defs', 'operations'])
  const names = Object.keys(roots)
  if (names.length > 0) {
    const definitions = Record.map(
      components,
      (schema) => JsonSchema.fromSchemaOpenApi3_1(schema).schema
    )
    const schemas = SchemaRepresentation.fromJsonSchemaMultiDocument(
      {
        dialect: 'draft-2020-12',
        schemas: names.map((name) => JsonSchema.fromSchemaOpenApi3_1(roots[name]).schema),
        definitions,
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

  const componentTypes = [
    [
      'schemas',
      Object.keys(components)
        .sort()
        .map((name) => [propertyKey(name), binding(name)]),
    ],
    ...COMPONENT_KINDS.map((kind) => [kind, 'never']),
  ]
  module.add(code`export interface paths ${object(paths)}

export type webhooks = Record<string, never>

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
