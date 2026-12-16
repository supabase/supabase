import { createFileRoute, Outlet, useMatches } from '@tanstack/react-router'

import { StorageBucketsLayout } from '@/components/layouts/StorageLayout/StorageBucketsLayout'
import StorageLayout from '@/components/layouts/StorageLayout/StorageLayout'

export const Route = createFileRoute('/project/$ref/storage')({
  component: StorageShell,
})

function StorageShell() {
  // `select` form across each field — only re-render when the specific
  // value changes. See routes/_app.tsx for the full rationale.
  const title = useMatches({
    select: (matches) => matches[matches.length - 1]?.staticData.storageLayoutTitle ?? '',
  })
  // Most storage leaves wrap in <StorageBucketsLayout> (the bucket-tab
  // sub-nav). Bucket detail pages (files/analytics/vectors $bucketId) skip
  // it and render a full-bleed bucket UI under StorageLayout only.
  const skipBuckets = useMatches({
    select: (matches) => matches[matches.length - 1]?.staticData.skipStorageBucketsLayout ?? false,
  })
  const bucketsTitle = useMatches({
    select: (matches) => matches[matches.length - 1]?.staticData.storageBucketsLayoutTitle,
  })
  const bucketsHideSubtitle = useMatches({
    select: (matches) =>
      matches[matches.length - 1]?.staticData.storageBucketsLayoutHideSubtitle ?? false,
  })

  if (skipBuckets) {
    return (
      <StorageLayout title={title}>
        <Outlet />
      </StorageLayout>
    )
  }

  return (
    <StorageLayout title={title}>
      <StorageBucketsLayout title={bucketsTitle} hideSubtitle={bucketsHideSubtitle}>
        <Outlet />
      </StorageBucketsLayout>
    </StorageLayout>
  )
}
