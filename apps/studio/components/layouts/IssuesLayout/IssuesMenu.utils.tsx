import { useFlag, useParams } from 'common'

import { useIsAdvisorRulesEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import type { ProductMenuGroup } from '@/components/ui/ProductMenu/ProductMenu.types'
import { IS_PLATFORM } from '@/lib/constants'

export const generateIssuesMenu = ({
  ref,
  isAdvisorRulesEnabled,
  isHealthAdvisorEnabled,
  isPlatform,
}: {
  ref: string | undefined
  isAdvisorRulesEnabled: boolean
  isHealthAdvisorEnabled: boolean
  isPlatform: boolean
}): ProductMenuGroup[] => [
  {
    title: 'Issues',
    items: [
      ...(isHealthAdvisorEnabled
        ? [
            {
              name: 'Health issues',
              key: 'health',
              url: `/project/${ref}/issues?category=health`,
              items: [],
              shortcutId: 'nav.advisors-health' as const,
            },
          ]
        : []),
      {
        name: 'Security issues',
        key: 'security',
        url: `/project/${ref}/issues?category=security`,
        items: [],
        shortcutId: 'nav.advisors-security' as const,
      },
      {
        name: 'Performance issues',
        key: 'performance',
        url: `/project/${ref}/issues?category=performance`,
        items: [],
        shortcutId: 'nav.advisors-performance' as const,
      },
    ],
  },
  ...(isPlatform && isAdvisorRulesEnabled
    ? [
        {
          title: 'Configuration',
          items: [
            {
              name: 'Check settings',
              key: 'rules',
              url: `/project/${ref}/advisors/rules/security`,
              items: [],
              shortcutId: 'nav.advisors-rules' as const,
            },
          ],
        },
      ]
    : []),
]

export const useGenerateIssuesMenu = (): ProductMenuGroup[] => {
  const { ref } = useParams()
  const isAdvisorRulesEnabled = useIsAdvisorRulesEnabled()
  const isHealthAdvisorEnabled = useFlag('healthAdvisor')

  return generateIssuesMenu({
    ref,
    isAdvisorRulesEnabled,
    isHealthAdvisorEnabled,
    isPlatform: IS_PLATFORM,
  })
}
