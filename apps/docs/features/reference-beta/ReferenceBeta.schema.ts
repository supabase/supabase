import { z } from 'zod/v4'

/**
 * Schema for reference-beta content.
 *
 * Libraries publish one Markdown file per definition (YAML frontmatter, with
 * optional free-form notes in the body). This file is the single source of
 * truth for that format: the docs app validates with it at fetch time and at
 * render time, and `content/reference-beta/definition.schema.json` is generated
 * from it so library repos can check their own output without depending on
 * this app. Regenerate the JSON with `pnpm run reference-beta:schema`.
 *
 * A schema given an `id` (`.meta({ id })`) is published once under `$defs` and
 * referenced everywhere it is used. Give an id to anything big that appears
 * more than once, so the JSON Schema stays short.
 */

/** Where a field is passed or what it is: an input of a call, or a member of a type. */
export const FIELD_LOCATIONS = [
  'argument',
  'positional',
  'flag',
  'path',
  'query',
  'header',
  'body',
  'property',
  'case',
] as const

/** How a call input is matched to its value: by position, by name, or either. */
export const PASSING_STYLES = ['positional', 'named', 'positional_or_named'] as const

export const DEFINITION_KINDS = [
  'method',
  'function',
  'class',
  'interface',
  'enum',
  'extension',
  'type',
  'constant',
  'command',
  'endpoint',
] as const

export const STABILITY_LEVELS = ['stable', 'beta', 'experimental'] as const

/**
 * Labels a definition page shows next to a definition, member or parameter. A
 * library's index can list some in `hidden_labels` to leave them out.
 */
export const LABELS = [
  'required',
  'optional',
  'nullable',
  'deprecated',
  'beta',
  'experimental',
  'static',
  'inherited',
  'abstract',
  'async',
  'readonly',
  'extension',
] as const

/**
 * Descriptions end up in the published JSON Schema, which library authors read
 * (and editors show). Say what a field is for, and when it only applies to one
 * kind of interface, say so: "Libraries only.", "CLI only." or "API only.".
 */
const markdown = (purpose: string) => `${purpose} Markdown syntax is supported.`

/**
 * An input of a call (an argument, a flag, a path, query, header or body
 * field), a member of a type (a property), or an enum case. One shape for all
 * three: `location` says which, and the description of each field says where
 * it applies.
 */
export interface Field {
  name: string
  location?: (typeof FIELD_LOCATIONS)[number]
  passing?: (typeof PASSING_STYLES)[number]
  label?: string
  type?: string
  nullable?: boolean
  required: boolean
  description?: string
  default?: unknown
  allowed_values?: (string | number | boolean)[]
  value?: string | number | boolean
  short?: string
  env?: string
  variadic?: boolean
  deprecated?: boolean
  replaced_by?: string
  static?: boolean
  inherited?: boolean
  inherited_from?: string
  abstract?: boolean
  extension?: boolean
  readonly?: boolean
  platforms?: string[]
  children?: Field[]
}

/** Labels a field or a method can carry. Libraries only. */
const memberFlags = {
  static: z
    .boolean()
    .optional()
    .describe(
      'Whether it belongs to the type itself and not to an instance: a `static` member, a Kotlin companion member, a Python `classmethod` or `staticmethod`. Shown as a label. Libraries only.'
    ),
  inherited: z
    .boolean()
    .optional()
    .describe(
      'Whether it is declared on a parent type and not on this one. Shown as a label. Name the parent in `inherited_from`. Libraries only.'
    ),
  inherited_from: z
    .string()
    .optional()
    .describe(
      'Name of the type that declares an inherited member, e.g. `BaseClient`. Libraries only.'
    ),
  abstract: z
    .boolean()
    .optional()
    .describe(
      'Whether a subclass or a conforming type must implement it. Shown as a label. Libraries only.'
    ),
  extension: z
    .boolean()
    .optional()
    .describe(
      'Whether it is added from outside the type, e.g. by a Swift, Kotlin, C# or Dart extension. Shown as a label. Libraries only.'
    ),
}

const platforms = z
  .array(z.string())
  .optional()
  .describe(
    'Platforms or targets it is available on, e.g. `iOS`, `JVM`, `net8.0`. Listed on the page. Libraries only.'
  )

