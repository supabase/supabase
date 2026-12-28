import { queryOptions } from '@tanstack/react-query'
import { components } from 'api-types'

import { listBucketObjectsV2 } from '../bucket-objects-list-mutation'
import { storageKeys } from '../keys'
import { IS_PLATFORM } from '@/lib/constants'

type StorageObjectV2 = components['schemas']['StorageListResponseV2_Output']['objects'][number]

/**
 * A `delete marker` can outlive the delete, so a live file's history can contain them.
 * Restores read as overwrites: the list endpoint carries no provenance field.
 */
export type ObjectVersionAction = 'initial upload' | 'overwrite' | 'delete marker'

export interface ObjectVersion {
  versionId: string
  size: number
  /** An overwrite can change the type, so each version carries its own. */
  mimeType?: string
  createdAt: string
  archivedAt: string | null
  isCurrent: boolean
  action: ObjectVersionAction
}

export interface LifecyclePolicy {
  /** `null` when no age condition is set. */
  expiryDays: number | null
  /** `null` when no version cap is set. */
  maxVersions: number | null
}

export type ObjectVersionsVariables = {
  projectRef?: string
  bucketId?: string
  /** The object's full path within the bucket, not just its leaf name. */
  path?: string
  lifecyclePolicy?: LifecyclePolicy
}

// The ceiling the list endpoint accepts.
const MAX_VERSIONS = 1000

/** Current first, then newest archived version. The oldest upload has no explicit flag. */
export const toObjectVersions = (objects: readonly StorageObjectV2[]): ObjectVersion[] => {
  const versions = objects
    .filter((object) => !!object.version)
    .map((object) => ({
      versionId: object.version as string,
      size: Number(object.metadata?.size ?? 0),
      // `metadata` is an untyped bag, so narrow rather than trust it.
      mimeType:
        typeof object.metadata?.mimetype === 'string' ? object.metadata.mimetype : undefined,
      createdAt: object.created_at ?? object.updated_at ?? '',
      archivedAt: object.archived_at ?? null,
      isCurrent: !object.archived_at,
      isDeleteMarker: !!object.is_delete_marker,
    }))

  const oldestUpload = versions
    .filter((version) => !version.isDeleteMarker)
    .reduce<(typeof versions)[number] | undefined>(
      (oldest, version) =>
        oldest === undefined || version.createdAt < oldest.createdAt ? version : oldest,
      undefined
    )

  return versions
    .sort((a, b) => {
      if (a.archivedAt === null) return b.archivedAt === null ? 0 : -1
      if (b.archivedAt === null) return 1
      return b.archivedAt.localeCompare(a.archivedAt)
    })
    .map(({ isDeleteMarker, ...version }) => {
      if (isDeleteMarker) return { ...version, action: 'delete marker' as const }
      return {
        ...version,
        action:
          version.versionId === oldestUpload?.versionId
            ? ('initial upload' as const)
            : ('overwrite' as const),
      }
    })
}

async function getObjectVersions(
  { projectRef, bucketId, path }: ObjectVersionsVariables,
  signal?: AbortSignal
) {
  if (!projectRef) throw new Error('projectRef is required')
  if (!bucketId) throw new Error('bucketId is required')
  if (!path) throw new Error('path is required')

  const data = await listBucketObjectsV2(
    {
      projectRef,
      bucketId,
      prefix: path,
      options: {
        limit: MAX_VERSIONS,
        with_delimiter: false,
        // Without `exactMatch` the path reads as a prefix, returning every sibling that shares it.
        exactMatch: true,
        noncurrentVersions: 'include',
        deleteMarkers: 'include',
      },
    },
    signal
  )

  return toObjectVersions(data.objects)
}

export const objectVersionsQueryOptions = ({
  projectRef,
  bucketId,
  path,
  lifecyclePolicy,
}: ObjectVersionsVariables) =>
  queryOptions({
    queryKey: storageKeys.objectVersions(projectRef, bucketId, path, lifecyclePolicy),
    queryFn: ({ signal }) => getObjectVersions({ projectRef, bucketId, path }, signal),
    enabled:
      IS_PLATFORM &&
      typeof projectRef !== 'undefined' &&
      typeof bucketId !== 'undefined' &&
      typeof path !== 'undefined',
  })
