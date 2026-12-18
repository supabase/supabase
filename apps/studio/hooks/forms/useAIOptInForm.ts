import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { LOCAL_STORAGE_KEYS } from 'common'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import * as z from 'zod'

import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '../misc/useCheckPermissionsV2'
import {
  useOrganizationUpdateMutation,
  type OrganizationUpdateVariables,
} from '@/data/organizations/organization-update-mutation'
import { invalidateOrganizationsQuery } from '@/data/organizations/organizations-query'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { getAiOptInLevel, type AiOptInLevel } from '@/hooks/misc/useOrgOptedIntoAi'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { OPT_IN_TAGS } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'

// Shared schema definition
export const AIOptInSchema = z.object({
  aiOptInLevel: z.enum(['disabled', 'schema', 'schema_and_log', 'schema_and_log_and_data'], {
    required_error: 'AI Opt-in level selection is required',
  }),
})

export type AIOptInFormValues = z.infer<typeof AIOptInSchema>

const AI_OPT_IN_TAGS_BY_LEVEL = {
  disabled: [],
  schema: [OPT_IN_TAGS.AI_SQL],
  schema_and_log: [OPT_IN_TAGS.AI_SQL, OPT_IN_TAGS.AI_LOG],
  schema_and_log_and_data: [OPT_IN_TAGS.AI_SQL, OPT_IN_TAGS.AI_LOG, OPT_IN_TAGS.AI_DATA],
} satisfies Record<
  AIOptInFormValues['aiOptInLevel'],
  NonNullable<OrganizationUpdateVariables['opt_in_tags']>
>

/**
 * Hook to manage the AI Opt-In form state and submission logic.
 * Optionally takes an onSuccess callback (e.g., to close a modal).
 */
export const useAIOptInForm = (onSuccessCallback?: (level: AiOptInLevel) => void) => {
  const queryClient = useQueryClient()
  const { data: selectedOrganization } = useSelectedOrganizationQuery()
  const { can: canUpdateOrganization } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.ADMIN_WRITE
  )

  const [, setUpdatedOptInSinceMCP] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.AI_ASSISTANT_MCP_OPT_IN,
    false
  )

  const { mutate: updateOrganization, isPending: isUpdating } = useOrganizationUpdateMutation()

  const form = useForm<AIOptInFormValues>({
    resolver: zodResolver(AIOptInSchema),
    defaultValues: {
      aiOptInLevel: getAiOptInLevel(selectedOrganization?.opt_in_tags),
    },
  })

  const onSubmit = async (values: AIOptInFormValues) => {
    if (!canUpdateOrganization) {
      return toast.error('You do not have the required permissions to update this organization')
    }
    if (!selectedOrganization?.slug) {
      console.error('Organization slug is required')
      return toast.error('Failed to update settings: Organization not found.')
    }
    updateOrganization(
      {
        slug: selectedOrganization.slug,
        opt_in_tags: AI_OPT_IN_TAGS_BY_LEVEL[values.aiOptInLevel],
      },
      {
        onSuccess: () => {
          invalidateOrganizationsQuery(queryClient)
          toast.success('Successfully updated AI opt-in settings')
          setUpdatedOptInSinceMCP(true)
          onSuccessCallback?.(values.aiOptInLevel)
        },
        onError: (error: StudioError) => {
          toast.error(`Failed to update settings: ${error.message}`)
        },
      }
    )
  }

  return {
    form,
    onSubmit,
    isUpdating,
    currentOptInLevel: getAiOptInLevel(selectedOrganization?.opt_in_tags),
  }
}