const fieldSchema = z
  .strictObject({
    name: z
      .string()
      .describe(
        'Name as written: an argument, field or property name, an enum case, a flag with its dashes (`--force`), or a header name.'
      ),
    location: z
      .enum(FIELD_LOCATIONS)
      .optional()
      .describe(
        'Where the value is passed, or what the member is, which also decides the section it is listed in. ' +
          '`argument`: argument of a function or constructor (libraries). ' +
          '`property`: a field or property of a type (libraries). ' +
          '`case`: one value of an enum, a literal union or a set of typed constants (libraries). ' +
          '`positional`: command argument given by position (CLI). ' +
          '`flag`: command option such as `--force` (CLI). ' +
          '`path`: segment of the URL path (API). ' +
          '`query`: URL query string parameter (API). ' +
          '`header`: HTTP request header (API). ' +
          '`body`: field of the request body (API).'
      ),
    passing: z
      .enum(PASSING_STYLES)
      .optional()
      .describe(
        'How the caller matches a value to a parameter, for languages that give a choice. ' +
          '`positional`: by position only (Python positional-only, Dart positional). ' +
          '`named`: by name only (Python keyword-only, Dart named). ' +
          '`positional_or_named`: either (the usual case in Python, and Kotlin). ' +
          'Combine with `variadic` for `*args` (`positional`) and `**kwargs` (`named`). Libraries only.'
      ),
    label: z
      .string()
      .optional()
      .describe(
        'Name the caller writes at the call site when it differs from the parameter name, e.g. a Swift argument label. Use `_` when the call site has none. Libraries only.'
      ),
    type: z
      .string()
      .optional()
      .describe('Type as written in the language or in the CLI help, e.g. `string` or `boolean`.'),
    nullable: z
      .boolean()
      .optional()
      .describe(
        'Whether the value can be null (`null`, `None`, `nil`), which is not the same as optional: a required value can be nullable. Shown as a label.'
      ),
    required: z
      .boolean()
      .default(false)
      .describe(
        'Whether a value must be provided: by the caller of a parameter, or when the type is constructed for a property that has no optional marker or default. Independent of `nullable`. Shown as a `required` or `optional` label; not used for cases. Defaults to `false`.'
      ),
    description: z
      .string()
      .optional()
      .describe(markdown('What the parameter, property or case is for and how to use it.')),
    default: z
      .unknown()
      .optional()
      .describe(
        'Value used when none is provided. Any type; shown as written. A TSDoc `@default` goes here, not in `description`.'
      ),
    allowed_values: z
      .array(z.union([z.string(), z.number(), z.boolean()]))
      .optional()
      .describe('The only values accepted, when the parameter or property is an enumeration.'),
    value: z
      .union([z.string(), z.number(), z.boolean()])
      .optional()
      .describe('Raw value of an enum case, e.g. `"auto"` or `3`. Cases only.'),
    short: z.string().optional().describe('Short form of a flag, e.g. `-i`. CLI only.'),
    env: z
      .string()
      .optional()
      .describe(
        'Environment variable that sets the same value, e.g. `SUPABASE_WORKDIR`. CLI only.'
      ),
    variadic: z
      .boolean()
      .optional()
      .describe(
        'Whether the parameter takes any number of values, e.g. a rest argument or a repeated positional argument. Libraries and CLI.'
      ),
    deprecated: z
      .boolean()
      .optional()
      .describe(
        'Whether it is deprecated and will be removed. Shown as a label. Name its replacement in `replaced_by`.'
      ),
    replaced_by: z
      .string()
      .optional()
      .describe('Name of the field that replaces this deprecated one.'),
    ...memberFlags,
    readonly: z
      .boolean()
      .optional()
      .describe(
        'Whether a property can not be reassigned once set: TypeScript `readonly`, Swift `let`, Kotlin `val`. Shown as a label. Libraries only.'
      ),
    platforms,
    // Annotated because a schema can't infer a type that refers to itself.
    get children(): z.ZodOptional<z.ZodArray<z.ZodType<Field>>> {
      return z
        .array(fieldSchema)
        .optional()
        .describe(
          'Fields of an object-like value, or the associated values of an enum case, fully inlined so a reader needs no other page. Same shape as this one, and can nest further.'
        )
    },
  })
  .meta({ id: 'Field' })

const parameters = z
  .array(fieldSchema)
  .default([])
  .describe(
    'Inputs: the arguments of a method or function, the constructor arguments of a class (libraries), the positional arguments and flags of a command (CLI), or the path, query, header and body parameters of an endpoint (API).'
  )
  .meta({ id: 'Parameters' })

