import { RuleTester } from 'oxlint/plugins-dev'
import { describe, it } from 'vitest'

import noCrossZoneLinkPlugin from './no-cross-zone-link.cjs'

RuleTester.describe = describe
RuleTester.it = it

type Rule = Parameters<RuleTester['run']>[1]
const noCrossZoneLink = noCrossZoneLinkPlugin.rules['no-cross-zone-link'] as Rule

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
})

ruleTester.run('www/no-cross-zone-link', noCrossZoneLink, {
  valid: [
    'import Link from \'next/link\'; <Link href="/pricing" />',
    'import Link from \'next/link\'; <Link href="/dashboards" />',
    "import Link from 'next/link'; <Link href={href} />",
    '<a href="/dashboard/sign-up" />',
    'import Link from \'somewhere-else\'; <Link href="/dashboard" />',
    'import Link from \'next/link\'; <Link href="/launch-week/ticket" />',
    'import Link from \'next/link\'; <Link href="/launch-week/x" />',
  ],
  invalid: [
    {
      code: 'import Link from \'next/link\'; <Link href="/dashboard/sign-up" />',
      errors: [{ messageId: 'crossZone' }],
    },
    {
      code: 'import Link from \'next/link\'; <Link href="https://supabase.com/docs/guides/auth" />',
      errors: [{ messageId: 'crossZone' }],
    },
    {
      code: "import Link from 'next/link'; <Link href={`/docs/guides/${slug}`} />",
      errors: [{ messageId: 'crossZone' }],
    },
    {
      code: 'import NextLink from \'next/link\'; <NextLink href="/humans.txt" />',
      errors: [{ messageId: 'crossZone' }],
    },
    {
      code: 'import Link from \'next/link\'; <Link href="/launch-week#meetups" />',
      errors: [{ messageId: 'crossZone' }],
    },
    {
      code: 'import Link from \'next/link\'; <Link href="/launch-week/sign-in" />',
      errors: [{ messageId: 'crossZone' }],
    },
  ],
})
