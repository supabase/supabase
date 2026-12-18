import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Card, CardContent, CardFooter, Form, FormControl, FormField, Input } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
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

import { AlertError } from '@/components/ui/AlertError'
import { FormActions } from '@/components/ui/Forms/FormActions'
import { organizationKeys } from '@/data/organizations/keys'
import { useOrganizationQuery } from '@/data/organizations/organization-query'
import { useOrganizationUpdateMutation } from '@/data/organizations/organization-update-mutation'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'

const FORM_ID = 'organization-contacts-form'

const emailSchema = z.string().email()
// An empty field removes the contact, so its emails go to the default contact again
const contactSchema = z
  .string()
  .trim()
  .max(320, 'Email address must be 320 characters or fewer')
  .refine((value) => value === '' || emailSchema.safeParse(value).success, {
    message: 'Enter a valid email address',
  })

const FormSchema = z.object({ security: contactSchema, abuse: contactSchema })
type FormValues = z.infer<typeof FormSchema>
type OrganizationContacts = { security: string | null; abuse: string | null }

const toFormValues = (contacts: OrganizationContacts): FormValues => ({
  security: contacts.security ?? '',
  abuse: contacts.abuse ?? '',
})

export const OrganizationContactsForm = () => {
  const slug = useParams({ from: '/_app/org/$slug', select: (params) => params.slug })
  const queryClient = useQueryClient()

  const { data: organization, error, isPending, isError } = useOrganizationQuery({ slug })
  const { can: canUpdateContacts } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.ADMIN_WRITE,
    { organizationSlug: slug, projectRef: null }
  )

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: { security: '', abuse: '' },
    values: organization ? toFormValues(organization.organization_contacts) : undefined,
    resetOptions: { keepDirtyValues: true },
  })
  const { dirtyFields, isDirty } = form.formState

  const { mutate: updateOrganization, isPending: isSaving } = useOrganizationUpdateMutation({
    onSuccess: (data) => {
      form.reset(toFormValues(data.organization_contacts), { keepDirtyValues: false })
      toast.success('Successfully updated organization contacts')
    },
    onError: (error) => {
      toast.error(`Failed to update organization contacts: ${error.message}`)
      // Another member may have changed the contacts first, so show what is stored now
      queryClient.invalidateQueries({ queryKey: organizationKeys.detail(slug) })
    },
  })

  const handleSubmit = (values: FormValues) => {
    // Only the changed contacts are sent, so a contact that another member changed meanwhile stays
    const changes: Partial<OrganizationContacts> = {}
    if (dirtyFields.security) changes.security = values.security || null
    if (dirtyFields.abuse) changes.abuse = values.abuse || null
    updateOrganization({ slug, organization_contacts: changes })
  }

  const isDisabled = !canUpdateContacts || isSaving
  // Uses the saved contacts, so the note doesn't change while typing
  const hasUnsetContact =
    organization !== undefined &&
    (!organization.organization_contacts.security || !organization.organization_contacts.abuse)

  return (
    <PageSection>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Contacts</PageSectionTitle>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent className="relative flex flex-col gap-y-4">
        <div role="status" className="sr-only">
          {organization ? 'Organization contacts loaded' : ''}
        </div>

        {hasUnsetContact && (
          <Admonition
            type="note"
            title="Owners are the default contact"
            description="If you don't set a contact, we send its emails to your organization's owners."
          />
        )}

        {isPending && (
          <Card>
            <CardContent>
              <GenericSkeletonLoader />
            </CardContent>
          </Card>
        )}

        {isError && <AlertError error={error} subject="Failed to retrieve organization contacts" />}

        {organization && (
          <Form {...form}>
            {/* The schema validates the addresses, so its messages show instead of the browser's */}
            <form id={FORM_ID} noValidate onSubmit={form.handleSubmit(handleSubmit)}>
              <Card>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="security"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Security contact"
                        description="Receives security emails, such as leaked secret keys and OAuth app authorizations."
                      >
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="security@example.com"
                            disabled={isDisabled}
                          />
                        </FormControl>
                      </FormItemLayout>
                    )}
                  />
                </CardContent>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="abuse"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Abuse contact"
                        description="Receives abuse reports about your organization's projects."
                      >
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="abuse@example.com"
                            disabled={isDisabled}
                          />
                        </FormControl>
                      </FormItemLayout>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <FormActions
                    form={FORM_ID}
                    isSubmitting={isSaving}
                    hasChanges={isDirty}
                    handleReset={() => form.reset(undefined, { keepDirtyValues: false })}
                    helper={
                      canUpdateContacts
                        ? undefined
                        : "You need additional permissions to manage this organization's contacts"
                    }
                    disabled={!canUpdateContacts}
                  />
                </CardFooter>
              </Card>
            </form>
          </Form>
        )}
      </PageSectionContent>
    </PageSection>
  )
}
