import { describe, test } from 'vitest'

// The skip wrappers need no stack, so the static tests use them too. A group
// states its own requirements: `need` in services.ts for the smoke tests,
// `staticNeed` in static.ts for the static ones.

/**
 * A requirement that is not met, as the reason to show for the skip, or
 * `null` when it is met.
 */
export type Unmet = string | null

type Register = (name: string, ...rest: unknown[]) => unknown
type Registrar = Register & Record<'each' | 'for', (...table: unknown[]) => Register>

// Wraps `test` or `describe`. With a reason, everything registered through
// the wrapper is skipped and the reason is appended to the name, so it shows
// in every reporter. Only a direct call, `.each` and `.for` are allowed, with
// or without a reason: other modifiers (`.skipIf`, `.runIf`, `.extend`) build
// a new test that no longer carries the skip, and a test that should skip
// would run.
function conditional<T extends typeof test | typeof describe>(api: T, reason: Unmet): T {
  const target = (reason === null ? api : api.skip) as unknown as Registrar
  const named = (register: Register): Register =>
    reason === null
      ? register
      : (name, ...rest) => register(`${name} [skipped: ${reason}]`, ...rest)

  return new Proxy(named(target), {
    get(wrapper, property) {
      if (property === 'each' || property === 'for') {
        return (...table: unknown[]) => named(target[property](...table))
      }
      if (typeof property === 'symbol' || property in Function.prototype) {
        return Reflect.get(wrapper, property)
      }
      throw new Error(
        `testWhen() and describeWhen() take a direct call, .each or .for, not .${property}`
      )
    },
  }) as unknown as T
}

function firstUnmet(needs: Unmet[]): Unmet {
  return needs.find((reason) => reason !== null) ?? null
}

/**
 * `test` for a case with requirements. It is skipped, with the reason in its
 * name, when one of them is not met:
 *
 *     testWhen(need.docker())('every service is healthy', async () => { ... })
 *     testWhen(need.gateway('kong')).each(rows)('$name', async (row) => { ... })
 */
export function testWhen(...needs: Unmet[]): typeof test {
  return conditional(test, firstUnmet(needs))
}

/**
 * `describe` for a group with requirements. See `testWhen`. The body of a
 * skipped group still runs when Vitest collects the file, so a lookup that
 * can throw in a config the group skips in belongs inside a test or a hook.
 */
export function describeWhen(...needs: Unmet[]): typeof describe {
  return conditional(describe, firstUnmet(needs))
}
