import { useParams } from '@tanstack/react-router'
import { useFlag } from 'common'

import { useIsAdvisorRulesEnabled } from './FeaturePreviewContext'
import { InlineLink } from '@/components/ui/InlineLink'
import { BASE_PATH } from '@/lib/constants'

export const AdvisorRulesPreview = () => {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const isIssuesInboxEnabled = useFlag('issuesInbox')
  const isAdvisorRulesEnabled = useIsAdvisorRulesEnabled()
  const overviewHref = isIssuesInboxEnabled
    ? `/project/${ref}/issues?category=security`
    : `/project/${ref}/advisors/security`
  const href = isAdvisorRulesEnabled ? `/project/${ref}/advisors/rules/security` : overviewHref

  return (
    <div>
      <p className="text-sm text-foreground-light mb-4">
        {isIssuesInboxEnabled
          ? 'Turn off specific checks or categories to stop them showing up in Issues or email notifications. This could be useful for checks that might not apply to your project.'
          : 'Disable specific Advisor categories or rules to prevent them from showing up in Advisor reports or email notifications. This could be useful for rules that might not be applicable to your project.'}
      </p>
      <img
        src={`${BASE_PATH}/img/previews/advisor-rule-preview.png`}
        width={1296}
        height={900}
        alt="Advisor rules list showing a toggle to disable a lint for the project"
        className="rounded-sm border mb-4"
      />
      <div className="space-y-2 mt-4!">
        <p className="text-sm">Enabling this preview will:</p>
        <ul className="list-disc pl-6 text-sm text-foreground-light space-y-1">
          <li>
            Allow you to disable advisor rules for your project from the{' '}
            <InlineLink href={href}>
              {isIssuesInboxEnabled ? 'Issues section.' : 'Advisors section.'}
            </InlineLink>
          </li>
        </ul>
      </div>
    </div>
  )
}
