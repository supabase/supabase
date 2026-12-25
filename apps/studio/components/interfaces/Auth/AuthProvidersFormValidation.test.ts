import { describe, expect, it } from 'vitest'

import { getPhoneProviderValidationSchema, PROVIDERS_SCHEMAS } from './AuthProvidersFormValidation'

const URL_FIELDS = [
  {
    title: 'Azure',
    values: {
      EXTERNAL_AZURE_ENABLED: true,
      EXTERNAL_AZURE_CLIENT_ID: 'client-id',
      EXTERNAL_AZURE_SECRET: 'secret',
    },
    urlKey: 'EXTERNAL_AZURE_URL',
  },
  {
    title: 'GitLab',
    values: {
      EXTERNAL_GITLAB_ENABLED: true,
      EXTERNAL_GITLAB_CLIENT_ID: 'client-id',
      EXTERNAL_GITLAB_SECRET: 'secret',
    },
    urlKey: 'EXTERNAL_GITLAB_URL',
  },
  {
    title: 'KeyCloak',
    values: {
      EXTERNAL_KEYCLOAK_ENABLED: true,
      EXTERNAL_KEYCLOAK_CLIENT_ID: 'client-id',
      EXTERNAL_KEYCLOAK_SECRET: 'secret',
    },
    urlKey: 'EXTERNAL_KEYCLOAK_URL',
  },
  {
    title: 'WorkOS',
    values: {
      EXTERNAL_WORKOS_ENABLED: true,
      EXTERNAL_WORKOS_CLIENT_ID: 'client-id',
      EXTERNAL_WORKOS_SECRET: 'secret',
    },
    urlKey: 'EXTERNAL_WORKOS_URL',
  },
  {
    title: 'SAML 2.0',
    values: { SAML_ENABLED: true },
    urlKey: 'SAML_EXTERNAL_URL',
  },
]

const getValidationSchema = (title: string) => {
  const schema = PROVIDERS_SCHEMAS.find((provider) => provider.title === title)?.validationSchema
  if (!schema) {
    throw new Error(`No validation schema for ${title}`)
  }

  return schema
}

describe('AuthProvidersFormValidation: provider URL fields', () => {
  it.each(URL_FIELDS)('$title trims surrounding whitespace from the URL', (field) => {
    const result = getValidationSchema(field.title).safeParse({
      ...field.values,
      [field.urlKey]: '  https://auth.example.com/realms/main  ',
    })

    expect(result.success).toBe(true)
    expect(result.data).toMatchObject({ [field.urlKey]: 'https://auth.example.com/realms/main' })
  })

  it.each(URL_FIELDS)('$title rejects a URL with an interior space', (field) => {
    const result = getValidationSchema(field.title).safeParse({
      ...field.values,
      [field.urlKey]: 'https://auth.example.com/realms/my realm',
    })

    expect(result.success).toBe(false)
  })
})

describe('AuthProvidersFormValidation: whole-number settings', () => {
  it.each([
    ['MAILER_OTP_EXP', 3600.5],
    ['MAILER_OTP_LENGTH', 6.5],
    ['PASSWORD_MIN_LENGTH', 8.5],
  ])('rejects a fractional %s', (field, value) => {
    const result = getValidationSchema('Email').safeParse({
      EXTERNAL_EMAIL_ENABLED: true,
      MAILER_SECURE_EMAIL_CHANGE_ENABLED: true,
      SECURITY_UPDATE_PASSWORD_REQUIRE_REAUTHENTICATION: false,
      SECURITY_UPDATE_PASSWORD_REQUIRE_CURRENT_PASSWORD: false,
      PASSWORD_HIBP_ENABLED: false,
      EXTERNAL_EMAIL_MAGIC_LINK_DISABLED: false,
      MAILER_OTP_EXP: 3600,
      MAILER_OTP_LENGTH: 6,
      PASSWORD_MIN_LENGTH: 8,
      PASSWORD_REQUIRED_CHARACTERS: '',
      [field]: value,
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({ path: [field], message: 'Must be a whole number' })
      )
    }
  })

  it.each([
    ['SMS_OTP_EXP', 60.5],
    ['SMS_OTP_LENGTH', 6.5],
  ])('rejects a fractional %s', (field, value) => {
    const schema = getPhoneProviderValidationSchema({ HOOK_SEND_SMS_ENABLED: false } as never)
    const result = schema.safeParse({
      EXTERNAL_PHONE_ENABLED: true,
      SMS_PROVIDER: 'twilio',
      SMS_TWILIO_ACCOUNT_SID: 'account-sid',
      SMS_TWILIO_AUTH_TOKEN: 'auth-token',
      SMS_TWILIO_MESSAGE_SERVICE_SID: 'message-service-sid',
      SMS_OTP_EXP: 60,
      SMS_OTP_LENGTH: 6,
      SMS_TEMPLATE: 'Your code is {{ .Code }}',
      SMS_TEST_OTP: '',
      [field]: value,
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({ path: [field], message: 'Must be a whole number' })
      )
    }
  })
})
