import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { useRef } from 'react'
import { SubmitHandler, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  Input,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import * as z from 'zod'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { Shortcut } from '@/components/ui/Shortcut'
import { useAPIKeyCreateMutation } from '@/data/api-keys/api-key-create-mutation'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { getWriteGrantToastMessage, getWriteGrantTooltip, useGrant } from '@/lib/grants'
import { useTrack } from '@/lib/telemetry/track'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'

const apiKeysRouteApi = getRouteApi('/project/$ref/settings/api-keys/')

const FORM_ID = 'create-publishable-api-key'
const SCHEMA = z.object({
  name: z.string(),
  description: z.string().trim(),
})

export interface CreatePublishableAPIKeyDialogProps {
  projectRef: string
}

export const CreatePublishableAPIKeyDialog = () => {
  const projectRef = apiKeysRouteApi.useParams({ select: (p) => p.ref })
  const formRef = useRef<HTMLFormElement>(null)
  const updateSearch = useUpdateSearch('/project/$ref/settings/api-keys/')
  const isOpen = apiKeysRouteApi.useSearch({ select: (search) => search.new === 'publishable' })

  const onOpenChange = (value: boolean) => {
    void updateSearch({ new: value ? 'publishable' : undefined })
  }
  const openDialog = () => {
    if (canCreateAPIKeys) void updateSearch({ new: 'publishable' })
  }

  const defaultValues = { name: '', description: '' }

  const form = useForm<z.infer<typeof SCHEMA>>({
    resolver: zodResolver(SCHEMA),
    defaultValues: {
      name: '',
      description: '',
    },
  })

  const track = useTrack()
  const createGrant = useGrant('POST /v1/projects/{ref}/api-keys', { projectRef })
  const canCreateAPIKeys = createGrant.status === 'granted'

  const { mutate: createAPIKey, isPending: isCreatingAPIKey } = useAPIKeyCreateMutation({
    // Hook-level so the event still fires if the dialog unmounts before the request finishes
    onSuccess: (_data, variables) =>
      track(
        'api_key_created',
        { keyType: 'publishable', source: 'create_dialog' },
        { project: variables.projectRef }
      ),
  })

  const onSubmit: SubmitHandler<z.infer<typeof SCHEMA>> = async (values) => {
    if (!createGrant.grant) {
      toast.error(getWriteGrantToastMessage(createGrant.status, 'create', 'API keys'))
      return
    }
    createAPIKey(
      {
        projectRef,
        grant: createGrant.grant,
        type: 'publishable',
        name: values.name,
        description: values.description,
      },
      {
        onSuccess: () => {
          form.reset(defaultValues)
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <Shortcut
        id={SHORTCUT_IDS.API_KEYS_NEW_PUBLISHABLE}
        onTrigger={openDialog}
        side="bottom"
        // Hide the shortcut hint while blocked so the permission tooltip shows instead
        tooltipOpen={isOpen || !canCreateAPIKeys ? false : undefined}
      >
        <ButtonTooltip
          icon={<PlusIcon />}
          onClick={openDialog}
          disabled={!canCreateAPIKeys}
          tooltip={{
            content: {
              side: 'bottom',
              text: getWriteGrantTooltip(createGrant.status, 'create', 'API keys'),
            },
          }}
        >
          New publishable key
        </ButtonTooltip>
      </Shortcut>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create new publishable API key</DialogTitle>
          <DialogDescription>
            Publishable API keys are used to authorize requests to your project from the web, mobile
            or desktop apps, CLIs or other public components of your application. They are safe to
            be published online and embedded in code.
          </DialogDescription>
        </DialogHeader>
        <DialogSectionSeparator />
        <DialogSection className="flex flex-col gap-4">
          <Form {...form}>
            <form
              ref={formRef}
              className="flex flex-col gap-4"
              id={FORM_ID}
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FormField
                key="name"
                name="name"
                control={form.control}
                render={({ field }) => (
                  <FormItemLayout
                    label="Name"
                    description="A short name of lowercase alphanumeric characters and underscore, must start with letter or underscore."
                  >
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItemLayout>
                )}
              />
              <FormField
                key="description"
                name="description"
                control={form.control}
                render={({ field }) => (
                  <FormItemLayout
                    label="Description"
                    description="Provide a description about what this key is used for."
                  >
                    <FormControl>
                      <Input {...field} placeholder="(Optional)" />
                    </FormControl>
                  </FormItemLayout>
                )}
              />
            </form>
          </Form>
        </DialogSection>
        <DialogFooter>
          <Shortcut
            id={SHORTCUT_IDS.API_KEYS_CREATE_PUBLISHABLE}
            onTrigger={() => formRef.current?.requestSubmit()}
            options={{ enabled: isOpen && !isCreatingAPIKey }}
            side="top"
          >
            <Button
              variant="primary"
              form={FORM_ID}
              type="submit"
              loading={isCreatingAPIKey}
              disabled={!canCreateAPIKeys}
            >
              Create Publishable API key
            </Button>
          </Shortcut>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
