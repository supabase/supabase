import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { SubmitHandler, useForm } from 'react-hook-form'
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
  Input,
  Textarea,
} from 'ui'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import * as z from 'zod'

import { RequiredExtensionsSection } from '../Integration/RequiredExtensionsSection'
import {
  getOneSignalSecrets,
  getServiceAccountError,
  hasFirebaseServiceAccount,
  isOneSignalInstalled,
  ONESIGNAL_SECRET_NAMES,
} from './OneSignal.utils'
import { useVaultSecretCreateMutation } from '@/data/vault/vault-secret-create-mutation'
import { useVaultSecretDeleteMutation } from '@/data/vault/vault-secret-delete-mutation'
import { useVaultSecretUpdateMutation } from '@/data/vault/vault-secret-update-mutation'
import { useVaultSecretsQuery } from '@/data/vault/vault-secrets-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

const FORM_ID = 'onesignal-settings-form'

const FormSchema = z.object({
  appId: z
    .string()
    .trim()
    .uuid('App ID must be a UUID, found in OneSignal under Settings > Keys & IDs'),
  apiKey: z.string().trim().min(1, 'Enter your OneSignal REST API key'),
  // Optional: blank keeps the saved service account (or leaves Firebase off).
  firebaseServiceAccount: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (value === '') return
      const message = getServiceAccountError(value)
      if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message })
    }),
})
type FormValues = z.infer<typeof FormSchema>

const defaultValues: FormValues = {
  appId: '',
  apiKey: '',
  firebaseServiceAccount: '',
}

export const OneSignalOverviewTab = () => {
  const { data: project } = useSelectedProjectQuery()

  const { data: secrets } = useVaultSecretsQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })
  const { mutateAsync: createSecret } = useVaultSecretCreateMutation()
  const { mutateAsync: updateSecret } = useVaultSecretUpdateMutation()
  const { mutateAsync: deleteSecret } = useVaultSecretDeleteMutation()

  const [isUninstallModalOpen, setIsUninstallModalOpen] = useState(false)
  const [isUninstalling, setIsUninstalling] = useState(false)

  const isConfigured = isOneSignalInstalled(secrets ?? [])
  const hasServiceAccount = hasFirebaseServiceAccount(secrets ?? [])
  const oneSignalSecrets = getOneSignalSecrets(secrets ?? [])
  const canUninstall = oneSignalSecrets.length > 0

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues,
  })
  const { isDirty, isSubmitting } = form.formState

  /** Updates the secret if one with this name exists, otherwise creates it. */
  const upsertSecret = async (name: string, value: string) => {
    if (!project) return
    const existing = secrets?.find((secret) => secret.name === name)
    const target = { projectRef: project.ref, connectionString: project.connectionString }

    if (existing) {
      await updateSecret({ ...target, id: existing.id, secret: value })
    } else {
      await createSecret({ ...target, name, secret: value, description: 'OneSignal integration' })
    }
  }

  const onSubmit: SubmitHandler<FormValues> = async (values) => {
    try {
      // Sequential so a failure stops before later secrets are written.
      await upsertSecret(ONESIGNAL_SECRET_NAMES.appId, values.appId)
      await upsertSecret(ONESIGNAL_SECRET_NAMES.apiKey, values.apiKey)
      if (values.firebaseServiceAccount !== '') {
        await upsertSecret(
          ONESIGNAL_SECRET_NAMES.firebaseServiceAccount,
          values.firebaseServiceAccount
        )
      }
      toast.success('OneSignal settings saved to Vault')
      // Secrets are write-only here, so clear the form rather than re-baselining to the saved values.
      form.reset(defaultValues)
    } catch {
      // The Vault mutations already show an error toast.
    }
  }

  const handleUninstall = async () => {
    if (!project) return
    setIsUninstalling(true)
    try {
      for (const secret of oneSignalSecrets) {
        await deleteSecret({
          projectRef: project.ref,
          connectionString: project.connectionString,
          id: secret.id,
        })
      }
      toast.success('OneSignal uninstalled')
      setIsUninstallModalOpen(false)
    } catch {
      // The Vault mutation already shows an error toast.
    } finally {
      setIsUninstalling(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-y-4">
        <RequiredExtensionsSection />
        {(isConfigured || canUninstall) && (
          <div className="flex items-center justify-between gap-x-2">
            <div>{isConfigured && <Badge variant="success">Configured</Badge>}</div>
            {canUninstall && (
              <Button variant="danger" onClick={() => setIsUninstallModalOpen(true)}>
                Uninstall
              </Button>
            )}
          </div>
        )}
        <Form {...form}>
          <form id={FORM_ID} onSubmit={form.handleSubmit(onSubmit)}>
            <Card>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="appId"
                  render={({ field }) => (
                    <FormItemLayout
                      layout="horizontal"
                      label="App ID"
                      description="Found in OneSignal under Settings > Keys & IDs. Signed-in users can read it from GET /functions/v1/push/config."
                    >
                      <FormControl>
                        <Input
                          {...field}
                          autoComplete="off"
                          placeholder="00000000-0000-0000-0000-000000000000"
                        />
                      </FormControl>
                    </FormItemLayout>
                  )}
                />
                <FormField
                  control={form.control}
                  name="apiKey"
                  render={({ field }) => (
                    <FormItemLayout
                      layout="horizontal"
                      label="REST API key"
                      description={
                        isConfigured
                          ? 'Already saved. Submitting replaces the app ID and API key.'
                          : 'Found next to the app ID. Only the push edge function can read it.'
                      }
                    >
                      <FormControl>
                        <Input
                          {...field}
                          type="password"
                          autoComplete="off"
                          placeholder="os_v2_app_…"
                        />
                      </FormControl>
                    </FormItemLayout>
                  )}
                />
                <FormField
                  control={form.control}
                  name="firebaseServiceAccount"
                  render={({ field }) => (
                    <FormItemLayout
                      layout="horizontal"
                      label="Firebase service account (optional)"
                      description={
                        hasServiceAccount
                          ? 'Already saved. Leave blank to keep it, or paste a new key to replace it.'
                          : 'JSON key from Firebase under Project settings > Service accounts. Needed to send to Firebase installation IDs.'
                      }
                    >
                      <FormControl>
                        <Textarea
                          {...field}
                          rows={6}
                          autoComplete="off"
                          spellCheck={false}
                          className="font-mono text-xs"
                          placeholder='{ "type": "service_account", "project_id": "…", … }'
                        />
                      </FormControl>
                    </FormItemLayout>
                  )}
                />
              </CardContent>
              <CardFooter className="justify-end space-x-2">
                {isDirty && (
                  <Button variant="default" disabled={isSubmitting} onClick={() => form.reset()}>
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  form={FORM_ID}
                  disabled={!isDirty || !project}
                  loading={isSubmitting}
                >
                  Save
                </Button>
              </CardFooter>
            </Card>
          </form>
        </Form>
      </div>
      <ConfirmationModal
        visible={isUninstallModalOpen}
        variant="destructive"
        title="Uninstall OneSignal"
        description="This deletes the OneSignal app ID, API key and Firebase service account from Vault. The push edge function will stop sending notifications."
        confirmLabel="Uninstall"
        confirmLabelLoading="Uninstalling"
        loading={isUninstalling}
        onCancel={() => setIsUninstallModalOpen(false)}
        onConfirm={handleUninstall}
      />
    </>
  )
}
