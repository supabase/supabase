import { useFlag, useParams } from 'common'
import { ArrowUpRightIcon } from 'lucide-react'

import { useIsAdvisorRulesEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import type {
  ProductMenuGroup,
  ProductMenuGroupItem,
} from '@/components/ui/ProductMenu/ProductMenu.types'
import { IS_PLATFORM } from '@/lib/constants'

export const generateAdvisorsMenu = ({
  ref,
  isAdvisorRulesEnabled,
  isHealthAdvisorEnabled,
  isPlatform,
}: {
  ref: string | undefined
  isAdvisorRulesEnabled: boolean
  isHealthAdvisorEnabled: boolean
  isPlatform: boolean
}): ProductMenuGroup[] => {
  const advisorItems: ProductMenuGroupItem[] = [
    ...(isHealthAdvisorEnabled
      ? [
          {
            name: 'Health Advisor',
            key: 'health',
            url: `/project/${ref}/advisors/health`,
            items: [],
            shortcutId: 'nav.advisors-health' as const,
          },
        ]
      : []),
    {
      name: 'Security Advisor',
      key: 'security',
      url: `/project/${ref}/advisors/security`,
      items: [],
      shortcutId: 'nav.advisors-security' as const,
    },
    {
      name: 'Performance Advisor',
      key: 'performance',
      url: `/project/${ref}/advisors/performance`,
      items: [],
      shortcutId: 'nav.advisors-performance' as const,
    },
    {
      name: 'Query Performance',
      key: 'query-performance',
      url: `/project/${ref}/observability/query-performance`,
      items: [],
      rightIcon: <ArrowUpRightIcon size={14} strokeWidth={1.5} className="h-4 w-4" />,
    },
  ]

  return [
    {
      title: 'Advisors',
      items: advisorItems,
    },
    ...(isPlatform && isAdvisorRulesEnabled
      ? [
          {
            title: 'Configuration',
            items: [
              {
                name: 'Settings',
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
}

export const useGenerateAdvisorsMenu = (): ProductMenuGroup[] => {
  const { ref } = useParams()
  const isAdvisorRulesEnabled = useIsAdvisorRulesEnabled()
  const isHealthAdvisorEnabled = useFlag('healthAdvisor')

  return generateAdvisorsMenu({
    ref,
    isAdvisorRulesEnabled,
    isHealthAdvisorEnabled,
    isPlatform: IS_PLATFORM,
  })
}
