import { IS_PLATFORM, LOCAL_STORAGE_KEYS } from 'common'
import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  DialogTrigger,
} from 'ui'
import {
  DialogDisclosure,
  DialogDisclosureContent,
  DialogDisclosureTrigger,
} from 'ui-patterns/DialogDisclosure'

import { BannerCard } from '../BannerCard'
import { BANNER_ID, useBannerStack } from '../BannerStackProvider'
import {
  shouldShowTermsDpaUpdateBanner,
  TERMS_DPA_UPDATE_EXPIRES_AT,
} from './BannerTermsDpaUpdate.utils'
import { InlineLink } from '@/components/ui/InlineLink'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'

export const BannerTermsDpaUpdate = () => {
  const { dismissBanner } = useBannerStack()
  const [, setIsAcknowledged] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.TERMS_DPA_UPDATE_2026_12,
    false
  )

  const acknowledgeUpdate = () => {
    setIsAcknowledged(true)
    dismissBanner(BANNER_ID.TERMS_DPA_UPDATE_2026_12)
  }

  return (
    <BannerCard onDismiss={acknowledgeUpdate}>
      <div className="flex flex-col gap-y-2">
        <Badge variant="default" className="w-min -ml-0.5 uppercase inline-flex items-center mb-2">
          Notice
        </Badge>
        <div className="flex flex-col gap-y-1 mb-2">
          <p className="text-sm font-medium">We’ve updated our Terms of Service and DPA</p>
          <p className="text-xs text-foreground-lighter text-balance">
            The new versions apply to existing users from January 1, 2027.
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button size="tiny" className="w-min">
              Learn more
            </Button>
          </DialogTrigger>
          <DialogContent size="medium">
            <DialogHeader>
              <DialogTitle>Terms of Service and DPA update</DialogTitle>
            </DialogHeader>
            <DialogSectionSeparator />
            <DialogSection>
              <DialogDescription className="text-foreground">
                We’ve updated our{' '}
                <InlineLink href="https://supabase.com/terms">Terms of Service</InlineLink> (“ToS”)
                and our{' '}
                <InlineLink href="https://supabase.com/legal/customer-resources/data-processing-addendum">
                  Data Processing Addendum
                </InlineLink>{' '}
                (“DPA”). The latest version of the ToS is Version 5 - December 7, 2026 and the
                latest version of the DPA is Version 2.1 - December 7, 2026. Unless you have
                otherwise agreed in writing with Supabase, including by entering into a signed Order
                with us, the new ToS and DPA will apply for all new users who have joined us since
                December 7, 2026, and will apply for our existing users, beginning January 1, 2027.
              </DialogDescription>
            </DialogSection>
            <DialogSectionSeparator />
            <DialogDisclosure>
              <DialogDisclosureTrigger className="px-4 py-4 font-medium text-foreground md:px-5">
                What’s new in our ToS
              </DialogDisclosureTrigger>
              <DialogDisclosureContent>
                <DialogSection className="pt-1 text-sm flex flex-col gap-y-2">
                  <p>
                    We’ve updated our{' '}
                    <InlineLink href="https://supabase.com/terms">Terms of Service</InlineLink>{' '}
                    (ToS) to welcome Turso under our legal terms and to do some housekeeping. Below
                    is a summary of those changes, but you can always take a look back at Version
                    4.1 with the dropdown available on the ToS page, to compare yourself.
                  </p>
                  <ul className="list-disc pl-5 flex flex-col gap-y-1">
                    <li>
                      <strong>Turso is covered.</strong> The Terms now expressly cover the Turso
                      database services alongside the Supabase platform, so it’s clear which terms
                      apply to all of the Supabase services.
                    </li>
                    <li>
                      <strong>Reseller purchases are contemplated.</strong> Once we enable
                      purchasing via a reseller, if you buy through a reseller authorized by
                      Supabase, the payment structure is made clear in the ToS.
                    </li>
                    <li>
                      <strong>Sanctions compliance.</strong> We now include language relevant to
                      sanctions compliance.
                    </li>
                  </ul>
                </DialogSection>
              </DialogDisclosureContent>
            </DialogDisclosure>
            <DialogSectionSeparator />
            <DialogDisclosure>
              <DialogDisclosureTrigger className="px-4 py-4 font-medium text-foreground md:px-5">
                What’s new in our DPA
              </DialogDisclosureTrigger>
              <DialogDisclosureContent>
                <DialogSection className="pt-1 text-sm flex flex-col gap-y-2">
                  <p>
                    We’ve updated our{' '}
                    <InlineLink href="https://supabase.com/legal/customer-resources/data-processing-addendum">
                      Data Processing Addendum
                    </InlineLink>{' '}
                    (DPA) to make it clearer, more complete, and easier to read. Below is a summary
                    of those changes, but you can always take a look back at Version 1 with the
                    dropdown available on the DPA page, to compare yourself.
                  </p>
                  <p>What’s better for you:</p>
                  <ul className="list-disc pl-5 flex flex-col gap-y-1">
                    <li>
                      <strong>A promise on future changes.</strong> If we update the DPA, we’ll give
                      you advanced notice (like we are doing here), and no change will materially
                      reduce the protections you have under it.
                    </li>
                    <li>
                      <strong>Easier to read.</strong> We cleaned up the wording and made terms
                      consistent throughout.
                    </li>
                    <li>
                      <strong>Turkey data transfers.</strong> Our DPA now incorporates the Turkish
                      standard contract for transfers of personal data out of Turkey by reference.
                    </li>
                    <li>
                      <strong>Requests from authorities and other third parties.</strong> We now
                      commit to reviewing these requests and challenging them where we can. We’ll
                      tell you about a request affecting your data where the law allows, and share
                      only what we’re required to share.
                    </li>
                    <li>
                      <strong>Clear deletion timelines.</strong> After you delete a project or
                      account, we delete the related data within 30 days with backups and logs
                      subject to their own express schedule.
                    </li>
                    <li>
                      <strong>Clearer security information.</strong> We’ve listed what we share to
                      show our security practices. Customers on eligible plans can also get our SOC
                      2 and ISO reports.
                    </li>
                  </ul>
                  <p>A few things that work a little differently:</p>
                  <ul className="list-disc pl-5 flex flex-col gap-y-1">
                    <li>
                      <strong>What the DPA covers.</strong> The DPA covers the data you store in
                      Supabase. Account and billing information are handled in accordance with our{' '}
                      <InlineLink href="https://supabase.com/privacy">Privacy Policy</InlineLink>.
                    </li>
                    <li>
                      <strong>How you instruct us.</strong> Your data processing instructions come
                      from the DPA, your agreement with us, and how you use and configure the
                      Services. Because our Services are shared across customers, we can follow
                      extra instructions where they’re feasible within that setup.
                    </li>
                  </ul>
                </DialogSection>
              </DialogDisclosureContent>
            </DialogDisclosure>
            <DialogFooter>
              <DialogClose asChild>
                <Button onClick={acknowledgeUpdate}>Got it</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </BannerCard>
  )
}

