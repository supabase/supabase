import type { Control } from 'react-hook-form'
import {
  FormControl,
  FormField,
  FormItem,
  RadioGroupStacked,
  RadioGroupStackedItem,
  useWatch,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import { CreateProjectForm, type NewProjectType } from './ProjectCreation.schema'
import Panel from '@/components/ui/Panel'
import { DEDICATED_TYPE, SERVERLESS_TYPE } from '@/lib/project-types/project-types'

const TYPE_OPTIONS: { value: NewProjectType; label: string; description: string }[] = [
  {
    value: 'dedicated',
    label: DEDICATED_TYPE,
    description: 'Every Supabase product, with a compute size you choose.',
  },
  {
    value: 'serverless',
    label: SERVERLESS_TYPE,
    description: `Database, Data API, Auth and Storage, ready in seconds. Upgrade to ${DEDICATED_TYPE} any time.`,
  },
]

/** PROTOTYPE: Serverless projects are mocked locally until the platform API can create them */
export const ProjectTypeSelector = ({ control }: { control: Control<CreateProjectForm> }) => {
  // High availability is a Dedicated cluster, so it has to be off before Serverless can be picked
  const highAvailability = useWatch({ control, name: 'highAvailability' })

  return (
    <Panel.Content>
      <FormField
        control={control}
        name="projectType"
        render={({ field }) => (
          <FormItemLayout layout="horizontal" label="Type">
            <FormControl>
              <RadioGroupStacked value={field.value} onValueChange={field.onChange}>
                {TYPE_OPTIONS.map((option) => {
                  const isBlockedByHighAvailability =
                    option.value === 'serverless' && highAvailability
                  return (
                    <FormItem asChild key={option.value}>
                      <FormControl>
                        <RadioGroupStackedItem
                          value={option.value}
                          label={option.label}
                          disabled={isBlockedByHighAvailability}
                          description={
                            isBlockedByHighAvailability
                              ? `Turn off high availability to use ${SERVERLESS_TYPE}.`
                              : option.description
                          }
                        />
                      </FormControl>
                    </FormItem>
                  )
                })}
              </RadioGroupStacked>
            </FormControl>
          </FormItemLayout>
        )}
      />
    </Panel.Content>
  )
}
