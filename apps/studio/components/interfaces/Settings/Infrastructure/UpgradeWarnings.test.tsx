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
    expect(screen.getByRole('link', { name: 'Read upgrade notes' })).toHaveAttribute(
      'href',
      expect.stringContaining('#ltree-indexes-require-reindexing-after-upgrade')
    )
  })

  // The API can ship new warning types before Studio knows about them, and old
  // browser tabs keep running old bundles, so an unknown type must not crash the page.
  it('renders fallback copy and a link for a warning type Studio does not know about', () => {
    const unknownWarning = {
      type: 'some_future_warning',
    } as unknown as ProjectUpgradeEligibilityWarning

    customRender(<ValidationWarningsAdmonition warnings={[unknownWarning]} />)

    expect(screen.getByText('Review the upgrade notes before upgrading')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Read upgrade notes' })).toHaveAttribute(
      'href',
      expect.stringContaining('/guides/platform/upgrading#specific-upgrade-notes')
    )
  })

  describe('collation_reindex_required', () => {
    it('renders its own copy and docs link when the flag is on', () => {
      renderCollationWarning(true)

      expect(
        screen.getByText("Your database's collation will change with this upgrade")
      ).toBeInTheDocument()
      expect(screen.getByText(/Supabase will try to fix affected indexes/)).toBeInTheDocument()
      expect(screen.queryByText(FALLBACK_TITLE)).not.toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Read upgrade notes' })).toHaveAttribute(
        'href',
        COLLATION_DOCS_URL
      )
    })

    it('keeps the generic fallback when the flag is off', () => {
      renderCollationWarning(false)

      expect(screen.getByText(FALLBACK_TITLE)).toBeInTheDocument()
      expect(screen.getByText('This upgrade may affect your project.')).toBeInTheDocument()
      expect(screen.queryByText(/collation will change/)).not.toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Read upgrade notes' })).toHaveAttribute(
        'href',
        expect.stringContaining('#specific-upgrade-notes')
      )
    })
  })
})
