import { useCallback } from 'react'
import { toast } from 'sonner'
import { copyToClipboard } from 'ui'

import { URL_EXPIRY_DURATION } from '../Storage.constants'
import { fetchFileUrl } from './useFetchFileUrlQuery'
import { useSelectedBucket } from '@/components/interfaces/Storage/FilesBuckets/useSelectedBucket'
import { useProjectApiUrl } from '@/data/config/project-endpoint-query'
import { useStorageExplorerStateSnapshot } from '@/state/storage-explorer'

export const useCopyUrl = () => {
  const { projectRef } = useStorageExplorerStateSnapshot()
  const { data: selectedBucket } = useSelectedBucket()

  const { hostEndpoint, customEndpoint } = useProjectApiUrl({ projectRef })
  const isCustomDomainActive = !!customEndpoint

  const getFileUrl = useCallback(
    (filePath: string, expiresIn?: URL_EXPIRY_DURATION, versionId?: string) => {
      if (!selectedBucket) return Promise.reject(new Error('Bucket has not loaded'))
      return fetchFileUrl(
        filePath,
        projectRef,
        selectedBucket.id,
        selectedBucket.public,
        expiresIn,
        versionId,
        versionId !== undefined
      )
    },
    [projectRef, selectedBucket]
  )

  const onCopyUrl = useCallback(
    (filePath: string, expiresIn?: URL_EXPIRY_DURATION, versionId?: string) => {
      const formattedUrl = getFileUrl(filePath, expiresIn, versionId).then((url) => {
        return isCustomDomainActive && hostEndpoint
          ? url.replace(hostEndpoint, customEndpoint)
          : url
      })

      return copyToClipboard(formattedUrl, () => {
        toast.success(`Copied URL for ${filePath} to clipboard.`)
      })
    },
    [customEndpoint, getFileUrl, hostEndpoint, isCustomDomainActive]
  )

  return { onCopyUrl }
}
