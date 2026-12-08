import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  Form,
  FormControl,
  FormField,
  RadioGroupStacked,
  RadioGroupStackedItem,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import {
  PageSection,
  PageSectionContent,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'
import { z } from 'zod'

import {
  LOG_VOLUME_CONTROL_VALUES,
  useLogVolumeControl,
  type LogVolumeControl,
} from './useLogVolumeControl'
import { AlertError } from '@/components/ui/AlertError'
import { useProjectRef } from '@/hooks/misc/routeParams'

const FORM_ID = 'log-volume-control-form'

const FormSchema = z.object({ logVolumeControl: z.enum(LOG_VOLUME_CONTROL_VALUES) })
type FormValues = z.infer<typeof FormSchema>

const defaultValues: FormValues = { logVolumeControl: 'all' }

const OPTIONS: { value: LogVolumeControl; label: string; description: string }[] = [
  { value: 'all', label: 'All', description: 'Show every log' },
  {
    value: 'errors_only',
    label: 'Errors Only',
    description: 'Show Postgres errors and HTTP 4xx and 5xx responses',
  },
]

interface LogVolumeControlFormProps {
  projectRef: string
}

const LogVolumeControlForm = ({ projectRef }: LogVolumeControlFormProps) => {
  const { logVolumeControl, setLogVolumeControl, isLoading, isSaving, isError, error } =
    useLogVolumeControl(projectRef)

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues,
    values: { logVolumeControl },
  })
  const { isDirty } = form.formState

  const onSubmit = (values: FormValues) => {
    setLogVolumeControl(values.logVolumeControl, () => {
      form.reset(values)
      toast.success('Log volume control updated')
    })
  }

  return (
    <PageSection>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle id="logs">Logs</PageSectionTitle>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        {isLoading ? (
          <Card>
            <CardContent>
              <GenericSkeletonLoader />
            </CardContent>
          </Card>
        ) : isError ? (
          <Card>
            <CardContent>
              <AlertError error={error} subject="Failed to retrieve log volume control" />
            </CardContent>
          </Card>
        ) : (
          <Form {...form}>
            <form id={FORM_ID} onSubmit={form.handleSubmit(onSubmit)}>
              <Card>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="logVolumeControl"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Log volume control"
                        description="This is more than a filter. This reduces ingest and costs."
                        className="[&>div]:md:w-1/2"
                      >
                        <FormControl>
                          <RadioGroupStacked
                            value={field.value}
                            onValueChange={field.onChange}
                            disabled={isSaving}
                          >
                            {OPTIONS.map((option) => (
                              <RadioGroupStackedItem
                                key={option.value}
                                value={option.value}
                                label={
                                  <span className="flex items-center gap-x-2">
                                    {option.label}
                                    {option.value === defaultValues.logVolumeControl && (
                                      <Badge>Default</Badge>
                                    )}
                                  </span>
                                }
                                description={option.description}
                              />
                            ))}
                          </RadioGroupStacked>
                        </FormControl>
                      </FormItemLayout>
                    )}
                  />
                </CardContent>
                <CardFooter className="justify-end space-x-2">
                  {isDirty && (
                    <Button type="button" onClick={() => form.reset()}>
                      Cancel
                    </Button>
                  )}
                  <Button
                    form={FORM_ID}
                    variant="primary"
                    type="submit"
                    disabled={!isDirty || isSaving}
                    loading={isSaving}
                  >
                    Save changes
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </Form>
        )}
      </PageSectionContent>
    </PageSection>
  )
}

export const LogVolumeControlSettings = () => {
  const projectRef = useProjectRef()

  return <LogVolumeControlForm key={projectRef} projectRef={projectRef} />
}
