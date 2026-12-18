'use client'

import { FrameworkLink } from 'common/framework'
import { useId, useRef, useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  DialogDescription,
  DialogFooter,
  DialogSection,
  DialogSectionSeparator,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  Switch,
} from 'ui'

import { Admonition } from '../Admonition'
import {
  DialogDisclosure,
  DialogDisclosureContent,
  DialogDisclosureTrigger,
} from '../DialogDisclosure'

const INLINE_LINK_CLASS_NAME =
  'underline underline-offset-2 decoration-inherit transition-colors hover:text-foreground hover:decoration-foreground focus-ring'
const PRIVACY_EMAIL = 'privacy@supabase.com'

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
  const switchId = useId()
  const switchRef = useRef<HTMLButtonElement>(null)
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
    if (checked && isGpcDetected) {
      setIsGpcConflictOpen(true)
      return
    }

    setChoice(checked)
  }

  return (
    <>
      <DialogSection className="flex flex-col gap-3 text-sm text-foreground-light">
        <DialogDescription className="text-foreground-light">
          California residents have the right to opt out of the “sale” or “sharing” of their
          personal information.
        </DialogDescription>
        <p>
          You can opt out below. Opting out won’t affect essential cookies, and you’ll still have
          full access to our website and services.
        </p>
        {categories !== null && isGpcDetected && !isSavedAllowed && !isAllowed && (
          <Admonition
            type="success"
            description="We detected your Global Privacy Control signal and have applied it as an opt-out for this browser."
          />
        )}
      </DialogSection>
      <DialogSectionSeparator />
      <DialogSection className="flex flex-col gap-3 text-sm">
        {categories === null && (
          <Admonition
            type="warning"
            title="Unable to load privacy settings"
            description={
              <>
                If you use an ad blocker, pause it for this site and reload. You can also email{' '}
                <FrameworkLink href={`mailto:${PRIVACY_EMAIL}`} className={INLINE_LINK_CLASS_NAME}>
                  {PRIVACY_EMAIL}
                </FrameworkLink>{' '}
                to opt out.
              </>
            }
          />
        )}
        <Field orientation="horizontal" className={categories === null ? 'sr-only' : undefined}>
          <FieldContent>
            {categories !== null && (
              <FieldLabel className="text-sm" htmlFor={switchId}>
                Allow sale and sharing of my personal information
              </FieldLabel>
            )}
            <FieldDescription className="text-foreground-light">
              {/* Always mounted so screen readers announce consent that loads or changes while open. */}
              <span role="status">
                {categories !== null &&
                  (isSavedAllowed ? 'Currently opted in.' : 'Currently opted out.')}
              </span>
              {categories !== null && (
                <> Changes you save apply to this browser and take effect as soon as possible.</>
              )}
            </FieldDescription>
          </FieldContent>
          {categories !== null && (
            <Switch
              ref={switchRef}
              id={switchId}
              checked={isAllowed}
              onCheckedChange={handleCheckedChange}
            />
          )}
        </Field>
      </DialogSection>
      <DialogSectionSeparator />
      <DialogDisclosure>
        <DialogDisclosureTrigger className="px-4 py-4 font-medium text-foreground md:px-5">
          How we use cookies
        </DialogDisclosureTrigger>
        <DialogDisclosureContent>
          <DialogSection className="pt-1 text-sm text-foreground-light">
            <p>
              We use cookies and similar technologies to operate our website and to help measure and
              personalize our advertising. Some of these (for example, advertising and analytics
              partners that receive your device identifiers or browsing activity) may count as
              “selling” or “sharing” personal information under California law.
            </p>
          </DialogSection>
        </DialogDisclosureContent>
      </DialogDisclosure>
      <DialogSectionSeparator />
      <DialogDisclosure>
        <DialogDisclosureTrigger className="px-4 py-4 font-medium text-foreground md:px-5">
          Other ways to opt out
        </DialogDisclosureTrigger>
        <DialogDisclosureContent>
          <DialogSection className="pt-1 text-sm text-foreground-light">
            <p>
              To opt out across devices, or from sharing that doesn’t use cookies, email{' '}
              <FrameworkLink href={`mailto:${PRIVACY_EMAIL}`} className={INLINE_LINK_CLASS_NAME}>
                {PRIVACY_EMAIL}
              </FrameworkLink>
              . You can change your choice at any time. See our{' '}
              <FrameworkLink href="https://supabase.com/privacy" className={INLINE_LINK_CLASS_NAME}>
                Privacy Policy
              </FrameworkLink>{' '}
              for details on the categories of personal information we sell or share and your other
              privacy rights.
            </p>
          </DialogSection>
        </DialogDisclosureContent>
      </DialogDisclosure>
      <DialogFooter>
        <Button size="tiny" onClick={onCancel}>
          Cancel
        </Button>
        {categories !== null && (
          <Button
            size="tiny"
            variant="primary"
            disabled={isGpcConflictOpen}
            // Saving partial consent as allowed would widen it to every service.
            onClick={() => (isPartial && isAllowed ? onCancel() : onSave(isAllowed))}
          >
            Save
          </Button>
        )}
      </DialogFooter>
      <AlertDialog
        open={categories !== null && isGpcConflictOpen}
        onOpenChange={setIsGpcConflictOpen}
      >
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            if (!switchRef.current) return
            event.preventDefault()
            switchRef.current.focus()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Allow sale and sharing</AlertDialogTitle>
            <AlertDialogDescription>
              Your browser’s Global Privacy Control signal asked us to keep you opted out. This will
              instead allow sale and sharing in this browser.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep my opt-out</AlertDialogCancel>
            <AlertDialogAction onClick={() => setChoice(true)}>Allow</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
