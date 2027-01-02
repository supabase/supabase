import dayjs from 'dayjs'
import { AnimatePresence } from 'motion/react'
import type { ReactNode } from 'react'
import { Banner } from 'ui-patterns/Banners/Banner'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { getBannerCopy, type BannerSelection } from './StatusBanner.utils'
import { useStatusBanner, type StatusBannerState } from './useStatusBanner'
import { InlineLink } from '@/components/ui/InlineLink'

const OVERRIDE_TITLE = 'We are investigating a technical issue'

const TIMESTAMP_FORMAT = 'DD MMM, HH:mm'

function formatTimestampLabel(value: string): string {
  return dayjs(value).format(TIMESTAMP_FORMAT)
}

function getBannerDescription({
  selection,
  description,
  pageUrl,
}: {
  selection: BannerSelection
  description: string
  pageUrl: string
}): ReactNode {
  if (selection.kind === 'incident') {
    return (
      <>
        Follow the <InlineLink href={pageUrl}>status page</InlineLink> for updates
      </>
    )
  }

  if (selection.kind === 'maintenance') {
    const { scheduledEndAt } = selection.item
    const hasFutureEnd = scheduledEndAt !== null && new Date(scheduledEndAt).getTime() > Date.now()
    return (
      <>
        {description}
        {hasFutureEnd && (
          <>
            {' '}
            (
            <TimestampInfo
              utcTimestamp={scheduledEndAt}
              label={formatTimestampLabel(scheduledEndAt)}
            />
            )
          </>
        )}
      </>
    )
  }

  const { startsAt, endsAt } = selection.item
  return (
    <>
      {description}
      {startsAt !== null && endsAt !== null && (
        <>
          {' '}
          (<TimestampInfo utcTimestamp={startsAt} label={formatTimestampLabel(startsAt)} />
          {' – '}
          <TimestampInfo utcTimestamp={endsAt} label={formatTimestampLabel(endsAt)} />)
        </>
      )}
    </>
  )
}

/**
 * Global banner for incident.io status page items — a relevant active incident,
 * in-progress maintenance, or upcoming maintenance, in that priority order.
 */
export const StatusBanner = ({ signedOut = false }: { signedOut?: boolean } = {}) => {
  const state = useStatusBanner({ signedOut })

  // `initial={false}` skips the enter animation when the banner is already available on mount,
  // e.g. after the layout remounts between org and project pages.
  return (
    <AnimatePresence initial={false}>
      {state.type !== 'hidden' && <StatusBannerContent key="status-banner" state={state} />}
    </AnimatePresence>
  )
}

const StatusBannerContent = ({
  state,
}: {
  state: Exclude<StatusBannerState, { type: 'hidden' }>
}) => {
  if (state.type === 'override') {
    return (
      <Banner
        variant="warning"
        title={OVERRIDE_TITLE}
        description={
          <>
            Follow the <InlineLink href="https://status.supabase.com">status page</InlineLink> for
            updates
          </>
        }
      />
    )
  }

  const { selection, pageUrl, onDismiss } = state
  const { title, description } = getBannerCopy(selection)

  return (
    <Banner
      variant={selection.kind === 'incident' ? 'warning' : 'note'}
      title={
        selection.kind === 'incident' ? (
          title
        ) : (
          <InlineLink href={selection.item.url}>{title}</InlineLink>
        )
      }
      description={getBannerDescription({ selection, description, pageUrl })}
      onDismiss={onDismiss}
    />
  )
}