export const TermsDpaUpdateBannerRegistration = () => {
  const { addBanner, dismissBanner } = useBannerStack()
  const [isDismissed, , { isSuccess: isDismissalLoaded }] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.TERMS_DPA_UPDATE_2026_12,
    false
  )
  const [now, setNow] = useState<number>()

  useEffect(() => {
    const syncClock = () => setNow(Date.now())
    syncClock()
    const timeout = setTimeout(syncClock, Math.max(0, TERMS_DPA_UPDATE_EXPIRES_AT - Date.now()))
    window.addEventListener('focus', syncClock)
    window.addEventListener('pageshow', syncClock)
    document.addEventListener('visibilitychange', syncClock)

    return () => {
      clearTimeout(timeout)
      window.removeEventListener('focus', syncClock)
      window.removeEventListener('pageshow', syncClock)
      document.removeEventListener('visibilitychange', syncClock)
    }
  }, [])

  useEffect(() => {
    if (now === undefined || !isDismissalLoaded) return

    if (
      shouldShowTermsDpaUpdateBanner({
        isPlatform: IS_PLATFORM,
        isDismissalLoaded,
        isDismissed,
        now,
      })
    ) {
      addBanner({
        id: BANNER_ID.TERMS_DPA_UPDATE_2026_12,
        isDismissed: false,
        // A legal notice goes in front of every other banner, Launch Week included.
        priority: Number.POSITIVE_INFINITY,
        content: <BannerTermsDpaUpdate />,
      })
    } else {
      dismissBanner(BANNER_ID.TERMS_DPA_UPDATE_2026_12)
    }
  }, [addBanner, dismissBanner, isDismissalLoaded, isDismissed, now])

  useEffect(() => () => dismissBanner(BANNER_ID.TERMS_DPA_UPDATE_2026_12), [dismissBanner])

  return null
}
