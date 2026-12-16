import dayjs from 'dayjs'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  DialogTrigger,
} from 'ui'

import { COLLATION_DOCS_URL } from './Collation.constants'
import { CollationDatabaseList } from './CollationDatabaseList'
import { InlineLink } from '@/components/ui/InlineLink'
import type { DbIntegritySnapshot } from '@/data/database/db-integrity.schema'

export const CollationIssuesDialog = ({ check }: { check: DbIntegritySnapshot }) => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="default">View issues</Button>
    </DialogTrigger>
    <DialogContent size="xlarge">
      <DialogHeader>
        <DialogTitle>Collation drift issues</DialogTitle>
        <DialogDescription>
          Rebuild these indexes so queries on text columns return correct results.
          {check.ended_at && <span> Last checked {dayjs(check.ended_at).fromNow()}.</span>}{' '}
          <InlineLink href={COLLATION_DOCS_URL}>Learn more</InlineLink>
        </DialogDescription>
      </DialogHeader>
      <DialogSectionSeparator />
      <DialogSection>
        <CollationDatabaseList databases={check.result?.databases ?? []} />
      </DialogSection>
    </DialogContent>
  </Dialog>
)
