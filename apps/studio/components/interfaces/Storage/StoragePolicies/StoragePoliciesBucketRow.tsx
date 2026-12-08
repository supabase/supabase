import { useParams } from '@tanstack/react-router'
import { FilesBucket as FilesBucketIcon } from 'icons'
import { noop } from 'lodash'
import { forwardRef, type CSSProperties } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'

import { BucketLifecycleRules } from './BucketLifecycleRules/BucketLifecycleRules'
import { PolicyRow } from '@/components/interfaces/Database/Policies/PolicyTableRow/PolicyRow'
import type { Policy } from '@/components/interfaces/Database/Policies/PolicyTableRow/PolicyTableRow.utils'
import { BucketVersioningPill } from '@/components/interfaces/Storage/BucketVersioningPill'
import { PUBLIC_BUCKET_TOOLTIP } from '@/components/interfaces/Storage/Storage.constants'
import { Bucket } from '@/data/storage/buckets-query'

interface StoragePoliciesBucketRowProps {
  table: string
  label: string
  bucket?: Bucket
  policies: Policy[]
  style?: CSSProperties
  onSelectPolicyAdd: (bucketName: string | undefined, table: string) => void
  onSelectPolicyEdit: (policy: Policy, bucketName: string, table: string) => void
  onSelectPolicyDelete: (policy: Policy) => void
}

export const StoragePoliciesBucketRow = forwardRef<HTMLDivElement, StoragePoliciesBucketRowProps>(
  (
    {
      table = '',
      label = '',
      bucket,
      policies = [],
      style,
      onSelectPolicyAdd = noop,
      onSelectPolicyEdit = noop,
      onSelectPolicyDelete = noop,
    },
    ref
  ) => {
    const projectRef = useParams({ from: '/project/$ref', select: (p) => p.ref })

    return (
      <Card ref={ref} style={style}>
        <CardHeader className="flex flex-row w-full items-center justify-between gap-2 space-y-0">
          <div className="flex flex-1 min-w-0 items-center gap-3">
            <FilesBucketIcon className="text-foreground-muted" size={16} strokeWidth={1.5} />
            <div className="flex flex-1 min-w-0 items-center gap-1.5">
              <CardTitle className="truncate">{label}</CardTitle>
              {bucket?.public && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge variant="warning" className="flex">
                      Public
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent side="top">{PUBLIC_BUCKET_TOOLTIP}</TooltipContent>
                </Tooltip>
              )}
              <BucketVersioningPill bucket={bucket} />
            </div>
          </div>
          <Button variant="outline" onClick={() => onSelectPolicyAdd(bucket?.name, table)}>
            New policy
          </Button>
        </CardHeader>
        {policies.length === 0 ? (
          <CardContent>
            <p className="text-sm text-foreground-lighter">No policies created yet</p>
          </CardContent>
        ) : (
          <CardContent className="p-0">
            <Table className="table-fixed">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40%]">Name</TableHead>
                  <TableHead className="w-[20%]">Command</TableHead>
                  <TableHead className="w-[30%]">Applied to</TableHead>
                  <TableHead className="text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {policies.map((policy) => (
                  <PolicyRow
                    key={policy.id ?? policy.name}
                    policy={policy}
                    onSelectEditPolicy={(p) => onSelectPolicyEdit(p, bucket?.name ?? '', table)}
                    onSelectDeletePolicy={onSelectPolicyDelete}
                  />
                ))}
              </TableBody>
            </Table>
          </CardContent>
        )}
        {bucket !== undefined && <BucketLifecycleRules projectRef={projectRef} bucket={bucket} />}
      </Card>
    )
  }
)
StoragePoliciesBucketRow.displayName = 'StoragePoliciesBucketRow'
