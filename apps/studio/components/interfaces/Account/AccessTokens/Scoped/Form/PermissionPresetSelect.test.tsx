import { describe, expect, it, vi } from 'vitest'

import { getVisibleEntries } from '../../AccessToken.permissions'
import { PermissionPresetSelect } from './PermissionPresetSelect'
import { translatePage } from '@/tests/lib/browser-translation'
import { customRender } from '@/tests/lib/custom-render'

describe('PermissionPresetSelect on a translated page', () => {
  it('switches from a preset to Custom without a DOM error', () => {
    const props = { resourceAccess: 'account' as const, onApplyPreset: vi.fn() }
    const { rerender, getByRole } = customRender(
      <PermissionPresetSelect {...props} selection={{}} />
    )
    expect(getByRole('combobox', { name: 'Permission preset' })).toHaveTextContent('No access')
    translatePage()

    rerender(
      <PermissionPresetSelect
        {...props}
        selection={{ [getVisibleEntries('account')[0].key]: 'readwrite' }}
      />
    )
    expect(getByRole('combobox', { name: 'Permission preset' })).toHaveTextContent('Custom')
  })
})
