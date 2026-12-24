import { describe } from 'vitest'

import {
  BLOCKED,
  NOT_FOR_THIS_KEY,
  REFUSED,
  routeRows,
  testRows,
  type Row,
} from '../../helpers/tables.ts'

// Routes with rules of their own: pg-meta is for admin keys only, MCP stays
// closed until the owner of the stack opens it, and Realtime's management API
// is closed to every key. The gateway gives these answers itself.

const ROWS: Row[] = [
  ...routeRows(
    { route: 'pg-meta', service: 'meta', path: '/pg/schemas' },
    { secret: 200, publishable: NOT_FOR_THIS_KEY, none: REFUSED }
  ),
  ...routeRows({ route: '/api/mcp', service: 'studio', path: '/api/mcp' }, { none: BLOCKED }),
  ...routeRows({ route: '/mcp', service: 'studio', path: '/mcp' }, { none: BLOCKED }),
  ...routeRows(
    { route: 'Realtime tenants API', service: 'realtime', path: '/realtime/v1/api/tenants' },
    { secret: BLOCKED, publishable: BLOCKED, none: BLOCKED }
  ),
  ...routeRows(
    { route: 'Realtime OpenAPI', service: 'realtime', path: '/realtime/v1/api/openapi' },
    { secret: BLOCKED, publishable: BLOCKED, none: BLOCKED }
  ),
]

describe('routes with their own rules', () => {
  testRows(ROWS)
})
