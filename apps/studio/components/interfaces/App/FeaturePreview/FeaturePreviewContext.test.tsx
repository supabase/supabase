import { act, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import { describe, expect, test } from 'vitest'
import { z } from 'zod'

import { useFeaturePreviewModal } from './FeaturePreviewContext'
import { navigateToUrl } from '@/lib/navigation'
import { searchString } from '@/lib/search-params'
import { customRenderHook } from '@/tests/lib/custom-render'

const featurePreviewSearchSchema = z.object({
  featurePreviewModal: searchString(),
})

describe('useFeaturePreviewModal', () => {
  test('opens from ?featurePreviewModal= (including empty value), updates URL, and clears on close', async () => {
    const { result, router } = customRenderHook(() => useFeaturePreviewModal(), {
      initialUrl: '/project/default?featurePreviewModal=',
      searchValidator: featurePreviewSearchSchema,
    })

    expect(result.current.showFeaturePreviewModal).toBe(true)

    act(() => {
      result.current.selectFeaturePreview(LOCAL_STORAGE_KEYS.UI_PREVIEW_CLS)
    })

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe(
        `?featurePreviewModal=${LOCAL_STORAGE_KEYS.UI_PREVIEW_CLS}`
      )
      expect(result.current.selectedFeatureKey).toBe(LOCAL_STORAGE_KEYS.UI_PREVIEW_CLS)
    })

    act(() => {
      result.current.toggleFeaturePreviewModal(false)
    })

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('')
      expect(result.current.showFeaturePreviewModal).toBe(false)
    })
  })

  test('closes automatically when navigating to another route drops ?featurePreviewModal', async () => {
    const { result, router } = customRenderHook(() => useFeaturePreviewModal(), {
      initialUrl: `/project/default?featurePreviewModal=${LOCAL_STORAGE_KEYS.UI_PREVIEW_CLS}`,
      searchValidator: featurePreviewSearchSchema,
    })

    expect(result.current.showFeaturePreviewModal).toBe(true)

    await act(async () => {
      await navigateToUrl(router.navigate, '/project/default/database/column-privileges')
    })

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/project/default/database/column-privileges')
      expect(router.state.location.searchStr).toBe('')
      expect(result.current.showFeaturePreviewModal).toBe(false)
    })
  })
})
