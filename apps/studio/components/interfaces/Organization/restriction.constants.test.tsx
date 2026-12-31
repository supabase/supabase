import { describe, expect, test } from 'vitest'

import { RESTRICTION_MESSAGES } from './restriction.constants'

const { description } = RESTRICTION_MESSAGES.OVERDUE_INVOICES_FROM_OTHER_ORGS

const stevens = { name: "Steven's Org" }
const acme = { name: 'Acme' }
const globex = { name: 'Globex' }

describe('OVERDUE_INVOICES_FROM_OTHER_ORGS description', () => {
  test('names only the first organization and counts the rest', () => {
    expect(description([stevens])).toBe(
      "Pay invoices for Steven's Org to avoid service disruption."
    )
    expect(description([acme, stevens])).toBe(
      'Pay invoices for Acme and 1 other to avoid service disruption.'
    )
  })

  test('pluralizes the remaining count', () => {
    expect(description([acme, stevens, globex])).toBe(
      'Pay invoices for Acme and 2 others to avoid service disruption.'
    )
  })

  test('names no organization when none can be resolved', () => {
    expect(description([])).toBe('Pay outstanding invoices to avoid service disruption.')
  })
})
