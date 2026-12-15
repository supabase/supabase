import SectionContainerWithCn from '~/components/Layouts/SectionContainerWithCn'

import { DocumentationButton } from '@/components/DocumentationButton'
import { StartYourProjectButton } from '@/components/StartYourProjectButton'

export function Hero() {
  return (
    <SectionContainerWithCn>
      <div className="flex flex-col gap-6 lg:gap-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-end">
          <div>
            <h1 className="text-foreground text-3xl sm:text-5xl sm:leading-none">
              <span className="block">Storage</span>
            </h1>
            <p className="font-heading font-medium tracking-normal text-foreground-lighter text-3xl sm:text-5xl sm:leading-none">
              for any type of digital content
            </p>
          </div>
          <p className="text-foreground-lighter text-sm lg:text-base">
            An open source S3 compatible storage solution with unlimited scalability, for any file
            type. With custom policies and permissions that are familiar and easy to implement.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StartYourProjectButton variant="primary" buttonLocation="Product Page Hero - Storage" />
          <DocumentationButton
            href="/docs/guides/storage"
            buttonLocation="Product Page Hero - Storage"
          />
        </div>
      </div>
    </SectionContainerWithCn>
  )
}
