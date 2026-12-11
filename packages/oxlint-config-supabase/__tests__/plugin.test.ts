import { createRequire } from 'node:module'
import { RuleTester } from 'oxlint/plugins-dev'
import { describe, it } from 'vitest'

const require = createRequire(import.meta.url)
const plugin = require('../plugin.cjs')

RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'tsx' } },
})

type Rule = Parameters<RuleTester['run']>[1]

describe('supabase/lucide-icon-imports', () => {
  const rule: Rule = plugin.rules['lucide-icon-imports']

  ruleTester.run('lucide-icon-imports', rule, {
    valid: [
      "import { CheckIcon, LucideCheck, icons, createLucideIcon } from 'lucide-react'",
      "import type { SVGAttributes } from 'lucide-react'",
      "import { type SVGAttributes, CheckIcon } from 'lucide-react'",
      "import { Check } from 'another-package'",
      "import Check from 'lucide-react'",
      "import * as Check from 'lucide-react'",
    ],
    invalid: [
      {
        code: "import { Check } from 'lucide-react'",
        errors: [{ messageId: 'lucideIconImports' }],
      },
      {
        code: "import { type SVGAttributes, Check } from 'lucide-react'",
        errors: [{ messageId: 'lucideIconImports' }],
      },
      {
        code: "import { Check as CheckIcon } from 'lucide-react'",
        errors: [
          {
            message:
              'Import Lucide icons with the Icon suffix (e.g. `CheckIcon`, not `Check` or `Check as CheckIcon`).',
          },
        ],
      },
      {
        code: "import { CheckIcon, Alert, LucideX } from 'lucide-react'",
        errors: [{ messageId: 'lucideIconImports' }],
      },
    ],
  })
})

describe('supabase/no-restricted-syntax', () => {
  const rule: Rule = plugin.rules['no-restricted-syntax']

  ruleTester.run('no-restricted-syntax', rule, {
    valid: ['const value = 1'],
    invalid: [
      {
        code: 'debugger',
        options: ['DebuggerStatement'],
        errors: [{ message: 'Unexpected syntax: DebuggerStatement' }],
      },
      {
        code: 'const value = window.location',
        options: [
          { selector: 'MemberExpression[property.name="location"]', message: 'No location.' },
        ],
        errors: [{ message: 'No location.' }],
      },
      {
        code: 'debugger',
        options: [
          { selector: 'DebuggerStatement', message: 'First reason.' },
          { selector: 'DebuggerStatement', message: 'Second reason.' },
        ],
        errors: [{ message: 'First reason.' }, { message: 'Second reason.' }],
      },
    ],
  })
})

describe('supabase/no-re-export-all', () => {
  const rule: Rule = plugin.rules['no-re-export-all']

  ruleTester.run('no-re-export-all', rule, {
    valid: ["export { foo } from './foo'", "export type * from './types'"],
    invalid: [
      {
        code: "export * from './foo'",
        errors: [{ messageId: 'avoidReExportAll' }],
      },
      {
        code: "export * as foo from './foo'",
        errors: [{ messageId: 'avoidReExportAll' }],
      },
    ],
  })
})

describe('existing Supabase rules', () => {
  ruleTester.run(
    'no-await-before-copy-to-clipboard',
    plugin.rules['no-await-before-copy-to-clipboard'] as Rule,
    {
      valid: [
        'async function save() { copyToClipboard(fetchData()) }',
        'async function save() { await copyToClipboard(fetchData()) }',
        'async function save() { copyToClipboard(fetchData(), async () => { await log() }) }',
        'async function save() { copyToClipboard(fetchData()); await log() }',
        'function save() { copyToClipboard(data) }',
      ],
      invalid: [
        {
          code: 'async function save() { const data = await fetchData(); copyToClipboard(data) }',
          errors: [{ messageId: 'noAwaitBeforeCopy' }],
        },
        {
          code: 'async function save() { copyToClipboard(await fetchData()) }',
          errors: [{ messageId: 'noAwaitBeforeCopy' }],
        },
        {
          code: 'async function save() { (await getClipboard()).copyToClipboard(data) }',
          errors: [{ messageId: 'noAwaitBeforeCopy' }],
        },
      ],
    }
  )

  ruleTester.run('require-explicit-tabindex', plugin.rules['require-explicit-tabindex'] as Rule, {
    valid: [
      '<button tabIndex={0}>Save</button>',
      '<Button>Save</Button>',
      '<div role="button" tabIndex={-1}>Save</div>',
    ],
    invalid: [
      { code: '<button>Save</button>', errors: [{ messageId: 'missingTabIndex' }] },
      {
        code: '<div role="button">Save</div>',
        errors: [{ messageId: 'missingTabIndex' }],
      },
    ],
  })
})
