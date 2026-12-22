import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import { describe, expect, it } from 'vitest'

import { buildUsageChatName, buildUsageQuestion } from './UsageAssistant.utils'

dayjs.extend(utc)

describe('buildUsageQuestion', () => {
  it('names the section, the billing cycle and all projects', () => {
    expect(
      buildUsageQuestion(
        {
          startDate: '2025-12-01T00:00:00Z',
          endDate: '2025-12-31T23:59:59Z',
          currentBillingCycleSelected: true,
        },
        'Egress'
      )
    ).toContain('Egress usage for the current billing cycle, across all projects')
  })

  it('spells out a custom range and the project filter', () => {
    const question = buildUsageQuestion(
      {
        startDate: '2025-12-03T00:00:00Z',
        endDate: '2025-12-09T23:59:59Z',
        currentBillingCycleSelected: false,
        projectName: 'Acme API',
      },
      'Storage Size'
    )

    expect(question).toContain('Storage Size usage for 3 Dec 2025 to 9 Dec 2025')
    expect(question).toContain('for the project Acme API')
    expect(question).not.toContain('billing cycle')
  })

  it('falls back to the billing cycle when a custom range has no dates yet', () => {
    expect(buildUsageQuestion({ currentBillingCycleSelected: false }, 'Egress')).toContain(
      'the current billing cycle'
    )
  })

  it('asks for a summary of the whole report without a section', () => {
    const question = buildUsageQuestion({ currentBillingCycleSelected: true })

    expect(question).toMatch(/^Summarize my organization's usage/)
    expect(buildUsageChatName()).toBe('Usage summary')
    expect(buildUsageChatName('Egress')).toBe('Usage: Egress')
  })
})

describe('buildUsageQuestion with a preview branch', () => {
  it('names the branch and its project', () => {
    const question = buildUsageQuestion(
      { currentBillingCycleSelected: true, projectName: 'Acme API', branchName: 'feature-x' },
      'Egress'
    )

    expect(question).toContain('for the branch feature-x of the project Acme API')
  })
})
