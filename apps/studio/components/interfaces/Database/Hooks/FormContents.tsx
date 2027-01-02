import type { PGTrigger } from '@supabase/pg-meta'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'common'
import { useEffect } from 'react'
import { UseFormReturn } from 'react-hook-form'
import {
  Checkbox,
  FormControl,
  FormField,
  Input,
  Label,
  RadioGroupStacked,
  RadioGroupStackedItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  SheetSection,
  useWatch,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import { WebhookFormValues } from './EditHookPanel.constants'
import { AVAILABLE_WEBHOOK_TYPES, HOOK_EVENTS } from './Hooks.constants'
import { HTTPHeaders } from './HTTPHeaders'
import { HTTPParameters } from './HTTPParameters'
import { HTTPRequestConfig } from './HTTPRequestConfig'
import { ensureEdgeFunctionAuthorizationHeader } from '@/components/interfaces/Functions/httpHeaderAddActions'
import { getKeys, revealedApiKeysQueryOptions } from '@/data/api-keys/api-keys-query'
import { legacyAPIKeysStatusQueryOptions } from '@/data/api-keys/legacy-api-keys-status-query'
import { useEdgeFunctionsQuery } from '@/data/edge-functions/edge-functions-query'
import { useTableNamesQuery } from '@/data/tables/table-names-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { buildDatabaseEdgeFunctionUrl, isEdgeFunctionUrl } from '@/lib/api/edgeFunctions'
import { useGrant } from '@/lib/grants'
import { uuidv4 } from '@/lib/helpers'

export interface FormContentsProps {
  form: UseFormReturn<WebhookFormValues>
  selectedHook?: PGTrigger
}

export const FormContents = ({ form, selectedHook }: FormContentsProps) => {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()

  const restUrl = project?.restUrl

  // Denied access is surfaced next to the headers (`HTTPHeaders`), so the form stays usable here
  const apiKeysGrant = useGrant(
    'GET /v1/projects/{ref}/api-keys',
    { projectRef: ref },
    { variant: 'reveal' }
  )
  const { data: keys = [] } = useQuery(
    revealedApiKeysQueryOptions({ projectRef: ref, grant: apiKeysGrant.grant })
  )
  const legacyStatusGrant = useGrant('GET /v1/projects/{ref}/api-keys/legacy', { projectRef: ref })
  const { data: legacyAPIKeysStatus, isLoading: isLoadingLegacyAPIKeysStatus } = useQuery(
    legacyAPIKeysStatusQueryOptions({ projectRef: ref, grant: legacyStatusGrant.grant })
  )
  const { data: functions = [], isSuccess: isSuccessEdgeFunctions } = useEdgeFunctionsQuery({
    projectRef: ref,
  })

  const { serviceKey } = getKeys(keys)
  // Edge Functions reject the legacy `service_role` key once legacy API keys are disabled. Wait for
  // the status, as a header that was already added isn't removed. If the status can't be loaded,
  // assume that legacy API keys are enabled.
  const canUseServiceRoleKey =
    legacyStatusGrant.status !== 'loading' &&
    !isLoadingLegacyAPIKeysStatus &&
    legacyAPIKeysStatus?.enabled !== false
  const serviceRoleKey = canUseServiceRoleKey ? serviceKey?.api_key : undefined

  const httpUrl = useWatch({ control: form.control, name: 'http_url' })
  const httpHeaders = useWatch({ control: form.control, name: 'httpHeaders' })

  const { data: tables = [] } = useTableNamesQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })

  // Handle auth header auto-add for edge functions
  useEffect(() => {
    if (!isSuccessEdgeFunctions) return

    const isEdgeFunctionSelected = isEdgeFunctionUrl(httpUrl, ref ?? '', restUrl)

    if (httpUrl && isEdgeFunctionSelected) {
      const fnSlug = httpUrl.split('/').at(-1)
      const fn = functions.find((x) => x.slug === fnSlug)
      const updatedHttpHeaders = ensureEdgeFunctionAuthorizationHeader({
        headers: httpHeaders,
        serviceRoleKey,
        verifyJwt: fn?.verify_jwt,
        createRow: (name, value) => ({ id: uuidv4(), name, value }),
      })

      if (updatedHttpHeaders !== httpHeaders) {
        form.setValue('httpHeaders', updatedHttpHeaders)
      }
    }
  }, [form, functions, httpHeaders, httpUrl, isSuccessEdgeFunctions, serviceRoleKey, ref, restUrl])

  return (
    <div>
      <SheetSection className="flex flex-col gap-y-4">
        <p className="text-sm font-medium text-foreground">General</p>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItemLayout
              label="Name"
              layout="horizontal"
              className="gap-1"
              description="Do not use spaces/whitespaces"
            >
              <FormControl>
                <Input {...field} placeholder="my_webhook" />
              </FormControl>
            </FormItemLayout>
          )}
        />
      </SheetSection>
      <Separator />
      <SheetSection className="flex flex-col gap-y-4">
        <div className="flex flex-col gap-y-1">
          <p className="text-sm font-medium text-foreground">Conditions to fire webhook</p>
          <p className="text-sm text-foreground-light">
            Select which table and events will trigger your webhook
          </p>
        </div>
        <FormField
          control={form.control}
          name="table_id"
          render={({ field }) => (
            <FormItemLayout
              label="Table"
              layout="horizontal"
              className="gap-1"
              description="This is the table the trigger will watch for changes. You can only select 1 table for a trigger."
            >
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a table" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {tables.map((table) => (
                    <SelectItem key={table.id} value={table.id.toString()}>
                      <div className="flex items-center space-x-2">
                        <span className="text-foreground-light">{table.schema}</span>
                        <span className="text-foreground">{table.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItemLayout>
          )}
        />

        <FormField
          control={form.control}
          name="events"
          render={({ field }) => (
            <FormItemLayout
              label="Events"
              layout="horizontal"
              className="gap-1"
              description="These are the events that are watched by the webhook, only the events selected above will fire the webhook on the table you've selected."
            >
              <div className="space-y-3">
                {HOOK_EVENTS.map((event) => (
                  <div key={event.value} className="flex items-start space-x-3">
                    <Checkbox
                      id={`event-${event.value}`}
                      checked={field.value.includes(event.value)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          field.onChange([...field.value, event.value])
                        } else {
                          field.onChange(field.value.filter((v) => v !== event.value))
                        }
                      }}
                    />
                    <div className="grid gap-y-0.5 leading-none">
                      <Label
                        htmlFor={`event-${event.value}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {event.label}
                      </Label>
                      <p className="text-sm text-foreground-lighter">{event.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </FormItemLayout>
          )}
        />
      </SheetSection>
      <Separator />
      <SheetSection className="flex flex-col gap-y-4">
        <p className="text-sm font-medium text-foreground">Webhook configuration</p>
        <FormField
          control={form.control}
          name="function_type"
          render={({ field }) => (
            <FormItemLayout label="Type of webhook" layout="horizontal" className="gap-1">
              <FormControl>
                <RadioGroupStacked
                  value={field.value}
                  onValueChange={(functionType) => {
                    if (functionType === 'http_request') {
                      if (selectedHook !== undefined) {
                        const [url] = selectedHook.function_args
                        form.setValue('http_url', url, { shouldDirty: false })
                      } else {
                        form.setValue('http_url', '', { shouldDirty: false })
                      }
                    } else if (functionType === 'supabase_function') {
                      // Default to first edge function in the list
                      const fnSlug = functions[0]?.slug
                      const defaultFunctionUrl = buildDatabaseEdgeFunctionUrl(
                        fnSlug ?? '',
                        ref ?? '',
                        restUrl
                      )
                      const currentUrl = form.getValues('http_url')
                      if (!isEdgeFunctionUrl(currentUrl, ref ?? '', restUrl)) {
                        form.setValue('http_url', defaultFunctionUrl, { shouldDirty: false })
                      }
                    }
                    field.onChange(functionType)
                  }}
                >
                  {AVAILABLE_WEBHOOK_TYPES.map((webhook) => (
                    <RadioGroupStackedItem
                      key={webhook.value}
                      id={webhook.value}
                      value={webhook.value}
                      label=""
                      showIndicator={false}
                    >
                      <div className="flex items-center gap-5">
                        <img alt="" aria-hidden="true" src={webhook.icon} width={32} height={32} />
                        <div className="flex-col space-y-0">
                          <div className="flex space-x-2">
                            <p className="text-foreground">{webhook.label}</p>
                          </div>
                          <p className="text-foreground-light">{webhook.description}</p>
                        </div>
                      </div>
                    </RadioGroupStackedItem>
                  ))}
                </RadioGroupStacked>
              </FormControl>
            </FormItemLayout>
          )}
        />
      </SheetSection>
      <Separator />
      <HTTPRequestConfig form={form} />
      <Separator />
      <HTTPHeaders form={form} />
      <Separator />
      <HTTPParameters form={form} />
    </div>
  )
}
