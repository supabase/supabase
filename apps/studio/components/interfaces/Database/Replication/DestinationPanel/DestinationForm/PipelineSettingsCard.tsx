import type { PropsWithChildren, ReactNode } from 'react'
import { Card, CardContent, CardFooter } from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

export const PipelineSettingsCard = ({
  title,
  footer,
  children,
}: PropsWithChildren<{ title: string; footer: ReactNode }>) => (
  <PageSection role="region" aria-label={title}>
    <PageSectionMeta>
      <PageSectionSummary>
        <PageSectionTitle>{title}</PageSectionTitle>
      </PageSectionSummary>
    </PageSectionMeta>
    <PageSectionContent>
      <Card>
        <CardContent className="flex flex-col gap-y-4">{children}</CardContent>
        <CardFooter className="justify-end gap-x-2">{footer}</CardFooter>
      </Card>
    </PageSectionContent>
  </PageSection>
)
