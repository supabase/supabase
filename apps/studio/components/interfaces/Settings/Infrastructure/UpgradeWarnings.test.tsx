import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ValidationWarningsAdmonition } from './UpgradeWarnings'
import { COLLATION_DOCS_URL } from '@/components/interfaces/Database/Collation/Collation.constants'
import { ProjectUpgradeEligibilityWarning } from '@/data/config/project-upgrade-eligibility-query'
import { customRender } from '@/tests/lib/custom-render'
import { MockFeatureFlags } from '@/tests/lib/feature-flags'

const FALLBACK_TITLE = 'Review the upgrade notes before upgrading'

const renderCollationWarning = (isCollationUxEnabled: boolean) =>
  customRender(
    <MockFeatureFlags flags={{ collationUpgradeUxOrgs: isCollationUxEnabled ? '*' : '' }}>
      <ValidationWarningsAdmonition warnings={[{ type: 'collation_reindex_required' }]} />
    </MockFeatureFlags>
  )

describe('ValidationWarningsAdmonition', () => {
  it('renders the specific copy and link for a known warning type', () => {
    customRender(<ValidationWarningsAdmonition warnings={[{ type: 'ltree_reindex_required' }]} />)

    expect(
      screen.getByText('ltree indexes must be reindexed after this upgrade')
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute(
      'href',
      expect.stringContaining('#ltree-indexes-require-reindexing-after-upgrade')
    )
  })

  it('keeps known warnings and provides one upgrade-notes link for unknown warning types', () => {
    const warnings = [
      { type: 'some_future_warning' },
      { type: 'another_future_warning' },
      { type: 'ltree_reindex_required' },
    ] as unknown as ProjectUpgradeEligibilityWarning[]

    customRender(<ValidationWarningsAdmonition warnings={warnings} />)

    expect(screen.getByText(FALLBACK_TITLE)).toBeInTheDocument()
    expect(
      screen.getByText('ltree indexes must be reindexed after this upgrade')
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('link', { name: 'Learn more' }).map((link) => link.getAttribute('href'))
    ).toEqual([
      expect.stringContaining('#specific-upgrade-notes'),
      expect.stringContaining('#ltree-indexes-require-reindexing-after-upgrade'),
    ])
  })

  describe('collation_reindex_required', () => {
    it('renders its own copy and docs link when the flag is on', () => {
      renderCollationWarning(true)

      expect(screen.getByText('Text sorting rules will change')).toBeInTheDocument()
      expect(screen.getByText(/Supabase will try to rebuild affected indexes/)).toBeInTheDocument()
      expect(screen.queryByText(FALLBACK_TITLE)).not.toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute(
        'href',
        COLLATION_DOCS_URL
      )
    })

    it('keeps generic guidance when the flag is off', () => {
      renderCollationWarning(false)

      expect(screen.getByText(FALLBACK_TITLE)).toBeInTheDocument()
      expect(screen.queryByText(/collation will change/)).not.toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute(
        'href',
        expect.stringContaining('#specific-upgrade-notes')
      )
    })
  })
})
