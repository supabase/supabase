import { expect } from 'vitest'

import type { Credential } from './credentials.ts'
import { answeredBy, routerVerifiesJwt } from './functions.ts'
import { need, testWhen } from './services.ts'
import { forGateway, send, type PerGateway } from './tables.ts'

// The `hello` function that ships with the stack takes an `sb_` key in the
// `apikey` header and nothing else. A request for it can end in four ways.
export type HelloOutcome =
  /** The function runs. */
  | 'answers'
  /** The gateway refuses the key. The request doesn't reach the router. */
  | 'refused by the gateway'
  /** The router passes the request on, and the SDK in the function refuses it. */
  | 'refused by the function'
  /**
   * The request carries no token the router could verify. With
   * `FUNCTIONS_VERIFY_JWT=true` the router refuses it. Otherwise the router
   * passes it on, and the function refuses it.
   */
  | 'has no token for the router'

export interface HelloCase {
  as: Credential
  outcome: PerGateway<HelloOutcome>
}

// Known to fail now and then (COM-746): the runtime retires the worker of a
// function 200 seconds after its start, and a request that reaches the function
// at that moment can stay without an answer. `hello` is called all through a
// run, so a case whose request got no answer in time has a second attempt. A
// wrong answer is not tried again.
export const WORKER_RETIREMENT = { retry: { count: 1, condition: /got no response/ } }
/** How long a request for `hello` waits before it counts as not answered. */
export const ANSWER_TIMEOUT_MS = 10_000

/** One test per case: who answers a request for `hello`, and with which status. */
export function testHello(cases: HelloCase[]): void {
  for (const { as, outcome } of cases) {
    testWhen(need.service('functions'))(`hello, ${as}`, WORKER_RETIREMENT, async () => {
      const expected = {
        answers: '200 from the function',
        'refused by the gateway': '401 from the gateway',
        'refused by the function': '401 from the function',
        'has no token for the router': (await routerVerifiesJwt())
          ? '401 from the router'
          : '401 from the function',
      }[forGateway(outcome)]

      const response = await send(
        { method: 'POST', path: '/functions/v1/hello', as, body: '{}' },
        ANSWER_TIMEOUT_MS
      )
      expect(`${response.status} from ${answeredBy(response)}`).toBe(expected)
    })
  }
}
