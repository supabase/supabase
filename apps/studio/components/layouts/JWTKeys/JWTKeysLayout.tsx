import { Link, useMatchRoute, useParams } from '@tanstack/react-router'
import { PropsWithChildren } from 'react'
import { NavMenu, NavMenuItem } from 'ui'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { PageNav } from 'ui-patterns/PageNav'

const JWTKeysLayout = ({ children }: PropsWithChildren) => {
  const projectRef = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const matchRoute = useMatchRoute()

  const navigationItems = [
    {
      label: 'JWT Signing Keys',
      to: '/project/$ref/settings/jwt' as const,
      id: 'signing-keys',
    },
    {
      label: 'Legacy JWT Secret',
      to: '/project/$ref/settings/jwt/legacy' as const,
      id: 'legacy-jwt-keys',
    },
  ]

  return (
    <>
      <PageHeader>
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>JWT Keys</PageHeaderTitle>
            <PageHeaderDescription>
              Control the keys used to sign JSON Web Tokens for your project
            </PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      <PageNav size="default">
        <NavMenu>
          {navigationItems.map((item) => (
            <NavMenuItem
              key={item.id}
              active={!!matchRoute({ to: item.to, params: { ref: projectRef }, fuzzy: false })}
            >
              <Link
                to={item.to}
                params={{ ref: projectRef }}
                activeOptions={{ exact: true, includeSearch: false }}
              >
                {item.label}
              </Link>
            </NavMenuItem>
          ))}
        </NavMenu>
      </PageNav>
      <PageContainer className="flex flex-col py-8 pb-16 gap-8">{children}</PageContainer>
    </>
  )
}

export default JWTKeysLayout
