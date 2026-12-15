// PROTOTYPE (DOCS-1942): run the cold fixes, then report what still breaks a mechanical rule.
// Usage: node apps/docs/style-guide/lint/lint.mjs <file.mdx>
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url))
process.stdout.write(execFileSync('node', [join(here, 'fix.mjs'), process.argv[2]]))
process.stdout.write(execFileSync('node', [join(here, 'check.mjs'), process.argv[2]]))
