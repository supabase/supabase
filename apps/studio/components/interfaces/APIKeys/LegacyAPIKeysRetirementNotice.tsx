import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { DocsButton } from '@/components/ui/DocsButton'
import { useProjectCapability } from '@/hooks/misc/useProjectType'
import { DOCS_URL } from '@/lib/constants'

export const LegacyAPIKeysRetirementNotice = () => {
  const { ref: projectRef } = useParams()
  const { isSupported: hasLegacyApiKeys } = useProjectCapability('legacyApiKeys')

  if (!hasLegacyApiKeys) return null

  return (
    <Admonition
      type="default"
      layout="responsive"
      title="Legacy API keys will be retired in early 2027"
      description="Migrate to publishable and secret API keys to avoid disruption."
      actions={
        <>
          <Button asChild variant="default">
            <Link to="/project/$ref/settings/api-keys/legacy" params={{ ref: projectRef ?? '_' }}>
              View legacy API keys
            </Link>
          </Button>
          <DocsButton
            href={`${DOCS_URL}/guides/getting-started/migrating-to-new-api-keys`}
            label="Migration guide"
            topic="Migrating to new API keys"
          />
        </>
      }
    />
  )
}
