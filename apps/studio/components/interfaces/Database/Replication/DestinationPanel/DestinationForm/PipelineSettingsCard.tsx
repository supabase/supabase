import type { PropsWithChildren } from 'react'
import { Card, CardContent, cn } from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

export const PipelineSettingsCard = ({
  title,
  description,
  children,
  contentClassName,
}: PropsWithChildren<{ title: string; description?: string; contentClassName?: string }>) => (
  <PageSection role="region" aria-label={title}>
    <PageSectionMeta>
      <PageSectionSummary>
        <PageSectionTitle>{title}</PageSectionTitle>
        {description && <PageSectionDescription>{description}</PageSectionDescription>}
      </PageSectionSummary>
    </PageSectionMeta>
    <PageSectionContent>
      <Card>
        <CardContent className={cn('flex flex-col gap-y-4', contentClassName)}>
          {children}
        </CardContent>
      </Card>
    </PageSectionContent>
  </PageSection>
)
