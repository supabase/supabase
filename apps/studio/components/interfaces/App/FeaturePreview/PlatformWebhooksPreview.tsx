import { InlineLink } from '@/components/ui/InlineLink'
import { useOptionalOrganizationSlug, useOptionalProjectRef } from '@/hooks/misc/routeParams'

export const PlatformWebhooksPreview = () => {
  const slug = useOptionalOrganizationSlug() ?? '_'
  const ref = useOptionalProjectRef() ?? '_'

  return (
    <div className="space-y-2">
      <p className="text-sm text-foreground-light mb-4">
        Configure webhook endpoints and review deliveries from both project and organization
        settings pages.
      </p>
      <ul className="list-disc pl-6 text-sm text-foreground-light space-y-1">
        <li>
          Project scope:{' '}
          <InlineLink href={`/project/${ref}/settings/webhooks`}>Project Webhooks</InlineLink>
        </li>
        <li>
          Organization scope:{' '}
          <InlineLink href={`/org/${slug}/webhooks`}>Organization Webhooks</InlineLink>
        </li>
      </ul>
    </div>
  )
}
