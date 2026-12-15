import { Button, cn } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { DynamicLink } from '@/components/ui/DynamicLink'

export const UnknownInterface = ({
  urlBack,
  fullHeight = true,
}: {
  urlBack: string
  fullHeight?: boolean
}) => {
  return (
    <div className={cn('w-full flex items-center justify-center', fullHeight && 'h-full')}>
      <Admonition
        type="note"
        className="max-w-xl"
        title="Looking for something?"
        description="We couldn't find the page that you're looking for"
      >
        <Button asChild className="mt-2">
          <DynamicLink href={urlBack}>Head back</DynamicLink>
        </Button>
      </Admonition>
    </div>
  )
}
