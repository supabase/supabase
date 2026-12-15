import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import dayjs from 'dayjs'
import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'ui'
import {
  PageHeader,
  PageHeaderBreadcrumb,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'

import { QueueTab } from './QueueTab'
import { useQueuesQuery } from '@/data/database-queues/database-queues-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { DATETIME_FORMAT } from '@/lib/constants'

export const QueuePage = () => {
  const { ref, id, pageId, childId, childLabel } = useParams()
  const { data: project } = useSelectedProjectQuery()

  const { data: queues } = useQueuesQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })

  // pgmq is case-insensitive when storing queue names — compare lowercased to be safe
  const currentQueue = queues?.find(
    (queue) => queue.queue_name.toLowerCase() === childId?.toLowerCase()
  )

  const pageTitle = childLabel || childId || 'Queue'

  const getQueueType = (queue: typeof currentQueue) => {
    if (!queue) return 'Unknown'
    return queue.is_partitioned ? 'Partitioned' : queue.is_unlogged ? 'Unlogged' : 'Basic'
  }

  const pageSubtitle = currentQueue
    ? `${getQueueType(currentQueue)} queue created on ${dayjs(currentQueue.created_at).format(DATETIME_FORMAT)}`
    : undefined

  return (
    <>
      <PageHeader size="full" className="pb-6">
        <PageHeaderBreadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/project/$ref/integrations" params={{ ref: ref ?? '_' }}>
                  Integrations
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                {pageId ? (
                  <Link
                    to="/project/$ref/integrations/$id/$pageId"
                    params={{ ref: ref ?? '_', id: id ?? '', pageId }}
                  >
                    Queues
                  </Link>
                ) : (
                  <Link
                    to="/project/$ref/integrations/$id"
                    params={{ ref: ref ?? '_', id: id ?? '' }}
                  >
                    Queues
                  </Link>
                )}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{childId}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </PageHeaderBreadcrumb>
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>{pageTitle}</PageHeaderTitle>
            {pageSubtitle && <PageHeaderDescription>{pageSubtitle}</PageHeaderDescription>}
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>

      <QueueTab />
    </>
  )
}
