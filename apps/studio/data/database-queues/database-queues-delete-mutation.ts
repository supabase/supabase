import { literal, safeSql } from '@supabase/pg-meta/src/pg-format'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { databaseQueuesKeys } from './keys'
import { isQueueNameValid } from '@/components/interfaces/Integrations/Queues/Queues.utils'
import { invalidateSchemaData } from '@/data/database/schema-data-invalidation'
import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type DatabaseQueueDeleteVariables = {
  projectRef: string
  connectionString?: string | null
  queueName: string
}

export async function deleteDatabaseQueue({
  projectRef,
  connectionString,
  queueName,
}: DatabaseQueueDeleteVariables) {
  if (!isQueueNameValid(queueName)) {
    throw new Error(
      'Invalid queue name: must contain only alphanumeric characters, underscores, and hyphens'
    )
  }

  const { result } = await executeSql({
    projectRef,
    connectionString,
    sqlOrigin: 'studio',
    queryName: 'database-queues-delete',
    sql: safeSql`select * from pgmq.drop_queue(${literal(queueName)});`,
    queryKey: databaseQueuesKeys.delete(queueName),
    grant: unguarded.migrating,
  })

  return result
}

type DatabaseQueueDeleteData = Awaited<ReturnType<typeof deleteDatabaseQueue>>

export const useDatabaseQueueDeleteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<DatabaseQueueDeleteData, StudioError, DatabaseQueueDeleteVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<DatabaseQueueDeleteData, StudioError, DatabaseQueueDeleteVariables>({
    mutationFn: (vars) => deleteDatabaseQueue(vars),
    async onSuccess(data, variables, context) {
      const { projectRef } = variables
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: databaseQueuesKeys.list(projectRef) }),
        // Dropping a queue drops its tables
        invalidateSchemaData(queryClient, projectRef),
      ])
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to delete database queue: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
