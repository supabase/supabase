import { useHotkey } from '@tanstack/react-hotkeys'
import type { AppHotkeyId } from '@tanstack/react-hotkeys'
import { Link, useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import { Badge, Menu } from 'ui'

import { BUCKET_TYPES } from './Storage.constants'
import { useStorageV2Page } from './Storage.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import {
  useIsAnalyticsBucketsEnabled,
  useIsVectorBucketsEnabled,
} from '@/data/config/project-storage-config-query'
import { useDeploymentMode } from '@/hooks/misc/useDeploymentMode'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'
import { navigateToUrl } from '@/lib/navigation'

const BUCKET_TYPE_SHORTCUTS: Record<keyof typeof BUCKET_TYPES, AppHotkeyId> = {
  files: 'nav.storage-files',
  analytics: 'nav.storage-analytics',
  vectors: 'nav.storage-vectors',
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

  const showAnalytics = isPlatform && storageAnalytics && isAnalyticsBucketsEnabled
  const showVectors = (isPlatform && storageVectors && isVectorBucketsEnabled) || isCli

  const goTo = (path: string) => () =>
    void navigateToUrl(navigate, `/project/${ref}/storage/${path}`)

  useHotkey(appHotkeys['nav.storage-files'], goTo('files'))
  useHotkey(appHotkeys['nav.storage-analytics'], goTo('analytics'), { enabled: showAnalytics })
  useHotkey(appHotkeys['nav.storage-vectors'], goTo('vectors'), { enabled: showVectors })
  useHotkey(appHotkeys['nav.storage-s3'], goTo('s3'), { enabled: isPlatform })
  useHotkey(appHotkeys['nav.storage-signing-keys'], goTo('signing-keys'), { enabled: isPlatform })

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
            const isAlphaEnabled = type === 'analytics' && isAnalyticsBucketsEnabled
            const shortcutId = BUCKET_TYPE_SHORTCUTS[type as keyof typeof BUCKET_TYPES]

            const item = (
              <DynamicLink href={`/project/${ref}/storage/${type}`}>
                <Menu.Item rounded active={isSelected}>
                  <div className="flex items-center justify-between">
                    <p className="truncate">{config.displayName}</p>
                    {isAlphaEnabled && <Badge variant="success">New</Badge>}
                  </div>
                </Menu.Item>
              </DynamicLink>
            )

            return (
              <div key={type}>
                {shortcutId ? (
                  <ShortcutTooltip shortcutId={shortcutId} side="right" delayDuration={1000}>
                    {item}
                  </ShortcutTooltip>
                ) : (
                  item
                )}
              </div>
            )
          })}
        </div>

        {isPlatform && (
          <>
            <div className="h-px w-[calc(100%-1.5rem)] mx-auto md:w-full bg-border" />
            <div className="md:mx-3">
              <Menu.Group title={<span className="uppercase font-mono">Configuration</span>} />

              <ShortcutTooltip
                shortcutId={'nav.storage-s3'}
                side="right"
                delayDuration={1000}
              >
                <Link to="/project/$ref/storage/s3" params={{ ref: ref ?? '_' }}>
                  <Menu.Item rounded active={page === 's3'}>
                    <p className="truncate">S3</p>
                  </Menu.Item>
                </Link>
              </ShortcutTooltip>

              <ShortcutTooltip
                shortcutId={'nav.storage-signing-keys'}
                side="right"
                delayDuration={1000}
              >
                <Link to="/project/$ref/storage/signing-keys" params={{ ref: ref ?? '_' }}>
                  <Menu.Item rounded active={page === 'signing-keys'}>
                    <p className="truncate">URL signing keys</p>
                  </Menu.Item>
                </Link>
              </ShortcutTooltip>
            </div>
          </>
        )}
      </div>
    </Menu>
  )
}
