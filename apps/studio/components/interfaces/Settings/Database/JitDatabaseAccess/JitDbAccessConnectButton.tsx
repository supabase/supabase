import { useParams } from 'common'
import { Button } from 'ui'

import { InlineLink } from '@/components/ui/InlineLink'
import { getActiveTemporaryAccessRoles } from '@/data/jit-db-access/jit-db-access-roles.utils'
import { useJitDbAccessStatusQuery } from '@/data/jit-db-access/jit-db-access-status-query'

export function JitDbAccessConnectButton() {
  const { ref: projectRef } = useParams()
  const { data, isError } = useJitDbAccessStatusQuery({ projectRef })
  const roles = getActiveTemporaryAccessRoles(data, Math.floor(Date.now() / 1000))

  if (isError || roles.length === 0) return null

  return (
    <Button asChild variant="default">
      <InlineLink
        href={`/project/${projectRef}/database/settings?showConnect=true&connectTab=direct`}
      >
        Connect
      </InlineLink>
    </Button>
  )
}
