import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { FilesBuckets } from '@/components/interfaces/Storage/FilesBuckets'
import { searchBoolean } from '@/lib/search-params'

const filesBucketsSearchSchema = z.object({
  new: searchBoolean(),
})

export const Route = createFileRoute('/project/$ref/storage/files/')({
  validateSearch: filesBucketsSearchSchema,
  component: FilesBuckets,
  staticData: {
    storageLayoutTitle: 'Files',
  },
})
