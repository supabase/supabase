'use client'

import { useState } from 'react'
import { Button, cn, DialogFooter, DialogSection, DialogSectionSeparator, Label, Switch } from 'ui'

import { Admonition } from '../Admonition'
import {
  DialogDisclosure,
  DialogDisclosureContent,
  DialogDisclosureTrigger,
} from '../DialogDisclosure'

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
  const optionalServices = categories
    ?.filter((category) => !category.isEssential)
    .flatMap((category) => category.services)
  // Partial consent counts as opted in, so the notice never claims an opt-out that isn't saved.
  const isSavedAllowed = optionalServices?.some((service) => service.consent.status) ?? false
  const isPartial = isSavedAllowed && !optionalServices?.every((service) => service.consent.status)
  // Only the visitor's own change is stored, so consent that loads after the modal opens still shows.
  const [choice, setChoice] = useState<boolean | null>(null)
  const isAllowed = choice ?? isSavedAllowed
  const [isGpcConflictOpen, setIsGpcConflictOpen] = useState(false)

  const handleCheckedChange = (checked: boolean) => {
    setChoice(checked)
    setIsGpcConflictOpen(checked && isGpcDetected)
  }

  const keepOptOut = () => {
    setChoice(false)
    setIsGpcConflictOpen(false)
  }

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
          You can opt out below. Opting out won't affect essential cookies, and you'll still have
          full access to our website and services.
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
          </>
        )}
        {/* Always mounted so screen readers announce consent that loads or changes while open. */}
        <p
          role="status"
          className={cn('text-xs text-foreground-lighter', categories === null && 'sr-only')}
        >
          {categories !== null && (
            <>
              You are currently {isSavedAllowed ? 'opted in to' : 'opted out of'} the sale and
              sharing of your personal information.
            </>
          )}
        </p>
        {categories !== null && isGpcDetected && (
          <p className="text-xs text-brand-600">
            ✓ We detected your Global Privacy Control signal and have applied it as an opt-out for
            this browser.
          </p>
        )}
      </DialogSection>
      <DialogSectionSeparator />
      <DialogDisclosure>
        <DialogDisclosureTrigger className="px-4 py-4 font-medium text-foreground md:px-5">
          Other ways to opt out
        </DialogDisclosureTrigger>
        <DialogDisclosureContent>
          <DialogSection className="pt-1 text-sm text-foreground-light">
            <p>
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
        </DialogDisclosureContent>
      </DialogDisclosure>
      <DialogFooter>
        <Button onClick={onCancel}>Cancel</Button>
        {categories !== null && (
          <Button
            disabled={isGpcConflictOpen}
            // Saving partial consent as allowed would widen it to every service.
            onClick={() => (isPartial && isAllowed ? onCancel() : onSave(isAllowed))}
          >
            Save my choices
          </Button>
        )}
      </DialogFooter>
    </>
  )
}
