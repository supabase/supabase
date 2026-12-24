import { afterAll } from 'vitest'

import { runCleanups } from './names.ts'

// Registered before the hooks of the test file, so it runs after them: a
// file's own afterAll must not close a connection that a removal still needs.
afterAll(runCleanups, 120_000)
