import { LOCAL_STORAGE_KEYS } from 'common'

import { useLocalStorage } from './useLocalStorage'

export type LastSignInType = string | null

export function useLastSignIn() {
  return useLocalStorage<LastSignInType>(LOCAL_STORAGE_KEYS.LAST_SIGN_IN_METHOD, null)
}

export function useLastSSOSignInEmail() {
  return useLocalStorage<string | null>(LOCAL_STORAGE_KEYS.LAST_SSO_SIGN_IN_EMAIL, null)
}
