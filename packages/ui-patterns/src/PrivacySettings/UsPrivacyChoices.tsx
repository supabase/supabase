'use client'

import { useState } from 'react'
import { Button, DialogFooter, DialogSection, DialogSectionSeparator, Label, Switch } from 'ui'

import { Admonition } from '../Admonition'

const SWITCH_ID = 'allow-sale-and-sharing'

interface ConsentCategory {
  isEssential: boolean
  services: readonly { consent: { status: boolean } }[]
}

interface UsPrivacyChoicesProps {
  categories: readonly ConsentCategory[] | null
  isGpcDetected: boolean
  onSave: (isAllowed: boolean) => void
  onCancel: () => void
}

export const UsPrivacyChoices = ({
  categories,
  isGpcDetected,
  onSave,
  onCancel,
}: UsPrivacyChoicesProps) => {
  const [isAllowed, setIsAllowed] = useState(
    () =>
      categories
        ?.filter((category) => !category.isEssential)
        .every((category) => category.services.every((service) => service.consent.status)) ?? false
  )
  const [isGpcConflictOpen, setIsGpcConflictOpen] = useState(false)

  const handleCheckedChange = (checked: boolean) => {
    setIsAllowed(checked)
    setIsGpcConflictOpen(checked && isGpcDetected)
  }

  const keepOptOut = () => {
    setIsAllowed(false)
    setIsGpcConflictOpen(false)
  }

  const isOptedIn = isAllowed && !isGpcConflictOpen

  return (
    <>
      <DialogSection className="space-y-3 text-sm">
        <p>
          California residents have the right to opt out of the "sale" or "sharing" of their
          personal information.
        </p>
        <p className="text-foreground-light">
          We use cookies and similar technologies to operate our website and to help measure and
          personalize our advertising. Some of these (for example, advertising and analytics
          partners that receive your device identifiers or browsing activity) may count as "selling"
          or "sharing" personal information under California law.
        </p>
        <p className="text-foreground-light">
          You can opt out below. Opting out won't affect strictly necessary cookies, and you'll
          still have full access to our website and services.
        </p>
      </DialogSection>
      <DialogSectionSeparator />
      <DialogSection className="space-y-3 text-sm">
        {categories === null ? (
          <Admonition
            type="warning"
            title="Unable to Load Privacy Settings"
            description={
              <>
                We couldn't load the privacy settings due to an ad blocker or network error. Please
                disable any ad blockers and try again. If the problem persists, please{' '}
                <a href="https://supabase.com/dashboard/support/new" className="underline">
                  contact support
                </a>
                .
              </>
            }
          />
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              <Label className="text-sm" htmlFor={SWITCH_ID}>
                Allow sale and sharing of my personal information
              </Label>
              <Switch id={SWITCH_ID} checked={isAllowed} onCheckedChange={handleCheckedChange} />
            </div>
            {isGpcConflictOpen && (
              <Admonition
                type="warning"
                description="Your browser's Global Privacy Control signal asked us not to sell or share your information. Do you want to allow sale and sharing in this browser anyway?"
                actions={
                  <>
                    <Button onClick={() => setIsGpcConflictOpen(false)}>Confirm</Button>
                    <Button onClick={keepOptOut}>Keep my opt-out</Button>
                  </>
                }
              />
            )}
            <p className="text-xs text-foreground-lighter">
              You are currently {isOptedIn ? 'opted in to' : 'opted out of'} the sale and sharing of
              your personal information.
            </p>
            {isGpcDetected && (
              <p className="text-xs text-brand-600">
                ✓ We detected your Global Privacy Control signal and have applied it as an opt-out
                for this browser.
              </p>
            )}
          </>
        )}
        <p className="text-xs text-foreground-lighter">
          Your choice takes effect as soon as possible and applies to this browser. To opt out
          across devices, or from sharing that doesn't use cookies, email{' '}
          <a href="mailto:privacy@supabase.com" className="underline">
            privacy@supabase.com
          </a>
          . You can change your choice at any time. See our{' '}
          <a href="https://supabase.com/privacy" className="underline">
            Privacy Policy
          </a>{' '}
          for details on the categories of personal information we sell or share and your other
          privacy rights.
        </p>
      </DialogSection>
      <DialogFooter>
        <Button onClick={onCancel}>Cancel</Button>
        {categories !== null && (
          <Button disabled={isGpcConflictOpen} onClick={() => onSave(isAllowed)}>
            Save my choices
          </Button>
        )}
      </DialogFooter>
    </>
  )
}
