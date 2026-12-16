import { safeLocalStorage, useAuth, useFeatureFlags, useFlag, useUser } from 'common'
import dayjs from 'dayjs'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import {
  AccountSecuritySuggestion,
  ACCOUNT_SECURITY_SUGGESTION_TITLE,
} from './AccountSecuritySuggestion'
import { RecoveryInterstitial } from './RecoveryInterstitial/RecoveryInterstitial'
import { getRecoveryGap, type RecoveryGap } from './RecoveryInterstitial/RecoveryInterstitial.utils'
import { RecoveryTakeover } from './RecoveryTakeover'
import { useAuthenticatorAssuranceLevelQuery } from '@/data/profile/mfa-authenticator-assurance-level-query'
import { useAccountRecovery } from '@/hooks/misc/useAccountRecovery'
import {
  canInterruptRecoveryRoute,
  isRecoveryReminderSnoozed,
  readRecoveryReminderSnooze,
  resetRecoveryReminderSession,
} from '@/lib/account-recovery/recovery-reminder'
import { BASE_PATH, IS_PLATFORM } from '@/lib/constants'
import { CLAUDE_IDENTITY_PROVIDER } from '@/lib/external-identity-providers'
import { useTrack } from '@/lib/telemetry/track'

const getSuggestionSnoozeKey = (userId: string) => `account-security-suggestion:${userId}`

export const RecoveryReminderController = ({
  href,
  children,
}: {
  children?: ReactNode
  href: string
}) => {
  const user = useUser()
  const { session, isLoading } = useAuth()
  const { configcat, hasLoaded, isConfigCatStale } = useFeatureFlags()
  const isRolloutEnabled = useFlag('enableAccountRecoveryInterstitial')
  const internalHref =
    BASE_PATH && href.startsWith(`${BASE_PATH}/`) ? href.slice(BASE_PATH.length) : href
  const isEnabled =
    IS_PLATFORM &&
    hasLoaded === true &&
    !isConfigCatStale &&
    isRolloutEnabled === true &&
    !!session &&
    !!user?.id &&
    !isLoading &&
    canInterruptRecoveryRoute(internalHref)
  const assurance = useAuthenticatorAssuranceLevelQuery({ enabled: isEnabled })
  const hasVerifiedSession =
    isEnabled && assurance.isSuccess && assurance.data.currentLevel === assurance.data.nextLevel
  const recovery = useAccountRecovery({ enabled: hasVerifiedSession })
  const gap = getRecoveryGap(recovery.findings)
  const isClaudeOnly = recovery.singleIdentityProvider === CLAUDE_IDENTITY_PROVIDER.authProvider
  const createdAt = dayjs(user?.created_at)
  const eligibleAt = isClaudeOnly ? createdAt.add(48, 'hour') : createdAt.add(6, 'month')
  const isOldEnoughForSuggestion = !!user?.created_at && eligibleAt.valueOf() <= Date.now()
  const canSuggestPassword =
    configcat?.enableAccountSecuritySuggestion === true &&
    isOldEnoughForSuggestion &&
    recovery.findings.some((finding) => finding.id === 'single-oauth-identity')
  const candidate = gap ?? (canSuggestPassword ? 'password' : null)
  const track = useTrack()
  const [reminder, setReminder] = useState<{
    userId: string
    gap: RecoveryGap | 'password'
  } | null>(null)
  const dismissedGap = useRef<string | null>(null)
  const suggestionSnoozeFallback = useRef<{ userId: string; expiresAt: number } | null>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const isShowing = hasVerifiedSession && reminder?.userId === user?.id

  useEffect(() => {
    if (!hasVerifiedSession || (reminder && reminder.userId !== user?.id)) {
      setReminder(null)
      dismissedGap.current = null
      return
    }
    if (!candidate) dismissedGap.current = null
    if (recovery.isPending || recovery.isFetching || recovery.isError) return
    if (reminder?.gap === 'password' && candidate !== 'password') {
      setReminder(null)
      return
    }
    if (reminder || !candidate || !user?.id) return
    const userId = user.id
    const isSnoozed = () => {
      if (candidate !== 'password') {
        return isRecoveryReminderSnoozed(readRecoveryReminderSnooze(userId), candidate)
      }
      const fallback = suggestionSnoozeFallback.current
      const expiresAt =
        fallback?.userId === userId
          ? fallback.expiresAt
          : Number(safeLocalStorage.getItem(getSuggestionSnoozeKey(userId)))
      return Number.isFinite(expiresAt) && expiresAt > Date.now()
    }
    if (isSnoozed()) return
    const show = () => {
      if (
        dismissedGap.current === `${userId}:${candidate}` ||
        isSnoozed() ||
        document.querySelector(
          '[role="dialog"]:not([data-state="closed"]), [role="alertdialog"]:not([data-state="closed"]), [role="menu"][data-state="open"]'
        )
      )
        return
      observer.disconnect()
      previousFocus.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      setReminder({ userId, gap: candidate })
      if (candidate === 'password') {
        track('backup_sign_in_suggestion_exposed')
      } else {
        track('account_recovery_reminder_exposed', { gap: candidate })
      }
    }
    const observer = new MutationObserver(show)
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-state'],
    })
    show()
    return () => observer.disconnect()
  }, [
    hasVerifiedSession,
    href,
    candidate,
    reminder,
    recovery.isPending,
    recovery.isFetching,
    recovery.isError,
    track,
    user?.id,
  ])

  useEffect(() => {
    const userId = user?.id
    return () => {
      if (userId) resetRecoveryReminderSession(userId)
    }
  }, [user?.id])

  const dismissSuggestion = () => {
    if (reminder?.gap !== 'password') return
    const { userId } = reminder
    const key = getSuggestionSnoozeKey(userId)
    const expiresAt = dayjs().add(30, 'day').valueOf()
    const value = String(expiresAt)
    safeLocalStorage.setItem(key, value)
    suggestionSnoozeFallback.current =
      safeLocalStorage.getItem(key) === value ? null : { userId, expiresAt }
    setReminder(null)
  }

  return (
    <>
      <div className="contents" inert={isShowing}>
        {children}
      </div>
      {isShowing && reminder?.gap === 'password' && (
        <RecoveryTakeover
          title={ACCOUNT_SECURITY_SUGGESTION_TITLE}
          restoreFocusTo={previousFocus.current}
          onDismiss={dismissSuggestion}
        >
          <AccountSecuritySuggestion
            provider={recovery.singleIdentityProvider}
            onAddPasswordClick={() => track('backup_sign_in_add_password_clicked')}
            onConnectProviderClick={() => track('backup_sign_in_connect_provider_clicked')}
            onDismiss={dismissSuggestion}
          />
        </RecoveryTakeover>
      )}
      {isShowing && reminder && reminder.gap !== 'password' && (
        <RecoveryTakeover restoreFocusTo={previousFocus.current}>
          <RecoveryInterstitial
            onDismiss={() => {
              if (!readRecoveryReminderSnooze(reminder.userId))
                dismissedGap.current = `${reminder.userId}:${reminder.gap}`
              setReminder(null)
            }}
          />
        </RecoveryTakeover>
      )}
    </>
  )
}
