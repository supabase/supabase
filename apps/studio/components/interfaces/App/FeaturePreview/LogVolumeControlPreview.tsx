import { InlineLink } from '@/components/ui/InlineLink'
import { useOptionalProjectRef } from '@/hooks/misc/routeParams'
import { BASE_PATH } from '@/lib/constants'

export const LogVolumeControlPreview = () => {
  const ref = useOptionalProjectRef() ?? '_'

  return (
    <div className="space-y-2">
      <p className="text-sm text-foreground-light mb-4">
        Lets you cut log ingestion volume by only capturing error-level logs instead of every log
        line, reducing noise and storage costs.
      </p>

      <img
        src={`${BASE_PATH}/img/logs-volume-control/logs-volume-light.jpg`}
        width={2400}
        height={1200}
        alt="Project Settings page with Log volume control set to Errors Only"
        className="rounded-sm border mt-4 dark:hidden"
      />
      <img
        src={`${BASE_PATH}/img/logs-volume-control/logs-volume-dark.jpg`}
        width={2400}
        height={1200}
        alt="Project Settings page with Log volume control set to Errors Only"
        className="rounded-sm border mt-4 hidden dark:block"
      />

      <div className="space-y-2 mt-4!">
        <p className="text-sm">Enabling this preview will:</p>
        <ul className="list-disc pl-6 text-sm text-foreground-light space-y-1">
          <li>
            Add a log volume setting to{' '}
            <InlineLink href={`/project/${ref}/settings/general#logs`}>Project Settings</InlineLink>
          </li>
          <li>
            Let you switch all supported log sources between logging everything and errors only
          </li>
        </ul>
        <p className="text-sm text-foreground-light">
          Initially applies to the Postgres and Cloudflare log sources, with more sources to follow.
        </p>
      </div>
    </div>
  )
}
