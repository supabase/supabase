import dayjs from 'dayjs'
import { describe, expect, it } from 'vitest'

import { getUserView, USER_VIEWS } from './ProjectUsers.views'

const now = dayjs('2026-12-03T12:00:00Z')

describe('USER_VIEWS', () => {
  it('shows New as sign-ups from the last week, newest first', () => {
    expect(getUserView('new').getTableView(now)).toEqual({
      filters: [{ column: 'created_at', operator: '>=', value: '2026-11-26T12:00:00.000Z' }],
      sorts: [{ table: 'users', column: 'created_at', ascending: false }],
    })
  })

  it('puts the longest-idle users first in Stale, so the oldest are seen first', () => {
    const { filters, sorts } = getUserView('stale').getTableView(now)
    expect(filters).toEqual([
      { column: 'last_sign_in_at', operator: '<', value: '2026-11-03T12:00:00.000Z' },
    ])
    expect(sorts[0]).toMatchObject({ column: 'last_sign_in_at', ascending: true })
  })

  it('leaves phone-only users out of Unconfirmed, since it is about email confirmation', () => {
    expect(getUserView('unconfirmed').getTableView(now).filters).toEqual([
      { column: 'email', operator: 'is', value: 'not null' },
      { column: 'email_confirmed_at', operator: 'is', value: 'null' },
    ])
  })

  it('gives every view a unique id, so each has its own link', () => {
    expect(new Set(USER_VIEWS.map((view) => view.id)).size).toBe(USER_VIEWS.length)
  })
})

describe('getUserView', () => {
  it('falls back to All users for a missing or unknown view in the URL', () => {
    expect(getUserView(null).id).toBe('all')
    expect(getUserView('nope').id).toBe('all')
  })
})
