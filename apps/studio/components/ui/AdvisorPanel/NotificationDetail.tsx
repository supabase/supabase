import { Link } from '@tanstack/react-router'
import { ArchiveIcon, ArchiveRestoreIcon, ExternalLinkIcon } from 'lucide-react'
import { Button } from 'ui'

import { Markdown } from '@/components/interfaces/Markdown'
import { Notification, NotificationData } from '@/data/notifications/notifications-v2-query'
import { useOrganizationsQuery } from '@/data/organizations/organizations-query'
import { useProjectDetailQuery } from '@/data/projects/project-detail-query'
import { isAbsoluteUrl, splitInternalUrl } from '@/lib/internal-url'

interface NotificationDetailProps {
  notification: Notification
  onUpdateStatus: (id: string, status: 'archived' | 'seen') => void
}

export const NotificationDetail = ({ notification, onUpdateStatus }: NotificationDetailProps) => {
  const data = notification.data as NotificationData

  const { data: project } = useProjectDetailQuery({ ref: data.project_ref })
  const { data: organizations } = useOrganizationsQuery()

  const organization =
    data.org_slug !== undefined
      ? organizations?.find((org) => org.slug === data.org_slug)
      : project !== undefined
        ? organizations?.find((org) => org.id === project.organization_id)
        : undefined

  const onButtonAction = (type?: string) => {
    // [Joshen] Implement accordingly - BE team will need to give us a heads up on this
    console.log('Action', type)
  }

  return (
    <div>
      {(project !== undefined || organization !== undefined) && (
        <>
          <h3 className="text-sm mb-2">Context</h3>
          <div className="flex items-center gap-2 flex-wrap mb-6">
            {organization !== undefined && (
              <Link
                title={organization.name}
                to="/org/$slug/general"
                params={{ slug: organization.slug }}
                className="text-sm text-link"
              >
                {organization.name}
              </Link>
            )}
            {project !== undefined && (
              <Link
                title={project.name}
                to="/project/$ref"
                params={{ ref: project.ref }}
                className="text-sm text-link"
              >
                {project.name}
              </Link>
            )}
          </div>
        </>
      )}

      {data.message !== undefined && (
        <>
          <h3 className="text-sm mb-2">Message</h3>
          <Markdown
            className="leading-6 text-sm text-foreground-light mb-6"
            content={data.message}
          />
        </>
      )}

      <h3 className="text-sm mb-2">Actions</h3>
      <div className="flex items-center gap-2">
        {(data.actions ?? []).map((action, idx) => {
          const key = `${notification.id}-action-${idx}`
          if (action.url !== undefined) {
            const url = action.url.includes('[ref]')
              ? action.url.replace('[ref]', project?.ref ?? data.project_ref ?? '_')
              : action.url.includes('[slug]')
                ? action.url.replace('[slug]', organization?.slug ?? data.org_slug ?? '_')
                : action.url
            const target = splitInternalUrl(url)
            return (
              <Button key={key} icon={<ExternalLinkIcon strokeWidth={1.5} />} asChild>
                {isAbsoluteUrl(target.to) ? (
                  <a href={target.to} target="_blank" rel="noreferrer">
                    {action.label}
                  </a>
                ) : (
                  <Link {...target} target="_blank" rel="noreferrer">
                    {action.label}
                  </Link>
                )}
              </Button>
            )
          } else if (action.action_type !== undefined) {
            return (
              <Button key={key} onClick={() => onButtonAction(action.action_type)}>
                {action.label}
              </Button>
            )
          } else {
            return null
          }
        })}
        {notification.status === 'archived' ? (
          <Button
            icon={<ArchiveRestoreIcon size={14} strokeWidth={1.5} />}
            onClick={() => onUpdateStatus(notification.id, 'seen')}
          >
            Unarchive
          </Button>
        ) : (
          <Button
            icon={<ArchiveIcon size={14} strokeWidth={1.5} />}
            onClick={() => onUpdateStatus(notification.id, 'archived')}
          >
            Archive
          </Button>
        )}
      </div>
    </div>
  )
}
