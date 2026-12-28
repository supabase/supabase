import { proxy } from 'valtio'

import type { UploadProgress } from '@/components/interfaces/Storage/StorageExplorer/StorageExplorer.utils'

/**
 * Upload progress and abort callbacks. Stays a valtio store because tus reports progress
 * through callbacks that React Query has no hook into.
 */
export function createUploadStore() {
  const store = proxy({
    uploadProgresses: [] as UploadProgress[],

    abortUploadCallbacks: {} as { [key: string]: (() => void)[] },
    addAbortCallback: (toastId: string | number, callback: () => void) => {
      if (!Array.isArray(store.abortUploadCallbacks[toastId])) {
        store.abortUploadCallbacks[toastId] = []
      }
      store.abortUploadCallbacks[toastId].push(callback)
    },
    abortUploads: (toastId: string | number) => {
      store.abortUploadCallbacks[toastId].forEach((callback) => callback())
      store.abortUploadCallbacks[toastId] = []
    },
  })
  return store
}

export type UploadStore = ReturnType<typeof createUploadStore>
