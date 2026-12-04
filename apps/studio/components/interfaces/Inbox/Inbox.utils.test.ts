import { describe, expect, it } from 'vitest'

import {
  buildInboxItems,
  buildInboxRows,
  EMPTY_INBOX_STORAGE,
  getInboxIndicator,
  summarizeInbox,
  type InboxItem,
} from './Inbox.utils'
import type { AdvisorSignalItem } from '@/components/ui/AdvisorPanel/AdvisorPanel.types'

const notice = {
  id: 'maintenance',
  category: 'messages' as const,
  severity: 'info' as const,
  title: 'Maintenance',
  description: '',
}
const banner = { id: 'launch-week', title: 'Launch Week', description: '', content: 'card' }

describe('buildInboxItems', () => {
  it('keeps a banner the user closed in the inbox, so closing it does not lose it', () => {
    const [item] = buildInboxItems({
      notices: [notice],
      banners: [],
      storage: { ...EMPTY_INBOX_STORAGE, collapsed: ['maintenance'] },
    })

    expect(item).toMatchObject({ id: 'maintenance', isCollapsed: true })
  })

  it('drops an item the user removed from the inbox', () => {
    const items = buildInboxItems({
      notices: [notice],
      banners: [banner],
      storage: { ...EMPTY_INBOX_STORAGE, archived: ['maintenance'] },
    })

    expect(items.map((item) => item.id)).toEqual(['launch-week'])
  })

  it('only lets the user remove a notice its source can dismiss', () => {
    // An overdue invoice has to stay listed until it is paid.
    const items = buildInboxItems({
      notices: [notice, { ...notice, id: 'dismissible', onDismiss: () => {} }],
      banners: [],
      storage: EMPTY_INBOX_STORAGE,
    })

    expect(items.map((item) => [item.id, item.canRemove])).toEqual([
      ['maintenance', false],
      ['dismissible', true],
    ])
  })

  it('lists problems above announcements', () => {
    const items = buildInboxItems({
      notices: [notice, { ...notice, id: 'invoice', severity: 'critical' }],
      banners: [banner],
      storage: EMPTY_INBOX_STORAGE,
    })

    expect(items.map((item) => item.id)).toEqual(['invoice', 'maintenance', 'launch-week'])
  })

  it('marks an item as new until the user has seen it in the inbox', () => {
    const items = buildInboxItems({
      notices: [notice],
      banners: [banner],
      storage: { ...EMPTY_INBOX_STORAGE, seen: ['maintenance'] },
    })

    expect(items.map((item) => [item.id, item.isUnseen])).toEqual([
      ['maintenance', false],
      ['launch-week', true],
    ])
  })
})

describe('getInboxIndicator', () => {
  const item = (overrides: Partial<InboxItem>): InboxItem => ({
    id: 'item',
    category: 'messages',
    severity: 'info',
    title: '',
    description: '',
    canRemove: false,
    isCollapsed: true,
    isUnseen: false,
    isListed: true,
    ...overrides,
  })

  it('keeps flagging a critical problem after the user has seen it', () => {
    expect(getInboxIndicator([item({ severity: 'critical' })])).toBe('critical')
  })

  it('shows the most severe problem when there are several', () => {
    expect(getInboxIndicator([item({ severity: 'warning' }), item({ severity: 'critical' })])).toBe(
      'critical'
    )
  })

  it('points out an announcement the user has not seen yet', () => {
    expect(getInboxIndicator([item({ isUnseen: true })])).toBe('unseen')
  })

  it('stays quiet once every announcement has been seen', () => {
    expect(getInboxIndicator([item({})])).toBe('none')
  })
})

describe('buildInboxRows', () => {
  const issue = (id: string, severity: AdvisorSignalItem['severity']): AdvisorSignalItem => ({
    id,
    severity,
    title: 'Banned IP address',
    category: 'security',
    source: 'signal',
    type: 'banned-ip',
    dismissalKey: id,
    summary: '',
    actions: [],
    sourceData: { type: 'banned-ip', ip: '127.0.0.1' },
  })

  const [announcement, summary] = buildInboxItems({
    notices: [notice, { ...notice, id: 'issues-summary', isSummary: true }],
    banners: [],
    storage: EMPTY_INBOX_STORAGE,
  })

  it('leads with critical issues, then announcements, then the backlog of warnings', () => {
    // A project can have dozens of warnings. A maintenance notice must not sink below them.
    const rows = buildInboxRows({
      items: [announcement],
      advisorItems: [issue('a', 'critical'), issue('b', 'warning')],
    })

    expect(rows.map((row) => row.key)).toEqual(['signal-a', 'item-maintenance', 'signal-b'])
  })

  it('leaves out a notice that only announces issues the list already shows', () => {
    const rows = buildInboxRows({
      items: [announcement, summary],
      advisorItems: [issue('a', 'critical')],
    })

    expect(rows.map((row) => row.key)).toEqual(['signal-a', 'item-maintenance'])
  })

  it('counts each critical issue once, not again for the notice that announces them', () => {
    const [criticalNotice, criticalSummary] = buildInboxItems({
      notices: [
        { ...notice, id: 'overdue-invoice', severity: 'critical' },
        { ...notice, id: 'issues-summary', severity: 'critical', isSummary: true },
      ],
      banners: [],
      storage: EMPTY_INBOX_STORAGE,
    })

    const { criticalCount } = summarizeInbox({
      items: [criticalNotice, criticalSummary],
      advisorItems: [issue('a', 'critical'), issue('b', 'warning')],
    })

    // The overdue invoice and issue "a".
    expect(criticalCount).toBe(2)
  })

  it('reports nothing critical when the inbox only holds warnings and announcements', () => {
    const { criticalCount, indicator } = summarizeInbox({
      items: [announcement],
      advisorItems: [issue('b', 'warning')],
    })

    expect(criticalCount).toBe(0)
    expect(indicator).toBe('warning')
  })
})