const returns = z
  .strictObject({
    type: z
      .string()
      .describe('Return type as written in the language, e.g. `Promise<AuthResponse>`.'),
    description: z
      .string()
      .optional()
      .describe(markdown('What the returned value contains and when it is what.')),
    children: z
      .array(fieldSchema)
      .optional()
      .describe(
        'Fields of the returned object, fully inlined so a reader needs no other page: expand the value the caller receives, not the wrapper around it (`Promise<AuthResponse>` lists the fields of `AuthResponse`). Same shape as the children of a parameter; set `required: true` on the fields that are always present. Leave it out when the value is not an object.'
      ),
  })
  .optional()
  .describe('What a method or function returns, listed under "Returns". Libraries only.')
  .meta({ id: 'Returns' })

const throws = z
  .array(
    z
      .strictObject({
        type: z
          .string()
          .optional()
          .describe(
            'Error type or class, e.g. `EnvError`. Omit it when the source only gives a description.'
          ),
        description: z
          .string()
          .optional()
          .describe(markdown('When the error is raised and what causes it.')),
      })
      .refine((entry) => entry.type || entry.description, 'Give a type, a description, or both')
      // The same rule for validators that only read the JSON Schema.
      .meta({ anyOf: [{ required: ['type'] }, { required: ['description'] }] })
  )
  .default([])
  .describe(
    'Errors it can raise, listed under "Throws". Each entry needs a type, a description, or both. Libraries only.'
  )
  .meta({ id: 'Throws' })

const examples = z
  .array(
    z.strictObject({
      id: z
        .string()
        .describe(
          'Stable identifier, unique within the definition. Used as the anchor of its heading.'
        ),
      title: z
        .string()
        .describe('Heading of the example, e.g. `Sign up with an email and password`.'),
      description: z
        .string()
        .optional()
        .describe(
          markdown('What the example demonstrates, shown between its heading and its code.')
        ),
      lang: z
        .string()
        .default('plaintext')
        .describe('Language of the code, used for syntax highlighting, e.g. `ts`, `sh` or `http`.'),
      code: z.string().describe('Source of the example, without the surrounding Markdown fences.'),
      response: z
        .string()
        .optional()
        .describe('Sample output of running the example, e.g. the JSON a call returns.'),
    })
  )
  .default([])
  .describe('Code examples, shown at the end of the page in the order given.')
  .meta({ id: 'Examples' })

const typeParams = z
  .array(
    z.union([
      z.string(),
      z.strictObject({
        name: z.string().describe('Name of the type parameter, e.g. `T`.'),
        constraint: z
          .string()
          .optional()
          .describe(
            'Bound the argument must satisfy, e.g. `Record<string, unknown>` or `Equatable`.'
          ),
        default: z.string().optional().describe('Type used when the caller names none.'),
      }),
    ])
  )
  .optional()
  .describe(
    'Generic type parameters, listed on the page. A plain name (`T`) or an object with a constraint and a default. Libraries only, for languages with generics.'
  )
  .meta({ id: 'TypeParams' })

/**
 * What a callable has, whether it is a definition of its own (`method`,
 * `function`, a CLI command) or one of the `methods` listed inside another
 * definition. Reused by both, so a method reads the same wherever it is.
 */
const callableHead = {
  title: z
    .string()
    .describe(
      'Display name, used as the page title, in the breadcrumb and in the sidebar. Use the bare name, without parentheses for functions: `signUp`, `db push`.'
    ),
  symbol: z
    .string()
    .optional()
    .describe(
      'Fully qualified name or invocation, e.g. `supabase.auth.signUp` or `supabase db push`. Shown under the summary when it differs from the title. Libraries and CLI.'
    ),
  summary: z
    .string()
    .describe(
      'One line saying what it does. Used as the subtitle of its page and in lists of definitions.'
    ),
  description: z
    .string()
    .optional()
    .describe(
      markdown('Full explanation of what it does and when to use it, shown below the page header.')
    ),
}

const callableBody = {
  signature: z
    .string()
    .optional()
    .describe(
      'The declaration as written in the language, shown as a code block. Libraries only: methods, functions, classes, interfaces, enums, types and constants.'
    ),
  type_params: typeParams,
  stability: z
    .enum(STABILITY_LEVELS)
    .default('stable')
    .describe(
      'How much it can be relied on. ' +
        '`stable`: safe to depend on; this is the default and shows no label. ' +
        '`beta`: usable, but may change before it is stable. ' +
        '`experimental`: may change or be removed without notice. ' +
        'Any other value than `stable` is shown as a label.'
    ),
  deprecated: z
    .boolean()
    .default(false)
    .describe(
      'Whether it is deprecated and will be removed. Shown as a label. Put the notice and the replacement in the description, or in the Markdown body of a definition file.'
    ),
  since: z.string().optional().describe('Version in which it was introduced, e.g. `2.4.0`.'),
  requires: z
    .array(z.string())
    .optional()
    .describe(
      'What the caller needs in place before using it, e.g. an enabled feature or a linked project. One entry per requirement, listed under "Requirements".'
    ),
  platforms,
  ...memberFlags,
  async: z
    .boolean()
    .optional()
    .describe(
      'Whether the caller must await the result: declared with a keyword (Swift, Kotlin, Python) or by returning an awaitable type (a TypeScript `Promise`, a Dart `Future`, a C# `Task`). Omit it for languages without the concept, and when unsure. Shown as a label. Libraries only.'
    ),
  parameters,
  returns,
  throws,
  examples,
}

