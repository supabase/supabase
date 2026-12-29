import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { ExceedFreeProjectLimitMembers } from './ExceedFreeProjectLimitMembers'
import { customRender } from '@/tests/lib/custom-render'

test.each([
  {
    slug: 'acme',
    source: 'freeProjectLimitWarningOrgLink',
    href: '/org/acme/billing?source=freeProjectLimitWarningOrgLink',
  },
  {
    slug: null,
    source: 'freeProjectLimitResumeOrgLink',
    href: '/org/_/billing?source=freeProjectLimitResumeOrgLink',
  },
])(
  'attributes only the billing link when the org slug is $slug',
  async ({ slug, source, href }) => {
    const user = userEvent.setup()
    customRender(
      <ExceedFreeProjectLimitMembers
        source={source}
        membersExceededLimit={[
          {
            primary_email: 'alex@example.com',
            username: 'alex',
            free_project_limit: 2,
            free_plan_organizations: [
              {
                slug,
                organization_name: 'Acme',
                projects: [{ name: 'Store', ref: 'store-ref' }],
              },
            ],
          },
        ]}
      />
    )

    await user.click(screen.getByRole('button', { name: /alex@example\.com/ }))

    expect(screen.getByRole('link', { name: 'Acme' })).toHaveAttribute('href', href)
    expect(screen.getByRole('link', { name: 'Store' })).toHaveAttribute(
      'href',
      '/project/store-ref'
    )
  }
)
