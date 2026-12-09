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
} from 'ui'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import * as z from 'zod'

import { RequiredExtensionsSection } from '../Integration/RequiredExtensionsSection'
import {
  getSentrySecrets,
  isSentryInstalled,
  SENTRY_SECRET_NAMES,
} from '@/components/interfaces/Integrations/Sentry/Sentry.utils'
import { useVaultSecretCreateMutation } from '@/data/vault/vault-secret-create-mutation'
import { useVaultSecretDeleteMutation } from '@/data/vault/vault-secret-delete-mutation'
import { useVaultSecretUpdateMutation } from '@/data/vault/vault-secret-update-mutation'
import { useVaultSecretsQuery } from '@/data/vault/vault-secrets-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

const FORM_ID = 'sentry-settings-form'

const FormSchema = z.object({
  dsn: z
    .string()
    .trim()
    .url(
      'Must be a valid URL, e.g. https://3ed6534611619a4080ce55c719dc98cf@o4512164336893952.ingest.de.sentry.io/4512242575867984'
    ),
})
type FormValues = z.infer<typeof FormSchema>

const defaultValues: FormValues = {
  dsn: 'https://{ingest-address}.sentry.io/{project-number}',
}

export const SentryOverviewTab = () => {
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

  const isConfigured = isSentryInstalled(secrets ?? [])
  const sentrySecrets = getSentrySecrets(secrets ?? [])
  const canUninstall = sentrySecrets.length > 0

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
      await createSecret({
        ...target,
        name,
        secret: value,
        description: `Sentry ${name}integration`,
      })
    }
  }

  const onSubmit: SubmitHandler<FormValues> = async (values) => {
    try {
      // Sequential so a failure stops before later secrets are written.
      await upsertSecret(SENTRY_SECRET_NAMES.Dsn, values.dsn)
      toast.success('Sentry settings saved to Vault')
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
      for (const secret of sentrySecrets) {
        await deleteSecret({
          projectRef: project.ref,
          connectionString: project.connectionString,
          id: secret.id,
        })
      }
      toast.success('Sentry uninstalled')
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
                  name="dsn"
                  render={({ field }) => (
                    <FormItemLayout
                      layout="horizontal"
                      label="Data Source Name (DSN)"
                      description="Your sentry data source name, e.g. https://3ed6534611619a4080ce55c719dc98cf@o4512164336893952.ingest.de.sentry.io/4512242575867984"
                    >
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="https://3ed6534611619a4080ce55c719dc98cf@o4512164336893952.ingest.de.sentry.io/4512242575867984"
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
        title="Uninstall Sentry"
        description="This deletes the Sentry dsn from Vault. Anything that reads these secrets will stop working."
        confirmLabel="Uninstall"
        confirmLabelLoading="Uninstalling"
        loading={isUninstalling}
        onCancel={() => setIsUninstallModalOpen(false)}
        onConfirm={handleUninstall}
      />
    </>
  )
}
