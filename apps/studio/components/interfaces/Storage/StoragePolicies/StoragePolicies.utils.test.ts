import type { PGPolicy } from '@supabase/pg-meta'
import { describe, expect, it } from 'vitest'

import type { PolicyFormField } from './StoragePolicies.types'
import { createPayloadForUpdatePolicy, createSQLPolicy } from './StoragePolicies.utils'

const originalPolicy: PGPolicy = {
  id: 1,
  schema: 'storage',
  table: 'objects',
  table_id: 100,
  name: 'Team folder access',
  action: 'PERMISSIVE',
  roles: ['public'],
  command: 'SELECT',
  definition: "((bucket_id = 'docs'::text) AND ((storage.foldername(name))[1] = 'Team  A'::text))",
  check: null,
}

const toFormFields = (policy: PGPolicy): PolicyFormField => ({
  id: policy.id,
  name: policy.name,
  schema: policy.schema,
  table: policy.table,
  table_id: policy.table_id,
  command: policy.command,
  definition: policy.definition,
  check: policy.check,
  roles: policy.roles,
})

const commentedDefinition =
  "bucket_id = 'docs'\n-- only the docs bucket\nAND auth.uid() IS NOT NULL"

describe('createPayloadForUpdatePolicy', () => {
  it('does not rewrite the expressions when only the roles change', () => {
    const payload = createPayloadForUpdatePolicy(
      { ...toFormFields(originalPolicy), roles: ['authenticated'] },
      originalPolicy
    )

    expect(payload).toEqual({ id: 1, roles: ['authenticated'] })
  })

  it('keeps line breaks so a line comment does not swallow the rest of the expression', () => {
    const payload = createPayloadForUpdatePolicy(
      { ...toFormFields(originalPolicy), definition: commentedDefinition },
      originalPolicy
    )

    expect(payload.definition).toBe(commentedDefinition)
  })

  it('trims surrounding whitespace from edited expressions', () => {
    const payload = createPayloadForUpdatePolicy(
      {
        ...toFormFields(originalPolicy),
        definition: "  bucket_id = 'docs'  \n",
        check: "\n bucket_id = 'docs' ",
      },
      originalPolicy
    )

    expect(payload.definition).toBe("bucket_id = 'docs'")
    expect(payload.check).toBe("bucket_id = 'docs'")
  })

  it('treats an expression that only gained surrounding whitespace as unchanged', () => {
    const payload = createPayloadForUpdatePolicy(
      { ...toFormFields(originalPolicy), definition: `\n${originalPolicy.definition}  ` },
      originalPolicy
    )

    expect(payload).toEqual({ id: 1 })
  })
})

describe('createSQLPolicy', () => {
  it('previews an unchanged expression as no change when only the roles change', () => {
    const { statement } = createSQLPolicy(
      { ...toFormFields(originalPolicy), roles: ['authenticated'] },
      originalPolicy
    ) as { statement: string }

    expect(statement).toContain('TO authenticated')
    expect(statement).not.toContain('USING')
  })

  it('previews an edited expression with its line breaks intact', () => {
    const { statement } = createSQLPolicy(
      { ...toFormFields(originalPolicy), definition: commentedDefinition },
      originalPolicy
    ) as { statement: string }

    expect(statement).toContain(`USING (${commentedDefinition})`)
  })
})
