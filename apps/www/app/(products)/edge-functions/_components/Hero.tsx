import SectionContainerWithCn from '~/components/Layouts/SectionContainerWithCn'

import { Highlights } from './Highlights'
import { DocumentationButton } from '@/components/DocumentationButton'
import { StartYourProjectButton } from '@/components/StartYourProjectButton'

export function Hero() {
  return (
    <SectionContainerWithCn spacing="sections">
      <div className="flex flex-col gap-6 lg:gap-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-end">
          <div>
            <h1 className="text-foreground text-3xl sm:text-5xl sm:leading-none">
              <span className="block">Edge Functions</span>
            </h1>
            <p className="font-heading font-medium tracking-normal text-foreground-lighter text-3xl sm:text-5xl sm:leading-none">
              globally in seconds
            </p>
          </div>
          <p className="text-foreground-lighter text-sm lg:text-base">
            Author, deploy, and monitor serverless functions distributed globally at the edge, close
            to your users.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StartYourProjectButton
            variant="primary"
            buttonLocation="Product Page Hero - Edge Functions"
          />
          <DocumentationButton
            href="/docs/guides/functions"
            buttonLocation="Product Page Hero - Edge Functions"
          />
        </div>
      </div>
    </SectionContainerWithCn>
  )
}
