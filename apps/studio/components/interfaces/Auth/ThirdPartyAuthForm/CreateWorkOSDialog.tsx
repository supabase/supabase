import { zodResolver } from '@hookform/resolvers/zod'
import { useParams } from '@tanstack/react-router'
import { TrashIcon } from 'lucide-react'
import { useEffect } from 'react'
import { SubmitHandler, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  Input,
  Separator,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import * as z from 'zod'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useCreateThirdPartyAuthIntegrationMutation } from '@/data/third-party-auth/integration-create-mutation'
import { getWriteGrantToastMessage, getWriteGrantTooltip, useGrant } from '@/lib/grants'

interface CreateWorkOSIntegrationProps {
  visible: boolean
  onClose: () => void
  // TODO: Remove this if this Dialog is only used for creating.
  onDelete: () => void
}

const FORM_ID = 'create-work-os-integration-form'

const WORKOS_ISSUER =
  /^https:\/\/(api.workos.com|[a-zA-Z0-9-]+([.][a-zA-Z0-9-]+){2,})\/(sso|user_management)\/(client|project)_[0-7][0-9A-HJKMNP-TV-Z]{25}\/?$/

const FormSchema = z.object({
  enabled: z.boolean(),
  issuerURL: z
    .string()
    .trim()
    .min(1)
    .regex(
      WORKOS_ISSUER,
      'WorkOS URL contains invalid characters or does not have the correct structure.'
    ),
})

export const CreateWorkOSIntegrationDialog = ({
  visible,
  onClose,
  onDelete,
}: CreateWorkOSIntegrationProps) => {
  // TODO: Remove this if this Dialog is only used for creating.
  const isCreating = true

  const projectRef = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const createGrant = useGrant('POST /v1/projects/{ref}/config/auth/third-party-auth', {
    projectRef,
  })
  const { mutate: createAuthIntegration, isPending } = useCreateThirdPartyAuthIntegrationMutation({
    onSuccess: () => {
      toast.success(`Successfully created a new WorkOS integration.`)
      onClose()
    },
  })

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      enabled: true,
      issuerURL: '',
    },
  })

  useEffect(() => {
    if (visible) {
      form.reset({
        enabled: true,
        issuerURL: '',
      })
      // the form input doesn't exist when the form is reset
      setTimeout(() => {
        form.setFocus('issuerURL')
      }, 25)
    }
  }, [visible])

  const onSubmit: SubmitHandler<z.infer<typeof FormSchema>> = async (values) => {
    if (!createGrant.grant) {
      toast.error(
        getWriteGrantToastMessage(createGrant.status, 'add', 'third-party auth integrations')
      )
      return
    }
    createAuthIntegration({
      projectRef,
      grant: createGrant.grant,
      oidcIssuerUrl: values.issuerURL,
    })
  }

  return (
    <Dialog open={visible} onOpenChange={() => onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="truncate">
            {isCreating ? `Add new WorkOS connection` : `Update existing WorkOS connection`}
          </DialogTitle>
        </DialogHeader>

        <Separator />
        <DialogSection>
          <Form {...form}>
            <form id={FORM_ID} onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Enabled flag can't be changed for now because there's no update API call for integrations */}
              {/* <FormField
              key="enabled"
              control={form.control}
              name="enabled"
              render={({ field }) => (
                <FormItemLayout
                  className="px-8"
                  label={`Enable Firebase Auth Connection`}
                  layout="flex"
                >
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={field.disabled}
                    />
                  </FormControl>
                </FormItemLayout>
              )}
            />
            <Separator /> */}

              <p className="text-sm text-foreground-light">
                Enables a JWT from WorkOS to access data from this Supabase project.
              </p>
              <FormField
                key="issuerURL"
                control={form.control}
                name="issuerURL"
                render={({ field }) => (
                  <FormItemLayout
                    label="WorkOS Issuer URL"
                    description="Obtain your issuer URL from the WorkOS dashboard."
                  >
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="https://api.workos.com/user_management/client_ABCDEFGHIJKLMNOPQRSTUVWXYZ"
                      />
                    </FormControl>
                  </FormItemLayout>
                )}
              />
            </form>
          </Form>
        </DialogSection>
        <DialogFooter>
          {!isCreating && (
            <div className="flex-1">
              <Button variant="danger" onClick={() => onDelete()} icon={<TrashIcon />}>
                Remove connection
              </Button>
            </div>
          )}

          <Button disabled={isPending} onClick={() => onClose()}>
            Cancel
          </Button>
          <ButtonTooltip
            variant="primary"
            form={FORM_ID}
            type="submit"
            disabled={isPending || !createGrant.grant}
            loading={isPending}
            tooltip={{
              content: {
                side: 'top',
                text: getWriteGrantTooltip(
                  createGrant.status,
                  'add',
                  'third-party auth integrations'
                ),
              },
            }}
          >
            {isCreating ? 'Create connection' : 'Update connection'}
          </ButtonTooltip>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
