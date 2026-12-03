import { InlineLink } from '@/components/ui/InlineLink'
import { BASE_PATH } from '@/lib/constants'

export const SystemStatusBadgePreview = () => {
  return (
    <div className="flex flex-col gap-y-4">
      <p className="text-foreground-light text-sm">
        See platform health at a glance with a status badge in the dashboard header. It reflects
        ongoing incidents and scheduled maintenance from the{' '}
        <InlineLink href="https://status.supabase.com">status page</InlineLink> that affect your
        projects.
      </p>
      <img
        alt="Dashboard header with a system status badge showing an ongoing incident"
        src={`${BASE_PATH}/img/previews/system-status-badge-preview.png`}
        width={1860}
        height={970}
        className="rounded-sm border"
      />
      <div className="flex flex-col gap-y-2">
        <p className="text-sm">Enabling this preview will:</p>
        <ul className="list-disc pl-6 text-sm text-foreground-light space-y-1">
          <li>Add a status badge to the dashboard header</li>
          <li>Show details of ongoing incidents and maintenance when you open the badge</li>
          <li>
            Replace the incident and maintenance banners at the top of the dashboard with the badge.
            Upcoming maintenance is still announced in a banner.
          </li>
        </ul>
      </div>
    </div>
  )
}
