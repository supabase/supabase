import { z } from 'zod'

// Narrow Zod's `_input` from `unknown` (widened by `z.preprocess` / `.catch()`) to `T | undefined`
// so raw `z.object({ ... })` works directly as a Standard Schema `validateSearch` without
// breaking `<Link>` (fields stay optional, clearing with `undefined` compiles, wrong types error)
// and without triggering TS 7's `ValidatorAdapter` inference collapse on `stripSearchParams`.
type SearchField<TOutput, TInput = TOutput> = z.ZodType<TOutput, z.ZodTypeDef, TInput | undefined>

function narrowField<TOutput, TInput = TOutput>(
  schema: z.ZodType<TOutput, z.ZodTypeDef, unknown>
): SearchField<TOutput, TInput> {
  return schema as unknown as SearchField<TOutput, TInput>
}

function firstParam(value: unknown): unknown {
  return Array.isArray(value) ? value[0] : value
}

export function searchString(): SearchField<string | undefined, string>
export function searchString(defaultValue: string): SearchField<string>
export function searchString(
  defaultValue?: string
): SearchField<string> | SearchField<string | undefined, string> {
  const base = z.preprocess((val) => {
    const unwrapped = firstParam(val)
    return typeof unwrapped === 'string' ? unwrapped : undefined
  }, z.string())

  return defaultValue === undefined
    ? narrowField<string | undefined, string>(base.optional().catch(undefined))
    : narrowField<string>(base.catch(defaultValue))
}

/** @internal Temporarily test-only until #54860. */
export function searchBoolean(): SearchField<boolean | undefined, boolean>
export function searchBoolean(defaultValue: boolean): SearchField<boolean>
export function searchBoolean(
  defaultValue?: boolean
): SearchField<boolean> | SearchField<boolean | undefined, boolean> {
  // Never use `z.coerce.boolean()` — `Boolean('false') === true`.
  const base = z.preprocess((val) => {
    const unwrapped = firstParam(val)
    if (unwrapped === true || unwrapped === 'true') return true
    if (unwrapped === false || unwrapped === 'false') return false
    return undefined
  }, z.boolean())

  return defaultValue === undefined
    ? narrowField<boolean | undefined, boolean>(base.optional().catch(undefined))
    : narrowField<boolean>(base.catch(defaultValue))
}

/** @internal Temporarily test-only until #54862. */
export function searchInt(
  defaultValue?: undefined,
  options?: { min?: number; max?: number }
): SearchField<number | undefined, number>
export function searchInt(
  defaultValue: number,
  options?: { min?: number; max?: number }
): SearchField<number>
export function searchInt(
  defaultValue?: number,
  options?: { min?: number; max?: number }
): SearchField<number> | SearchField<number | undefined, number> {
  let schema = z.number().int()
  if (options?.min !== undefined) schema = schema.min(options.min)
  if (options?.max !== undefined) schema = schema.max(options.max)

  const base = z.preprocess((val) => {
    const unwrapped = firstParam(val)
    if (typeof unwrapped === 'number') return Number.isFinite(unwrapped) ? unwrapped : undefined
    if (typeof unwrapped === 'string' && unwrapped.trim() !== '') {
      const parsed = Number(unwrapped)
      return Number.isFinite(parsed) ? parsed : undefined
    }
    return undefined
  }, schema)

  return defaultValue === undefined
    ? narrowField<number | undefined, number>(base.optional().catch(undefined))
    : narrowField<number>(base.catch(defaultValue))
}

/** @internal Temporarily test-only until #54860. */
export function searchEnum<const TValues extends readonly [string, ...string[]]>(
  values: TValues
): SearchField<TValues[number] | undefined, TValues[number]>
export function searchEnum<const TValues extends readonly [string, ...string[]]>(
  values: TValues,
  defaultValue: TValues[number]
): SearchField<TValues[number]>
export function searchEnum<const TValues extends readonly [string, ...string[]]>(
  values: TValues,
  defaultValue?: TValues[number]
): SearchField<TValues[number]> | SearchField<TValues[number] | undefined, TValues[number]> {
  const base = z.preprocess(firstParam, z.enum(values))
  return defaultValue === undefined
    ? narrowField<TValues[number] | undefined, TValues[number]>(base.optional().catch(undefined))
    : narrowField<TValues[number]>(base.catch(defaultValue))
}

function parseStringArrayInput(
  value: unknown,
  options?: { acceptLegacyCsv?: boolean; acceptLegacyJson?: boolean }
): string[] | undefined {
  if (value === undefined || value === null) return undefined
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string')
  }
  if (typeof value !== 'string') return undefined

  if (options?.acceptLegacyJson && value.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(value)
      if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
        return parsed
      }
    } catch {
      // Fall through so literal `[`-prefixed single values (e.g. table `[orders`) are preserved.
    }
  }

  if (options?.acceptLegacyCsv) {
    if (value === '') return []
    return value.split(',').map((item) => item.replaceAll('%2C', ','))
  }

  return [value]
}

/** @internal Temporarily test-only until #54861. */
export function searchStringArray(
  defaultValue?: undefined,
  options?: { acceptLegacyCsv?: boolean; acceptLegacyJson?: boolean }
): SearchField<string[] | undefined, readonly string[]>
export function searchStringArray(
  defaultValue: readonly string[],
  options?: { acceptLegacyCsv?: boolean; acceptLegacyJson?: boolean }
): SearchField<string[], readonly string[]>
export function searchStringArray(
  defaultValue?: readonly string[],
  options?: { acceptLegacyCsv?: boolean; acceptLegacyJson?: boolean }
): SearchField<string[], readonly string[]> | SearchField<string[] | undefined, readonly string[]> {
  const base = z.preprocess((val) => parseStringArrayInput(val, options), z.array(z.string()))
  return defaultValue === undefined
    ? narrowField<string[] | undefined, readonly string[]>(base.optional().catch(undefined))
    : narrowField<string[], readonly string[]>(base.catch(() => [...defaultValue]))
}

function parseJsonObjectInput(value: unknown): unknown {
  const unwrapped = firstParam(value)
  if (typeof unwrapped === 'string') {
    try {
      const parsed: unknown = JSON.parse(unwrapped)
      return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
        ? parsed
        : undefined
    } catch {
      return undefined
    }
  }
  if (typeof unwrapped === 'object' && unwrapped !== null && !Array.isArray(unwrapped)) {
    return unwrapped
  }
  return undefined
}

/** @internal Temporarily test-only until #54862. */
export function searchJsonObject<TSchema extends z.ZodTypeAny>(
  schema: TSchema
): SearchField<z.output<TSchema> | undefined, z.output<TSchema>>
export function searchJsonObject<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  defaultValue: z.output<TSchema>
): SearchField<z.output<TSchema>>
export function searchJsonObject<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  defaultValue?: z.output<TSchema>
): SearchField<z.output<TSchema>> | SearchField<z.output<TSchema> | undefined, z.output<TSchema>> {
  const base = z.preprocess(parseJsonObjectInput, schema)
  return defaultValue === undefined
    ? narrowField<z.output<TSchema> | undefined, z.output<TSchema>>(
        base.optional().catch(undefined)
      )
    : narrowField<z.output<TSchema>>(base.catch(() => structuredClone(defaultValue)))
}
