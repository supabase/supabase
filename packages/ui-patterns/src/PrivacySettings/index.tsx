'use client'

import { useConsentState } from 'common/consent-state'
import { FrameworkLink } from 'common/framework'
import { useGlobalPrivacyControl } from 'common/global-privacy-control'
import { getPrivacyLinkLabel, isUSCountry, readVisitorCountry } from 'common/visitor-country'
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react'
import {
  Button,
  cn,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'ui'

import { Admonition } from '../Admonition'
import { UsPrivacyChoices } from './UsPrivacyChoices'

const VisitorCountryContext = createContext<{
  country: string | undefined
  hasReadCountry: boolean
}>({ country: undefined, hasReadCountry: false })

export const PrivacySettingsLabel = () => {
  const { country, hasReadCountry } = useContext(VisitorCountryContext)

  // Hidden until the country cookie is read, so US visitors never see the default label flash.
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
  const [country, setCountry] = useState<string>()
  const [hasReadCountry, setHasReadCountry] = useState(false)
  const isUsVisitor = isUSCountry(country)
  const { categories, updateServices } = useConsentState()
  const isGpcDetected = useGlobalPrivacyControl()

  const [categoryChoices, setCategoryChoices] = useState(() => new Map<string, boolean>())

  const categorySettings = useMemo(() => {
    if (!categories) return []
    return categories.map((category) => {
      const savedChecked = category.services.every((service) => service.consent.status)
      const choice = categoryChoices.get(category.slug)
      const checked = choice ?? savedChecked
      const hasChanged =
        choice !== undefined &&
        category.services.some((service) => service.consent.status !== choice)
      return { category, checked, hasChanged }
    })
  }, [categories, categoryChoices])
  const displayedCategorySettings = useMemo(
    () => [...categorySettings].reverse(),
    [categorySettings]
  )
  const servicesToSave = categorySettings
    .filter(({ category, hasChanged }) => !category.isEssential && hasChanged)
    .flatMap(({ category, checked }) =>
      category.services.map((service) => ({ serviceId: service.id, status: checked }))
    )

  const readCountry = () => {
    setCountry(readVisitorCountry(document.cookie))
    setHasReadCountry(true)
  }

  useEffect(() => {
    readCountry()
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') readCountry()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  const handleOpenChange = (open: boolean) => {
    if (open) {
      readCountry()
    } else {
      setCategoryChoices(new Map())
    }
    setIsOpen(open)
  }

  const closeDialog = () => handleOpenChange(false)

  const handleSavePreferences = () => {
    updateServices(servicesToSave)
    closeDialog()
  }

  const handleSaveUsChoices = (isAllowed: boolean) => {
    const services = (categories ?? [])
      .filter((category) => !category.isEssential)
      .flatMap((category) =>
        category.services.map((service) => ({ serviceId: service.id, status: isAllowed }))
      )
    updateServices(services)

    closeDialog()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          {...props}
          className={cn('cursor-pointer', className)}
          onClick={() => handleOpenChange(true)}
        >
          <VisitorCountryContext.Provider value={{ country, hasReadCountry }}>
            {children}
          </VisitorCountryContext.Provider>
        </button>
      </DialogTrigger>
      <DialogContent size="medium">
        <DialogHeader>
          <DialogTitle>{isUsVisitor ? 'Your privacy choices' : 'Privacy settings'}</DialogTitle>
          {!isUsVisitor && (
            <DialogDescription className="sr-only">
              Choose which optional services can use cookies.
            </DialogDescription>
          )}
        </DialogHeader>
        <DialogSectionSeparator />
        {isUsVisitor ? (
          <UsPrivacyChoices
            categories={categories}
            isGpcDetected={isGpcDetected}
            onSave={handleSaveUsChoices}
            onCancel={closeDialog}
          />
        ) : (
          <>
            <DialogSection>
              <div className="divide-y divide-border">
                {categories === null ? (
                  <Admonition
                    type="warning"
                    title="Unable to load privacy settings"
                    description={
                      <>
                        We couldn’t load the privacy settings due to an ad blocker or network error.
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
                  displayedCategorySettings.map(({ category, checked }) => (
                    <Category
                      key={category.slug}
                      category={category}
                      checked={checked}
                      onCheckedChange={(nextChecked) => {
                        setCategoryChoices((choices) =>
                          new Map(choices).set(category.slug, nextChecked)
                        )
                      }}
                    />
                  ))
                )}
              </div>
            </DialogSection>
            <DialogFooter>
              <Button size="tiny" onClick={closeDialog}>
                Cancel
              </Button>
              {categories !== null && (
                <Button
                  size="tiny"
                  variant="primary"
                  disabled={servicesToSave.length === 0}
                  onClick={handleSavePreferences}
                >
                  Save
                </Button>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Category({
  category,
  checked,
  onCheckedChange,
}: {
  category: {
    slug: string
    label: string
    description: string
    isEssential: boolean
  }
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const descriptionId = `${category.slug}-description`
  const essentialReason = 'Required for the site to work.'

  return (
    <Field orientation="horizontal" className="py-4 first:pt-0 last:pb-0">
      <FieldContent className="gap-0.5">
        <FieldLabel className="text-sm" htmlFor={category.slug}>
          {category.label}
        </FieldLabel>
        <FieldDescription className="text-sm text-foreground-lighter" id={descriptionId}>
          {category.description}{' '}
          <FrameworkLink
            href="https://supabase.com/privacy#8-cookies-and-similar-technologies-used-on-our-european-services"
            className="focus-ring whitespace-nowrap"
          >
            Learn more
          </FrameworkLink>
        </FieldDescription>
      </FieldContent>
      {category.isEssential ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Switch
                id={category.slug}
                checked={checked}
                readOnly
                aria-disabled
                data-disabled=""
                aria-describedby={`${descriptionId} ${category.slug}-reason`}
              />
            </TooltipTrigger>
            <TooltipContent side="top">{essentialReason}</TooltipContent>
          </Tooltip>
          <span className="sr-only" id={`${category.slug}-reason`}>
            {essentialReason}
          </span>
        </TooltipProvider>
      ) : (
        <Switch
          id={category.slug}
          checked={checked}
          onCheckedChange={onCheckedChange}
          aria-describedby={descriptionId}
        />
      )}
    </Field>
  )
}
