import { ExternalLinkIcon } from 'lucide-react'
import { PropsWithChildren, ReactNode } from 'react'
import { Badge, Separator } from 'ui'
import { PageContainer } from 'ui-patterns/PageContainer'

import { CategoryAttribute } from './Usage.constants'
import { AskAssistantButton } from './UsageAssistant'

export interface SectionContent {
  section: Pick<CategoryAttribute, 'name' | 'description' | 'links'>
  includedInPlan?: boolean
  descriptionFooter?: ReactNode
}

export const SectionContent = ({
  section,
  includedInPlan,
  descriptionFooter,
  children,
}: PropsWithChildren<SectionContent>) => {
  const { name, description, links } = section

  return (
    <>
      <PageContainer>
        <div className="mx-auto flex flex-col gap-10 py-8 md:py-16">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-5">
              <div className="sticky top-32 space-y-6">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <p className="text-base capitalize">{name}</p>
                    {includedInPlan === false && <Badge>Not included</Badge>}
                  </div>
                  <div className="grid gap-4">
                    {description.split('\n').map((value, idx) => (
                      <p key={`desc-${idx}`} className="text-sm text-foreground-light pr-8">
                        {value}
                      </p>
                    ))}
                    {descriptionFooter}
                  </div>
                </div>
                <AskAssistantButton section={name} />
                {links && links.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-mono uppercase text-foreground-lighter mb-2">
                      More information
                    </p>
                    {links.map((link) => (
                      <div key={link.url}>
                        <a href={link.url} target="_blank" rel="noreferrer noopener">
                          <div className="inline-flex items-center space-x-2 text-foreground-light hover:text-foreground transition">
                            <p className="text-sm">{link.name}</p>
                            <ExternalLinkIcon size={16} strokeWidth={1.5} />
                          </div>
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="col-span-12 lg:col-span-7 space-y-6">{children}</div>
          </div>
        </div>
      </PageContainer>
      <Separator />
    </>
  )
}
