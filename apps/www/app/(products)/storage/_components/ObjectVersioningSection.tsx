import { FeatureItem, type Feature } from '~/components/FeatureItem'
import SectionContainerWithCn from '~/components/Layouts/SectionContainerWithCn'
import { Archive, FileStack, RotateCcw } from 'lucide-react'
import { Badge, Button } from 'ui'

import { BroomSparklesIcon } from './BroomSparklesIcon'

const DOCS_HREF = '/docs/guides/storage/buckets/object-versioning'
const DASHBOARD_HREF = 'https://supabase.com/dashboard/project/_/storage/files'

const highlights: Feature[] = [
  {
    icon: FileStack,
    heading: 'Version history',
    subheading: 'Every overwrite keeps the version it replaced, with its own version ID.',
  },
  {
    icon: Archive,
    heading: 'Archive instead of delete',
    subheading: 'Deleted files are archived, so you can bring them back.',
  },
  {
    icon: RotateCcw,
    heading: 'Compare and restore',
    subheading: 'Compare an earlier version with the current one, then restore it.',
  },
  {
    icon: BroomSparklesIcon,
    heading: 'Lifecycle policies',
    subheading: 'Expire noncurrent versions by age, by how many to keep, or both.',
  },
]

export function ObjectVersioningSection() {
  return (
    <SectionContainerWithCn>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
        <div className="flex flex-col items-start gap-4">
          <Badge variant="warning">Public Alpha</Badge>
          <h3 className="text-2xl md:text-4xl text-foreground-lighter">
            Recover any file with
            <br />
            <span className="text-foreground">Object versioning</span>
          </h3>
        </div>
        <div className="flex flex-col gap-4 lg:pt-10">
          <p className="text-foreground-light">
            Turn on versioning for a bucket and Storage keeps a noncurrent version every time a file
            is overwritten or deleted. Restore any of them from the dashboard or the client
            libraries.
          </p>
          <p className="text-foreground-light">
            Lifecycle policies expire noncurrent versions you no longer need, so storage costs stay
            predictable.
          </p>
          <p className="text-foreground-lighter text-sm">
            Object versioning is in public alpha and available for file buckets. Behavior may
            change, so it isn't recommended for production use yet.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="small" asChild>
              <a href={DASHBOARD_HREF}>Try it in the dashboard</a>
            </Button>
            <Button size="small" variant="default" asChild>
              <a href={DOCS_HREF}>Documentation</a>
            </Button>
          </div>
        </div>
      </div>
      <ul className="grid grid-cols-1 gap-4 gap-y-10 md:grid-cols-2 md:gap-12 xl:grid-cols-4 mt-16 md:mt-24">
        {highlights.map((highlight) => (
          <FeatureItem key={highlight.heading} feature={highlight} />
        ))}
      </ul>
    </SectionContainerWithCn>
  )
}
