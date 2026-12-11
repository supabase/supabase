import { useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import type { ReactNode } from 'react'
import { Badge, Menu } from 'ui'

import { BUCKET_TYPES } from './Storage.constants'
import { useStorageV2Page } from './Storage.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import {
  UnavailableNavHoverCard,
  usePageUnavailableReason,
} from '@/components/ui/ProjectCapability/UnavailableNavHoverCard'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import {
  useIsAnalyticsBucketsEnabled,
  useIsVectorBucketsEnabled,
} from '@/data/config/project-storage-config-query'
import { useDeploymentMode } from '@/hooks/misc/useDeploymentMode'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { navigateToUrl } from '@/lib/navigation'
import { SHORTCUT_IDS, type ShortcutId } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const BUCKET_TYPE_SHORTCUTS: Record<keyof typeof BUCKET_TYPES, ShortcutId> = {
  files: SHORTCUT_IDS.NAV_STORAGE_FILES,
  analytics: SHORTCUT_IDS.NAV_STORAGE_ANALYTICS,
  vectors: SHORTCUT_IDS.NAV_STORAGE_VECTORS,
}

export const StorageMenuV2 = () => {
  const navigate = useNavigate()
  const { ref } = useParams()
  const page = useStorageV2Page()

  const { isCli, isPlatform } = useDeploymentMode()

  const { storageAnalytics, storageVectors } = useIsFeatureEnabled([
    'storage:analytics',
    'storage:vectors',
  ])

  const isAnalyticsBucketsEnabled = useIsAnalyticsBucketsEnabled({ projectRef: ref })
  const isVectorBucketsEnabled = useIsVectorBucketsEnabled({ projectRef: ref })

  const showAnalytics = isPlatform && storageAnalytics
  const showVectors = (isPlatform && storageVectors) || isCli

  const goTo = (path: string) => () =>
    void navigateToUrl(navigate, `/project/${ref}/storage/${path}`)

  useShortcut(SHORTCUT_IDS.NAV_STORAGE_FILES, goTo('files'))
  useShortcut(SHORTCUT_IDS.NAV_STORAGE_ANALYTICS, goTo('analytics'), { enabled: showAnalytics })
  useShortcut(SHORTCUT_IDS.NAV_STORAGE_VECTORS, goTo('vectors'), { enabled: showVectors })
  useShortcut(SHORTCUT_IDS.NAV_STORAGE_S3, goTo('s3'), { enabled: isPlatform })
  useShortcut(SHORTCUT_IDS.NAV_STORAGE_SIGNING_KEYS, goTo('signing-keys'), { enabled: isPlatform })

  const bucketTypes = Object.entries(BUCKET_TYPES).filter(([key]) => {
    if (key === 'analytics') return showAnalytics
    if (key === 'vectors') return showVectors
    return true
  })

  return (
    <Menu type="pills" className="my-2 md:my-4 flex grow flex-col">
      <div className="space-y-4">
        <div className="md:mx-3">
          <Menu.Group title={<span className="uppercase font-mono">Manage</span>} />

          {bucketTypes.map(([type, config]) => {
            const isSelected = page === type
            const isAlphaEnabled =
              (type === 'analytics' && isAnalyticsBucketsEnabled) ||
              (type === 'vectors' && isVectorBucketsEnabled)
            const shortcutId = BUCKET_TYPE_SHORTCUTS[type as keyof typeof BUCKET_TYPES]

            return (
              <div key={type}>
                <StorageMenuLink
                  href={`/project/${ref}/storage/${type}`}
                  label={config.displayName}
                  isActive={isSelected}
                  shortcutId={shortcutId}
                >
                  <div className="flex items-center justify-between">
                    <p className="truncate">{config.displayName}</p>
                    {isAlphaEnabled && <Badge variant="success">New</Badge>}
                  </div>
                </StorageMenuLink>
              </div>
            )
          })}
        </div>

        {isPlatform && (
          <>
            <div className="h-px w-[calc(100%-1.5rem)] mx-auto md:w-full bg-border" />
            <div className="md:mx-3">
              <Menu.Group title={<span className="uppercase font-mono">Configuration</span>} />

              <StorageMenuLink
                href={`/project/${ref ?? '_'}/storage/s3`}
                label="S3"
                isActive={page === 's3'}
                shortcutId={SHORTCUT_IDS.NAV_STORAGE_S3}
              >
                <p className="truncate">S3</p>
              </StorageMenuLink>

              <StorageMenuLink
                href={`/project/${ref ?? '_'}/storage/signing-keys`}
                label="URL signing keys"
                isActive={page === 'signing-keys'}
                shortcutId={SHORTCUT_IDS.NAV_STORAGE_SIGNING_KEYS}
              >
                <p className="truncate">URL signing keys</p>
              </StorageMenuLink>
            </div>
          </>
        )}
      </div>
    </Menu>
  )
}

interface StorageMenuLinkProps {
  href: string
  label: string
  isActive: boolean
  shortcutId?: ShortcutId
  children: ReactNode
}

/** A menu link, shown disabled with why when the project's type doesn't include the page */
const StorageMenuLink = ({ href, label, isActive, shortcutId, children }: StorageMenuLinkProps) => {
  const unavailableReason = usePageUnavailableReason(href)
  const menuItem = (
    <Menu.Item rounded active={isActive}>
      {children}
    </Menu.Item>
  )

  if (unavailableReason !== undefined) {
    return (
      <UnavailableNavHoverCard label={label} url={href}>
        <div className="opacity-50 pointer-events-none">{menuItem}</div>
      </UnavailableNavHoverCard>
    )
  }

  const link = <DynamicLink href={href}>{menuItem}</DynamicLink>
  return shortcutId ? (
    <ShortcutTooltip shortcutId={shortcutId} side="right" delayDuration={1000}>
      {link}
    </ShortcutTooltip>
  ) : (
    link
  )
}
