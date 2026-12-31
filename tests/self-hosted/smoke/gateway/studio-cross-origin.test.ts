import { describe } from 'vitest'

import { baseUrl } from '../../helpers/env.ts'
import { statusLabel, testRows, type Answer, type Row } from '../../helpers/tables.ts'

// Studio has no session of its own: it relies on the dashboard's basic auth,
// which a browser also attaches to requests that another site makes it send.
// So Studio itself refuses state-changing requests from another origin.
//
// A browser says where a request comes from in `Sec-Fetch-Site`, but only over
// HTTPS and to localhost. Elsewhere `Origin` is all there is.

// A route that touches no database and changes nothing. It only has a GET
// handler, so a POST or DELETE that gets past the guard is answered with 405.
const PATH = '/api/platform/profile'

const GUARD = /Cross-origin request blocked/
const HANDLER = /Method (POST|DELETE) Not Allowed/

const BLOCKED_BY_STUDIO: Answer = { expect: 403, bodyMatches: GUARD }
const NO_SUCH_METHOD: Answer = { expect: 405, bodyMatches: HANDLER }
const PROFILE: Answer = { expect: 200, bodyMatches: /"primary_email"/ }

const stack = new URL(baseUrl)

const otherPort = new URL(stack.origin)
otherPort.port = String(Number(stack.port || (stack.protocol === 'https:' ? 443 : 80)) + 1)

const OTHER_SITE = 'https://other.example.com'

// Without `Sec-Fetch-Site`, Studio compares `Origin` with the host that the
// gateway, or Caddy or nginx in front of Studio, says the browser asked for.
const PORT_NOT_FORWARDED =
  'Kong forwards the hostname without its port, so Studio compares hostnames only. ' +
  'Caddy and nginx send Studio the host with its port'
const BLOCKED_WHERE_THE_PORT_IS_KNOWN: Answer = {
  expect: { envoy: 403, kong: 405, proxy: 403, why: PORT_NOT_FORWARDED },
  bodyMatches: { envoy: GUARD, kong: HANDLER, proxy: GUARD, why: PORT_NOT_FORWARDED },
}

function row(title: string, method: string, headers: Record<string, string>, answer: Answer): Row {
  return {
    ...answer,
    name: `${method} ${title} -> ${statusLabel(answer.expect)}`,
    service: 'studio',
    method,
    path: PATH,
    as: 'dashboard',
    headers,
  }
}

const fetchSite = (site: string) => ({ 'Sec-Fetch-Site': site })
const origin = (value: string) => ({ Origin: value })

const REFUSED_ROWS: Row[] = [
  row('from another site', 'POST', fetchSite('cross-site'), BLOCKED_BY_STUDIO),
  row('from the same site, another origin', 'POST', fetchSite('same-site'), BLOCKED_BY_STUDIO),
  row('from another site', 'DELETE', fetchSite('cross-site'), BLOCKED_BY_STUDIO),
  row('with only an Origin of another site', 'POST', origin(OTHER_SITE), BLOCKED_BY_STUDIO),
  row('with an opaque Origin', 'POST', origin('null'), BLOCKED_BY_STUDIO),
  row(
    'with only an Origin on another port of the same host',
    'POST',
    origin(otherPort.origin),
    BLOCKED_WHERE_THE_PORT_IS_KNOWN
  ),
]

const ALLOWED_ROWS: Row[] = [
  row('from the same origin', 'POST', fetchSite('same-origin'), NO_SUCH_METHOD),
  row('that the user started, not a page', 'POST', fetchSite('none'), NO_SUCH_METHOD),
  // Scripts, curl and MCP clients send neither `Sec-Fetch-Site` nor `Origin`.
  row('without browser headers', 'POST', {}, NO_SUCH_METHOD),
  row("with only the stack's own Origin", 'POST', origin(stack.origin), NO_SUCH_METHOD),
  // A link from another site into Studio.
  row('from another site', 'GET', fetchSite('cross-site'), PROFILE),
]

describe('Studio refuses state-changing requests from another origin', () => {
  testRows(REFUSED_ROWS)
})

describe('Studio lets other requests through', () => {
  testRows(ALLOWED_ROWS)
})
