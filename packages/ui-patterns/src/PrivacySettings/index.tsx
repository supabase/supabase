'use client'

import { useConsentState } from 'common/consent-state'
import { useGlobalPrivacyControl } from 'common/global-privacy-control'
import { getPrivacyLinkLabel, isUsOptOutVisitor, readVisitorCountry } from 'common/visitor-country'
import { PropsWithChildren, useEffect, useState } from 'react'
import {
  Button,
  cn,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  DialogTrigger,
  Label,
  Switch,
} from 'ui'

import { Admonition } from '../Admonition'
import { UsPrivacyChoices } from './UsPrivacyChoices'

export const PrivacySettingsLabel = () => {
  const [country, setCountry] = useState<string>()
  const [hasReadCountry, setHasReadCountry] = useState(false)

  useEffect(() => {
    setCountry(readVisitorCountry(document.cookie))
    setHasReadCountry(true)
  }, [])

  // Hidden until the country cookie is read, so non-US visitors never see the US label flash.
  return (
    <span className={hasReadCountry ? undefined : 'invisible'}>{getPrivacyLinkLabel(country)}</span>
  )
}

interface PrivacySettingsProps {
  className?: string
}

export const PrivacySettings = ({
  children,
  className,
  ...props
}: PropsWithChildren<PrivacySettingsProps>) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isUsVisitor, setIsUsVisitor] = useState(false)
  const [usSaveState, setUsSaveState] = useState<'idle' | 'saving' | 'failed'>('idle')
  const { categories, updateServices } = useConsentState()
  const isGpcDetected = useGlobalPrivacyControl()

  const [serviceConsentMap, setServiceConsentMap] = useState(() => new Map<string, boolean>())

  function handleServicesChange(services: { id: string; status: boolean }[]) {
    let newServiceConsentMap = new Map(serviceConsentMap)
    services.forEach((service) => {
      newServiceConsentMap.set(service.id, service.status)
    })
    setServiceConsentMap(newServiceConsentMap)
  }

  const handleConfirmPreferences = () => {
    const services = Array.from(serviceConsentMap.entries()).map(([id, status]) => ({
      serviceId: id,
      status,
    }))
    updateServices(services)

    setIsOpen(false)
  }

  const handleSaveUsChoices = async (isAllowed: boolean) => {
    const services = (categories ?? [])
      .filter((category) => !category.isEssential)
      .flatMap((category) =>
        category.services.map((service) => ({ serviceId: service.id, status: isAllowed }))
      )
    setUsSaveState('saving')
    // An opt-out is a legal request, so the modal stays open until it is saved.
    const isSaved = await updateServices(services)
    setUsSaveState(isSaved ? 'idle' : 'failed')
    if (isSaved) setIsOpen(false)
  }

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setIsUsVisitor(isUsOptOutVisitor(readVisitorCountry(document.cookie)))
      setUsSaveState('idle')
    }
    setIsOpen(open)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          {...props}
          className={cn('cursor-pointer', className)}
          onClick={() => handleOpenChange(true)}
        >
          {children}
        </button>
      </DialogTrigger>
      <DialogContent size="medium">
        <DialogHeader>
          <DialogTitle>{isUsVisitor ? 'Your Privacy Choices' : 'Privacy Settings'}</DialogTitle>
        </DialogHeader>
        <DialogSectionSeparator />
        {isUsVisitor ? (
          <UsPrivacyChoices
            categories={categories}
            isGpcDetected={isGpcDetected}
            isSaving={usSaveState === 'saving'}
            hasSaveFailed={usSaveState === 'failed'}
            onSave={handleSaveUsChoices}
            onCancel={() => setIsOpen(false)}
          />
        ) : (
          <>
            <DialogSection className="space-y-4">
              <div className="divide-y divide-border">
                {categories === null ? (
                  <Admonition
                    type="warning"
                    title="Unable to Load Privacy Settings"
                    description={
                      <>
                        We couldn't load the privacy settings due to an ad blocker or network error.
                        Please disable any ad blockers and try again. If the problem persists,
                        please{' '}
                        <a href="https://supabase.com/dashboard/support/new" className="underline">
                          contact support
                        </a>
                        .
                      </>
                    }
                  />
                ) : (
                  [...categories]
                    .reverse()
                    .map((category) => (
                      <Category
                        key={category.slug}
                        category={category}
                        handleServicesChange={handleServicesChange}
                      />
                    ))
                )}
              </div>
            </DialogSection>
            <DialogFooter>
              <Button onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleConfirmPreferences}>
                Confirm
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Category({
  category,
  handleServicesChange,
}: {
  category: {
    slug: string
    label: string
    description: string
    isEssential: boolean
    services: readonly {
      id: string
      consent: {
        status: boolean
      }
    }[]
  }
  handleServicesChange: (services: { id: string; status: boolean }[]) => void
}) {
  const [isChecked, setIsChecked] = useState(() =>
    category.services.every((service) => service.consent.status)
  )

  function handleChange() {
    setIsChecked(!isChecked)

    handleServicesChange(
      category.services.map((service) => ({
        id: service.id,
        status: !isChecked,
      }))
    )
  }

  return (
    <div className="flex flex-row items-center justify-between gap-4" key={category.slug}>
      <div className="space-y-0.5">
        <Label className="text-base" htmlFor={category.slug}>
          {category.label}
        </Label>
        <div className="text-sm text-foreground-light" id={`${category.slug}-description`}>
          {category.description}
          <br />
          <a
            href="https://supabase.com/privacy#8-cookies-and-similar-technologies-used-on-our-european-services"
            className="underline"
          >
            Learn more
          </a>
        </div>
      </div>
      <Switch
        id={category.slug}
        checked={isChecked}
        disabled={category.isEssential}
        defaultChecked={isChecked}
        onCheckedChange={handleChange}
        aria-describedby={`${category.slug}-description`}
      />
    </div>
  )
}
