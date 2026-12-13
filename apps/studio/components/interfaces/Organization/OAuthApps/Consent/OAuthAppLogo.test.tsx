import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { OAuthAppLogo, useOAuthAppLogo } from './OAuthAppLogo'
import { customRender } from '@/tests/lib/custom-render'

const UPLOADED_ICON = 'https://abcdefghijklmnop.supabase.co/storage/v1/object/public/icons/app.png'
const REPLACEMENT_ICON =
  'https://abcdefghijklmnop.supabase.co/storage/v1/object/public/icons/new.png'

function AppLogo({ icon }: { icon?: string }) {
  const name = 'Stacksync'
  const logo = useOAuthAppLogo({ name, icon, redirect_uri: 'https://app.stacksync.com/callback' })
  return <OAuthAppLogo name={name} {...logo} />
}

describe('OAuthAppLogo', () => {
  test('falls back to the initial when there is no icon', () => {
    customRender(<AppLogo />)

    expect(screen.queryByAltText('Stacksync')).not.toBeInTheDocument()
    expect(screen.getByText('S')).toBeVisible()
  })

  test('falls back to the initial when the icon fails to load', () => {
    customRender(<AppLogo icon={UPLOADED_ICON} />)

    fireEvent.error(screen.getByAltText('Stacksync'))

    expect(screen.queryByAltText('Stacksync')).not.toBeInTheDocument()
    expect(screen.getByText('S')).toBeVisible()
  })

  test('reveals an icon only after that source loads', () => {
    const { rerender } = customRender(<AppLogo icon={UPLOADED_ICON} />)

    expect(screen.getByAltText('Stacksync')).not.toBeVisible()
    expect(screen.queryByText('S')).not.toBeInTheDocument()
    fireEvent.load(screen.getByAltText('Stacksync'))
    expect(screen.getByRole('img', { name: 'Stacksync' })).toBeVisible()

    rerender(<AppLogo icon={REPLACEMENT_ICON} />)

    const replacement = screen.getByAltText('Stacksync')
    expect(replacement).toHaveAttribute('src', REPLACEMENT_ICON)
    expect(replacement).not.toBeVisible()
    fireEvent.load(replacement)
    expect(screen.getByRole('img', { name: 'Stacksync' })).toBeVisible()
  })
})