/**
 * A method listed inside a class, interface, enum or extension. Same fields as
 * a method definition, minus what it takes from the type that holds it.
 */
const methodSchema = z.strictObject({
  id: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens')
    .optional()
    .describe(
      'Identifier, unique within the type, used as the anchor of the method on the page. Lowercase letters, numbers and hyphens. Defaults to a slug of the title. Give overloads distinct ids.'
    ),
  ...callableHead,
  ...callableBody,
})

export const definitionFrontmatterSchema = z
  .strictObject({
    id: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens')
      .describe(
        'Stable identifier, unique within the library and shared across language versions. Lowercase letters, numbers and hyphens. Must match the file name without `.md`.'
      ),
    kind: z
      .enum(DEFINITION_KINDS)
      .describe(
        'What the definition is, which decides the fields that apply and how the page is laid out. ' +
          '`method`: a function that belongs to a type (libraries). ' +
          '`function`: a free function, not attached to a type (libraries). ' +
          '`class`: a class or a struct with behavior, including error types; list its methods in `methods` (libraries). ' +
          '`interface`: a contract a caller implements, such as an interface, protocol, trait or mixin (libraries). ' +
          '`enum`: a closed set of values; list the cases in `properties` with `location: case` (libraries). ' +
          '`extension`: a block that adds members to an existing type from outside it; name that type in `receiver` (libraries). ' +
          '`type`: a type alias, a bag of values such as a record, struct or options object, a union, or a function type (libraries). ' +
          '`constant`: an exported constant, such as an error code or a config map (libraries). ' +
          '`command`: one CLI command (CLI). ' +
          '`endpoint`: one HTTP operation (API).'
      ),
    category: z
      .string()
      .default('general')
      .describe(
        'Group the definition belongs to in the sidebar, e.g. `Database`. Labels with a capital letter or a space are shown as written; an all-lowercase value is capitalized and its hyphens become spaces. Defaults to `general`.'
      ),
    subcategory: z
      .string()
      .optional()
      .describe(
        'Sub-group of the category in the sidebar, e.g. `Filters`. Only definitions with the same category and subcategory share a group. Set `category` too.'
      ),
    ...callableHead,
    construct: z
      .string()
      .optional()
      .describe(
        "The language's own word for the construct, when `kind` is broader: `data class`, `actor`, `record`, `dataclass`, `sealed class`, `protocol`. Shown next to the title. Libraries only."
      ),
    artifact: z
      .string()
      .optional()
      .describe(
        'The unit a user installs: a package (JS, Swift, Dart, C#) or a module (Go, Kotlin), e.g. `@supabase/auth-js`. Shown on the page, and not used for grouping. Libraries only.'
      ),
    namespace: z
      .string()
      .optional()
      .describe(
        'The unit a user imports from: a module (JS, Swift, Python), a package (Go, Kotlin), a library (Dart) or a namespace (C#), e.g. `supabase_auth.types`. Shown on the page, and not used for grouping. Libraries only.'
      ),
    exported_from: z
      .array(z.string())
      .optional()
      .describe(
        'Other places the symbol can be imported from, when it is re-exported, e.g. `@supabase/supabase-js`. Document a symbol once, where it is declared. Libraries only.'
      ),
    receiver: z
      .string()
      .optional()
      .describe(
        'The type a function, method or extension is attached to: a Go receiver, the type a Swift or Kotlin extension adds to. Shown on the page. Libraries only.'
      ),
    ...callableBody,
    usage: z
      .string()
      .optional()
      .describe(
        'The usage line of the command, e.g. `supabase db push [flags]`. Shown as a code block. CLI only.'
      ),
    http: z
      .strictObject({
        method: z.string().describe('HTTP method, e.g. `GET` or `POST`.'),
        path: z
          .string()
          .describe('Request path including its path parameters, e.g. `/v1/projects/{ref}`.'),
      })
      .optional()
      .describe('HTTP method and path of the operation, shown at the top of the page. API only.'),
    inherits_flags: z
      .string()
      .optional()
      .describe(
        'Name of a shared flag group the command also accepts, e.g. the global flags. CLI only.'
      ),
    auth: z
      .strictObject({
        scopes: z
          .array(z.string())
          .default([])
          .describe('OAuth scopes that grant access to the operation.'),
        permissions: z
          .array(z.string())
          .default([])
          .describe('Token permissions required to call the operation.'),
      })
      .optional()
      .describe(
        'Authorization needed to call the operation, listed under "Authorization". API only.'
      ),
    properties: z
      .array(fieldSchema)
      .default([])
      .describe(
        'Members of a class, interface, type or constant (`location: property`) and the cases of an enum (`location: case`). Libraries only.'
      ),
    responses: z
      .array(
        z.strictObject({
          status: z.number().int().describe('HTTP status code, e.g. `200`.'),
          description: z
            .string()
            .optional()
            .describe(markdown('When the operation returns this status and what it means.')),
          schema: z
            .unknown()
            .optional()
            .describe(
              'Schema of the response body, fully inlined: no references to other schemas.'
            ),
        })
      )
      .optional()
      .describe('Responses the operation can return, one per status code. API only.'),
    methods: z
      .array(methodSchema)
      .default([])
      .describe(
        'Methods of a class, interface, enum or extension, listed on its page. Each one has the fields of a `method` definition, without `kind`, `category` and `subcategory`. Use it so a type is one file; use separate `method` definitions when your docs have one page per method. Libraries only.'
      ),
  })
  .describe(
    'Frontmatter of one reference definition file, `definitions/<id>.md`. The Markdown body below it holds optional notes.'
  )

