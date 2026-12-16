import type { PropsWithChildren } from 'react'
import { Card, CardContent } from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

export const PipelineSettingsCard = ({ title, children }: PropsWithChildren<{ title: string }>) => (
  <PageSection role="region" aria-label={title}>
    <PageSectionMeta>
      <PageSectionSummary>
        <PageSectionTitle>{title}</PageSectionTitle>
      </PageSectionSummary>
    </PageSectionMeta>
    <PageSectionContent>
      <Card>
        <CardContent className="flex flex-col gap-y-4">{children}</CardContent>
      </Card>
    </PageSectionContent>
  </PageSection>
)
