import { SupportCategories } from '@supabase/shared-types/out/constants'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Button } from 'ui'

import {
  RECOMMENDED_COMPUTE_FOR_READ_REPLICAS,
  type RecommendedComputeForReadReplicas,
} from '../recommendCompute'
import type { EligibilityBlockerKey } from './ReadReplicaEligibilityWarnings.utils'
import { getServiceVersionsPath } from '@/components/interfaces/Settings/General/ServiceVersions/ServiceVersions.utils'
import { SupportLink } from '@/components/interfaces/Support/SupportLink'
import { DocsButton } from '@/components/ui/DocsButton'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { InlineLink } from '@/components/ui/InlineLink'
import { UpgradePlanButton } from '@/components/ui/UpgradePlanButton'
import { READ_REPLICAS_MAX_COUNT } from '@/data/read-replicas/replicas-query'
import { DOCS_URL } from '@/lib/constants'

export interface BlockerContext {
  orgSlug: string
  projectRef: string | undefined
  dbVersion: string | undefined
  isFreePlan: boolean
  isEnablingBackups: boolean
  isEnabling: boolean
  maxNumberOfReplicas: number
  onRecommendCompute: (size: RecommendedComputeForReadReplicas) => void
  onEnablePhysicalBackups: () => void
}

export const BLOCKER_CONTENT: Record<
  EligibilityBlockerKey,
  { title: string | ((ctx: BlockerContext) => string); body: (ctx: BlockerContext) => ReactNode }
> = {
  'overdue-invoices': {
    title: 'Your organization has overdue invoices',
    body: ({ orgSlug }) => (
      <>
        <p>Please resolve all outstanding invoices first before deploying a new read replica.</p>
        <Button asChild className="mt-2">
          <Link to="/org/$slug/billing" params={{ slug: orgSlug }} hash="invoices">
            View invoices
          </Link>
        </Button>
      </>
    ),
  },
  'high-availability': {
    title: 'Read replicas are unavailable for High Availability projects',
    body: () => (
      <p>
        We're working to bring this feature to High Availability projects. Contact support if this
        is blocking your work.
      </p>
    ),
  },
  'not-aws': {
    title: 'Read replicas are only supported for projects provisioned via AWS',
    body: () => (
      <>
        <p>
          Projects provisioned by other cloud providers currently will not be able to use read
          replicas.
        </p>
        <DocsButton
          abbrev={false}
          className="mt-2"
          href={`${DOCS_URL}/guides/platform/read-replicas#prerequisites`}
        />
      </>
    ),
  },
  'aws-k8s': {
    title: 'Read replicas are not supported for AWS (Revamped) projects',
    body: () => (
      <p>
        Projects provisioned by other cloud providers currently will not be able to use read
        replicas.
      </p>
    ),
  },
  'pg-version': {
    title: 'Read replicas can only be deployed with projects on Postgres version 15 and above',
    body: ({ projectRef, dbVersion }) => (
      <>
        <p>If you'd like to use read replicas, please contact us via support.</p>
        <Button asChild className="mt-2">
          <SupportLink
            queryParams={{
              projectRef,
              category: SupportCategories.SALES_ENQUIRY,
              subject: 'Enquiry on read replicas',
              message: `Project DB version: ${dbVersion}`,
            }}
          >
            Contact support
          </SupportLink>
        </Button>
      </>
    ),
  },
  'collation-lineage': {
    title: 'Upgrade Postgres before creating a read replica',
    body: ({ projectRef }) => (
      <>
        <p>
          A replica created now would use newer collation libraries than your primary database,
          which can cause collation drift between them. You can create a read replica once you've
          upgraded Postgres.
        </p>
        <Button asChild className="mt-2">
          <DynamicLink href={getServiceVersionsPath(projectRef)}>Upgrade Postgres</DynamicLink>
        </Button>
      </>
    ),
  },
  'small-compute': {
    title: 'Small compute required',
    body: ({ isFreePlan, onRecommendCompute }) => (
      <>
        <p>
          Read replicas require at least Small compute to keep up with the primary database.{' '}
          <InlineLink href={`${DOCS_URL}/guides/platform/read-replicas#prerequisites`}>
            Learn more
          </InlineLink>
        </p>
        {isFreePlan ? (
          <UpgradePlanButton
            variant="default"
            plan="Pro"
            addon="computeSize"
            source="read-replicas"
            featureProposition="deploy Read Replicas"
            className="mt-2"
          />
        ) : (
          <Button
            className="mt-2"
            onClick={() => onRecommendCompute(RECOMMENDED_COMPUTE_FOR_READ_REPLICAS.minimum)}
          >
            Change compute
          </Button>
        )}
      </>
    ),
  },
  'physical-backups': {
    title: ({ isEnablingBackups }) =>
      isEnablingBackups
        ? 'Physical backups are currently being enabled'
        : 'Physical backups are required to deploy replicas',
    body: ({ isEnablingBackups, isEnabling, onEnablePhysicalBackups }) =>
      isEnablingBackups ? (
        <>
          <p>
            This warning will go away once physical backups have been enabled - check back in a few
            minutes!
          </p>
          <p>You may start deploying read replicas thereafter once this is completed.</p>
        </>
      ) : (
        <>
          <p>Physical backups are used under the hood to spin up read replicas for your project.</p>
          <p>
            Enabling physical backups will take a few minutes, after which you will be able to
            deploy read replicas.
          </p>
          <div className="flex items-center gap-x-2 mt-2">
            <Button loading={isEnabling} disabled={isEnabling} onClick={onEnablePhysicalBackups}>
              Enable physical backups
            </Button>
            <DocsButton
              abbrev={false}
              href={`${DOCS_URL}/guides/platform/read-replicas#how-are-read-replicas-made`}
            />
          </div>
        </>
      ),
  },
  'spend-cap': {
    title: 'Spend cap needs to be disabled to deploy replicas',
    body: () => (
      <>
        <p>
          Launching a replica incurs additional disk size that will exceed the plan's quota. Disable
          the spend cap first to allow overages before launching a replica.
        </p>
        <UpgradePlanButton
          variant="default"
          source="read-replicas"
          addon="spendCap"
          className="mt-2"
        >
          Disable spend cap
        </UpgradePlanButton>
      </>
    ),
  },
  'max-replicas': {
    title: ({ maxNumberOfReplicas }) =>
      `You can only deploy up to ${maxNumberOfReplicas} read replicas at once`,
    body: ({ maxNumberOfReplicas, onRecommendCompute }) => (
      <>
        <p>If you'd like to spin up another read replica, please drop an existing replica first.</p>
        {maxNumberOfReplicas < READ_REPLICAS_MAX_COUNT && (
          <>
            <p>
              Alternatively, you may deploy up to{' '}
              <span className="text-foreground">{READ_REPLICAS_MAX_COUNT}</span> replicas if your
              project is on an XL compute or higher.
            </p>
            <Button
              className="mt-2"
              onClick={() =>
                onRecommendCompute(RECOMMENDED_COMPUTE_FOR_READ_REPLICAS.unlockMaxReplicas)
              }
            >
              Change to XL compute
            </Button>
          </>
        )}
      </>
    ),
  },
}
