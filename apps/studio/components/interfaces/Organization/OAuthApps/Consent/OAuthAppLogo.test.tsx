import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { OAuthAppLogo } from './OAuthAppLogo'
import { customRender } from '@/tests/lib/custom-render'

const UPLOADED_ICON = 'https://abcdefghijklmnop.supabase.co/storage/v1/object/public/icons/app.png'

describe('OAuthAppLogo', () => {
  test('falls back to the initial when there is no icon', () => {
    customRender(
      <OAuthAppLogo
        request={{ name: 'Stacksync', redirect_uri: 'https://app.stacksync.com/callback' }}
      />
    )

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('S')).toBeInTheDocument()
  })

  test('falls back to the initial when the icon fails to load', () => {
    customRender(
      <OAuthAppLogo
        request={{
          name: 'Stacksync',
          icon: UPLOADED_ICON,
          redirect_uri: 'https://app.stacksync.com/callback',
        }}
      />
    )

    fireEvent.error(screen.getByRole('img', { name: 'Stacksync' }))

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('S')).toBeInTheDocument()
  })
})
