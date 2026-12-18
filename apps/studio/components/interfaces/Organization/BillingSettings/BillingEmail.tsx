import { zodResolver } from '@hookform/resolvers/zod'
import { useParams } from 'common'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useInView } from 'react-intersection-observer'
import { toast } from 'sonner'
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  ExpandingTextArea,
  Form,
  FormControl,
  FormField,
  FormMessage,
  Input,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import { InfoTooltip } from 'ui-patterns/info-tooltip'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'
import { z } from 'zod'

import { emailSchema, parseEmails } from './BillingEmail.utils'
import { NoPermission } from '@/components/ui/NoPermission'
import { useOrganizationCustomerProfileQuery } from '@/data/organizations/organization-customer-profile-query'
import { useOrganizationCustomerProfileUpdateMutation } from '@/data/organizations/organization-customer-profile-update-mutation'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'

const FORM_ID = 'org-billing-email'
const formSchema = z.object({
  billingEmail: z.string().email('Please provide a valid email address').optional(),
  additionalBillingEmails: emailSchema,
})

const BillingEmail = () => {
  const { slug } = useParams()

  const { can: canReadBillingEmail, isSuccess: isPermissionsLoaded } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )
  const { can: canUpdateBillingData } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_WRITE
  )

  const { ref, inView } = useInView({ triggerOnce: true })

  const { data: customerProfile, isPending: loadingBillingCustomer } =
    useOrganizationCustomerProfileQuery(
      { slug },
      {
        enabled: canReadBillingEmail && inView,
        select: (data) =>
          data ? { email: data.email, additional_emails: data.additional_emails } : data,
      }
    )

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      billingEmail: customerProfile?.email ?? '',
      additionalBillingEmails: customerProfile?.additional_emails?.join(', ') ?? '',
    },
  })
  const { isDirty } = form.formState
  const { mutate: updateCustomerProfile, isPending: isUpdating } =
    useOrganizationCustomerProfileUpdateMutation()

  const onUpdateOrganizationEmail = async (values: z.infer<typeof formSchema>) => {
    if (!canUpdateBillingData) {
      return toast.error('You do not have the required permissions to update this organization')
    }
    if (!slug) return console.error('Slug is required')

    const additional_emails = parseEmails(values.additionalBillingEmails)
    updateCustomerProfile(
      {
        slug,
        email: values.billingEmail,
        additional_emails,
      },
      {
        onSuccess: () => {
          toast.success('Successfully saved settings')
          form.reset(values)
        },
      }
    )
  }

  useEffect(() => {
    if (customerProfile && !isDirty) {
      form.reset({
        billingEmail: customerProfile.email ?? '',
        additionalBillingEmails: customerProfile.additional_emails?.join(', ') ?? '',
      })
    }
  }, [form, customerProfile, isDirty])

  return (
    <PageSection ref={ref} orientation="horizontal">
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Email Recipient</PageSectionTitle>
          <PageSectionDescription>
            All billing correspondence will go to this email
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        {isPermissionsLoaded && !canReadBillingEmail ? (
          <NoPermission resourceText="view this organization's email recipients" />
        ) : (
          <Form {...form}>
            <form id={FORM_ID} onSubmit={form.handleSubmit(onUpdateOrganizationEmail)}>
              <Card>
                <CardContent className="flex flex-col gap-y-4">
                  {loadingBillingCustomer ? (
                    <div className="flex flex-col gap-y-2">
                      <ShimmeringLoader />
                      <ShimmeringLoader className="w-3/4" />
                    </div>
                  ) : (
                    <>
                      <FormField
                        control={form.control}
                        name="billingEmail"
                        render={({ field }) => (
                          <FormItemLayout label="Email address">
                            <FormControl>
                              <Input
                                type="email"
                                {...field}
                                placeholder="Email"
                                disabled={!canUpdateBillingData}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItemLayout>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="additionalBillingEmails"
                        render={({ field }) => (
                          <FormItemLayout
                            hideMessage
                            label={
                              <div className="flex items-center gap-x-1">
                                <span>Additional emails</span>
                                <InfoTooltip side="bottom">
                                  These email addresses will be CC'd in automated invoice or payment
                                  failure emails. Payment receipts will still only go to the primary
                                  billing address.
                                </InfoTooltip>
                              </div>
                            }
                          >
                            <FormControl>
                              <ExpandingTextArea
                                {...field}
                                disabled={!canUpdateBillingData}
                                autoComplete="off"
                                placeholder="name@example.com, name2@example.com, ..."
                                className="max-h-48"
                                data-1p-ignore
                                data-lpignore="true"
                                data-form-type="other"
                                data-bwignore
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItemLayout>
                        )}
                      />
                    </>
                  )}
                </CardContent>
                <CardFooter className="justify-end gap-x-2">
                  {!canUpdateBillingData && (
                    <p className="mr-auto text-sm text-foreground-lighter">
                      You need additional permissions to update billing emails
                    </p>
                  )}
                  <Button
                    type="reset"
                    disabled={!isDirty || isUpdating || !canUpdateBillingData}
                    onClick={() => form.reset()}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    type="submit"
                    form={FORM_ID}
                    loading={isUpdating}
                    disabled={!isDirty || isUpdating || !canUpdateBillingData}
                  >
                    Save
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

export default BillingEmail