/**
 * Frontmatter of a library's (or library version's) `index.md`. The Markdown
 * body is the introduction; definitions are listed under it.
 */
export const libraryIndexFrontmatterSchema = z
  .strictObject({
    title: z
      .string()
      .describe('Name of the library, used as the page heading and in the breadcrumb.'),
    package: z
      .string()
      .optional()
      .describe(
        'Package or binary name shown under the title, e.g. `@supabase/server` or `supabase`.'
      ),
    repo: z
      .string()
      .url()
      .optional()
      .describe('URL of the source repository, linked from the package name.'),
    icon: z
      .string()
      .optional()
      .describe('Id of the icon shown next to the title, e.g. `reference-javascript`.'),
    version: z
      .string()
      .optional()
      .describe('Version of the library these pages document, e.g. `2.0.0`.'),
    description: z
      .string()
      .optional()
      .describe('One-sentence summary of the library, shown under the title.'),
    category_order: z
      .array(z.string())
      .optional()
      .describe(
        'Categories in the order the sidebar lists them, spelled as in the definitions. Categories not listed follow alphabetically.'
      ),
    code_lang: z
      .string()
      .optional()
      .describe(
        'Language of the signatures, used for syntax highlighting, e.g. `ts`. Libraries only.'
      ),
    hidden_labels: z
      .array(z.enum(LABELS))
      .optional()
      .describe(
        'Labels to leave out of the definition pages, e.g. `optional` for a CLI where almost every flag is. ' +
          '`required`, `optional` and `nullable`: whether a parameter or property must be provided, and whether it can be null. ' +
          '`deprecated`: a deprecated definition, member or parameter. ' +
          '`beta` and `experimental`: the stability of a definition. ' +
          '`static`, `inherited`, `abstract`, `async`, `readonly` and `extension`: what kind of member or method it is.'
      ),
    type_links: z
      .record(z.string(), z.object({ href: z.string().url(), summary: z.string() }))
      .optional()
      .describe(
        'Types that come from outside the library, keyed by the type name as written in the definitions, e.g. `Request: { href: https://developer.mozilla.org/en-US/docs/Web/API/Request, summary: An HTTP request from the Fetch API. }`. The type name opens a card with the summary and the link. A definition with the same name shows its own summary and page instead.'
      ),
    type_summaries: z
      .record(z.string(), z.string())
      .optional()
      .describe(
        'Plain-language readings of types that are slow to read, keyed by the type exactly as written in the definitions, e.g. `string | string[]: one or more strings`. Wrap type names in backticks so they link to their page. Every field and return of that type shows the reading in place of the type, with the exact type on hover.'
      ),
  })
  .describe(
    "Frontmatter of a library's `index.md`. The Markdown body below it is the introduction, followed by the list of definitions."
  )

export type DefinitionFrontmatter = z.output<typeof definitionFrontmatterSchema>
export type LibraryIndexFrontmatter = z.output<typeof libraryIndexFrontmatterSchema>
export type Method = z.output<typeof methodSchema>
