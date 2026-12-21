import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'

import { dbErrorBody } from '../../_shared/db-error.ts'

describe('dbErrorBody', () => {
  it('returns 409 with the message for a check violation', () => {
    const message =
      'new row for relation "wallet" violates check constraint "ck_wallet_quantity_not_negative"'
    assertEquals(dbErrorBody({ code: '23514', message }), {
      status: 409,
      body: { error: message, code: '23514' },
    })
  })

  it('returns 422 with the message for a balance that is too low', () => {
    const message = 'balance of currency too low, balance: 4.2200, currency_id: 1'
    assertEquals(dbErrorBody({ code: '90105', message }), {
      status: 422,
      body: { error: message, code: '90105' },
    })
  })
})
