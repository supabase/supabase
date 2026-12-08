import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  Form,
  FormControl,
  FormField,
  FormInputGroupInput,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'
import * as z from 'zod'

import { isSmtpEnabled } from '../SmtpForm/SmtpForm.utils'
import { AlertError } from '@/components/ui/AlertError'
import { InlineLink } from '@/components/ui/InlineLink'
import { NoPermission } from '@/components/ui/NoPermission'
import { useAuthConfigQuery } from '@/data/auth/auth-config-query'
import { useAuthConfigUpdateMutation } from '@/data/auth/auth-config-update-mutation'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { DOCS_URL } from '@/lib/constants'

export const RateLimits = () => {
  const { ref: projectRef } = useParams()
  const { can: canUpdateConfig } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.AUTH_CONFIG_WRITE
  )
  const { can: canReadConfig } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.AUTH_CONFIG_READ
  )

  const {
    data: authConfig,
    error,
    isPending: isLoading,
    isError,
    isSuccess,
  } = useAuthConfigQuery({ projectRef })
  const { mutate: updateAuthConfig, isPending: isUpdatingConfig } = useAuthConfigUpdateMutation({
    onSuccess: () => {
      toast.success('Rate limits successfully updated')
    },
    onError: (error) => {
      toast.error(`Failed to update rate limits: ${error.message}`)
    },
  })

  const canUpdateEmailLimit =
    authConfig?.EXTERNAL_EMAIL_ENABLED &&
    (isSmtpEnabled(authConfig) || authConfig?.HOOK_SEND_EMAIL_ENABLED)
  const canUpdateSMSRateLimit = authConfig?.EXTERNAL_PHONE_ENABLED
  const canUpdateAnonymousUsersRateLimit = authConfig?.EXTERNAL_ANONYMOUS_USERS_ENABLED
  const canUpdateWeb3RateLimit = authConfig?.EXTERNAL_WEB3_SOLANA_ENABLED

  const IPForwardingFormSchema = z.object({
    SECURITY_SB_FORWARDED_FOR_ENABLED: z.coerce.boolean(),
  })

  const ipForwardingForm = useForm<z.infer<typeof IPForwardingFormSchema>>({
    resolver: zodResolver(IPForwardingFormSchema),
    defaultValues: {
      SECURITY_SB_FORWARDED_FOR_ENABLED: false,
    },
  })

  const onSubmitIPForwardingForm = (data: z.infer<typeof IPForwardingFormSchema>) => {
    if (!projectRef) return console.error('Project ref is required')

    const payload: Partial<z.infer<typeof IPForwardingFormSchema>> = {}

    if (data.SECURITY_SB_FORWARDED_FOR_ENABLED !== authConfig?.SECURITY_SB_FORWARDED_FOR_ENABLED) {
      payload.SECURITY_SB_FORWARDED_FOR_ENABLED = data.SECURITY_SB_FORWARDED_FOR_ENABLED
    }

    updateAuthConfig(
      { projectRef, config: payload },
      { onSuccess: () => ipForwardingForm.reset(data) }
    )
  }

  const RateLimitFormSchema = z.object({
    RATE_LIMIT_TOKEN_REFRESH: z.coerce
      .number()
      .min(0, 'Must be not be lower than 0')
      .max(2147483647, 'Must not be more than 2,147,483,647 in 5 minutes'),
    RATE_LIMIT_VERIFY: z.coerce
      .number()
      .min(0, 'Must be not be lower than 0')
      .max(2147483647, 'Must not be more than 2,147,483,647 in 5 minutes'),
    RATE_LIMIT_EMAIL_SENT: z.coerce
      .number()
      .min(0, 'Must be not be lower than 0')
      .max(2147483647, 'Must not be more than 2,147,483,647 per hour'),
    RATE_LIMIT_SMS_SENT: z.coerce
      .number()
      .min(0, 'Must be not be lower than 0')
      .max(2147483647, 'Must not be more than 2,147,483,647 per hour'),
    RATE_LIMIT_ANONYMOUS_USERS: z.coerce
      .number()
      .min(0, 'Must be not be lower than 0')
      .max(2147483647, 'Must not be more than 2,147,483,647 per hour'),
    RATE_LIMIT_OTP: z.coerce
      .number()
      .min(0, 'Must be not be lower than 0')
      .max(2147483647, 'Must not be more than 2,147,483,647 per hour'),
    RATE_LIMIT_WEB3: z.coerce
      .number()
      .min(0, 'Must be not be lower than 0')
      .max(2147483647, 'Must not be more than 2,147,483,647 per hour'),
    SMTP_MAX_FREQUENCY: z.coerce
      .number()
      .min(0, 'Must be not be lower than 0')
      .max(32767, 'Must not be more than 32,767 seconds'),
  })

  const rateLimitForm = useForm<z.infer<typeof RateLimitFormSchema>>({
    resolver: zodResolver(RateLimitFormSchema),
    defaultValues: {
      RATE_LIMIT_TOKEN_REFRESH: 0,
      RATE_LIMIT_VERIFY: 0,
      RATE_LIMIT_EMAIL_SENT: 0,
      RATE_LIMIT_SMS_SENT: 0,
      RATE_LIMIT_ANONYMOUS_USERS: 0,
      RATE_LIMIT_OTP: 0,
      RATE_LIMIT_WEB3: 0,
      SMTP_MAX_FREQUENCY: 60,
    },
  })

  const rateLimitTokenRefresh = useWatch({
    control: rateLimitForm.control,
    name: 'RATE_LIMIT_TOKEN_REFRESH',
  })
  const rateLimitVerify = useWatch({ control: rateLimitForm.control, name: 'RATE_LIMIT_VERIFY' })
  const rateLimitOtp = useWatch({ control: rateLimitForm.control, name: 'RATE_LIMIT_OTP' })
  const { dirtyFields: rateLimitDirtyFields } = rateLimitForm.formState

  const onSubmitRateLimitForm = (data: z.infer<typeof RateLimitFormSchema>) => {
    if (!projectRef) return console.error('Project ref is required')

    if (rateLimitDirtyFields.SMTP_MAX_FREQUENCY && data.SMTP_MAX_FREQUENCY < 1) {
      rateLimitForm.setError('SMTP_MAX_FREQUENCY', { message: 'Must be more than 0' })
      return
    }

    const payload: Partial<z.infer<typeof RateLimitFormSchema>> = {}
    const params = [
      'RATE_LIMIT_TOKEN_REFRESH',
      'RATE_LIMIT_VERIFY',
      'RATE_LIMIT_EMAIL_SENT',
      'RATE_LIMIT_SMS_SENT',
      'RATE_LIMIT_ANONYMOUS_USERS',
      'RATE_LIMIT_OTP',
      'RATE_LIMIT_WEB3',
      'SMTP_MAX_FREQUENCY',
    ] as (keyof typeof payload)[]
    params.forEach((param) => {
      if (data[param] !== authConfig?.[param]) payload[param] = data[param]
    })

    updateAuthConfig(
      { projectRef, config: payload },
      { onSuccess: () => rateLimitForm.reset(data) }
    )
  }

  useEffect(() => {
    if (isSuccess) {
      rateLimitForm.reset({
        RATE_LIMIT_TOKEN_REFRESH: authConfig.RATE_LIMIT_TOKEN_REFRESH,
        RATE_LIMIT_VERIFY: authConfig.RATE_LIMIT_VERIFY,
        RATE_LIMIT_EMAIL_SENT: authConfig.RATE_LIMIT_EMAIL_SENT,
        RATE_LIMIT_SMS_SENT: authConfig.RATE_LIMIT_SMS_SENT,
        RATE_LIMIT_ANONYMOUS_USERS: authConfig.RATE_LIMIT_ANONYMOUS_USERS,
        RATE_LIMIT_OTP: authConfig.RATE_LIMIT_OTP,
        RATE_LIMIT_WEB3: authConfig.RATE_LIMIT_WEB3 ?? 0,
        SMTP_MAX_FREQUENCY: authConfig.SMTP_MAX_FREQUENCY,
      })

      ipForwardingForm.reset({
        SECURITY_SB_FORWARDED_FOR_ENABLED: authConfig.SECURITY_SB_FORWARDED_FOR_ENABLED,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess])

  if (isError) {
    return (
      <PageSection>
        <PageSectionContent>
          <AlertError error={error} subject="Failed to retrieve auth configuration" />
        </PageSectionContent>
      </PageSection>
    )
  }

  if (!canReadConfig) {
    return (
      <PageSection>
        <PageSectionContent>
          <NoPermission resourceText="view auth configuration settings" />
        </PageSectionContent>
      </PageSection>
    )
  }

  if (isLoading) {
    return (
      <PageSection>
        <PageSectionContent>
          <GenericSkeletonLoader />
        </PageSectionContent>
      </PageSection>
    )
  }

  return (
    <>
      <PageSection>
        <PageSectionContent>
          <Form {...rateLimitForm}>
            <form onSubmit={rateLimitForm.handleSubmit(onSubmitRateLimitForm)}>
              <Card>
                <CardContent>
                  <FormField
                    control={rateLimitForm.control}
                    name="RATE_LIMIT_EMAIL_SENT"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Rate limit for sending emails"
                        description="Number of emails that can be sent per hour from your project"
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <FormControl>
                              <InputGroup>
                                <FormInputGroupInput
                                  type="number"
                                  min={0}
                                  {...field}
                                  disabled={!canUpdateConfig || !canUpdateEmailLimit}
                                />
                                <InputGroupAddon align="inline-end">
                                  <InputGroupText>emails/h</InputGroupText>
                                </InputGroupAddon>
                              </InputGroup>
                            </FormControl>
                          </TooltipTrigger>
                          {!canUpdateConfig || !canUpdateEmailLimit ? (
                            <TooltipContent side="left" className="w-80 p-4">
                              {!authConfig.EXTERNAL_EMAIL_ENABLED ? (
                                <>
                                  <p className="font-medium">
                                    Email-based logins are not enabled for your project
                                  </p>
                                  <p className="mt-1">
                                    Enable email-based logins to update this rate limit
                                  </p>
                                  <div className="mt-3">
                                    <Button asChild size="tiny">
                                      <Link
                                        to="/project/$ref/auth/providers"
                                        params={{ ref: projectRef ?? '_' }}
                                      >
                                        View auth providers
                                      </Link>
                                    </Button>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <p className="font-medium">
                                    Custom SMTP or Send Email hook is required to update this
                                    configuration
                                  </p>
                                  <p className="mt-1">
                                    The built-in email service has a fixed rate limit. Set up a
                                    custom SMTP provider or enable the Send Email hook to update
                                    your email rate limit
                                  </p>
                                  <div className="mt-3 flex gap-2">
                                    <Button asChild size="tiny">
                                      <Link
                                        to="/project/$ref/auth/smtp"
                                        params={{ ref: projectRef ?? '_' }}
                                      >
                                        View SMTP settings
                                      </Link>
                                    </Button>
                                    <Button asChild size="tiny">
                                      <Link
                                        to="/project/$ref/auth/hooks"
                                        params={{ ref: projectRef ?? '_' }}
                                      >
                                        View hooks
                                      </Link>
                                    </Button>
                                  </div>
                                </>
                              )}
                            </TooltipContent>
                          ) : null}
                        </Tooltip>
                      </FormItemLayout>
                    )}
                  />
                </CardContent>

                <CardContent>
                  <FormField
                    control={rateLimitForm.control}
                    name="RATE_LIMIT_SMS_SENT"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Rate limit for sending SMS messages"
                        description="Number of SMS messages that can be sent per hour from your project"
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <FormControl>
                              <InputGroup>
                                <FormInputGroupInput
                                  type="number"
                                  min={0}
                                  {...field}
                                  disabled={!canUpdateConfig || !canUpdateSMSRateLimit}
                                />
                                <InputGroupAddon align="inline-end">
                                  <InputGroupText>sms/h</InputGroupText>
                                </InputGroupAddon>
                              </InputGroup>
                            </FormControl>
                          </TooltipTrigger>
                          {!canUpdateConfig || !canUpdateSMSRateLimit ? (
                            <TooltipContent side="left" className="w-80 p-4">
                              <p className="font-medium">
                                Phone-based logins are not enabled for your project
                              </p>
                              <p className="mt-1">
                                Enable phone-based logins to update this rate limit
                              </p>
                              <div className="mt-3">
                                <Button asChild size="tiny">
                                  <Link
                                    to="/project/$ref/auth/providers"
                                    params={{ ref: projectRef ?? '_' }}
                                  >
                                    View auth providers
                                  </Link>
                                </Button>
                              </div>
                            </TooltipContent>
                          ) : null}
                        </Tooltip>
                      </FormItemLayout>
                    )}
                  />
                </CardContent>

                <CardContent>
                  <FormField
                    control={rateLimitForm.control}
                    name="RATE_LIMIT_TOKEN_REFRESH"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Rate limit for sign-ins (PKCE flow, passwords, ID token) and token refreshes"
                        description="Number of requests in a 5 minute interval per IP address"
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <FormControl>
                              <InputGroup>
                                <FormInputGroupInput
                                  type="number"
                                  min={0}
                                  {...field}
                                  disabled={!canUpdateConfig}
                                />
                                <InputGroupAddon align="inline-end">
                                  <InputGroupText>requests/5 min</InputGroupText>
                                </InputGroupAddon>
                              </InputGroup>
                            </FormControl>
                          </TooltipTrigger>
                          {!canUpdateConfig && (
                            <TooltipContent side="left" className="w-80 p-4">
                              <p className="font-medium">
                                You don't have permission to update this setting
                              </p>
                              <p className="mt-1">
                                You need additional permissions to update auth configuration
                                settings
                              </p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                        {rateLimitTokenRefresh > 0 && (
                          <p className="text-foreground-lighter text-sm mt-2">
                            {rateLimitTokenRefresh * 12} requests per hour
                          </p>
                        )}
                      </FormItemLayout>
                    )}
                  />
                </CardContent>

                <CardContent>
                  <FormField
                    control={rateLimitForm.control}
                    name="RATE_LIMIT_VERIFY"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Rate limit for token verifications"
                        description="Number of OTP and magic link verifications that can be made in a 5 minute interval per IP address"
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <FormControl>
                              <InputGroup>
                                <FormInputGroupInput
                                  type="number"
                                  min={0}
                                  {...field}
                                  disabled={!canUpdateConfig}
                                />
                                <InputGroupAddon align="inline-end">
                                  <InputGroupText>requests/5 min</InputGroupText>
                                </InputGroupAddon>
                              </InputGroup>
                            </FormControl>
                          </TooltipTrigger>
                          {!canUpdateConfig && (
                            <TooltipContent side="left" className="w-80 p-4">
                              <p className="font-medium">
                                You don't have permission to update this setting
                              </p>
                              <p className="mt-1">
                                You need additional permissions to update auth configuration
                                settings
                              </p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                        {rateLimitVerify > 0 && (
                          <p className="text-foreground-lighter text-sm mt-2">
                            {rateLimitVerify * 12} requests per hour
                          </p>
                        )}
                      </FormItemLayout>
                    )}
                  />
                </CardContent>

                <CardContent>
                  <FormField
                    control={rateLimitForm.control}
                    name="RATE_LIMIT_ANONYMOUS_USERS"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Rate limit for anonymous users"
                        description="Number of anonymous sign-ins that can be made per hour per IP address"
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <FormControl>
                              <InputGroup>
                                <FormInputGroupInput
                                  type="number"
                                  min={0}
                                  {...field}
                                  disabled={!canUpdateConfig || !canUpdateAnonymousUsersRateLimit}
                                />
                                <InputGroupAddon align="inline-end">
                                  <InputGroupText>requests/h</InputGroupText>
                                </InputGroupAddon>
                              </InputGroup>
                            </FormControl>
                          </TooltipTrigger>
                          {!canUpdateConfig || !canUpdateAnonymousUsersRateLimit ? (
                            <TooltipContent side="left" className="w-80 p-4">
                              <p className="font-medium">
                                Anonymous sign-ins are not enabled for your project. Enable them to
                                control this rate limit.
                              </p>
                              <div className="mt-3">
                                <Button asChild size="tiny">
                                  <Link
                                    to="/project/$ref/auth/providers"
                                    params={{ ref: projectRef ?? '_' }}
                                  >
                                    View auth settings
                                  </Link>
                                </Button>
                              </div>
                            </TooltipContent>
                          ) : null}
                        </Tooltip>
                      </FormItemLayout>
                    )}
                  />
                </CardContent>

                <CardContent>
                  <FormField
                    control={rateLimitForm.control}
                    name="RATE_LIMIT_OTP"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Rate limit for sign-ups (email/phone), sign-ins (OTP, magic link), recovery, resends and user updates"
                        description="Number of requests that can be made in a 5 minute interval per IP address, applied separately to each endpoint (excludes anonymous users)"
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <FormControl>
                              <InputGroup>
                                <FormInputGroupInput
                                  type="number"
                                  min={0}
                                  {...field}
                                  disabled={!canUpdateConfig}
                                />
                                <InputGroupAddon align="inline-end">
                                  <InputGroupText>requests/5 min</InputGroupText>
                                </InputGroupAddon>
                              </InputGroup>
                            </FormControl>
                          </TooltipTrigger>
                          {!canUpdateConfig && (
                            <TooltipContent side="left" className="w-80 p-4">
                              <p className="font-medium">
                                You don't have permission to update this setting
                              </p>
                              <p className="mt-1">
                                You need additional permissions to update auth configuration
                                settings
                              </p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                        {rateLimitOtp > 0 && (
                          <p className="text-foreground-lighter text-sm mt-2">
                            {rateLimitOtp * 12} requests per hour
                          </p>
                        )}
                      </FormItemLayout>
                    )}
                  />
                </CardContent>

                <CardContent>
                  <FormField
                    control={rateLimitForm.control}
                    name="RATE_LIMIT_WEB3"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Rate limit for Web3 sign-ups and sign-ins"
                        description="Number of Web3 sign-up or sign-in requests that can be made per IP address in 5 minutes"
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <FormControl>
                              <InputGroup>
                                <FormInputGroupInput
                                  type="number"
                                  min={0}
                                  {...field}
                                  disabled={!canUpdateConfig || !canUpdateWeb3RateLimit}
                                />
                                <InputGroupAddon align="inline-end">
                                  <InputGroupText>requests/5 min</InputGroupText>
                                </InputGroupAddon>
                              </InputGroup>
                            </FormControl>
                          </TooltipTrigger>
                          {!canUpdateConfig || !canUpdateWeb3RateLimit ? (
                            <TooltipContent side="left" className="w-80 p-4">
                              <p className="font-medium">
                                Web3 auth provider is not enabled for this project. Enable it to
                                control this rate limit.
                              </p>
                              <div className="mt-3">
                                <Button asChild size="tiny">
                                  <Link
                                    to="/project/$ref/auth/providers"
                                    params={{ ref: projectRef ?? '_' }}
                                  >
                                    View Auth provider settings
                                  </Link>
                                </Button>
                              </div>
                            </TooltipContent>
                          ) : null}
                        </Tooltip>
                      </FormItemLayout>
                    )}
                  />
                </CardContent>

                <CardContent>
                  <FormField
                    control={rateLimitForm.control}
                    name="SMTP_MAX_FREQUENCY"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Minimum interval per user"
                        description="Minimum time between emails sent to the same user. Only applies when Custom SMTP is configured."
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <FormControl>
                              <InputGroup>
                                <FormInputGroupInput
                                  type="number"
                                  min={0}
                                  {...field}
                                  disabled={!canUpdateConfig || !isSmtpEnabled(authConfig)}
                                />
                                <InputGroupAddon align="inline-end">
                                  <InputGroupText>seconds</InputGroupText>
                                </InputGroupAddon>
                              </InputGroup>
                            </FormControl>
                          </TooltipTrigger>
                          {!canUpdateConfig || !isSmtpEnabled(authConfig) ? (
                            <TooltipContent side="left" className="w-80 p-4">
                              {!canUpdateConfig ? (
                                <>
                                  <p className="font-medium">
                                    You don't have permission to update this setting
                                  </p>
                                  <p className="mt-1">
                                    You need additional permissions to update auth configuration
                                    settings
                                  </p>
                                </>
                              ) : (
                                <>
                                  <p className="font-medium">
                                    Custom SMTP is required to update this setting
                                  </p>
                                  <p className="mt-1">
                                    This setting only applies when a custom SMTP provider is
                                    configured
                                  </p>
                                  <div className="mt-3">
                                    <Button asChild size="tiny">
                                      <Link
                                        to="/project/$ref/auth/smtp"
                                        params={{ ref: projectRef ?? '_' }}
                                      >
                                        View SMTP settings
                                      </Link>
                                    </Button>
                                  </div>
                                </>
                              )}
                            </TooltipContent>
                          ) : null}
                        </Tooltip>
                      </FormItemLayout>
                    )}
                  />
                </CardContent>

                <CardFooter className="justify-end space-x-2">
                  {rateLimitForm.formState.isDirty && (
                    <Button onClick={() => rateLimitForm.reset()}>Cancel</Button>
                  )}
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={
                      !canUpdateConfig || isUpdatingConfig || !rateLimitForm.formState.isDirty
                    }
                    loading={isUpdatingConfig}
                  >
                    Save changes
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </Form>
        </PageSectionContent>
      </PageSection>

      <PageSection>
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>IP Address Forwarding</PageSectionTitle>
            <PageSectionDescription>
              Control how Auth determines source IP address for rate limiting.
            </PageSectionDescription>
          </PageSectionSummary>
        </PageSectionMeta>
        <PageSectionContent>
          <Form {...ipForwardingForm}>
            <form onSubmit={ipForwardingForm.handleSubmit(onSubmitIPForwardingForm)}>
              <Card>
                <CardContent>
                  <FormField
                    control={ipForwardingForm.control}
                    name="SECURITY_SB_FORWARDED_FOR_ENABLED"
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex-row-reverse"
                        label="Enable IP address forwarding"
                        description=<>
                          Clients can forward end-user IP addresses to Auth for rate limiting when
                          using secret API keys.{' '}
                          <InlineLink
                            href={`${DOCS_URL}/guides/auth/rate-limits#ip-address-forwarding`}
                          >
                            Learn more
                          </InlineLink>
                        </>
                      >
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={(value) => field.onChange(value)}
                            disabled={!canUpdateConfig}
                          />
                        </FormControl>
                      </FormItemLayout>
                    )}
                  />
                </CardContent>
                <CardFooter className="justify-end space-x-2">
                  {ipForwardingForm.formState.isDirty && (
                    <Button onClick={() => ipForwardingForm.reset()}>Cancel</Button>
                  )}
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={
                      !canUpdateConfig || isUpdatingConfig || !ipForwardingForm.formState.isDirty
                    }
                    loading={isUpdatingConfig}
                  >
                    Save changes
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </Form>
        </PageSectionContent>
      </PageSection>
    </>
  )
}
