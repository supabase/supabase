/**
 * This file was auto-generated from the OpenAPI specification by Effect Codegen.
 * Do not make direct changes to the file.
 */

export type GoTrueConfigResponse = {
  readonly SITE_URL: string
  readonly DISABLE_SIGNUP: boolean
  readonly JWT_EXP: number
  readonly SMTP_ADMIN_EMAIL: string
  readonly SMTP_HOST: string
  readonly SMTP_PORT: string
  readonly SMTP_USER: string
  readonly SMTP_PASS: string
  readonly SMTP_MAX_FREQUENCY: number
  readonly SMTP_SENDER_NAME: string
  readonly MAILER_AUTOCONFIRM: boolean
  readonly MAILER_ALLOW_UNVERIFIED_EMAIL_SIGN_INS: boolean
  readonly MAILER_SUBJECTS_INVITE: string
  readonly MAILER_SUBJECTS_CONFIRMATION: string
  readonly MAILER_SUBJECTS_RECOVERY: string
  readonly MAILER_SUBJECTS_EMAIL_CHANGE: string
  readonly MAILER_SUBJECTS_MAGIC_LINK: string
  readonly MAILER_SUBJECTS_REAUTHENTICATION: string
  readonly MAILER_SUBJECTS_PASSWORD_CHANGED_NOTIFICATION: string
  readonly MAILER_SUBJECTS_EMAIL_CHANGED_NOTIFICATION: string
  readonly MAILER_SUBJECTS_PHONE_CHANGED_NOTIFICATION: string
  readonly MAILER_SUBJECTS_MFA_FACTOR_ENROLLED_NOTIFICATION: string
  readonly MAILER_SUBJECTS_MFA_FACTOR_UNENROLLED_NOTIFICATION: string
  readonly MAILER_SUBJECTS_IDENTITY_LINKED_NOTIFICATION: string
  readonly MAILER_SUBJECTS_IDENTITY_UNLINKED_NOTIFICATION: string
  readonly MAILER_SUBJECTS_CUSTOM_CONTENTS: {
    readonly MAILER_SUBJECTS_INVITE: boolean
    readonly MAILER_SUBJECTS_CONFIRMATION: boolean
    readonly MAILER_SUBJECTS_RECOVERY: boolean
    readonly MAILER_SUBJECTS_EMAIL_CHANGE: boolean
    readonly MAILER_SUBJECTS_MAGIC_LINK: boolean
    readonly MAILER_SUBJECTS_REAUTHENTICATION: boolean
    readonly MAILER_SUBJECTS_PASSWORD_CHANGED_NOTIFICATION: boolean
    readonly MAILER_SUBJECTS_EMAIL_CHANGED_NOTIFICATION: boolean
    readonly MAILER_SUBJECTS_PHONE_CHANGED_NOTIFICATION: boolean
    readonly MAILER_SUBJECTS_MFA_FACTOR_ENROLLED_NOTIFICATION: boolean
    readonly MAILER_SUBJECTS_MFA_FACTOR_UNENROLLED_NOTIFICATION: boolean
    readonly MAILER_SUBJECTS_IDENTITY_LINKED_NOTIFICATION: boolean
    readonly MAILER_SUBJECTS_IDENTITY_UNLINKED_NOTIFICATION: boolean
  }
  readonly MAILER_TEMPLATES_INVITE_CONTENT: string
  readonly MAILER_TEMPLATES_CONFIRMATION_CONTENT: string
  readonly MAILER_TEMPLATES_RECOVERY_CONTENT: string
  readonly MAILER_TEMPLATES_EMAIL_CHANGE_CONTENT: string
  readonly MAILER_TEMPLATES_MAGIC_LINK_CONTENT: string
  readonly MAILER_TEMPLATES_REAUTHENTICATION_CONTENT: string
  readonly MAILER_TEMPLATES_PASSWORD_CHANGED_NOTIFICATION_CONTENT: string
  readonly MAILER_TEMPLATES_EMAIL_CHANGED_NOTIFICATION_CONTENT: string
  readonly MAILER_TEMPLATES_PHONE_CHANGED_NOTIFICATION_CONTENT: string
  readonly MAILER_TEMPLATES_MFA_FACTOR_ENROLLED_NOTIFICATION_CONTENT: string
  readonly MAILER_TEMPLATES_MFA_FACTOR_UNENROLLED_NOTIFICATION_CONTENT: string
  readonly MAILER_TEMPLATES_IDENTITY_LINKED_NOTIFICATION_CONTENT: string
  readonly MAILER_TEMPLATES_IDENTITY_UNLINKED_NOTIFICATION_CONTENT: string
  readonly MAILER_TEMPLATES_CUSTOM_CONTENTS: {
    readonly MAILER_TEMPLATES_INVITE_CONTENT: boolean
    readonly MAILER_TEMPLATES_CONFIRMATION_CONTENT: boolean
    readonly MAILER_TEMPLATES_RECOVERY_CONTENT: boolean
    readonly MAILER_TEMPLATES_EMAIL_CHANGE_CONTENT: boolean
    readonly MAILER_TEMPLATES_MAGIC_LINK_CONTENT: boolean
    readonly MAILER_TEMPLATES_REAUTHENTICATION_CONTENT: boolean
    readonly MAILER_TEMPLATES_PASSWORD_CHANGED_NOTIFICATION_CONTENT: boolean
    readonly MAILER_TEMPLATES_EMAIL_CHANGED_NOTIFICATION_CONTENT: boolean
    readonly MAILER_TEMPLATES_PHONE_CHANGED_NOTIFICATION_CONTENT: boolean
    readonly MAILER_TEMPLATES_MFA_FACTOR_ENROLLED_NOTIFICATION_CONTENT: boolean
    readonly MAILER_TEMPLATES_MFA_FACTOR_UNENROLLED_NOTIFICATION_CONTENT: boolean
    readonly MAILER_TEMPLATES_IDENTITY_LINKED_NOTIFICATION_CONTENT: boolean
    readonly MAILER_TEMPLATES_IDENTITY_UNLINKED_NOTIFICATION_CONTENT: boolean
  }
  readonly MAILER_NOTIFICATIONS_PASSWORD_CHANGED_ENABLED: boolean
  readonly MAILER_NOTIFICATIONS_EMAIL_CHANGED_ENABLED: boolean
  readonly MAILER_NOTIFICATIONS_PHONE_CHANGED_ENABLED: boolean
  readonly MAILER_NOTIFICATIONS_MFA_FACTOR_ENROLLED_ENABLED: boolean
  readonly MAILER_NOTIFICATIONS_MFA_FACTOR_UNENROLLED_ENABLED: boolean
  readonly MAILER_NOTIFICATIONS_IDENTITY_LINKED_ENABLED: boolean
  readonly MAILER_NOTIFICATIONS_IDENTITY_UNLINKED_ENABLED: boolean
  readonly MFA_MAX_ENROLLED_FACTORS: number
  readonly MFA_ALLOW_LOW_AAL: boolean
  readonly URI_ALLOW_LIST: string
  readonly EXTERNAL_ANONYMOUS_USERS_ENABLED: boolean
  readonly EXTERNAL_EMAIL_ENABLED: boolean
  readonly EXTERNAL_PHONE_ENABLED: boolean
  readonly SAML_ENABLED: boolean
  readonly SAML_EXTERNAL_URL: string
  readonly SAML_ALLOW_ENCRYPTED_ASSERTIONS: boolean
  readonly SECURITY_SB_FORWARDED_FOR_ENABLED: boolean
  readonly EXTERNAL_EMAIL_MAGIC_LINK_DISABLED: boolean
  readonly SECURITY_CAPTCHA_ENABLED: boolean
  readonly SECURITY_CAPTCHA_PROVIDER: string
  readonly SECURITY_CAPTCHA_SECRET: string
  readonly SESSIONS_TIMEBOX: number
  readonly SESSIONS_INACTIVITY_TIMEOUT: number
  readonly SESSIONS_SINGLE_PER_USER: boolean
  readonly SESSIONS_TAGS: string
  readonly RATE_LIMIT_ANONYMOUS_USERS: number
  readonly RATE_LIMIT_EMAIL_SENT: number
  readonly RATE_LIMIT_SMS_SENT: number
  readonly RATE_LIMIT_VERIFY: number
  readonly RATE_LIMIT_OTP: number
  readonly RATE_LIMIT_TOKEN_REFRESH: number
  readonly RATE_LIMIT_WEB3?: number | null
  readonly MAILER_SECURE_EMAIL_CHANGE_ENABLED: boolean
  readonly REFRESH_TOKEN_ROTATION_ENABLED: boolean
  readonly PASSWORD_HIBP_ENABLED: boolean
  readonly PASSWORD_MIN_LENGTH: number
  readonly PASSWORD_REQUIRED_CHARACTERS: string
  readonly SECURITY_MANUAL_LINKING_ENABLED: boolean
  readonly SECURITY_UPDATE_PASSWORD_REQUIRE_REAUTHENTICATION: boolean
  readonly SECURITY_UPDATE_PASSWORD_REQUIRE_CURRENT_PASSWORD: boolean
  readonly SECURITY_REFRESH_TOKEN_REUSE_INTERVAL: number
  readonly MAILER_OTP_EXP: number
  readonly MAILER_OTP_LENGTH: number
  readonly MFA_TOTP_ENROLL_ENABLED: boolean
  readonly MFA_TOTP_VERIFY_ENABLED: boolean
  readonly MFA_PHONE_ENROLL_ENABLED: boolean
  readonly MFA_PHONE_VERIFY_ENABLED: boolean
  readonly MFA_WEB_AUTHN_ENROLL_ENABLED: boolean
  readonly MFA_WEB_AUTHN_VERIFY_ENABLED: boolean
  readonly PASSKEY_ENABLED: boolean
  readonly WEBAUTHN_RP_DISPLAY_NAME: string | null
  readonly WEBAUTHN_RP_ID: string | null
  readonly WEBAUTHN_RP_ORIGINS: string | null
  readonly MFA_PHONE_TEMPLATE: string
  readonly MFA_PHONE_MAX_FREQUENCY: number
  readonly MFA_PHONE_OTP_LENGTH: number
  readonly SMS_AUTOCONFIRM: boolean
  readonly SMS_MAX_FREQUENCY: number
  readonly SMS_OTP_EXP: number
  readonly SMS_OTP_LENGTH: number
  readonly SMS_PROVIDER: string
  readonly SMS_MESSAGEBIRD_ACCESS_KEY: string
  readonly SMS_MESSAGEBIRD_ORIGINATOR: string
  readonly SMS_TEXTLOCAL_API_KEY: string
  readonly SMS_TEXTLOCAL_SENDER: string
  readonly SMS_TWILIO_ACCOUNT_SID: string
  readonly SMS_TWILIO_AUTH_TOKEN: string
  readonly SMS_TWILIO_CONTENT_SID: string
  readonly SMS_TWILIO_MESSAGE_SERVICE_SID: string
  readonly SMS_TWILIO_VERIFY_ACCOUNT_SID: string
  readonly SMS_TWILIO_VERIFY_AUTH_TOKEN: string
  readonly SMS_TWILIO_VERIFY_MESSAGE_SERVICE_SID: string
  readonly SMS_VONAGE_API_KEY: string
  readonly SMS_VONAGE_API_SECRET: string
  readonly SMS_VONAGE_FROM: string
  readonly SMS_TEMPLATE: string
  readonly SMS_TEST_OTP: string
  readonly SMS_TEST_OTP_VALID_UNTIL: string
  readonly HOOK_MFA_VERIFICATION_ATTEMPT_ENABLED: boolean
  readonly HOOK_MFA_VERIFICATION_ATTEMPT_URI: string
  readonly HOOK_MFA_VERIFICATION_ATTEMPT_SECRETS: string
  readonly HOOK_PASSWORD_VERIFICATION_ATTEMPT_ENABLED: boolean
  readonly HOOK_PASSWORD_VERIFICATION_ATTEMPT_URI: string
  readonly HOOK_PASSWORD_VERIFICATION_ATTEMPT_SECRETS: string
  readonly HOOK_CUSTOM_ACCESS_TOKEN_ENABLED: boolean
  readonly HOOK_CUSTOM_ACCESS_TOKEN_URI: string
  readonly HOOK_CUSTOM_ACCESS_TOKEN_SECRETS: string
  readonly HOOK_SEND_SMS_ENABLED: boolean
  readonly HOOK_SEND_SMS_URI: string
  readonly HOOK_SEND_SMS_SECRETS: string
  readonly HOOK_SEND_EMAIL_ENABLED: boolean
  readonly HOOK_SEND_EMAIL_URI: string
  readonly HOOK_SEND_EMAIL_SECRETS: string
  readonly HOOK_BEFORE_USER_CREATED_ENABLED: boolean
  readonly HOOK_BEFORE_USER_CREATED_URI: string
  readonly HOOK_BEFORE_USER_CREATED_SECRETS: string
  readonly HOOK_AFTER_USER_CREATED_ENABLED: boolean
  readonly HOOK_AFTER_USER_CREATED_URI: string
  readonly HOOK_AFTER_USER_CREATED_SECRETS: string
  readonly EXTERNAL_APPLE_ENABLED: boolean
  readonly EXTERNAL_APPLE_CLIENT_ID: string
  readonly EXTERNAL_APPLE_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_APPLE_SECRET: string
  readonly EXTERNAL_APPLE_ADDITIONAL_CLIENT_IDS: string
  readonly EXTERNAL_AZURE_ENABLED: boolean
  readonly EXTERNAL_AZURE_CLIENT_ID: string
  readonly EXTERNAL_AZURE_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_AZURE_SECRET: string
  readonly EXTERNAL_AZURE_URL: string
  readonly EXTERNAL_BITBUCKET_ENABLED: boolean
  readonly EXTERNAL_BITBUCKET_CLIENT_ID: string
  readonly EXTERNAL_BITBUCKET_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_BITBUCKET_SECRET: string
  readonly EXTERNAL_DISCORD_ENABLED: boolean
  readonly EXTERNAL_DISCORD_CLIENT_ID: string
  readonly EXTERNAL_DISCORD_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_DISCORD_SECRET: string
  readonly EXTERNAL_FACEBOOK_ENABLED: boolean
  readonly EXTERNAL_FACEBOOK_CLIENT_ID: string
  readonly EXTERNAL_FACEBOOK_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_FACEBOOK_SECRET: string
  readonly EXTERNAL_FIGMA_ENABLED: boolean
  readonly EXTERNAL_FIGMA_CLIENT_ID: string
  readonly EXTERNAL_FIGMA_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_FIGMA_SECRET: string
  readonly EXTERNAL_GITHUB_ENABLED: boolean
  readonly EXTERNAL_GITHUB_CLIENT_ID: string
  readonly EXTERNAL_GITHUB_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_GITHUB_SECRET: string
  readonly EXTERNAL_GITLAB_ENABLED: boolean
  readonly EXTERNAL_GITLAB_CLIENT_ID: string
  readonly EXTERNAL_GITLAB_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_GITLAB_SECRET: string
  readonly EXTERNAL_GITLAB_URL: string
  readonly EXTERNAL_GOOGLE_ENABLED: boolean
  readonly EXTERNAL_GOOGLE_CLIENT_ID: string
  readonly EXTERNAL_GOOGLE_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_GOOGLE_SECRET: string
  readonly EXTERNAL_GOOGLE_ADDITIONAL_CLIENT_IDS: string
  readonly EXTERNAL_GOOGLE_SKIP_NONCE_CHECK: boolean
  readonly EXTERNAL_KAKAO_ENABLED: boolean
  readonly EXTERNAL_KAKAO_CLIENT_ID: string
  readonly EXTERNAL_KAKAO_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_KAKAO_SECRET: string
  readonly EXTERNAL_KEYCLOAK_ENABLED: boolean
  readonly EXTERNAL_KEYCLOAK_CLIENT_ID: string
  readonly EXTERNAL_KEYCLOAK_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_KEYCLOAK_SECRET: string
  readonly EXTERNAL_KEYCLOAK_URL: string
  readonly EXTERNAL_LINKEDIN_OIDC_ENABLED: boolean
  readonly EXTERNAL_LINKEDIN_OIDC_CLIENT_ID: string
  readonly EXTERNAL_LINKEDIN_OIDC_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_LINKEDIN_OIDC_SECRET: string
  readonly EXTERNAL_SLACK_OIDC_ENABLED: boolean
  readonly EXTERNAL_SLACK_OIDC_CLIENT_ID: string
  readonly EXTERNAL_SLACK_OIDC_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_SLACK_OIDC_SECRET: string
  readonly EXTERNAL_NOTION_ENABLED: boolean
  readonly EXTERNAL_NOTION_CLIENT_ID: string
  readonly EXTERNAL_NOTION_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_NOTION_SECRET: string
  readonly EXTERNAL_SLACK_ENABLED: boolean
  readonly EXTERNAL_SLACK_CLIENT_ID: string
  readonly EXTERNAL_SLACK_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_SLACK_SECRET: string
  readonly EXTERNAL_SPOTIFY_ENABLED: boolean
  readonly EXTERNAL_SPOTIFY_CLIENT_ID: string
  readonly EXTERNAL_SPOTIFY_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_SPOTIFY_SECRET: string
  readonly EXTERNAL_TWITCH_ENABLED: boolean
  readonly EXTERNAL_TWITCH_CLIENT_ID: string
  readonly EXTERNAL_TWITCH_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_TWITCH_SECRET: string
  readonly EXTERNAL_TWITTER_ENABLED: boolean
  readonly EXTERNAL_TWITTER_CLIENT_ID: string
  readonly EXTERNAL_TWITTER_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_TWITTER_SECRET: string
  readonly EXTERNAL_WEB3_SOLANA_ENABLED: boolean
  readonly EXTERNAL_WEB3_ETHEREUM_ENABLED: boolean
  readonly EXTERNAL_WORKOS_CLIENT_ID: string
  readonly EXTERNAL_WORKOS_SECRET: string
  readonly EXTERNAL_WORKOS_URL: string
  readonly EXTERNAL_ZOOM_ENABLED: boolean
  readonly EXTERNAL_ZOOM_CLIENT_ID: string
  readonly EXTERNAL_ZOOM_EMAIL_OPTIONAL: boolean
  readonly EXTERNAL_ZOOM_SECRET: string
  readonly DB_MAX_POOL_SIZE: number | null
  readonly DB_MAX_POOL_SIZE_UNIT: 'connections' | 'percent' | null
  readonly API_MAX_REQUEST_DURATION: number | null
  readonly AUDIT_LOG_DISABLE_POSTGRES: boolean | null
  readonly NIMBUS_OAUTH_CLIENT_ID: string | null
  readonly NIMBUS_OAUTH_CLIENT_SECRET: string | null
  readonly OAUTH_SERVER_ENABLED: boolean
  readonly OAUTH_SERVER_ALLOW_DYNAMIC_REGISTRATION: boolean
  readonly OAUTH_SERVER_AUTHORIZATION_PATH: string | null
  readonly INDEX_WORKER_ENSURE_USER_SEARCH_INDEXES_EXIST: boolean | null
  readonly CUSTOM_OAUTH_ENABLED: boolean
  readonly CUSTOM_OAUTH_MAX_PROVIDERS: number
}

export type UpdateGoTrueConfigBody = {
  readonly SITE_URL?: string | null
  readonly DISABLE_SIGNUP?: boolean | null
  readonly JWT_EXP?: number | null
  readonly SMTP_ADMIN_EMAIL?: string | null
  readonly SMTP_HOST?: string | null
  readonly SMTP_PORT?: string | null
  readonly SMTP_USER?: string | null
  readonly SMTP_PASS?: string | null
  readonly SMTP_MAX_FREQUENCY?: number | null
  readonly SMTP_SENDER_NAME?: string | null
  readonly MAILER_ALLOW_UNVERIFIED_EMAIL_SIGN_INS?: boolean | null
  readonly MAILER_AUTOCONFIRM?: boolean | null
  readonly MAILER_SUBJECTS_INVITE?: string | null
  readonly MAILER_SUBJECTS_CONFIRMATION?: string | null
  readonly MAILER_SUBJECTS_RECOVERY?: string | null
  readonly MAILER_SUBJECTS_EMAIL_CHANGE?: string | null
  readonly MAILER_SUBJECTS_MAGIC_LINK?: string | null
  readonly MAILER_SUBJECTS_REAUTHENTICATION?: string | null
  readonly MAILER_SUBJECTS_PASSWORD_CHANGED_NOTIFICATION?: string | null
  readonly MAILER_SUBJECTS_EMAIL_CHANGED_NOTIFICATION?: string | null
  readonly MAILER_SUBJECTS_PHONE_CHANGED_NOTIFICATION?: string | null
  readonly MAILER_SUBJECTS_MFA_FACTOR_ENROLLED_NOTIFICATION?: string | null
  readonly MAILER_SUBJECTS_MFA_FACTOR_UNENROLLED_NOTIFICATION?: string | null
  readonly MAILER_SUBJECTS_IDENTITY_LINKED_NOTIFICATION?: string | null
  readonly MAILER_SUBJECTS_IDENTITY_UNLINKED_NOTIFICATION?: string | null
  readonly MAILER_TEMPLATES_INVITE_CONTENT?: string | null
  readonly MAILER_TEMPLATES_REAUTHENTICATION_CONTENT?: string | null
  readonly MAILER_TEMPLATES_CONFIRMATION_CONTENT?: string | null
  readonly MAILER_TEMPLATES_RECOVERY_CONTENT?: string | null
  readonly MAILER_TEMPLATES_EMAIL_CHANGE_CONTENT?: string | null
  readonly MAILER_TEMPLATES_MAGIC_LINK_CONTENT?: string | null
  readonly MAILER_TEMPLATES_PASSWORD_CHANGED_NOTIFICATION_CONTENT?: string | null
  readonly MAILER_TEMPLATES_EMAIL_CHANGED_NOTIFICATION_CONTENT?: string | null
  readonly MAILER_TEMPLATES_PHONE_CHANGED_NOTIFICATION_CONTENT?: string | null
  readonly MAILER_TEMPLATES_MFA_FACTOR_ENROLLED_NOTIFICATION_CONTENT?: string | null
  readonly MAILER_TEMPLATES_MFA_FACTOR_UNENROLLED_NOTIFICATION_CONTENT?: string | null
  readonly MAILER_TEMPLATES_IDENTITY_LINKED_NOTIFICATION_CONTENT?: string | null
  readonly MAILER_TEMPLATES_IDENTITY_UNLINKED_NOTIFICATION_CONTENT?: string | null
  readonly MAILER_NOTIFICATIONS_PASSWORD_CHANGED_ENABLED?: boolean | null
  readonly MAILER_NOTIFICATIONS_EMAIL_CHANGED_ENABLED?: boolean | null
  readonly MAILER_NOTIFICATIONS_PHONE_CHANGED_ENABLED?: boolean | null
  readonly MAILER_NOTIFICATIONS_MFA_FACTOR_ENROLLED_ENABLED?: boolean | null
  readonly MAILER_NOTIFICATIONS_MFA_FACTOR_UNENROLLED_ENABLED?: boolean | null
  readonly MAILER_NOTIFICATIONS_IDENTITY_LINKED_ENABLED?: boolean | null
  readonly MAILER_NOTIFICATIONS_IDENTITY_UNLINKED_ENABLED?: boolean | null
  readonly MFA_MAX_ENROLLED_FACTORS?: number | null
  readonly MFA_ALLOW_LOW_AAL?: boolean | null
  readonly URI_ALLOW_LIST?: string | null
  readonly EXTERNAL_ANONYMOUS_USERS_ENABLED?: boolean | null
  readonly EXTERNAL_EMAIL_ENABLED?: boolean | null
  readonly EXTERNAL_PHONE_ENABLED?: boolean | null
  readonly SAML_ENABLED?: boolean | null
  readonly SAML_EXTERNAL_URL?: string | null
  readonly SAML_ALLOW_ENCRYPTED_ASSERTIONS?: boolean | null
  readonly SECURITY_SB_FORWARDED_FOR_ENABLED?: boolean | null
  readonly EXTERNAL_EMAIL_MAGIC_LINK_DISABLED?: boolean
  readonly SECURITY_CAPTCHA_ENABLED?: boolean | null
  readonly SECURITY_CAPTCHA_PROVIDER?: 'turnstile' | 'hcaptcha' | null
  readonly SECURITY_CAPTCHA_SECRET?: string | null
  readonly SESSIONS_TIMEBOX?: number | null
  readonly SESSIONS_INACTIVITY_TIMEOUT?: number | null
  readonly SESSIONS_SINGLE_PER_USER?: boolean | null
  readonly SESSIONS_TAGS?: string | null
  readonly RATE_LIMIT_ANONYMOUS_USERS?: number | null
  readonly RATE_LIMIT_OTP?: number | null
  readonly RATE_LIMIT_EMAIL_SENT?: number | null
  readonly RATE_LIMIT_SMS_SENT?: number | null
  readonly RATE_LIMIT_VERIFY?: number | null
  readonly RATE_LIMIT_TOKEN_REFRESH?: number | null
  readonly RATE_LIMIT_WEB3?: number | null
  readonly MAILER_SECURE_EMAIL_CHANGE_ENABLED?: boolean | null
  readonly REFRESH_TOKEN_ROTATION_ENABLED?: boolean | null
  readonly PASSWORD_HIBP_ENABLED?: boolean | null
  readonly PASSWORD_MIN_LENGTH?: number | null
  readonly PASSWORD_REQUIRED_CHARACTERS?:
    | 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ:0123456789'
    | 'abcdefghijklmnopqrstuvwxyz:ABCDEFGHIJKLMNOPQRSTUVWXYZ:0123456789'
    | 'abcdefghijklmnopqrstuvwxyz:ABCDEFGHIJKLMNOPQRSTUVWXYZ:0123456789:!@#$%^&*()_+-=[]{};\'\\\\:"|<>?,./`~'
    | ''
    | null
  readonly SECURITY_MANUAL_LINKING_ENABLED?: boolean | null
  readonly SECURITY_UPDATE_PASSWORD_REQUIRE_REAUTHENTICATION?: boolean | null
  readonly SECURITY_UPDATE_PASSWORD_REQUIRE_CURRENT_PASSWORD?: boolean | null
  readonly SECURITY_REFRESH_TOKEN_REUSE_INTERVAL?: number | null
  readonly MAILER_OTP_EXP?: number
  readonly MAILER_OTP_LENGTH?: number | null
  readonly SMS_AUTOCONFIRM?: boolean | null
  readonly SMS_MAX_FREQUENCY?: number | null
  readonly SMS_OTP_EXP?: number | null
  readonly SMS_OTP_LENGTH?: number
  readonly SMS_PROVIDER?: 'messagebird' | 'textlocal' | 'twilio' | 'twilio_verify' | 'vonage' | null
  readonly SMS_MESSAGEBIRD_ACCESS_KEY?: string | null
  readonly SMS_MESSAGEBIRD_ORIGINATOR?: string | null
  readonly SMS_TEST_OTP?: string | null
  readonly SMS_TEST_OTP_VALID_UNTIL?: string | null
  readonly SMS_TEXTLOCAL_API_KEY?: string | null
  readonly SMS_TEXTLOCAL_SENDER?: string | null
  readonly SMS_TWILIO_ACCOUNT_SID?: string | null
  readonly SMS_TWILIO_AUTH_TOKEN?: string | null
  readonly SMS_TWILIO_CONTENT_SID?: string | null
  readonly SMS_TWILIO_MESSAGE_SERVICE_SID?: string | null
  readonly SMS_TWILIO_VERIFY_ACCOUNT_SID?: string | null
  readonly SMS_TWILIO_VERIFY_AUTH_TOKEN?: string | null
  readonly SMS_TWILIO_VERIFY_MESSAGE_SERVICE_SID?: string | null
  readonly SMS_VONAGE_API_KEY?: string | null
  readonly SMS_VONAGE_API_SECRET?: string | null
  readonly SMS_VONAGE_FROM?: string | null
  readonly SMS_TEMPLATE?: string | null
  readonly HOOK_BEFORE_USER_CREATED_ENABLED?: boolean | null
  readonly HOOK_BEFORE_USER_CREATED_URI?: string | null
  readonly HOOK_BEFORE_USER_CREATED_SECRETS?: string | null
  readonly HOOK_AFTER_USER_CREATED_ENABLED?: boolean | null
  readonly HOOK_AFTER_USER_CREATED_URI?: string | null
  readonly HOOK_AFTER_USER_CREATED_SECRETS?: string | null
  readonly HOOK_MFA_VERIFICATION_ATTEMPT_ENABLED?: boolean | null
  readonly HOOK_MFA_VERIFICATION_ATTEMPT_URI?: string | null
  readonly HOOK_MFA_VERIFICATION_ATTEMPT_SECRETS?: string | null
  readonly HOOK_PASSWORD_VERIFICATION_ATTEMPT_ENABLED?: boolean | null
  readonly HOOK_PASSWORD_VERIFICATION_ATTEMPT_URI?: string | null
  readonly HOOK_PASSWORD_VERIFICATION_ATTEMPT_SECRETS?: string | null
  readonly HOOK_CUSTOM_ACCESS_TOKEN_ENABLED?: boolean | null
  readonly HOOK_CUSTOM_ACCESS_TOKEN_URI?: string | null
  readonly HOOK_CUSTOM_ACCESS_TOKEN_SECRETS?: string | null
  readonly HOOK_SEND_SMS_ENABLED?: boolean | null
  readonly HOOK_SEND_SMS_URI?: string | null
  readonly HOOK_SEND_SMS_SECRETS?: string | null
  readonly HOOK_SEND_EMAIL_ENABLED?: boolean | null
  readonly HOOK_SEND_EMAIL_URI?: string | null
  readonly HOOK_SEND_EMAIL_SECRETS?: string | null
  readonly EXTERNAL_APPLE_ENABLED?: boolean | null
  readonly EXTERNAL_APPLE_CLIENT_ID?: string | null
  readonly EXTERNAL_APPLE_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_APPLE_SECRET?: string | null
  readonly EXTERNAL_APPLE_ADDITIONAL_CLIENT_IDS?: string | null
  readonly EXTERNAL_AZURE_ENABLED?: boolean | null
  readonly EXTERNAL_AZURE_CLIENT_ID?: string | null
  readonly EXTERNAL_AZURE_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_AZURE_SECRET?: string | null
  readonly EXTERNAL_AZURE_URL?: string | null
  readonly EXTERNAL_BITBUCKET_ENABLED?: boolean | null
  readonly EXTERNAL_BITBUCKET_CLIENT_ID?: string | null
  readonly EXTERNAL_BITBUCKET_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_BITBUCKET_SECRET?: string | null
  readonly EXTERNAL_DISCORD_ENABLED?: boolean | null
  readonly EXTERNAL_DISCORD_CLIENT_ID?: string | null
  readonly EXTERNAL_DISCORD_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_DISCORD_SECRET?: string | null
  readonly EXTERNAL_FACEBOOK_ENABLED?: boolean | null
  readonly EXTERNAL_FACEBOOK_CLIENT_ID?: string | null
  readonly EXTERNAL_FACEBOOK_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_FACEBOOK_SECRET?: string | null
  readonly EXTERNAL_FIGMA_ENABLED?: boolean | null
  readonly EXTERNAL_FIGMA_CLIENT_ID?: string | null
  readonly EXTERNAL_FIGMA_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_FIGMA_SECRET?: string | null
  readonly EXTERNAL_GITHUB_ENABLED?: boolean | null
  readonly EXTERNAL_GITHUB_CLIENT_ID?: string | null
  readonly EXTERNAL_GITHUB_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_GITHUB_SECRET?: string | null
  readonly EXTERNAL_GITLAB_ENABLED?: boolean | null
  readonly EXTERNAL_GITLAB_CLIENT_ID?: string | null
  readonly EXTERNAL_GITLAB_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_GITLAB_SECRET?: string | null
  readonly EXTERNAL_GITLAB_URL?: string | null
  readonly EXTERNAL_GOOGLE_ENABLED?: boolean | null
  readonly EXTERNAL_GOOGLE_CLIENT_ID?: string | null
  readonly EXTERNAL_GOOGLE_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_GOOGLE_SECRET?: string | null
  readonly EXTERNAL_GOOGLE_ADDITIONAL_CLIENT_IDS?: string | null
  readonly EXTERNAL_GOOGLE_SKIP_NONCE_CHECK?: boolean | null
  readonly EXTERNAL_KAKAO_ENABLED?: boolean | null
  readonly EXTERNAL_KAKAO_CLIENT_ID?: string | null
  readonly EXTERNAL_KAKAO_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_KAKAO_SECRET?: string | null
  readonly EXTERNAL_KEYCLOAK_ENABLED?: boolean | null
  readonly EXTERNAL_KEYCLOAK_CLIENT_ID?: string | null
  readonly EXTERNAL_KEYCLOAK_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_KEYCLOAK_SECRET?: string | null
  readonly EXTERNAL_KEYCLOAK_URL?: string | null
  readonly EXTERNAL_LINKEDIN_OIDC_ENABLED?: boolean | null
  readonly EXTERNAL_LINKEDIN_OIDC_CLIENT_ID?: string | null
  readonly EXTERNAL_LINKEDIN_OIDC_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_LINKEDIN_OIDC_SECRET?: string | null
  readonly EXTERNAL_SLACK_OIDC_ENABLED?: boolean | null
  readonly EXTERNAL_SLACK_OIDC_CLIENT_ID?: string | null
  readonly EXTERNAL_SLACK_OIDC_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_SLACK_OIDC_SECRET?: string | null
  readonly EXTERNAL_NOTION_ENABLED?: boolean | null
  readonly EXTERNAL_NOTION_CLIENT_ID?: string | null
  readonly EXTERNAL_NOTION_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_NOTION_SECRET?: string | null
  readonly EXTERNAL_SLACK_ENABLED?: boolean | null
  readonly EXTERNAL_SLACK_CLIENT_ID?: string | null
  readonly EXTERNAL_SLACK_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_SLACK_SECRET?: string | null
  readonly EXTERNAL_SPOTIFY_ENABLED?: boolean | null
  readonly EXTERNAL_SPOTIFY_CLIENT_ID?: string | null
  readonly EXTERNAL_SPOTIFY_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_SPOTIFY_SECRET?: string | null
  readonly EXTERNAL_TWITCH_ENABLED?: boolean | null
  readonly EXTERNAL_TWITCH_CLIENT_ID?: string | null
  readonly EXTERNAL_TWITCH_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_TWITCH_SECRET?: string | null
  readonly EXTERNAL_TWITTER_ENABLED?: boolean | null
  readonly EXTERNAL_TWITTER_CLIENT_ID?: string | null
  readonly EXTERNAL_TWITTER_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_TWITTER_SECRET?: string | null
  readonly EXTERNAL_X_ENABLED?: boolean | null
  readonly EXTERNAL_X_CLIENT_ID?: string | null
  readonly EXTERNAL_X_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_X_SECRET?: string | null
  readonly EXTERNAL_WEB3_SOLANA_ENABLED?: boolean | null
  readonly EXTERNAL_WEB3_ETHEREUM_ENABLED?: boolean | null
  readonly EXTERNAL_WORKOS_ENABLED?: boolean | null
  readonly EXTERNAL_WORKOS_CLIENT_ID?: string | null
  readonly EXTERNAL_WORKOS_SECRET?: string | null
  readonly EXTERNAL_WORKOS_URL?: string | null
  readonly EXTERNAL_ZOOM_ENABLED?: boolean | null
  readonly EXTERNAL_ZOOM_CLIENT_ID?: string | null
  readonly EXTERNAL_ZOOM_EMAIL_OPTIONAL?: boolean | null
  readonly EXTERNAL_ZOOM_SECRET?: string | null
  readonly DB_MAX_POOL_SIZE?: number | null
  readonly DB_MAX_POOL_SIZE_UNIT?: 'connections' | 'percent' | null
  readonly API_MAX_REQUEST_DURATION?: number | null
  readonly MFA_TOTP_ENROLL_ENABLED?: boolean | null
  readonly MFA_TOTP_VERIFY_ENABLED?: boolean | null
  readonly MFA_WEB_AUTHN_ENROLL_ENABLED?: boolean | null
  readonly MFA_WEB_AUTHN_VERIFY_ENABLED?: boolean | null
  readonly PASSKEY_ENABLED?: boolean
  readonly WEBAUTHN_RP_DISPLAY_NAME?: string | null
  readonly WEBAUTHN_RP_ID?: string | null
  readonly WEBAUTHN_RP_ORIGINS?: string | null
  readonly MFA_PHONE_ENROLL_ENABLED?: boolean | null
  readonly MFA_PHONE_VERIFY_ENABLED?: boolean | null
  readonly MFA_PHONE_MAX_FREQUENCY?: number | null
  readonly MFA_PHONE_OTP_LENGTH?: number | null
  readonly MFA_PHONE_TEMPLATE?: string | null
  readonly AUDIT_LOG_DISABLE_POSTGRES?: boolean | null
  readonly NIMBUS_OAUTH_CLIENT_ID?: string | null
  readonly NIMBUS_OAUTH_CLIENT_SECRET?: string | null
  readonly OAUTH_SERVER_ENABLED?: boolean | null
  readonly OAUTH_SERVER_ALLOW_DYNAMIC_REGISTRATION?: boolean | null
  readonly OAUTH_SERVER_AUTHORIZATION_PATH?: string | null
  readonly INDEX_WORKER_ENSURE_USER_SEARCH_INDEXES_EXIST?: boolean | null
  readonly CUSTOM_OAUTH_ENABLED?: boolean
}

export type UpdateGoTrueConfigHooksBody = {
  readonly HOOK_MFA_VERIFICATION_ATTEMPT_ENABLED?: boolean | null
  readonly HOOK_MFA_VERIFICATION_ATTEMPT_URI?: string | null
  readonly HOOK_MFA_VERIFICATION_ATTEMPT_SECRETS?: string | null
  readonly HOOK_PASSWORD_VERIFICATION_ATTEMPT_ENABLED?: boolean | null
  readonly HOOK_PASSWORD_VERIFICATION_ATTEMPT_URI?: string | null
  readonly HOOK_PASSWORD_VERIFICATION_ATTEMPT_SECRETS?: string | null
  readonly HOOK_CUSTOM_ACCESS_TOKEN_ENABLED?: boolean | null
  readonly HOOK_CUSTOM_ACCESS_TOKEN_URI?: string | null
  readonly HOOK_CUSTOM_ACCESS_TOKEN_SECRETS?: string | null
  readonly HOOK_SEND_SMS_ENABLED?: boolean | null
  readonly HOOK_SEND_SMS_URI?: string | null
  readonly HOOK_SEND_SMS_SECRETS?: string | null
  readonly HOOK_SEND_EMAIL_ENABLED?: boolean | null
  readonly HOOK_SEND_EMAIL_URI?: string | null
  readonly HOOK_SEND_EMAIL_SECRETS?: string | null
  readonly HOOK_BEFORE_USER_CREATED_ENABLED?: boolean | null
  readonly HOOK_BEFORE_USER_CREATED_URI?: string | null
  readonly HOOK_BEFORE_USER_CREATED_SECRETS?: string | null
  readonly HOOK_AFTER_USER_CREATED_ENABLED?: boolean | null
  readonly HOOK_AFTER_USER_CREATED_URI?: string | null
  readonly HOOK_AFTER_USER_CREATED_SECRETS?: string | null
}

export type UserBody = {
  readonly id?: string
  readonly aud?: string
  readonly banned_until?: string
  readonly confirmation_sent_at?: string
  readonly confirmation_token?: string
  readonly confirmed_at?: string
  readonly created_at?: string
  readonly email?: string
  readonly email_change?: string
  readonly email_change_confirm_status?: number
  readonly email_change_sent_at?: string
  readonly email_change_token_current?: string
  readonly email_change_token_new?: string
  readonly email_confirmed_at?: string
  readonly encrypted_password?: string
  readonly instance_id?: string
  readonly invited_at?: string
  readonly is_super_admin?: boolean
  readonly last_sign_in_at?: string
  readonly phone?: string
  readonly phone_change?: string
  readonly phone_change_sent_at?: string
  readonly phone_change_token?: string
  readonly phone_confirmed_at?: string
  readonly raw_app_meta_data?: { readonly [x: string]: unknown }
  readonly raw_user_meta_data?: { readonly [x: string]: unknown }
  readonly reauthentication_sent_at?: string
  readonly reauthentication_token?: string
  readonly recovery_sent_at?: string
  readonly recovery_token?: string
  readonly role?: string
  readonly updated_at?: string
  readonly is_sso_user?: boolean
  readonly deleted_at?: string
  readonly is_anonymous?: boolean
}

export type CreateUserBody = {
  readonly email: string
  readonly password: string
  readonly email_confirm: boolean
}

export type CreateUserResponse_Output = {
  readonly id?: string
  readonly aud?: string
  readonly banned_until?: string
  readonly confirmation_sent_at?: string
  readonly confirmation_token?: string
  readonly confirmed_at?: string
  readonly created_at?: string
  readonly email?: string
  readonly email_change?: string
  readonly email_change_confirm_status?: number
  readonly email_change_sent_at?: string
  readonly email_change_token_current?: string
  readonly email_change_token_new?: string
  readonly email_confirmed_at?: string
  readonly encrypted_password?: string
  readonly instance_id?: string
  readonly invited_at?: string
  readonly is_super_admin?: boolean
  readonly last_sign_in_at?: string
  readonly phone?: string
  readonly phone_change?: string
  readonly phone_change_sent_at?: string
  readonly phone_change_token?: string
  readonly phone_confirmed_at?: string
  readonly raw_app_meta_data?: { readonly [x: string]: unknown }
  readonly raw_user_meta_data?: { readonly [x: string]: unknown }
  readonly reauthentication_sent_at?: string
  readonly reauthentication_token?: string
  readonly recovery_sent_at?: string
  readonly recovery_token?: string
  readonly role?: string
  readonly updated_at?: string
  readonly is_sso_user?: boolean
  readonly deleted_at?: string
  readonly is_anonymous?: boolean
}

export type UpdateUserBody = { readonly ban_duration?: string }

export type UpdateUserResponse_Output = {
  readonly id?: string
  readonly aud?: string
  readonly banned_until?: string
  readonly confirmation_sent_at?: string
  readonly confirmation_token?: string
  readonly confirmed_at?: string
  readonly created_at?: string
  readonly email?: string
  readonly email_change?: string
  readonly email_change_confirm_status?: number
  readonly email_change_sent_at?: string
  readonly email_change_token_current?: string
  readonly email_change_token_new?: string
  readonly email_confirmed_at?: string
  readonly encrypted_password?: string
  readonly instance_id?: string
  readonly invited_at?: string
  readonly is_super_admin?: boolean
  readonly last_sign_in_at?: string
  readonly phone?: string
  readonly phone_change?: string
  readonly phone_change_sent_at?: string
  readonly phone_change_token?: string
  readonly phone_confirmed_at?: string
  readonly raw_app_meta_data?: { readonly [x: string]: unknown }
  readonly raw_user_meta_data?: { readonly [x: string]: unknown }
  readonly reauthentication_sent_at?: string
  readonly reauthentication_token?: string
  readonly recovery_sent_at?: string
  readonly recovery_token?: string
  readonly role?: string
  readonly updated_at?: string
  readonly is_sso_user?: boolean
  readonly deleted_at?: string
  readonly is_anonymous?: boolean
}

export type ValidateSpamBody = { readonly subject: string; readonly content: string }

export type ValidateSpamResponse_Output = {
  readonly rules: globalThis.ReadonlyArray<{
    readonly score: number
    readonly name: string
    readonly desc: string
  }>
}

export type BackupsResponse_Output = {
  readonly region: string
  readonly walg_enabled: boolean
  readonly pitr_enabled: boolean
  readonly backups: globalThis.ReadonlyArray<{
    readonly id: number
    readonly isPhysicalBackup: boolean
    readonly project_id: number
    readonly status: 'COMPLETED' | 'FAILED' | 'PENDING' | 'REMOVED' | 'ARCHIVED' | 'CANCELLED'
    readonly inserted_at: string
  }>
  readonly physicalBackupData: {
    readonly earliestPhysicalBackupDateUnix?: number
    readonly latestPhysicalBackupDateUnix?: number
  }
}

export type DownloadableBackupsResponse_Output = {
  readonly status: 'ok' | 'physical-backups-enabled' | 'project-not-active'
  readonly backups: globalThis.ReadonlyArray<{
    readonly id: number
    readonly isPhysicalBackup: boolean
    readonly project_id: number
    readonly status: 'COMPLETED' | 'FAILED' | 'PENDING' | 'REMOVED' | 'ARCHIVED' | 'CANCELLED'
    readonly inserted_at: string
  }>
}

export type DownloadBackupBody = { readonly id: number }

export type DownloadBackupResponse_Output = { readonly fileUrl: string }

export type RestoreLogicalBackupBody = { readonly id: number }

export type RestorePhysicalBackupBody = {
  readonly id: number
  readonly recovery_time_target?: string
}

export type PointInTimeRestoreBody = { readonly recovery_time_target_unix: number }

export type CloneBackupsResponse_Output = {
  readonly region: string
  readonly walg_enabled: boolean
  readonly pitr_enabled: boolean
  readonly backups: globalThis.ReadonlyArray<{
    readonly id: number
    readonly isPhysicalBackup: boolean
    readonly project_id: number
    readonly status: 'COMPLETED' | 'FAILED' | 'PENDING' | 'REMOVED' | 'ARCHIVED' | 'CANCELLED'
    readonly inserted_at: string
  }>
  readonly physicalBackupData: {
    readonly earliestPhysicalBackupDateUnix?: number
    readonly latestPhysicalBackupDateUnix?: number
  }
  readonly target_compute_size: string
  readonly target_volume_size_gb: number
}

export type CloneProject = {
  readonly cloneBackupId?: number
  readonly newProjectName: string
  readonly newDbPass: string
  readonly recoveryTimeTarget?: number
}

export type ProjectClonedResponse_Output = {
  readonly source_project_ref: string
  readonly target_project_ref: string
  readonly target_instance_size: string
  readonly target_disk_size_gb: number
}

export type PlanGateErrorBody = {
  readonly message: string
  readonly error?: {
    readonly code: 'entitlement_required'
    readonly feature: string
    readonly upgrade_url?: string
  }
}

export type ProjectClonedStatusResponse_Output = {
  readonly id: number
  readonly ref: string
  readonly clones: globalThis.ReadonlyArray<{
    readonly project_id: number
    readonly inserted_at: string | null
    readonly updated_at: string | null
    readonly target_project_id: number
    readonly target_project: { readonly ref: string; readonly name: string }
    readonly status: 'COMPLETED' | 'IN_PROGRESS' | 'FAILED' | 'REMOVED'
  }>
  readonly cloned_from?: {
    readonly project_id: number
    readonly source_project: { readonly ref: string; readonly name: string }
  }
}

export type DbIntegritySubmitBody = {
  readonly rerun?: boolean
  readonly parameters?: { readonly [x: string]: unknown }
  readonly metadata?: { readonly [x: string]: string }
  readonly idempotency_key?: string
}

export type DbIntegrityTaskResponse_Output = {
  readonly status: string
  readonly result?: unknown
  readonly error?: string
  readonly host_lock_yield?: unknown
}

export type OrganizationSlugResponse_Output = {
  readonly id: number
  readonly slug: string
  readonly name: string
  readonly billing_email: string | null
  readonly organization_contacts: {
    readonly security: string | null
    readonly abuse: string | null
  }
  readonly billing_partner: 'aws_marketplace' | 'vercel_marketplace' | null
  readonly integration_source: string | null
  readonly opt_in_tags: globalThis.ReadonlyArray<string>
  readonly created_at: string
  readonly restriction_data: {
    readonly grace_period_end?: string
    readonly grace_period_manually_extended?: boolean
    readonly billing_period_end?: string
    readonly restrictions?: globalThis.ReadonlyArray<'drop_requests_402'>
    readonly violations?: globalThis.ReadonlyArray<
      | 'exceed_db_size_quota'
      | 'exceed_egress_quota'
      | 'exceed_cached_egress_quota'
      | 'exceed_edge_functions_count_quota'
      | 'exceed_edge_functions_invocations_quota'
      | 'exceed_monthly_active_users_quota'
      | 'exceed_realtime_connection_count_quota'
      | 'exceed_realtime_message_count_quota'
      | 'exceed_storage_size_quota'
      | 'exceed_log_query_quota'
      | 'overdue_payment'
    >
    readonly report_date?: string
    readonly reason?: string
    readonly lifted_at?: string
    readonly violation_data?: {
      readonly [x: string]: { readonly current: number; readonly limit: number }
    }
    readonly usage_stats?: {
      readonly report_date: string
      readonly total_db_size_gb_billing_period?: number
      readonly total_regular_egress_gb_billing_period?: number
      readonly total_cached_egress_gb_billing_period?: number
      readonly total_auth_billing_period_mau_billing_period?: number
      readonly total_storage_size_gb_billing_period?: number
      readonly total_realtime_message_count_billing_period?: number
      readonly total_func_invocations_billing_period?: number
      readonly total_realtime_peak_connection_billing_period?: number
      readonly total_log_query_gb_billing_period?: number
    }
  } | null
  readonly restriction_status: 'grace_period' | 'grace_period_over' | 'restricted' | null
  readonly has_oriole_project: boolean
  readonly is_trusted_partner: boolean
  readonly plan: {
    readonly id: 'free' | 'pro' | 'team' | 'enterprise' | 'platform'
    readonly name: string
  }
  readonly usage_billing_enabled: boolean
}

export type UpdateOrganizationBody = {
  readonly name?: string
  readonly billing_email?: string
  readonly additional_billing_emails?: globalThis.ReadonlyArray<string>
  readonly organization_contacts?: {
    readonly security?: string | null
    readonly abuse?: string | null
  }
  readonly opt_in_tags?: globalThis.ReadonlyArray<
    'AI_SQL_GENERATOR_OPT_IN' | 'AI_DATA_GENERATOR_OPT_IN' | 'AI_LOG_GENERATOR_OPT_IN'
  >
}

export type UpdateOrganizationResponse_Output = {
  readonly id: number
  readonly slug: string
  readonly name: string
  readonly billing_email?: string
  readonly organization_contacts: {
    readonly security: string | null
    readonly abuse: string | null
  }
  readonly stripe_customer_id: string
  readonly opt_in_tags: globalThis.ReadonlyArray<string>
}

export type OrganizationSlugAvailableVersionsBody = {
  readonly provider: 'AWS' | 'AWS_K8S' | 'AWS_NIMBUS' | 'AWS_SPARK'
  readonly region: string
  readonly high_availability?: boolean
}

export type OrganizationSlugAvailableVersionsResponse_Output = {
  readonly available_versions: globalThis.ReadonlyArray<{
    readonly version: string
    readonly release_channel: 'internal' | 'alpha' | 'beta' | 'ga' | 'withdrawn' | 'preview'
    readonly postgres_engine: '15' | '17' | '17-oriole'
  }>
}

export type CustomerResponse_Output = {
  readonly email: string
  readonly additional_emails: globalThis.ReadonlyArray<string> | null
  readonly billing_name?: string
  readonly address?: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  } | null
  readonly balance: number
  readonly prepaid_credits_balance?: number
  readonly billing_via_partner: boolean
  readonly tax_id: {
    readonly country: string
    readonly type: string
    readonly value: string
  } | null
}

export type BillingCustomerUpdateBody = {
  readonly email?: string
  readonly billing_name?: string
  readonly address?: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  }
  readonly tax_id?: { readonly type: string; readonly value: string; readonly country: string }
  readonly clear_tax_id?: true
  readonly additional_emails?: globalThis.ReadonlyArray<string>
  readonly indirect_tax_registration_declaration?: 'yes' | 'no'
  readonly dry_run?: boolean
}

export type OrganizationRoleResponse_Output = {
  readonly org_scoped_roles: globalThis.ReadonlyArray<{
    readonly id: number
    readonly name: string
    readonly description: string | null
    readonly projects: globalThis.ReadonlyArray<{ readonly ref: string; readonly name: string }>
    readonly base_role_id: number | null
  }>
  readonly project_scoped_roles: globalThis.ReadonlyArray<{
    readonly id: number
    readonly name: string
    readonly description: string | null
    readonly projects: globalThis.ReadonlyArray<{ readonly ref: string; readonly name: string }>
    readonly base_role_id: number | null
  }>
}

export type TaxIdResponse_Output = {
  readonly tax_id: {
    readonly country: string
    readonly type: string
    readonly value: string
  } | null
}

export type OrgUsageResponse_Output = {
  readonly usage_billing_enabled: boolean
  readonly usages: globalThis.ReadonlyArray<{
    readonly usage: number
    readonly usage_original: number
    readonly cost: number
    readonly unit_price_desc: string
    readonly available_in_plan: boolean
    readonly unlimited: boolean
    readonly capped: boolean
    readonly metric:
      | 'EGRESS'
      | 'CACHED_EGRESS'
      | 'DATABASE_SIZE'
      | 'STORAGE_SIZE'
      | 'MONTHLY_ACTIVE_USERS'
      | 'MONTHLY_ACTIVE_SSO_USERS'
      | 'FUNCTION_INVOCATIONS'
      | 'FUNCTION_CPU_MILLISECONDS'
      | 'STORAGE_IMAGES_TRANSFORMED'
      | 'REALTIME_MESSAGE_COUNT'
      | 'REALTIME_PEAK_CONNECTIONS'
      | 'DISK_SIZE_GB_HOURS_GP3'
      | 'DISK_SIZE_GB_HOURS_IO2'
      | 'AUTH_MFA_PHONE'
      | 'AUTH_MFA_WEB_AUTHN'
      | 'LOG_DRAIN_EVENTS'
      | 'MONTHLY_ACTIVE_THIRD_PARTY_USERS'
      | 'DISK_THROUGHPUT_GP3'
      | 'DISK_IOPS_GP3'
      | 'DISK_IOPS_IO2'
      | 'COMPUTE_HOURS_BRANCH'
      | 'COMPUTE_HOURS_XS'
      | 'COMPUTE_HOURS_SM'
      | 'COMPUTE_HOURS_MD'
      | 'COMPUTE_HOURS_L'
      | 'COMPUTE_HOURS_XL'
      | 'COMPUTE_HOURS_2XL'
      | 'COMPUTE_HOURS_4XL'
      | 'COMPUTE_HOURS_8XL'
      | 'COMPUTE_HOURS_12XL'
      | 'COMPUTE_HOURS_16XL'
      | 'COMPUTE_HOURS_24XL'
      | 'COMPUTE_HOURS_24XL_OPTIMIZED_CPU'
      | 'COMPUTE_HOURS_24XL_OPTIMIZED_MEMORY'
      | 'COMPUTE_HOURS_24XL_HIGH_MEMORY'
      | 'COMPUTE_HOURS_48XL'
      | 'COMPUTE_HOURS_48XL_OPTIMIZED_CPU'
      | 'COMPUTE_HOURS_48XL_OPTIMIZED_MEMORY'
      | 'COMPUTE_HOURS_48XL_HIGH_MEMORY'
      | 'CUSTOM_DOMAIN'
      | 'PITR_7'
      | 'PITR_14'
      | 'PITR_28'
      | 'IPV4'
      | 'LOG_DRAIN'
      | 'ETL_PIPELINE'
      | 'ETL_REPLICATED_DATA'
      | 'ETL_COPY_BACKFILL_DATA'
      | 'LOG_INGESTION'
      | 'LOG_QUERYING'
      | 'LOG_STORAGE'
      | 'ACTIVE_COMPUTE_HOURS'
    readonly pricing_strategy: 'UNIT' | 'PACKAGE' | 'TIERED' | 'NONE'
    readonly pricing_free_units?: number
    readonly pricing_package_price?: number
    readonly pricing_package_size?: number
    readonly pricing_per_unit_price?: number
    readonly project_allocations: globalThis.ReadonlyArray<{
      readonly ref: string
      readonly usage: number
      readonly name: string
      readonly hours?: number | null
    }>
  }>
}

export type OrgDailyUsageResponse_Output = {
  readonly usages: globalThis.ReadonlyArray<{
    readonly date: string
    readonly usage: number
    readonly usage_original: number
    readonly metric:
      | 'EGRESS'
      | 'CACHED_EGRESS'
      | 'DATABASE_SIZE'
      | 'STORAGE_SIZE'
      | 'MONTHLY_ACTIVE_USERS'
      | 'MONTHLY_ACTIVE_SSO_USERS'
      | 'FUNCTION_INVOCATIONS'
      | 'FUNCTION_CPU_MILLISECONDS'
      | 'STORAGE_IMAGES_TRANSFORMED'
      | 'REALTIME_MESSAGE_COUNT'
      | 'REALTIME_PEAK_CONNECTIONS'
      | 'DISK_SIZE_GB_HOURS_GP3'
      | 'DISK_SIZE_GB_HOURS_IO2'
      | 'AUTH_MFA_PHONE'
      | 'AUTH_MFA_WEB_AUTHN'
      | 'LOG_DRAIN_EVENTS'
      | 'MONTHLY_ACTIVE_THIRD_PARTY_USERS'
      | 'DISK_THROUGHPUT_GP3'
      | 'DISK_IOPS_GP3'
      | 'DISK_IOPS_IO2'
      | 'COMPUTE_HOURS_BRANCH'
      | 'COMPUTE_HOURS_XS'
      | 'COMPUTE_HOURS_SM'
      | 'COMPUTE_HOURS_MD'
      | 'COMPUTE_HOURS_L'
      | 'COMPUTE_HOURS_XL'
      | 'COMPUTE_HOURS_2XL'
      | 'COMPUTE_HOURS_4XL'
      | 'COMPUTE_HOURS_8XL'
      | 'COMPUTE_HOURS_12XL'
      | 'COMPUTE_HOURS_16XL'
      | 'COMPUTE_HOURS_24XL'
      | 'COMPUTE_HOURS_24XL_OPTIMIZED_CPU'
      | 'COMPUTE_HOURS_24XL_OPTIMIZED_MEMORY'
      | 'COMPUTE_HOURS_24XL_HIGH_MEMORY'
      | 'COMPUTE_HOURS_48XL'
      | 'COMPUTE_HOURS_48XL_OPTIMIZED_CPU'
      | 'COMPUTE_HOURS_48XL_OPTIMIZED_MEMORY'
      | 'COMPUTE_HOURS_48XL_HIGH_MEMORY'
      | 'CUSTOM_DOMAIN'
      | 'PITR_7'
      | 'PITR_14'
      | 'PITR_28'
      | 'IPV4'
      | 'LOG_DRAIN'
      | 'ETL_PIPELINE'
      | 'ETL_REPLICATED_DATA'
      | 'ETL_COPY_BACKFILL_DATA'
      | 'LOG_INGESTION'
      | 'LOG_QUERYING'
      | 'LOG_STORAGE'
      | 'ACTIVE_COMPUTE_HOURS'
    readonly breakdown: {
      readonly egress_logdrain: number
      readonly egress_realtime: number
      readonly egress_storage: number
      readonly egress_supavisor: number
      readonly egress_function: number
      readonly egress_rest: number
      readonly egress_graphql: number
    } | null
  }>
}

export type OrgDocumentUrlResponse_Output = { readonly fileUrl: string }

export type GetHipaaStatusResponse_Output = {
  readonly status: 'not_enabled' | 'pending_agreement' | 'incomplete' | 'enabled' | 'disabled'
  readonly self_serve_eligibility: {
    readonly status: 'eligible' | 'upgrade_required' | 'contact_sales'
  }
  readonly agreement: {
    readonly id: string
    readonly agreement_type: 'hipaa_baa'
    readonly status: 'awaiting_acceptance' | 'accepted' | 'terminated' | 'cancelled'
    readonly document_url: string | null
    readonly legal_entity_name: string
    readonly legal_entity_address: {
      readonly city?: string | null
      readonly country: string
      readonly line1: string
      readonly line2?: string | null
      readonly postal_code?: string | null
      readonly state?: string | null
    }
    readonly signatory_name: string
    readonly signatory_title: string
    readonly signatory_email: string
    readonly created_at: string
    readonly acceptance_expires_at: string | null
    readonly accepted_at: string | null
    readonly terminated_at: string | null
  } | null
  readonly addon_enabled: boolean
}

export type GetHipaaProjectsResponse_Output = {
  readonly projects: globalThis.ReadonlyArray<{
    readonly ref: string
    readonly name: string
    readonly checks: {
      readonly pitr_28_enabled: boolean
      readonly ssl_enforced: boolean
      readonly connection_logging_enabled: boolean
    }
  }>
  readonly pagination: {
    readonly offset: number
    readonly limit: number
    readonly has_more: boolean
  }
}

export type AcceptHipaaAgreementBody = {
  readonly legal_entity_name: string
  readonly legal_entity_address: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  }
  readonly signatory_name: string
  readonly signatory_title: string
  readonly accepted: true
}

export type AcceptHipaaAgreementResponse_Output = {
  readonly agreement: {
    readonly id: string
    readonly agreement_type: 'hipaa_baa'
    readonly status: 'awaiting_acceptance' | 'accepted' | 'terminated' | 'cancelled'
    readonly document_url: string | null
    readonly legal_entity_name: string
    readonly legal_entity_address: {
      readonly city?: string | null
      readonly country: string
      readonly line1: string
      readonly line2?: string | null
      readonly postal_code?: string | null
      readonly state?: string | null
    }
    readonly signatory_name: string
    readonly signatory_title: string
    readonly signatory_email: string
    readonly created_at: string
    readonly acceptance_expires_at: string | null
    readonly accepted_at: string | null
    readonly terminated_at: string | null
  }
  readonly hipaa_addon: { readonly status: 'enabled'; readonly enabled_at: string }
}

export type DelegateHipaaAgreementBody = {
  readonly legal_entity_name: string
  readonly legal_entity_address: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  }
  readonly signatory_name: string
  readonly signatory_title: string
  readonly signatory_email: string
}

export type DelegateHipaaAgreementResponse_Output = {
  readonly agreement: {
    readonly id: string
    readonly agreement_type: 'hipaa_baa'
    readonly status: 'awaiting_acceptance' | 'accepted' | 'terminated' | 'cancelled'
    readonly document_url: string | null
    readonly legal_entity_name: string
    readonly legal_entity_address: {
      readonly city?: string | null
      readonly country: string
      readonly line1: string
      readonly line2?: string | null
      readonly postal_code?: string | null
      readonly state?: string | null
    }
    readonly signatory_name: string
    readonly signatory_title: string
    readonly signatory_email: string
    readonly created_at: string
    readonly acceptance_expires_at: string | null
    readonly accepted_at: string | null
    readonly terminated_at: string | null
  }
}

export type UpdateDelegatedHipaaAgreementBody = {
  readonly legal_entity_name: string
  readonly legal_entity_address: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  }
  readonly signatory_name: string
  readonly signatory_title: string
  readonly signatory_email: string
}

export type OrganizationProjectsResponse_Output = {
  readonly projects: globalThis.ReadonlyArray<{
    readonly ref: string
    readonly name: string
    readonly cloud_provider: string
    readonly region: string
    readonly is_branch: boolean
    readonly status:
      | 'INACTIVE'
      | 'ACTIVE_HEALTHY'
      | 'ACTIVE_UNHEALTHY'
      | 'COMING_UP'
      | 'UNKNOWN'
      | 'GOING_DOWN'
      | 'INIT_FAILED'
      | 'REMOVED'
      | 'RESTORING'
      | 'UPGRADING'
      | 'PAUSING'
      | 'RESTORE_FAILED'
      | 'RESTARTING'
      | 'PAUSE_FAILED'
      | 'RESIZING'
      | 'PROMOTING'
      | 'RIGHTSIZING'
    readonly inserted_at: string
    readonly databases: globalThis.ReadonlyArray<{
      readonly infra_compute_size?:
        | 'spark'
        | 'pico'
        | 'nano'
        | 'micro'
        | 'small'
        | 'medium'
        | 'large'
        | 'xlarge'
        | '2xlarge'
        | '4xlarge'
        | '8xlarge'
        | '12xlarge'
        | '16xlarge'
        | '24xlarge'
        | '24xlarge_optimized_memory'
        | '24xlarge_optimized_cpu'
        | '24xlarge_high_memory'
        | '48xlarge'
        | '48xlarge_optimized_memory'
        | '48xlarge_optimized_cpu'
        | '48xlarge_high_memory'
      readonly region: string
      readonly status:
        | 'ACTIVE_HEALTHY'
        | 'ACTIVE_UNHEALTHY'
        | 'COMING_UP'
        | 'GOING_DOWN'
        | 'INIT_FAILED'
        | 'REMOVED'
        | 'RESTORING'
        | 'UNKNOWN'
        | 'INIT_READ_REPLICA'
        | 'INIT_READ_REPLICA_FAILED'
        | 'RESTARTING'
        | 'RESIZING'
      readonly cloud_provider: string
      readonly identifier: string
      readonly type: 'PRIMARY' | 'READ_REPLICA'
      readonly disk_volume_size_gb?: number
      readonly disk_type?: 'gp3' | 'io2'
      readonly disk_throughput_mbps?: number
      readonly disk_last_modified_at?: string
    }>
    readonly integration_source: string | null
  }>
  readonly pagination: { readonly count: number; readonly limit: number; readonly offset: number }
}

export type ListEntitlementsResponse_Output = {
  readonly entitlements: globalThis.ReadonlyArray<{
    readonly feature: {
      readonly key:
        | 'instances.compute_update_available_sizes'
        | 'instances.read_replicas'
        | 'instances.disk_modifications'
        | 'instances.high_availability'
        | 'instances.orioledb'
        | 'replication.etl'
        | 'storage.max_file_size'
        | 'storage.max_file_size.configurable'
        | 'storage.image_transformations'
        | 'storage.vector_buckets'
        | 'storage.iceberg_catalog'
        | 'storage.purge_cache'
        | 'security.audit_logs_days'
        | 'security.questionnaire'
        | 'security.soc2_report'
        | 'security.iso27001_certificate'
        | 'security.private_link'
        | 'security.enforce_mfa'
        | 'log.retention_days'
        | 'custom_domain'
        | 'vanity_subdomain'
        | 'ipv4'
        | 'pitr.available_variants'
        | 'log_drains'
        | 'audit_log_drains'
        | 'branching_limit'
        | 'branching_persistent'
        | 'auth.mfa_phone'
        | 'auth.mfa_web_authn'
        | 'auth.mfa_enhanced_security'
        | 'auth.hooks'
        | 'auth.platform.sso'
        | 'auth.custom_jwt_template'
        | 'auth.saml_2'
        | 'auth.user_sessions'
        | 'auth.leaked_password_protection'
        | 'auth.advanced_auth_settings'
        | 'auth.performance_settings'
        | 'auth.password_hibp'
        | 'auth.custom_oauth.max_providers'
        | 'backup.retention_days'
        | 'backup.restore_to_new_project'
        | 'backup.schedule'
        | 'function.max_count'
        | 'function.size_limit_mb'
        | 'realtime.max_concurrent_users'
        | 'realtime.max_events_per_second'
        | 'realtime.max_joins_per_second'
        | 'realtime.max_channels_per_client'
        | 'realtime.max_bytes_per_second'
        | 'realtime.max_presence_events_per_second'
        | 'realtime.max_payload_size_in_kb'
        | 'project_scoped_roles'
        | 'security.member_roles'
        | 'project_pausing'
        | 'project_cloning'
        | 'project_restore_after_expiry'
        | 'assistant.advance_model'
        | 'integrations.github_connections'
        | 'integrations.github_push_webhooks_limit'
        | 'dedicated_pooler'
        | 'observability.dashboard_advanced_metrics'
        | 'api.members.invitations'
        | 'api.members.roles'
      readonly type: 'boolean' | 'numeric' | 'set'
    }
    readonly hasAccess: boolean
    readonly type: 'boolean' | 'numeric' | 'set'
    readonly config:
      | { readonly enabled: boolean }
      | {
          readonly enabled: boolean
          readonly value: number
          readonly unlimited: boolean
          readonly unit: string
        }
      | { readonly enabled: boolean; readonly set: globalThis.ReadonlyArray<string> }
  }>
}

export type OrganizationResponse_Output = {
  readonly id: number
  readonly slug: string
  readonly name: string
  readonly billing_email: string | null
  readonly billing_partner: 'aws_marketplace' | 'vercel_marketplace' | null
  readonly integration_source: string | null
  readonly is_owner: boolean
  readonly stripe_customer_id: string | null
  readonly subscription_id: string | null
  readonly opt_in_tags: globalThis.ReadonlyArray<string>
  readonly restriction_data: {
    readonly grace_period_end?: string
    readonly grace_period_manually_extended?: boolean
    readonly billing_period_end?: string
    readonly restrictions?: globalThis.ReadonlyArray<'drop_requests_402'>
    readonly violations?: globalThis.ReadonlyArray<
      | 'exceed_db_size_quota'
      | 'exceed_egress_quota'
      | 'exceed_cached_egress_quota'
      | 'exceed_edge_functions_count_quota'
      | 'exceed_edge_functions_invocations_quota'
      | 'exceed_monthly_active_users_quota'
      | 'exceed_realtime_connection_count_quota'
      | 'exceed_realtime_message_count_quota'
      | 'exceed_storage_size_quota'
      | 'exceed_log_query_quota'
      | 'overdue_payment'
    >
    readonly report_date?: string
    readonly reason?: string
    readonly lifted_at?: string
    readonly violation_data?: {
      readonly [x: string]: { readonly current: number; readonly limit: number }
    }
    readonly usage_stats?: {
      readonly report_date: string
      readonly total_db_size_gb_billing_period?: number
      readonly total_regular_egress_gb_billing_period?: number
      readonly total_cached_egress_gb_billing_period?: number
      readonly total_auth_billing_period_mau_billing_period?: number
      readonly total_storage_size_gb_billing_period?: number
      readonly total_realtime_message_count_billing_period?: number
      readonly total_func_invocations_billing_period?: number
      readonly total_realtime_peak_connection_billing_period?: number
      readonly total_log_query_gb_billing_period?: number
    }
  } | null
  readonly restriction_status: 'grace_period' | 'grace_period_over' | 'restricted' | null
  readonly plan: {
    readonly id: 'free' | 'pro' | 'team' | 'enterprise' | 'platform'
    readonly name: string
  }
  readonly usage_billing_enabled: boolean
  readonly organization_requires_mfa: boolean
  readonly requires_indirect_tax_declaration: boolean
  readonly organization_missing_address: boolean
  readonly organization_missing_tax_id: boolean
}

export type PreviewOrganizationCreationBody = {
  readonly tier: 'tier_free' | 'tier_pro' | 'tier_payg' | 'tier_team'
  readonly address?: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  }
  readonly tax_id?: { readonly type: string; readonly value: string; readonly country: string }
}

export type PreviewOrganizationCreationResponse_Output = {
  readonly plan_price: number
  readonly tax: {
    readonly tax_amount: number
    readonly tax_rate_percentage: number
    readonly total_amount_excluding_tax: number
    readonly total_amount_including_tax: number
    readonly currency: string
  } | null
  readonly tax_status: 'calculated' | 'not_applicable' | 'failed'
  readonly total: number
  readonly currency: string
}

export type CreateOrganizationBody = {
  readonly name: string
  readonly kind?: string
  readonly size?: string
  readonly tier:
    | 'tier_free'
    | 'tier_pro'
    | 'tier_payg'
    | 'tier_team'
    | 'tier_enterprise'
    | 'tier_platform'
  readonly payment_method?: string
  readonly billing_name?: string
  readonly address?: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  }
  readonly tax_id?: { readonly type: string; readonly value: string; readonly country: string }
}

export type CreateAwsBilledOrganizationBody = {
  readonly name: string
  readonly kind?: string
  readonly size?: string
  readonly buyer_id: string
}

export type ConfirmCreateSubscriptionChangeBody = {
  readonly payment_intent_id: string
  readonly name: string
  readonly kind?: string
  readonly size?: string
}

export type PendingConfirmationResponse = { readonly message: string }

export type OnboardingSurveyBody = {
  readonly slug: string
  readonly kind?: string
  readonly size?: string
  readonly heard_from?: string
  readonly building?: string
  readonly can_code?: string
}

export type LFAuditBackend_Output = {
  readonly token: string
  readonly id: number
  readonly metadata: { readonly organization_slug: string; readonly type: 'audit-log-drain' } | null
  readonly name: string
  readonly description?: string | null
  readonly type:
    | 'postgres'
    | 'bigquery'
    | 'clickhouse'
    | 'webhook'
    | 'datadog'
    | 'loki'
    | 'sentry'
    | 's3'
    | 'axiom'
    | 'last9'
    | 'otlp'
    | 'syslog'
  readonly config:
    | {
        readonly url?: string
        readonly http?: 'http1' | 'http2'
        readonly gzip?: boolean
        readonly headers?: { readonly [x: string]: string }
      }
    | { readonly api_key?: string; readonly region?: string }
    | {
        readonly url?: string
        readonly username?: string | null
        readonly password?: string | null
        readonly headers?: { readonly [x: string]: string }
      }
    | { readonly dsn?: string }
    | { readonly domain?: string; readonly api_token?: string; readonly dataset_name?: string }
    | {
        readonly host?: string
        readonly port?: number
        readonly tls: boolean
        readonly structured_data?: string
        readonly cipher_key?: string
        readonly ca_cert?: string
        readonly client_cert?: string
        readonly client_key?: string
      }
    | {
        readonly s3_bucket?: string
        readonly storage_region?: string
        readonly access_key_id?: string
        readonly secret_access_key?: string
        readonly batch_timeout?: number
      }
    | { readonly region?: string; readonly username?: string; readonly password?: string }
    | {
        readonly endpoint?: string
        readonly protocol: string
        readonly gzip: boolean
        readonly headers: { readonly [x: string]: string }
      }
}

export type CreateBackendParamsOpenapi = {
  readonly name: string
  readonly description?: string
  readonly type:
    | 'webhook'
    | 'datadog'
    | 'loki'
    | 'sentry'
    | 's3'
    | 'axiom'
    | 'last9'
    | 'otlp'
    | 'syslog'
  readonly config:
    | {
        readonly url?: string
        readonly http?: 'http1' | 'http2'
        readonly gzip?: boolean
        readonly headers?: { readonly [x: string]: string }
      }
    | { readonly api_key?: string; readonly region?: string }
    | {
        readonly url?: string
        readonly username?: string | null
        readonly password?: string | null
        readonly headers?: { readonly [x: string]: string }
      }
    | { readonly dsn?: string }
    | { readonly domain?: string; readonly api_token?: string; readonly dataset_name?: string }
    | {
        readonly host?: string
        readonly port?: number
        readonly tls?: boolean
        readonly structured_data?: string
        readonly cipher_key?: string
        readonly ca_cert?: string
        readonly client_cert?: string
        readonly client_key?: string
      }
    | {
        readonly s3_bucket?: string
        readonly storage_region?: string
        readonly access_key_id?: string
        readonly secret_access_key?: string
        readonly batch_timeout?: number
      }
    | { readonly region?: string; readonly username?: string; readonly password?: string }
    | {
        readonly endpoint?: string
        readonly protocol?: string
        readonly gzip?: boolean
        readonly headers?: { readonly [x: string]: string }
      }
}

export type UpdateBackendParamsOpenapi = {
  readonly name?: string
  readonly description?: string
  readonly type?:
    | 'webhook'
    | 'datadog'
    | 'loki'
    | 'sentry'
    | 's3'
    | 'axiom'
    | 'last9'
    | 'otlp'
    | 'syslog'
  readonly config?:
    | {
        readonly url?: string
        readonly http?: 'http1' | 'http2'
        readonly gzip?: boolean
        readonly headers?: { readonly [x: string]: string }
      }
    | { readonly api_key?: string; readonly region?: string }
    | {
        readonly url?: string
        readonly username?: string | null
        readonly password?: string | null
        readonly headers?: { readonly [x: string]: string }
      }
    | { readonly dsn?: string }
    | { readonly domain?: string; readonly api_token?: string; readonly dataset_name?: string }
    | {
        readonly host?: string
        readonly port?: number
        readonly tls?: boolean
        readonly structured_data?: string
        readonly cipher_key?: string
        readonly ca_cert?: string
        readonly client_cert?: string
        readonly client_key?: string
      }
    | {
        readonly s3_bucket?: string
        readonly storage_region?: string
        readonly access_key_id?: string
        readonly secret_access_key?: string
        readonly batch_timeout?: number
      }
    | { readonly region?: string; readonly username?: string; readonly password?: string }
    | {
        readonly endpoint?: string
        readonly protocol?: string
        readonly gzip?: boolean
        readonly headers?: { readonly [x: string]: string }
      }
}

export type BackendConnectionTest_Output = {
  readonly 'connected?': boolean
  readonly reason?: string
}

export type OAuthAppResponse_Output = {
  readonly id: string
  readonly app_id?: string
  readonly name: string
  readonly website: string
  readonly icon?: string
  readonly authorized_at?: string
  readonly created_by?: string
  readonly created_at?: string
  readonly client_id?: string
  readonly redirect_uris?: globalThis.ReadonlyArray<string>
  readonly scopes?: globalThis.ReadonlyArray<
    | 'analytics:read'
    | 'analytics:write'
    | 'analytics_config:read'
    | 'analytics_config:write'
    | 'auth:read'
    | 'auth:write'
    | 'database:read'
    | 'database:write'
    | 'database_token_access:read'
    | 'database_token_access:write'
    | 'domains:read'
    | 'domains:write'
    | 'edge_functions:read'
    | 'edge_functions:write'
    | 'environment:read'
    | 'environment:write'
    | 'organizations:read'
    | 'organizations:write'
    | 'projects:read'
    | 'projects:write'
    | 'rest:read'
    | 'rest:write'
    | 'secrets:read'
    | 'secrets:write'
    | 'storage:read'
    | 'storage:write'
  >
  readonly registration_type: 'manual' | 'dynamic'
  readonly grant_kind?: 'organization_bound' | 'member_bound'
  readonly project_scoping_mode?: boolean
  readonly allow_partial_grants?: boolean
}

export type CreateOAuthAppBody = {
  readonly name: string
  readonly website: string
  readonly icon?: string
  readonly scopes: globalThis.ReadonlyArray<
    | 'analytics:read'
    | 'analytics:write'
    | 'analytics_config:read'
    | 'analytics_config:write'
    | 'auth:read'
    | 'auth:write'
    | 'database:read'
    | 'database:write'
    | 'database_token_access:read'
    | 'database_token_access:write'
    | 'domains:read'
    | 'domains:write'
    | 'edge_functions:read'
    | 'edge_functions:write'
    | 'environment:read'
    | 'environment:write'
    | 'organizations:read'
    | 'organizations:write'
    | 'projects:read'
    | 'projects:write'
    | 'rest:read'
    | 'rest:write'
    | 'secrets:read'
    | 'secrets:write'
    | 'storage:read'
    | 'storage:write'
  >
  readonly redirect_uris: globalThis.ReadonlyArray<string>
  readonly grant_kind?: 'organization_bound' | 'member_bound'
  readonly project_scoping_mode?: boolean
  readonly allow_partial_grants?: boolean
}

export type CreateOAuthAppResponse_Output = {
  readonly id: string
  readonly client_id: string
  readonly client_secret: string
  readonly client_secret_expires_at: number
  readonly redirect_uris: globalThis.ReadonlyArray<string>
}

export type PutOAuthAppResponse_Output = {
  readonly id: string
  readonly client_id: string
  readonly created_at: string
  readonly name: string
  readonly website: string
  readonly icon?: string
  readonly redirect_uris: globalThis.ReadonlyArray<string>
  readonly grant_kind: 'organization_bound' | 'member_bound'
  readonly project_scoping_mode: boolean
  readonly allow_partial_grants: boolean
}

export type RevokeAuthorizedOAuthAppResponse_Output = {
  readonly id: string
  readonly name: string
  readonly website: string
  readonly icon?: string
  readonly authorized_at?: string
}

export type DeleteOAuthAppResponse_Output = {
  readonly id: string
  readonly name: string
  readonly website: string
  readonly icon?: string
  readonly created_at: string
  readonly client_id: string
  readonly redirect_uris: globalThis.ReadonlyArray<string>
}

export type ListOAuthApprovalsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'oauth_app'
    readonly id: string
    readonly attributes: {
      readonly app: {
        readonly name: string
        readonly created_by: string | null
        readonly icon: string | null
      }
      readonly target: 'organization' | 'members' | 'organization_and_members'
      readonly org_grant: {
        readonly grant_id: string
        readonly approved_scopes: globalThis.ReadonlyArray<
          | 'analytics:read'
          | 'analytics:write'
          | 'analytics_config:read'
          | 'analytics_config:write'
          | 'auth:read'
          | 'auth:write'
          | 'database:read'
          | 'database:write'
          | 'database_token_access:read'
          | 'database_token_access:write'
          | 'domains:read'
          | 'domains:write'
          | 'edge_functions:read'
          | 'edge_functions:write'
          | 'environment:read'
          | 'environment:write'
          | 'organizations:read'
          | 'organizations:write'
          | 'projects:read'
          | 'projects:write'
          | 'rest:read'
          | 'rest:write'
          | 'secrets:read'
          | 'secrets:write'
          | 'storage:read'
          | 'storage:write'
        >
        readonly approved_at: string
      } | null
      readonly last_approved_at: string
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type ListOAuthGrantsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'oauth_grant'
    readonly id: string
    readonly attributes: {
      readonly kind: 'organization_bound' | 'member_bound'
      readonly user: {
        readonly gotrue_id: string
        readonly email: string | null
        readonly username: string
      } | null
      readonly projects: globalThis.ReadonlyArray<{
        readonly name: string
        readonly ref: string
      }> | null
      readonly approved_scopes: globalThis.ReadonlyArray<
        | 'analytics:read'
        | 'analytics:write'
        | 'analytics_config:read'
        | 'analytics_config:write'
        | 'auth:read'
        | 'auth:write'
        | 'database:read'
        | 'database:write'
        | 'database_token_access:read'
        | 'database_token_access:write'
        | 'domains:read'
        | 'domains:write'
        | 'edge_functions:read'
        | 'edge_functions:write'
        | 'environment:read'
        | 'environment:write'
        | 'organizations:read'
        | 'organizations:write'
        | 'projects:read'
        | 'projects:write'
        | 'rest:read'
        | 'rest:write'
        | 'secrets:read'
        | 'secrets:write'
        | 'storage:read'
        | 'storage:write'
      >
      readonly approved_at: string
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type ApproveAuthorizationBody = {
  readonly project_refs?: globalThis.ReadonlyArray<string>
  readonly partial?: boolean
}

export type ApproveAuthorizationResponse_Output = { readonly url: string }

export type OAuthRoleValidationFailureResponse = {
  readonly error_code: 'role_validation_failed'
  readonly message: string
  readonly validation:
    | {
        readonly scope_target: 'organization'
        readonly role: {
          readonly name: 'owner' | 'administrator' | 'developer' | 'read-only' | 'no-access'
        }
      }
    | {
        readonly scope_target: 'all_projects'
        readonly role: {
          readonly name: 'owner' | 'administrator' | 'developer' | 'read-only' | 'no-access'
        }
        readonly failed_scopes: globalThis.ReadonlyArray<string>
      }
    | {
        readonly scope_target: 'projects'
        readonly failures: globalThis.ReadonlyArray<{
          readonly ref: string
          readonly role: {
            readonly name: 'owner' | 'administrator' | 'developer' | 'read-only' | 'no-access'
          }
          readonly failed_scopes: globalThis.ReadonlyArray<string>
        }>
      }
}

export type AuthorizationPreflightResponse_Output = {
  readonly existing_grant: {
    readonly grant_id: string
    readonly approved_scopes: globalThis.ReadonlyArray<string>
    readonly project_refs: globalThis.ReadonlyArray<string> | null
    readonly approved_at: string
  } | null
  readonly validation_failure: {
    readonly scope_target: 'all_projects'
    readonly role: {
      readonly name: 'owner' | 'administrator' | 'developer' | 'read-only' | 'no-access'
    }
    readonly failed_scopes: globalThis.ReadonlyArray<string>
  } | null
}

export type AuthorizationDatabaseAccessResponse_Output = {
  readonly issues: globalThis.ReadonlyArray<
    'project_unavailable' | 'platform_unsupported' | 'postgres_upgrade_required'
  >
  readonly enables_ssl: boolean
}

export type DeclineAuthorizationResponse_Output = { readonly id: string }

export type ListOAuthAppClientSecretsResponse_Output = {
  readonly client_secrets: globalThis.ReadonlyArray<{
    readonly id: string
    readonly oauth_app_id: string
    readonly client_secret_alias: string
    readonly created_by: string
    readonly created_at: string
    readonly last_used_at: string | null
  }>
}

export type CreateOAuthAppClientSecretResponse_Output = {
  readonly id: string
  readonly oauth_app_id: string
  readonly client_secret_alias: string
  readonly created_by: string
  readonly created_at: string
  readonly last_used_at: string | null
  readonly client_secret: string
}

export type AuditLogsResponse_Output = {
  readonly result: globalThis.ReadonlyArray<{
    readonly timestamp: number
    readonly request_id: string
    readonly organization_slug?: string | null
    readonly project_ref?: string | null
    readonly action: {
      readonly name: string
      readonly method: string
      readonly route: string
      readonly status: number
      readonly metadata?: { readonly [x: string]: unknown } | null
      readonly params?: { readonly [x: string]: unknown } | null
    }
    readonly actor: {
      readonly token_type: string
      readonly token_hash?: string | null
      readonly ip?: string | null
      readonly user_id?: string | null
      readonly email?: string | null
      readonly oauth_app_id?: string | null
      readonly oauth_app_name?: string | null
      readonly app_id?: string | null
      readonly app_name?: string | null
      readonly session_id?: string | null
      readonly jwt_issuer?: string | null
      readonly jwt_subject?: string | null
      readonly token_alias?: string | null
      readonly token_scope?: string | null
      readonly installation_id?: string | null
      readonly organization_id?: string | null
      readonly partner?: string | null
      readonly partner_installation_id?: string | null
      readonly partner_user_id?: string | null
      readonly partner_user_email?: string | null
    }
  }>
  readonly retention_period: number
}

export type Member_Output = {
  readonly gotrue_id: string
  readonly primary_email: string | null
  readonly role_ids: globalThis.ReadonlyArray<number>
  readonly username: string
  readonly mfa_enabled: boolean
  readonly is_sso_user: boolean | null
  readonly metadata: { readonly [x: string]: unknown }
  readonly avatar_url: string | null
}

export type UpdateMemberBody = { readonly role_id: number }

export type AssignMemberRoleBodyV2 = {
  readonly role_id: number
  readonly role_scoped_projects?: globalThis.ReadonlyArray<string>
}

export type UpdateMemberRoleBody = {
  readonly name: string
  readonly description?: string
  readonly role_scoped_projects: globalThis.ReadonlyArray<string>
}

export type MemberWithFreeProjectLimit_Output = {
  readonly free_project_limit: number
  readonly primary_email: string
  readonly username: string
  readonly free_plan_organizations: globalThis.ReadonlyArray<{
    readonly slug: string | null
    readonly organization_name: string
    readonly projects: globalThis.ReadonlyArray<{
      readonly ref: string | null
      readonly name: string
    }>
  }>
}

export type InvitationResponse_Output = {
  readonly invitations: globalThis.ReadonlyArray<{
    readonly id: number
    readonly invited_at: string
    readonly invited_email: string
    readonly role_id: number
  }>
}

export type InvitationByTokenResponse_Output = {
  readonly organization_name: string
  readonly invite_id?: number
  readonly token_does_not_exist: boolean
  readonly sso_mismatch: boolean
  readonly email_match: boolean
  readonly authorized_user: boolean
  readonly expired_token: boolean
}

export type CreateInvitationBody = {
  readonly data?: globalThis.ReadonlyArray<{
    readonly attributes: {
      readonly email: string
      readonly role_id?: number
      readonly role?: 'owner' | 'administrator' | 'developer' | 'read-only' | 'no-access'
      readonly projects?: globalThis.ReadonlyArray<{ readonly ref: string }>
      readonly require_sso?: boolean
    }
  }>
  readonly emails?: globalThis.ReadonlyArray<string>
  readonly role_id?: number
  readonly role_scoped_projects?: globalThis.ReadonlyArray<string>
  readonly require_sso?: boolean
}

export type MfaStatusResponse_Output = { readonly enforced: boolean }

export type ChangeMFAEnforcementStateRequest = { readonly enforced: boolean }

export type PaymentsResponse_Output = {
  readonly defaultPaymentMethodId: string | null
  readonly data: globalThis.ReadonlyArray<{
    readonly id: string
    readonly card?: {
      readonly brand: string
      readonly exp_month: number
      readonly exp_year: number
      readonly last4: string
    }
    readonly created: number
    readonly type: string
    readonly is_default: boolean
    readonly has_address: boolean
    readonly shared_payment_token?: {
      readonly last4: string
      readonly expires_at: number | null
      readonly is_expired: boolean
    } | null
  }>
}

export type DetachPaymentMethodBody = { readonly card_id: string }

export type MarkDefaultPaymentMethodBody = { readonly payment_method_id: string }

export type SetupIntentResponse_Output = {
  readonly client_secret: string
  readonly pending_subscription_flow_enabled_for_creation: boolean
}

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | globalThis.ReadonlyArray<JsonValue>
  | { readonly [x: string]: JsonValue }

export type GetSubscriptionResponse = {
  readonly current_period_end: number
  readonly current_period_start: number
  readonly next_invoice_at: number
  readonly usage_billing_enabled: boolean
  readonly plan: {
    readonly id: 'free' | 'pro' | 'team' | 'enterprise' | 'platform'
    readonly name: string
  }
  readonly addons: globalThis.ReadonlyArray<{
    readonly name: string
    readonly supabase_prod_id: string
    readonly price: number
  }>
  readonly project_addons: globalThis.ReadonlyArray<{
    readonly addons: globalThis.ReadonlyArray<{
      readonly type:
        | 'custom_domain'
        | 'compute_instance'
        | 'pitr'
        | 'ipv4'
        | 'auth_mfa_phone'
        | 'auth_mfa_web_authn'
        | 'log_drain'
        | 'etl_pipeline'
      readonly variant: {
        readonly identifier:
          | 'ci_micro'
          | 'ci_small'
          | 'ci_medium'
          | 'ci_large'
          | 'ci_xlarge'
          | 'ci_2xlarge'
          | 'ci_4xlarge'
          | 'ci_8xlarge'
          | 'ci_12xlarge'
          | 'ci_16xlarge'
          | 'ci_24xlarge'
          | 'ci_24xlarge_optimized_cpu'
          | 'ci_24xlarge_optimized_memory'
          | 'ci_24xlarge_high_memory'
          | 'ci_48xlarge'
          | 'ci_48xlarge_optimized_cpu'
          | 'ci_48xlarge_optimized_memory'
          | 'ci_48xlarge_high_memory'
          | 'cd_default'
          | 'pitr_7'
          | 'pitr_14'
          | 'pitr_28'
          | 'ipv4_default'
          | 'auth_mfa_phone_default'
          | 'auth_mfa_web_authn_default'
          | 'log_drain_default'
          | 'etl_pipeline_default'
        readonly name: string
        readonly price_description: string
        readonly price_type: 'fixed' | 'usage'
        readonly price_interval: 'monthly' | 'hourly'
        readonly price: number
        readonly meta?: JsonValue
      }
    }>
    readonly name: string
    readonly ref: string
  }>
  readonly payment_method_type: string
  readonly billing_via_partner: boolean
  readonly billing_partner?: 'aws_marketplace' | 'vercel_marketplace'
  readonly customer_balance?: number
}

export type UpdateSubscriptionBody = {
  readonly payment_method?: string
  readonly tier: 'tier_free' | 'tier_pro' | 'tier_payg' | 'tier_team'
  readonly billing_name?: string
  readonly address?: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  }
  readonly tax_id?: { readonly type: string; readonly value: string; readonly country: string }
}

export type UpdateSubscriptionResponse_Output = {
  readonly pending_payment_intent_secret: string | null
}

export type PreviewSubscriptionChangeResponse_Output = {
  readonly slug: string
  readonly billed_via_partner: boolean
  readonly plan_change_type: 'upgrade' | 'downgrade' | 'none'
  readonly number_of_projects: number
  readonly breakdown: globalThis.ReadonlyArray<{
    readonly description: string
    readonly unit_price?: number
    readonly unit_price_desc?: string
    readonly quantity?: number
    readonly total_price: number
    readonly breakdown?: globalThis.ReadonlyArray<{
      readonly project_ref: string
      readonly project_name: string
      readonly project_status?:
        | 'INACTIVE'
        | 'ACTIVE_HEALTHY'
        | 'ACTIVE_UNHEALTHY'
        | 'COMING_UP'
        | 'UNKNOWN'
        | 'GOING_DOWN'
        | 'INIT_FAILED'
        | 'REMOVED'
        | 'RESTORING'
        | 'UPGRADING'
        | 'PAUSING'
        | 'RESTORE_FAILED'
        | 'RESTARTING'
        | 'PAUSE_FAILED'
        | 'RESIZING'
        | 'PROMOTING'
        | 'RIGHTSIZING'
      readonly project_db_instance_size?:
        | 'spark'
        | 'pico'
        | 'nano'
        | 'micro'
        | 'small'
        | 'medium'
        | 'large'
        | 'xlarge'
        | '2xlarge'
        | '4xlarge'
        | '8xlarge'
        | '12xlarge'
        | '16xlarge'
        | '24xlarge'
        | '24xlarge_optimized_memory'
        | '24xlarge_optimized_cpu'
        | '24xlarge_high_memory'
        | '48xlarge'
        | '48xlarge_optimized_memory'
        | '48xlarge_optimized_cpu'
        | '48xlarge_high_memory'
      readonly usage: number
      readonly amount?: number
    }>
  }>
  readonly active_projects: globalThis.ReadonlyArray<{
    readonly instance_size?:
      | 'spark'
      | 'pico'
      | 'nano'
      | 'micro'
      | 'small'
      | 'medium'
      | 'large'
      | 'xlarge'
      | '2xlarge'
      | '4xlarge'
      | '8xlarge'
      | '12xlarge'
      | '16xlarge'
      | '24xlarge'
      | '24xlarge_optimized_memory'
      | '24xlarge_optimized_cpu'
      | '24xlarge_high_memory'
      | '48xlarge'
      | '48xlarge_optimized_memory'
      | '48xlarge_optimized_cpu'
      | '48xlarge_high_memory'
    readonly name: string
    readonly ref: string
    readonly status:
      | 'INACTIVE'
      | 'ACTIVE_HEALTHY'
      | 'ACTIVE_UNHEALTHY'
      | 'COMING_UP'
      | 'UNKNOWN'
      | 'GOING_DOWN'
      | 'INIT_FAILED'
      | 'REMOVED'
      | 'RESTORING'
      | 'UPGRADING'
      | 'PAUSING'
      | 'RESTORE_FAILED'
      | 'RESTARTING'
      | 'PAUSE_FAILED'
      | 'RESIZING'
      | 'PROMOTING'
      | 'RIGHTSIZING'
  }>
  readonly pending_subscription_flow: true
  readonly monthly_invoice_tax_status: 'calculated' | 'not_applicable' | 'failed'
  readonly upfront_charge: {
    readonly total: number
    readonly taxable_amount: number
    readonly customer_balance: number
    readonly prorated_credit: number
    readonly tax: {
      readonly tax_amount: number
      readonly tax_rate_percentage: number
      readonly total_amount_excluding_tax: number
      readonly total_amount_including_tax: number
      readonly currency: string
    } | null
    readonly tax_status: 'calculated' | 'not_applicable' | 'failed'
  } | null
}

export type ConfirmSubscriptionChangeBody = { readonly payment_intent_id: string }

export type PlansResponse_Output = {
  readonly plans: globalThis.ReadonlyArray<{
    readonly id: 'free' | 'pro' | 'team' | 'enterprise' | 'platform'
    readonly name: string
    readonly price: number
    readonly change_type: 'upgrade' | 'downgrade' | 'none'
    readonly effective_at?: 'now' | 'end_of_billing_period' | 'none'
    readonly is_current: boolean
  }>
}

export type UpcomingInvoice_Output = {
  readonly subscription_id: string
  readonly amount_total: number
  readonly amount_projected?: number
  readonly customer_balance: number
  readonly currency: string
  readonly tax: {
    readonly tax_amount: number
    readonly tax_rate_percentage: number
    readonly total_amount_excluding_tax: number
    readonly total_amount_including_tax: number
    readonly currency: string
  } | null
  readonly tax_status: 'calculated' | 'not_applicable' | 'failed'
  readonly fixed_fees_billing_mode: 'in_advance' | 'in_arrears'
  readonly billing_cycle_start: string | string
  readonly billing_cycle_end: string | string
  readonly lines: globalThis.ReadonlyArray<{
    readonly period?: { readonly start: string | string; readonly end: string | string }
    readonly description: string
    readonly quantity: number | null
    readonly unit_price: number | null
    readonly unit_price_desc: string | null
    readonly amount: number
    readonly amount_before_discount: number
    readonly usage_metric?:
      | 'EGRESS'
      | 'CACHED_EGRESS'
      | 'DATABASE_SIZE'
      | 'STORAGE_SIZE'
      | 'MONTHLY_ACTIVE_USERS'
      | 'MONTHLY_ACTIVE_SSO_USERS'
      | 'FUNCTION_INVOCATIONS'
      | 'FUNCTION_CPU_MILLISECONDS'
      | 'STORAGE_IMAGES_TRANSFORMED'
      | 'REALTIME_MESSAGE_COUNT'
      | 'REALTIME_PEAK_CONNECTIONS'
      | 'DISK_SIZE_GB_HOURS_GP3'
      | 'DISK_SIZE_GB_HOURS_IO2'
      | 'AUTH_MFA_PHONE'
      | 'AUTH_MFA_WEB_AUTHN'
      | 'LOG_DRAIN_EVENTS'
      | 'MONTHLY_ACTIVE_THIRD_PARTY_USERS'
      | 'DISK_THROUGHPUT_GP3'
      | 'DISK_IOPS_GP3'
      | 'DISK_IOPS_IO2'
      | 'COMPUTE_HOURS_BRANCH'
      | 'COMPUTE_HOURS_XS'
      | 'COMPUTE_HOURS_SM'
      | 'COMPUTE_HOURS_MD'
      | 'COMPUTE_HOURS_L'
      | 'COMPUTE_HOURS_XL'
      | 'COMPUTE_HOURS_2XL'
      | 'COMPUTE_HOURS_4XL'
      | 'COMPUTE_HOURS_8XL'
      | 'COMPUTE_HOURS_12XL'
      | 'COMPUTE_HOURS_16XL'
      | 'COMPUTE_HOURS_24XL'
      | 'COMPUTE_HOURS_24XL_OPTIMIZED_CPU'
      | 'COMPUTE_HOURS_24XL_OPTIMIZED_MEMORY'
      | 'COMPUTE_HOURS_24XL_HIGH_MEMORY'
      | 'COMPUTE_HOURS_48XL'
      | 'COMPUTE_HOURS_48XL_OPTIMIZED_CPU'
      | 'COMPUTE_HOURS_48XL_OPTIMIZED_MEMORY'
      | 'COMPUTE_HOURS_48XL_HIGH_MEMORY'
      | 'CUSTOM_DOMAIN'
      | 'PITR_7'
      | 'PITR_14'
      | 'PITR_28'
      | 'IPV4'
      | 'LOG_DRAIN'
      | 'ETL_PIPELINE'
      | 'ETL_REPLICATED_DATA'
      | 'ETL_COPY_BACKFILL_DATA'
      | 'LOG_INGESTION'
      | 'LOG_QUERYING'
      | 'LOG_STORAGE'
      | 'ACTIVE_COMPUTE_HOURS'
    readonly item_name: string
    readonly usage_based: boolean
    readonly usage_original?: number
    readonly proration: boolean
    readonly breakdown?: globalThis.ReadonlyArray<{
      readonly project_ref: string
      readonly project_name: string
      readonly project_status?:
        | 'INACTIVE'
        | 'ACTIVE_HEALTHY'
        | 'ACTIVE_UNHEALTHY'
        | 'COMING_UP'
        | 'UNKNOWN'
        | 'GOING_DOWN'
        | 'INIT_FAILED'
        | 'REMOVED'
        | 'RESTORING'
        | 'UPGRADING'
        | 'PAUSING'
        | 'RESTORE_FAILED'
        | 'RESTARTING'
        | 'PAUSE_FAILED'
        | 'RESIZING'
        | 'PROMOTING'
        | 'RIGHTSIZING'
      readonly project_db_instance_size?:
        | 'spark'
        | 'pico'
        | 'nano'
        | 'micro'
        | 'small'
        | 'medium'
        | 'large'
        | 'xlarge'
        | '2xlarge'
        | '4xlarge'
        | '8xlarge'
        | '12xlarge'
        | '16xlarge'
        | '24xlarge'
        | '24xlarge_optimized_memory'
        | '24xlarge_optimized_cpu'
        | '24xlarge_high_memory'
        | '48xlarge'
        | '48xlarge_optimized_memory'
        | '48xlarge_optimized_cpu'
        | '48xlarge_high_memory'
      readonly usage: number
      readonly amount?: number
    }>
    readonly metadata?: { readonly is_branch?: boolean; readonly is_read_replica?: boolean }
  }>
  readonly upcomingInvoice: {
    readonly billing_cycle_start: string | string
    readonly billing_cycle_end: string | string
    readonly currency: string
    readonly subscription_id: string
    readonly fixed_fees_billing_mode: 'in_advance' | 'in_arrears'
    readonly currentCosts: {
      readonly actualInElapsedCycle: number
      readonly fixedFees: {
        readonly lineItems: globalThis.ReadonlyArray<{
          readonly category: 'fixed_fee'
          readonly name: string
          readonly description: string
          readonly pre_tax_amount: number
          readonly pre_tax_amount_before_discount: number
          readonly period: { readonly start: string | string; readonly end: string | string }
        }>
      }
      readonly usage: {
        readonly lineItems: globalThis.ReadonlyArray<
          | {
              readonly schema: 'compute'
              readonly name: string
              readonly type: 'compute' | 'branch' | 'replica'
              readonly usage_unit:
                | 'byte'
                | 'gigabyte'
                | 'count'
                | 'hour'
                | 'gbhr'
                | 'mbpshr'
                | 'iopshr'
              readonly pre_tax_amount: number
              readonly pre_tax_amount_before_discount: number
              readonly compute_credits_used: number | null
              readonly breakdown: globalThis.ReadonlyArray<{
                readonly project_ref: string
                readonly project_name: string
                readonly project_status?:
                  | 'INACTIVE'
                  | 'ACTIVE_HEALTHY'
                  | 'ACTIVE_UNHEALTHY'
                  | 'COMING_UP'
                  | 'UNKNOWN'
                  | 'GOING_DOWN'
                  | 'INIT_FAILED'
                  | 'REMOVED'
                  | 'RESTORING'
                  | 'UPGRADING'
                  | 'PAUSING'
                  | 'RESTORE_FAILED'
                  | 'RESTARTING'
                  | 'PAUSE_FAILED'
                  | 'RESIZING'
                  | 'PROMOTING'
                  | 'RIGHTSIZING'
                readonly project_db_instance_size?:
                  | 'spark'
                  | 'pico'
                  | 'nano'
                  | 'micro'
                  | 'small'
                  | 'medium'
                  | 'large'
                  | 'xlarge'
                  | '2xlarge'
                  | '4xlarge'
                  | '8xlarge'
                  | '12xlarge'
                  | '16xlarge'
                  | '24xlarge'
                  | '24xlarge_optimized_memory'
                  | '24xlarge_optimized_cpu'
                  | '24xlarge_high_memory'
                  | '48xlarge'
                  | '48xlarge_optimized_memory'
                  | '48xlarge_optimized_cpu'
                  | '48xlarge_high_memory'
                readonly total_usage: number
                readonly total_pre_tax_amount?: number
                readonly variants: globalThis.ReadonlyArray<{
                  readonly name: string
                  readonly unit_price_desc: string | null
                  readonly usage_metric:
                    | 'EGRESS'
                    | 'CACHED_EGRESS'
                    | 'DATABASE_SIZE'
                    | 'STORAGE_SIZE'
                    | 'MONTHLY_ACTIVE_USERS'
                    | 'MONTHLY_ACTIVE_SSO_USERS'
                    | 'FUNCTION_INVOCATIONS'
                    | 'FUNCTION_CPU_MILLISECONDS'
                    | 'STORAGE_IMAGES_TRANSFORMED'
                    | 'REALTIME_MESSAGE_COUNT'
                    | 'REALTIME_PEAK_CONNECTIONS'
                    | 'DISK_SIZE_GB_HOURS_GP3'
                    | 'DISK_SIZE_GB_HOURS_IO2'
                    | 'AUTH_MFA_PHONE'
                    | 'AUTH_MFA_WEB_AUTHN'
                    | 'LOG_DRAIN_EVENTS'
                    | 'MONTHLY_ACTIVE_THIRD_PARTY_USERS'
                    | 'DISK_THROUGHPUT_GP3'
                    | 'DISK_IOPS_GP3'
                    | 'DISK_IOPS_IO2'
                    | 'COMPUTE_HOURS_BRANCH'
                    | 'COMPUTE_HOURS_XS'
                    | 'COMPUTE_HOURS_SM'
                    | 'COMPUTE_HOURS_MD'
                    | 'COMPUTE_HOURS_L'
                    | 'COMPUTE_HOURS_XL'
                    | 'COMPUTE_HOURS_2XL'
                    | 'COMPUTE_HOURS_4XL'
                    | 'COMPUTE_HOURS_8XL'
                    | 'COMPUTE_HOURS_12XL'
                    | 'COMPUTE_HOURS_16XL'
                    | 'COMPUTE_HOURS_24XL'
                    | 'COMPUTE_HOURS_24XL_OPTIMIZED_CPU'
                    | 'COMPUTE_HOURS_24XL_OPTIMIZED_MEMORY'
                    | 'COMPUTE_HOURS_24XL_HIGH_MEMORY'
                    | 'COMPUTE_HOURS_48XL'
                    | 'COMPUTE_HOURS_48XL_OPTIMIZED_CPU'
                    | 'COMPUTE_HOURS_48XL_OPTIMIZED_MEMORY'
                    | 'COMPUTE_HOURS_48XL_HIGH_MEMORY'
                    | 'CUSTOM_DOMAIN'
                    | 'PITR_7'
                    | 'PITR_14'
                    | 'PITR_28'
                    | 'IPV4'
                    | 'LOG_DRAIN'
                    | 'ETL_PIPELINE'
                    | 'ETL_REPLICATED_DATA'
                    | 'ETL_COPY_BACKFILL_DATA'
                    | 'LOG_INGESTION'
                    | 'LOG_QUERYING'
                    | 'LOG_STORAGE'
                    | 'ACTIVE_COMPUTE_HOURS'
                  readonly usage: number
                  readonly pre_tax_amount: number
                  readonly pre_tax_amount_before_discount: number
                  readonly is_active_variant: boolean
                }>
              }>
              readonly period: { readonly start: string | string; readonly end: string | string }
            }
          | {
              readonly schema: 'generic'
              readonly name: string
              readonly description: string
              readonly quantity: number | null
              readonly unit_price: number | null
              readonly unit_price_desc: string | null
              readonly usage_metric?:
                | 'EGRESS'
                | 'CACHED_EGRESS'
                | 'DATABASE_SIZE'
                | 'STORAGE_SIZE'
                | 'MONTHLY_ACTIVE_USERS'
                | 'MONTHLY_ACTIVE_SSO_USERS'
                | 'FUNCTION_INVOCATIONS'
                | 'FUNCTION_CPU_MILLISECONDS'
                | 'STORAGE_IMAGES_TRANSFORMED'
                | 'REALTIME_MESSAGE_COUNT'
                | 'REALTIME_PEAK_CONNECTIONS'
                | 'DISK_SIZE_GB_HOURS_GP3'
                | 'DISK_SIZE_GB_HOURS_IO2'
                | 'AUTH_MFA_PHONE'
                | 'AUTH_MFA_WEB_AUTHN'
                | 'LOG_DRAIN_EVENTS'
                | 'MONTHLY_ACTIVE_THIRD_PARTY_USERS'
                | 'DISK_THROUGHPUT_GP3'
                | 'DISK_IOPS_GP3'
                | 'DISK_IOPS_IO2'
                | 'COMPUTE_HOURS_BRANCH'
                | 'COMPUTE_HOURS_XS'
                | 'COMPUTE_HOURS_SM'
                | 'COMPUTE_HOURS_MD'
                | 'COMPUTE_HOURS_L'
                | 'COMPUTE_HOURS_XL'
                | 'COMPUTE_HOURS_2XL'
                | 'COMPUTE_HOURS_4XL'
                | 'COMPUTE_HOURS_8XL'
                | 'COMPUTE_HOURS_12XL'
                | 'COMPUTE_HOURS_16XL'
                | 'COMPUTE_HOURS_24XL'
                | 'COMPUTE_HOURS_24XL_OPTIMIZED_CPU'
                | 'COMPUTE_HOURS_24XL_OPTIMIZED_MEMORY'
                | 'COMPUTE_HOURS_24XL_HIGH_MEMORY'
                | 'COMPUTE_HOURS_48XL'
                | 'COMPUTE_HOURS_48XL_OPTIMIZED_CPU'
                | 'COMPUTE_HOURS_48XL_OPTIMIZED_MEMORY'
                | 'COMPUTE_HOURS_48XL_HIGH_MEMORY'
                | 'CUSTOM_DOMAIN'
                | 'PITR_7'
                | 'PITR_14'
                | 'PITR_28'
                | 'IPV4'
                | 'LOG_DRAIN'
                | 'ETL_PIPELINE'
                | 'ETL_REPLICATED_DATA'
                | 'ETL_COPY_BACKFILL_DATA'
                | 'LOG_INGESTION'
                | 'LOG_QUERYING'
                | 'LOG_STORAGE'
                | 'ACTIVE_COMPUTE_HOURS'
              readonly usage_unit?:
                | 'byte'
                | 'gigabyte'
                | 'count'
                | 'hour'
                | 'gbhr'
                | 'mbpshr'
                | 'iopshr'
              readonly pre_tax_amount: number
              readonly pre_tax_amount_before_discount: number
              readonly breakdown: globalThis.ReadonlyArray<{
                readonly project_ref: string
                readonly project_name: string
                readonly project_status?:
                  | 'INACTIVE'
                  | 'ACTIVE_HEALTHY'
                  | 'ACTIVE_UNHEALTHY'
                  | 'COMING_UP'
                  | 'UNKNOWN'
                  | 'GOING_DOWN'
                  | 'INIT_FAILED'
                  | 'REMOVED'
                  | 'RESTORING'
                  | 'UPGRADING'
                  | 'PAUSING'
                  | 'RESTORE_FAILED'
                  | 'RESTARTING'
                  | 'PAUSE_FAILED'
                  | 'RESIZING'
                  | 'PROMOTING'
                  | 'RIGHTSIZING'
                readonly project_db_instance_size?:
                  | 'spark'
                  | 'pico'
                  | 'nano'
                  | 'micro'
                  | 'small'
                  | 'medium'
                  | 'large'
                  | 'xlarge'
                  | '2xlarge'
                  | '4xlarge'
                  | '8xlarge'
                  | '12xlarge'
                  | '16xlarge'
                  | '24xlarge'
                  | '24xlarge_optimized_memory'
                  | '24xlarge_optimized_cpu'
                  | '24xlarge_high_memory'
                  | '48xlarge'
                  | '48xlarge_optimized_memory'
                  | '48xlarge_optimized_cpu'
                  | '48xlarge_high_memory'
                readonly total_usage: number
                readonly total_pre_tax_amount?: number
                readonly variants: globalThis.ReadonlyArray<{
                  readonly name: string
                  readonly unit_price_desc: string | null
                  readonly usage_metric:
                    | 'EGRESS'
                    | 'CACHED_EGRESS'
                    | 'DATABASE_SIZE'
                    | 'STORAGE_SIZE'
                    | 'MONTHLY_ACTIVE_USERS'
                    | 'MONTHLY_ACTIVE_SSO_USERS'
                    | 'FUNCTION_INVOCATIONS'
                    | 'FUNCTION_CPU_MILLISECONDS'
                    | 'STORAGE_IMAGES_TRANSFORMED'
                    | 'REALTIME_MESSAGE_COUNT'
                    | 'REALTIME_PEAK_CONNECTIONS'
                    | 'DISK_SIZE_GB_HOURS_GP3'
                    | 'DISK_SIZE_GB_HOURS_IO2'
                    | 'AUTH_MFA_PHONE'
                    | 'AUTH_MFA_WEB_AUTHN'
                    | 'LOG_DRAIN_EVENTS'
                    | 'MONTHLY_ACTIVE_THIRD_PARTY_USERS'
                    | 'DISK_THROUGHPUT_GP3'
                    | 'DISK_IOPS_GP3'
                    | 'DISK_IOPS_IO2'
                    | 'COMPUTE_HOURS_BRANCH'
                    | 'COMPUTE_HOURS_XS'
                    | 'COMPUTE_HOURS_SM'
                    | 'COMPUTE_HOURS_MD'
                    | 'COMPUTE_HOURS_L'
                    | 'COMPUTE_HOURS_XL'
                    | 'COMPUTE_HOURS_2XL'
                    | 'COMPUTE_HOURS_4XL'
                    | 'COMPUTE_HOURS_8XL'
                    | 'COMPUTE_HOURS_12XL'
                    | 'COMPUTE_HOURS_16XL'
                    | 'COMPUTE_HOURS_24XL'
                    | 'COMPUTE_HOURS_24XL_OPTIMIZED_CPU'
                    | 'COMPUTE_HOURS_24XL_OPTIMIZED_MEMORY'
                    | 'COMPUTE_HOURS_24XL_HIGH_MEMORY'
                    | 'COMPUTE_HOURS_48XL'
                    | 'COMPUTE_HOURS_48XL_OPTIMIZED_CPU'
                    | 'COMPUTE_HOURS_48XL_OPTIMIZED_MEMORY'
                    | 'COMPUTE_HOURS_48XL_HIGH_MEMORY'
                    | 'CUSTOM_DOMAIN'
                    | 'PITR_7'
                    | 'PITR_14'
                    | 'PITR_28'
                    | 'IPV4'
                    | 'LOG_DRAIN'
                    | 'ETL_PIPELINE'
                    | 'ETL_REPLICATED_DATA'
                    | 'ETL_COPY_BACKFILL_DATA'
                    | 'LOG_INGESTION'
                    | 'LOG_QUERYING'
                    | 'LOG_STORAGE'
                    | 'ACTIVE_COMPUTE_HOURS'
                  readonly usage: number
                  readonly pre_tax_amount: number
                  readonly pre_tax_amount_before_discount: number
                  readonly is_active_variant: boolean
                }>
              }>
              readonly period: { readonly start: string | string; readonly end: string | string }
            }
        >
      }
    }
    readonly projectedCosts: {
      readonly projectedInRemainingCycle: number
      readonly usage: {
        readonly lineItems: globalThis.ReadonlyArray<
          | {
              readonly schema: 'compute'
              readonly name: string
              readonly type: 'compute' | 'branch' | 'replica'
              readonly usage_unit:
                | 'byte'
                | 'gigabyte'
                | 'count'
                | 'hour'
                | 'gbhr'
                | 'mbpshr'
                | 'iopshr'
              readonly pre_tax_amount: number
              readonly pre_tax_amount_before_discount: number
              readonly compute_credits_used: number | null
              readonly breakdown: globalThis.ReadonlyArray<{
                readonly project_ref: string
                readonly project_name: string
                readonly project_status?:
                  | 'INACTIVE'
                  | 'ACTIVE_HEALTHY'
                  | 'ACTIVE_UNHEALTHY'
                  | 'COMING_UP'
                  | 'UNKNOWN'
                  | 'GOING_DOWN'
                  | 'INIT_FAILED'
                  | 'REMOVED'
                  | 'RESTORING'
                  | 'UPGRADING'
                  | 'PAUSING'
                  | 'RESTORE_FAILED'
                  | 'RESTARTING'
                  | 'PAUSE_FAILED'
                  | 'RESIZING'
                  | 'PROMOTING'
                  | 'RIGHTSIZING'
                readonly project_db_instance_size?:
                  | 'spark'
                  | 'pico'
                  | 'nano'
                  | 'micro'
                  | 'small'
                  | 'medium'
                  | 'large'
                  | 'xlarge'
                  | '2xlarge'
                  | '4xlarge'
                  | '8xlarge'
                  | '12xlarge'
                  | '16xlarge'
                  | '24xlarge'
                  | '24xlarge_optimized_memory'
                  | '24xlarge_optimized_cpu'
                  | '24xlarge_high_memory'
                  | '48xlarge'
                  | '48xlarge_optimized_memory'
                  | '48xlarge_optimized_cpu'
                  | '48xlarge_high_memory'
                readonly total_usage: number
                readonly total_pre_tax_amount?: number
                readonly variants: globalThis.ReadonlyArray<{
                  readonly name: string
                  readonly unit_price_desc: string | null
                  readonly usage_metric:
                    | 'EGRESS'
                    | 'CACHED_EGRESS'
                    | 'DATABASE_SIZE'
                    | 'STORAGE_SIZE'
                    | 'MONTHLY_ACTIVE_USERS'
                    | 'MONTHLY_ACTIVE_SSO_USERS'
                    | 'FUNCTION_INVOCATIONS'
                    | 'FUNCTION_CPU_MILLISECONDS'
                    | 'STORAGE_IMAGES_TRANSFORMED'
                    | 'REALTIME_MESSAGE_COUNT'
                    | 'REALTIME_PEAK_CONNECTIONS'
                    | 'DISK_SIZE_GB_HOURS_GP3'
                    | 'DISK_SIZE_GB_HOURS_IO2'
                    | 'AUTH_MFA_PHONE'
                    | 'AUTH_MFA_WEB_AUTHN'
                    | 'LOG_DRAIN_EVENTS'
                    | 'MONTHLY_ACTIVE_THIRD_PARTY_USERS'
                    | 'DISK_THROUGHPUT_GP3'
                    | 'DISK_IOPS_GP3'
                    | 'DISK_IOPS_IO2'
                    | 'COMPUTE_HOURS_BRANCH'
                    | 'COMPUTE_HOURS_XS'
                    | 'COMPUTE_HOURS_SM'
                    | 'COMPUTE_HOURS_MD'
                    | 'COMPUTE_HOURS_L'
                    | 'COMPUTE_HOURS_XL'
                    | 'COMPUTE_HOURS_2XL'
                    | 'COMPUTE_HOURS_4XL'
                    | 'COMPUTE_HOURS_8XL'
                    | 'COMPUTE_HOURS_12XL'
                    | 'COMPUTE_HOURS_16XL'
                    | 'COMPUTE_HOURS_24XL'
                    | 'COMPUTE_HOURS_24XL_OPTIMIZED_CPU'
                    | 'COMPUTE_HOURS_24XL_OPTIMIZED_MEMORY'
                    | 'COMPUTE_HOURS_24XL_HIGH_MEMORY'
                    | 'COMPUTE_HOURS_48XL'
                    | 'COMPUTE_HOURS_48XL_OPTIMIZED_CPU'
                    | 'COMPUTE_HOURS_48XL_OPTIMIZED_MEMORY'
                    | 'COMPUTE_HOURS_48XL_HIGH_MEMORY'
                    | 'CUSTOM_DOMAIN'
                    | 'PITR_7'
                    | 'PITR_14'
                    | 'PITR_28'
                    | 'IPV4'
                    | 'LOG_DRAIN'
                    | 'ETL_PIPELINE'
                    | 'ETL_REPLICATED_DATA'
                    | 'ETL_COPY_BACKFILL_DATA'
                    | 'LOG_INGESTION'
                    | 'LOG_QUERYING'
                    | 'LOG_STORAGE'
                    | 'ACTIVE_COMPUTE_HOURS'
                  readonly usage: number
                  readonly pre_tax_amount: number
                  readonly pre_tax_amount_before_discount: number
                  readonly is_active_variant: boolean
                }>
              }>
              readonly period: { readonly start: string | string; readonly end: string | string }
            }
          | {
              readonly schema: 'generic'
              readonly name: string
              readonly description: string
              readonly quantity: number | null
              readonly unit_price: number | null
              readonly unit_price_desc: string | null
              readonly usage_metric?:
                | 'EGRESS'
                | 'CACHED_EGRESS'
                | 'DATABASE_SIZE'
                | 'STORAGE_SIZE'
                | 'MONTHLY_ACTIVE_USERS'
                | 'MONTHLY_ACTIVE_SSO_USERS'
                | 'FUNCTION_INVOCATIONS'
                | 'FUNCTION_CPU_MILLISECONDS'
                | 'STORAGE_IMAGES_TRANSFORMED'
                | 'REALTIME_MESSAGE_COUNT'
                | 'REALTIME_PEAK_CONNECTIONS'
                | 'DISK_SIZE_GB_HOURS_GP3'
                | 'DISK_SIZE_GB_HOURS_IO2'
                | 'AUTH_MFA_PHONE'
                | 'AUTH_MFA_WEB_AUTHN'
                | 'LOG_DRAIN_EVENTS'
                | 'MONTHLY_ACTIVE_THIRD_PARTY_USERS'
                | 'DISK_THROUGHPUT_GP3'
                | 'DISK_IOPS_GP3'
                | 'DISK_IOPS_IO2'
                | 'COMPUTE_HOURS_BRANCH'
                | 'COMPUTE_HOURS_XS'
                | 'COMPUTE_HOURS_SM'
                | 'COMPUTE_HOURS_MD'
                | 'COMPUTE_HOURS_L'
                | 'COMPUTE_HOURS_XL'
                | 'COMPUTE_HOURS_2XL'
                | 'COMPUTE_HOURS_4XL'
                | 'COMPUTE_HOURS_8XL'
                | 'COMPUTE_HOURS_12XL'
                | 'COMPUTE_HOURS_16XL'
                | 'COMPUTE_HOURS_24XL'
                | 'COMPUTE_HOURS_24XL_OPTIMIZED_CPU'
                | 'COMPUTE_HOURS_24XL_OPTIMIZED_MEMORY'
                | 'COMPUTE_HOURS_24XL_HIGH_MEMORY'
                | 'COMPUTE_HOURS_48XL'
                | 'COMPUTE_HOURS_48XL_OPTIMIZED_CPU'
                | 'COMPUTE_HOURS_48XL_OPTIMIZED_MEMORY'
                | 'COMPUTE_HOURS_48XL_HIGH_MEMORY'
                | 'CUSTOM_DOMAIN'
                | 'PITR_7'
                | 'PITR_14'
                | 'PITR_28'
                | 'IPV4'
                | 'LOG_DRAIN'
                | 'ETL_PIPELINE'
                | 'ETL_REPLICATED_DATA'
                | 'ETL_COPY_BACKFILL_DATA'
                | 'LOG_INGESTION'
                | 'LOG_QUERYING'
                | 'LOG_STORAGE'
                | 'ACTIVE_COMPUTE_HOURS'
              readonly usage_unit?:
                | 'byte'
                | 'gigabyte'
                | 'count'
                | 'hour'
                | 'gbhr'
                | 'mbpshr'
                | 'iopshr'
              readonly pre_tax_amount: number
              readonly pre_tax_amount_before_discount: number
              readonly breakdown: globalThis.ReadonlyArray<{
                readonly project_ref: string
                readonly project_name: string
                readonly project_status?:
                  | 'INACTIVE'
                  | 'ACTIVE_HEALTHY'
                  | 'ACTIVE_UNHEALTHY'
                  | 'COMING_UP'
                  | 'UNKNOWN'
                  | 'GOING_DOWN'
                  | 'INIT_FAILED'
                  | 'REMOVED'
                  | 'RESTORING'
                  | 'UPGRADING'
                  | 'PAUSING'
                  | 'RESTORE_FAILED'
                  | 'RESTARTING'
                  | 'PAUSE_FAILED'
                  | 'RESIZING'
                  | 'PROMOTING'
                  | 'RIGHTSIZING'
                readonly project_db_instance_size?:
                  | 'spark'
                  | 'pico'
                  | 'nano'
                  | 'micro'
                  | 'small'
                  | 'medium'
                  | 'large'
                  | 'xlarge'
                  | '2xlarge'
                  | '4xlarge'
                  | '8xlarge'
                  | '12xlarge'
                  | '16xlarge'
                  | '24xlarge'
                  | '24xlarge_optimized_memory'
                  | '24xlarge_optimized_cpu'
                  | '24xlarge_high_memory'
                  | '48xlarge'
                  | '48xlarge_optimized_memory'
                  | '48xlarge_optimized_cpu'
                  | '48xlarge_high_memory'
                readonly total_usage: number
                readonly total_pre_tax_amount?: number
                readonly variants: globalThis.ReadonlyArray<{
                  readonly name: string
                  readonly unit_price_desc: string | null
                  readonly usage_metric:
                    | 'EGRESS'
                    | 'CACHED_EGRESS'
                    | 'DATABASE_SIZE'
                    | 'STORAGE_SIZE'
                    | 'MONTHLY_ACTIVE_USERS'
                    | 'MONTHLY_ACTIVE_SSO_USERS'
                    | 'FUNCTION_INVOCATIONS'
                    | 'FUNCTION_CPU_MILLISECONDS'
                    | 'STORAGE_IMAGES_TRANSFORMED'
                    | 'REALTIME_MESSAGE_COUNT'
                    | 'REALTIME_PEAK_CONNECTIONS'
                    | 'DISK_SIZE_GB_HOURS_GP3'
                    | 'DISK_SIZE_GB_HOURS_IO2'
                    | 'AUTH_MFA_PHONE'
                    | 'AUTH_MFA_WEB_AUTHN'
                    | 'LOG_DRAIN_EVENTS'
                    | 'MONTHLY_ACTIVE_THIRD_PARTY_USERS'
                    | 'DISK_THROUGHPUT_GP3'
                    | 'DISK_IOPS_GP3'
                    | 'DISK_IOPS_IO2'
                    | 'COMPUTE_HOURS_BRANCH'
                    | 'COMPUTE_HOURS_XS'
                    | 'COMPUTE_HOURS_SM'
                    | 'COMPUTE_HOURS_MD'
                    | 'COMPUTE_HOURS_L'
                    | 'COMPUTE_HOURS_XL'
                    | 'COMPUTE_HOURS_2XL'
                    | 'COMPUTE_HOURS_4XL'
                    | 'COMPUTE_HOURS_8XL'
                    | 'COMPUTE_HOURS_12XL'
                    | 'COMPUTE_HOURS_16XL'
                    | 'COMPUTE_HOURS_24XL'
                    | 'COMPUTE_HOURS_24XL_OPTIMIZED_CPU'
                    | 'COMPUTE_HOURS_24XL_OPTIMIZED_MEMORY'
                    | 'COMPUTE_HOURS_24XL_HIGH_MEMORY'
                    | 'COMPUTE_HOURS_48XL'
                    | 'COMPUTE_HOURS_48XL_OPTIMIZED_CPU'
                    | 'COMPUTE_HOURS_48XL_OPTIMIZED_MEMORY'
                    | 'COMPUTE_HOURS_48XL_HIGH_MEMORY'
                    | 'CUSTOM_DOMAIN'
                    | 'PITR_7'
                    | 'PITR_14'
                    | 'PITR_28'
                    | 'IPV4'
                    | 'LOG_DRAIN'
                    | 'ETL_PIPELINE'
                    | 'ETL_REPLICATED_DATA'
                    | 'ETL_COPY_BACKFILL_DATA'
                    | 'LOG_INGESTION'
                    | 'LOG_QUERYING'
                    | 'LOG_STORAGE'
                    | 'ACTIVE_COMPUTE_HOURS'
                  readonly usage: number
                  readonly pre_tax_amount: number
                  readonly pre_tax_amount_before_discount: number
                  readonly is_active_variant: boolean
                }>
              }>
              readonly period: { readonly start: string | string; readonly end: string | string }
            }
        >
      }
    }
    readonly prepaidCredits:
      | {
          readonly kind: 'with_forecast'
          readonly currentBalance: number
          readonly expectedWithdrawnAtEndOfCycle: number
          readonly expectedBalanceAtEndOfCycle: number
          readonly actualWithdrawnInElapsedCycle: number
          readonly projectedWithdrawnInRemainingCycle: number
        }
      | { readonly kind: 'without_forecast'; readonly actualWithdrawnInElapsedCycle: number }
    readonly total: {
      readonly gross: { readonly expectedAtEndOfCycle: number }
      readonly net: { readonly expectedAtEndOfCycle: number }
    }
    readonly minimum_fee: {
      readonly prorated: boolean
      readonly expectedAtEndOfCycle: number
      readonly floorPrice: number | null
    }
    readonly taxes: {
      readonly status: 'calculated' | 'not_applicable' | 'failed'
      readonly percentage: number
      readonly expectedAtEndOfCycle: number
    }
    readonly appliedCustomerBalance: number
  } | null
}

export type Invoice_Output = {
  readonly id: string
  readonly invoice_pdf: string | null
  readonly subscription: string | null
  readonly subtotal: number
  readonly amount_due: number
  readonly number: string
  readonly period_end: number
  readonly status: string
  readonly payment_attempted: boolean
  readonly payment_is_processing: boolean
  readonly prepaid_credits_applied_cents: number
  readonly amount_refunded_cents: number
  readonly credit_notes_applied_cents: number
  readonly total_cents: number
  readonly payment_details: {
    readonly type: 'card'
    readonly card: {
      readonly brand: string
      readonly last4: string
      readonly exp_month: number
      readonly exp_year: number
      readonly funding: string
      readonly country: string | null
      readonly fingerprint: string | null
    }
  } | null
}

export type InvoicePaymentLinkResponse_Output = { readonly redirectUrl: string }

export type InvoiceReceiptResponse_Output = { readonly receipt_pdf: string }

export type CreditsTopUpRequest = {
  readonly amount: number
  readonly payment_method_id: string
  readonly hcaptcha_token?: string
  readonly billing_name?: string
  readonly address?: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  }
  readonly tax_id?: { readonly type: string; readonly value: string; readonly country: string }
}

export type CreditsTopUpResponse_Output = {
  readonly status:
    | 'canceled'
    | 'processing'
    | 'requires_action'
    | 'requires_capture'
    | 'requires_confirmation'
    | 'requires_payment_method'
    | 'succeeded'
  readonly payment_intent_secret?: string
}

export type PreviewCreditTopUpRequest = {
  readonly amount: number
  readonly address?: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  }
  readonly tax_id?: { readonly type: string; readonly value: string; readonly country: string }
}

export type PreviewCreditTopUpResponse_Output = {
  readonly amount: number
  readonly tax: {
    readonly tax_amount: number
    readonly tax_rate_percentage: number
    readonly total_amount_excluding_tax: number
    readonly total_amount_including_tax: number
    readonly currency: string
  } | null
  readonly tax_status: 'calculated' | 'not_applicable' | 'failed'
  readonly total: number
  readonly currency: string
}

export type CreditRedemptionRequest = { readonly code: string }

export type CreditRedemptionResponse_Output = {
  readonly already_redeemed_partner_credits: number
  readonly amount_cents: number
  readonly credits_expire_at: string | string | null
}

export type CreditBalanceResponse_Output = {
  readonly total_balance_cents: number
  readonly billing_via_partner: boolean
}

export type GetCreditBurndownResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly day: string | string
    readonly amount_cents: number
    readonly ending_balance_cents: number
    readonly breakdown: globalThis.ReadonlyArray<{
      readonly item: string
      readonly amount_cents: number
    }>
  }>
}

export type RequestUpgradeBody = {
  readonly requested_plan: 'Pro' | 'Team' | 'Enterprise'
  readonly note?: string
}

export type RequestUpgradeResponse_Output = { readonly message: string }

export type LinkClazarBuyerBody = { readonly buyer_id: string }

export type GetCloudMarketplaceRedirectUrlResponse_Output = { readonly url: string }

export type ListPlatformAppInstallationsResponse_Output = {
  readonly installations: globalThis.ReadonlyArray<{
    readonly id: string
    readonly app_id: string
    readonly organization_slug: string
    readonly installed_by: string
    readonly created_at: string
    readonly updated_at: string
  }>
}

export type GetPlatformAppInstallationResponse_Output = {
  readonly id: string
  readonly app_id: string
  readonly organization_slug: string
  readonly installed_by: string
  readonly permissions: globalThis.ReadonlyArray<string>
  readonly created_at: string
  readonly updated_at: string
}

export type InstallPlatformAppBody = { readonly app_id: string }

export type InstallPlatformAppResponse_Output = {
  readonly id: string
  readonly app_id: string
  readonly organization_slug: string
  readonly installed_by: string
  readonly created_at: string
  readonly updated_at: string
}

export type UpdatePlatformAppInstallationResponse_Output = {
  readonly id: string
  readonly app_id: string
  readonly organization_slug: string
  readonly installed_by: string
  readonly permissions: globalThis.ReadonlyArray<string>
  readonly created_at: string
  readonly updated_at: string
}

export type ListPlatformAppSigningKeysResponse_Output = {
  readonly keys: globalThis.ReadonlyArray<{
    readonly id: string
    readonly app_id: string
    readonly fingerprint: string
    readonly created_at: string
    readonly created_by: string
    readonly last_used_at: string | null
  }>
}

export type CreatePlatformAppSigningKeyResponse_Output = {
  readonly id: string
  readonly fingerprint: string
  readonly created_at: string
  readonly created_by: string
  readonly private_key: string
}

export type ListPlatformAppsResponse_Output = {
  readonly apps: globalThis.ReadonlyArray<{
    readonly id: string
    readonly name: string
    readonly description: string | null
    readonly created_by: string
    readonly created_at: string
    readonly updated_at: string
  }>
}

export type GetPlatformAppResponse_Output = {
  readonly id: string
  readonly name: string
  readonly description: string | null
  readonly permissions: globalThis.ReadonlyArray<string>
  readonly created_by: string
  readonly created_at: string
  readonly updated_at: string
}

export type CreatePlatformAppBody = {
  readonly name: string
  readonly description?: string
  readonly permissions: globalThis.ReadonlyArray<
    | 'organizations_read'
    | 'organizations_create'
    | 'projects_read'
    | 'snippets_read'
    | 'organization_admin_read'
    | 'organization_admin_write'
    | 'audit_logs_read'
    | 'billing_read'
    | 'billing_write'
    | 'organization_config_read'
    | 'organization_config_write'
    | 'members_read'
    | 'members_write'
    | 'organization_projects_read'
    | 'organization_projects_create'
    | 'platform_webhooks_organization_read'
    | 'platform_webhooks_organization_write'
    | 'project_admin_read'
    | 'project_admin_write'
    | 'action_runs_read'
    | 'action_runs_write'
    | 'advisors_read'
    | 'analytics_config_read'
    | 'analytics_config_write'
    | 'analytics_logs_read'
    | 'analytics_usage_read'
    | 'api_gateway_keys_read'
    | 'api_gateway_keys_secret_read'
    | 'api_gateway_keys_write'
    | 'auth_config_read'
    | 'auth_config_write'
    | 'auth_hooks_read'
    | 'auth_hooks_write'
    | 'auth_signing_keys_read'
    | 'auth_signing_keys_write'
    | 'auth_users_read'
    | 'auth_users_write'
    | 'backups_read'
    | 'backups_write'
    | 'branching_development_create'
    | 'branching_development_delete'
    | 'branching_development_read'
    | 'branching_development_write'
    | 'branching_production_create'
    | 'branching_production_delete'
    | 'branching_production_read'
    | 'branching_production_write'
    | 'custom_domain_read'
    | 'custom_domain_write'
    | 'data_api_config_read'
    | 'data_api_config_secret_read'
    | 'data_api_config_write'
    | 'database_read'
    | 'database_write'
    | 'database_config_read'
    | 'database_config_write'
    | 'database_jit_read'
    | 'database_jit_write'
    | 'database_network_bans_read'
    | 'database_network_bans_write'
    | 'database_network_restrictions_read'
    | 'database_network_restrictions_write'
    | 'database_migrations_read'
    | 'database_migrations_write'
    | 'database_pooling_config_read'
    | 'database_pooling_config_write'
    | 'database_readonly_config_read'
    | 'database_readonly_config_write'
    | 'database_ssl_config_read'
    | 'database_ssl_config_write'
    | 'database_webhooks_config_read'
    | 'database_webhooks_config_write'
    | 'edge_functions_read'
    | 'edge_functions_write'
    | 'edge_functions_secrets_read'
    | 'edge_functions_secrets_write'
    | 'infra_add_ons_read'
    | 'infra_add_ons_write'
    | 'infra_disk_config_read'
    | 'infra_disk_config_write'
    | 'project_operations_write'
    | 'infra_read_replicas_read'
    | 'infra_read_replicas_write'
    | 'project_snippets_read'
    | 'project_snippets_write'
    | 'realtime_config_read'
    | 'realtime_config_write'
    | 'storage_read'
    | 'storage_write'
    | 'storage_config_read'
    | 'storage_config_write'
    | 'vanity_subdomain_read'
    | 'vanity_subdomain_write'
    | 'platform_webhooks_projects_read'
    | 'platform_webhooks_projects_write'
    | 'workers_read'
    | 'workers_write'
    | 'project_notebooks_read'
    | 'project_notebooks_write'
    | 'environment_variables_read'
    | 'environment_variables_write'
    | 'environment_secrets_read'
    | 'environment_secrets_write'
  >
}

export type CreatePlatformAppResponse_Output = {
  readonly id: string
  readonly name: string
  readonly description: string | null
  readonly permissions: globalThis.ReadonlyArray<string>
  readonly created_by: string
  readonly created_at: string
  readonly updated_at: string
}

export type UpdatePlatformAppBody = {
  readonly name: string
  readonly description?: string
  readonly permissions: globalThis.ReadonlyArray<
    | 'organizations_read'
    | 'organizations_create'
    | 'projects_read'
    | 'snippets_read'
    | 'organization_admin_read'
    | 'organization_admin_write'
    | 'audit_logs_read'
    | 'billing_read'
    | 'billing_write'
    | 'organization_config_read'
    | 'organization_config_write'
    | 'members_read'
    | 'members_write'
    | 'organization_projects_read'
    | 'organization_projects_create'
    | 'platform_webhooks_organization_read'
    | 'platform_webhooks_organization_write'
    | 'project_admin_read'
    | 'project_admin_write'
    | 'action_runs_read'
    | 'action_runs_write'
    | 'advisors_read'
    | 'analytics_config_read'
    | 'analytics_config_write'
    | 'analytics_logs_read'
    | 'analytics_usage_read'
    | 'api_gateway_keys_read'
    | 'api_gateway_keys_secret_read'
    | 'api_gateway_keys_write'
    | 'auth_config_read'
    | 'auth_config_write'
    | 'auth_hooks_read'
    | 'auth_hooks_write'
    | 'auth_signing_keys_read'
    | 'auth_signing_keys_write'
    | 'auth_users_read'
    | 'auth_users_write'
    | 'backups_read'
    | 'backups_write'
    | 'branching_development_create'
    | 'branching_development_delete'
    | 'branching_development_read'
    | 'branching_development_write'
    | 'branching_production_create'
    | 'branching_production_delete'
    | 'branching_production_read'
    | 'branching_production_write'
    | 'custom_domain_read'
    | 'custom_domain_write'
    | 'data_api_config_read'
    | 'data_api_config_secret_read'
    | 'data_api_config_write'
    | 'database_read'
    | 'database_write'
    | 'database_config_read'
    | 'database_config_write'
    | 'database_jit_read'
    | 'database_jit_write'
    | 'database_network_bans_read'
    | 'database_network_bans_write'
    | 'database_network_restrictions_read'
    | 'database_network_restrictions_write'
    | 'database_migrations_read'
    | 'database_migrations_write'
    | 'database_pooling_config_read'
    | 'database_pooling_config_write'
    | 'database_readonly_config_read'
    | 'database_readonly_config_write'
    | 'database_ssl_config_read'
    | 'database_ssl_config_write'
    | 'database_webhooks_config_read'
    | 'database_webhooks_config_write'
    | 'edge_functions_read'
    | 'edge_functions_write'
    | 'edge_functions_secrets_read'
    | 'edge_functions_secrets_write'
    | 'infra_add_ons_read'
    | 'infra_add_ons_write'
    | 'infra_disk_config_read'
    | 'infra_disk_config_write'
    | 'project_operations_write'
    | 'infra_read_replicas_read'
    | 'infra_read_replicas_write'
    | 'project_snippets_read'
    | 'project_snippets_write'
    | 'realtime_config_read'
    | 'realtime_config_write'
    | 'storage_read'
    | 'storage_write'
    | 'storage_config_read'
    | 'storage_config_write'
    | 'vanity_subdomain_read'
    | 'vanity_subdomain_write'
    | 'platform_webhooks_projects_read'
    | 'platform_webhooks_projects_write'
    | 'workers_read'
    | 'workers_write'
    | 'project_notebooks_read'
    | 'project_notebooks_write'
    | 'environment_variables_read'
    | 'environment_variables_write'
    | 'environment_secrets_read'
    | 'environment_secrets_write'
  >
}

export type PostgresColumnPrivileges = {
  readonly column_id: string
  readonly relation_schema: string
  readonly relation_name: string
  readonly column_name: string
  readonly privileges: globalThis.ReadonlyArray<{
    readonly grantor: string
    readonly grantee: string
    readonly privilege_type: 'ALL' | 'SELECT' | 'INSERT' | 'UPDATE' | 'REFERENCES'
    readonly is_grantable: boolean
  }>
}

export type PostgresExtension_Output = {
  readonly name: string
  readonly schema: string | null
  readonly default_version: string
  readonly installed_version: string | null
  readonly comment: string | null
}

export type PostgresForeignTable = {
  readonly id: number
  readonly schema: string
  readonly name: string
  readonly comment: string | null
  readonly columns?: globalThis.ReadonlyArray<{
    readonly table_id: number
    readonly schema: string
    readonly table: string
    readonly id: string
    readonly ordinal_position: number
    readonly name: string
    readonly default_value: string | number | null
    readonly data_type: string
    readonly format: string
    readonly is_identity: boolean
    readonly identity_generation: 'BY DEFAULT' | 'ALWAYS' | null
    readonly is_generated: boolean
    readonly is_nullable: boolean
    readonly is_updatable: boolean
    readonly is_unique: boolean
    readonly enums: globalThis.ReadonlyArray<string>
    readonly check: string | null
    readonly comment: string | null
  }>
}

export type PostgresMaterializedView = {
  readonly id: number
  readonly schema: string
  readonly name: string
  readonly is_populated: boolean
  readonly comment: string | null
  readonly columns?: globalThis.ReadonlyArray<{
    readonly table_id: number
    readonly schema: string
    readonly table: string
    readonly id: string
    readonly ordinal_position: number
    readonly name: string
    readonly default_value: string | number | null
    readonly data_type: string
    readonly format: string
    readonly is_identity: boolean
    readonly identity_generation: 'BY DEFAULT' | 'ALWAYS' | null
    readonly is_generated: boolean
    readonly is_nullable: boolean
    readonly is_updatable: boolean
    readonly is_unique: boolean
    readonly enums: globalThis.ReadonlyArray<string>
    readonly check: string | null
    readonly comment: string | null
  }>
}

export type PostgresPolicy = {
  readonly id: number
  readonly schema: string
  readonly table: string
  readonly table_id: number
  readonly name: string
  readonly action: 'PERMISSIVE' | 'RESTRICTIVE'
  readonly roles: globalThis.ReadonlyArray<string>
  readonly command: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'ALL'
  readonly definition: string | null
  readonly check: string | null
}

export type PostgresPublication = {
  readonly id: number
  readonly name: string
  readonly owner: string
  readonly publish_insert: boolean
  readonly publish_update: boolean
  readonly publish_delete: boolean
  readonly publish_truncate: boolean
  readonly tables: globalThis.ReadonlyArray<{
    readonly id: number
    readonly name: string
    readonly schema: string
  }> | null
}

export type RunQueryBody = {
  readonly query: string
  readonly parameters?: globalThis.ReadonlyArray<unknown>
  readonly disable_statement_timeout?: boolean
}

export type PostgresTable = {
  readonly id: number
  readonly schema: string
  readonly name: string
  readonly rls_enabled: boolean
  readonly rls_forced: boolean
  readonly replica_identity: 'DEFAULT' | 'INDEX' | 'FULL' | 'NOTHING'
  readonly bytes: number
  readonly size: string
  readonly live_rows_estimate: number
  readonly dead_rows_estimate: number
  readonly comment: string | null
  readonly columns?: globalThis.ReadonlyArray<{
    readonly table_id: number
    readonly schema: string
    readonly table: string
    readonly id: string
    readonly ordinal_position: number
    readonly name: string
    readonly default_value: string | number | null
    readonly data_type: string
    readonly format: string
    readonly is_identity: boolean
    readonly identity_generation: 'BY DEFAULT' | 'ALWAYS' | null
    readonly is_generated: boolean
    readonly is_nullable: boolean
    readonly is_updatable: boolean
    readonly is_unique: boolean
    readonly enums: globalThis.ReadonlyArray<string>
    readonly check: string | null
    readonly comment: string | null
  }>
  readonly primary_keys: globalThis.ReadonlyArray<{
    readonly schema: string
    readonly table_name: string
    readonly name: string
    readonly table_id: number
  }>
  readonly relationships: globalThis.ReadonlyArray<{
    readonly id: number
    readonly constraint_name: string
    readonly source_schema: string
    readonly source_table_name: string
    readonly source_column_name: string
    readonly target_table_schema: string
    readonly target_table_name: string
    readonly target_column_name: string
  }>
}

export type PostgresTrigger = {
  readonly id: number
  readonly table_id: number
  readonly enabled_mode: 'ORIGIN' | 'REPLICA' | 'ALWAYS' | 'DISABLED'
  readonly name: string
  readonly table: string
  readonly schema: string
  readonly condition: string | null
  readonly orientation: 'ROW' | 'STATEMENT'
  readonly activation: 'AFTER' | 'BEFORE'
  readonly events: globalThis.ReadonlyArray<string>
  readonly function_schema: string
  readonly function_name: string
  readonly function_args: globalThis.ReadonlyArray<string>
}

export type PostgresType = {
  readonly id: number
  readonly name: string
  readonly schema: string
  readonly format: string
  readonly enums: globalThis.ReadonlyArray<string>
  readonly comment: string | null
}

export type PostgresView = {
  readonly id: number
  readonly schema: string
  readonly name: string
  readonly is_updatable: boolean
  readonly comment: string | null
  readonly columns?: globalThis.ReadonlyArray<{
    readonly table_id: number
    readonly schema: string
    readonly table: string
    readonly id: string
    readonly ordinal_position: number
    readonly name: string
    readonly default_value: string | number | null
    readonly data_type: string
    readonly format: string
    readonly is_identity: boolean
    readonly identity_generation: 'BY DEFAULT' | 'ALWAYS' | null
    readonly is_generated: boolean
    readonly is_nullable: boolean
    readonly is_updatable: boolean
    readonly is_unique: boolean
    readonly enums: globalThis.ReadonlyArray<string>
    readonly check: string | null
    readonly comment: string | null
  }>
}

export type AccessToken_Output = {
  readonly name: string
  readonly scope?: 'V0'
  readonly expires_at: string | null
  readonly created_at: string
  readonly last_used_at: string | null
  readonly id: number
  readonly token_alias: string
}

export type CreateAccessTokenBody = {
  readonly name: string
  readonly scope?: 'V0'
  readonly expires_at?: string
}

export type CreateAccessTokenResponse_Output = {
  readonly name: string
  readonly scope?: 'V0'
  readonly expires_at: string | null
  readonly created_at: string
  readonly last_used_at: string | null
  readonly id: number
  readonly token_alias: string
  readonly token: string
}

export type UserAuditLogsResponse_Output = {
  readonly result: globalThis.ReadonlyArray<{
    readonly timestamp: number
    readonly request_id: string
    readonly organization_slug?: string | null
    readonly project_ref?: string | null
    readonly action: {
      readonly name: string
      readonly method: string
      readonly route: string
      readonly status: number
      readonly metadata?: { readonly [x: string]: unknown } | null
      readonly params?: { readonly [x: string]: unknown } | null
    }
    readonly actor: {
      readonly token_type: string
      readonly token_hash?: string | null
      readonly ip?: string | null
      readonly user_id?: string | null
      readonly email?: string | null
      readonly oauth_app_id?: string | null
      readonly oauth_app_name?: string | null
      readonly app_id?: string | null
      readonly app_name?: string | null
      readonly session_id?: string | null
      readonly jwt_issuer?: string | null
      readonly jwt_subject?: string | null
      readonly token_alias?: string | null
      readonly token_scope?: string | null
      readonly installation_id?: string | null
      readonly organization_id?: string | null
      readonly partner?: string | null
      readonly partner_installation_id?: string | null
      readonly partner_user_id?: string | null
      readonly partner_user_email?: string | null
    }
  }>
  readonly retention_period: number
}

export type ListUserOAuthGrantsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'oauth_grant'
    readonly id: string
    readonly attributes: {
      readonly app: {
        readonly id: string
        readonly name: string
        readonly created_by: string | null
        readonly icon: string | null
      }
      readonly organization: { readonly name: string; readonly slug: string }
      readonly projects: globalThis.ReadonlyArray<{
        readonly name: string
        readonly ref: string
      }> | null
      readonly approved_scopes: globalThis.ReadonlyArray<
        | 'analytics:read'
        | 'analytics:write'
        | 'analytics_config:read'
        | 'analytics_config:write'
        | 'auth:read'
        | 'auth:write'
        | 'database:read'
        | 'database:write'
        | 'database_token_access:read'
        | 'database_token_access:write'
        | 'domains:read'
        | 'domains:write'
        | 'edge_functions:read'
        | 'edge_functions:write'
        | 'environment:read'
        | 'environment:write'
        | 'organizations:read'
        | 'organizations:write'
        | 'projects:read'
        | 'projects:write'
        | 'rest:read'
        | 'rest:write'
        | 'secrets:read'
        | 'secrets:write'
        | 'storage:read'
        | 'storage:write'
      >
      readonly approved_at: string
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type AccessControlPermission = {
  readonly actions: globalThis.ReadonlyArray<string> | null
  readonly condition:
    | string
    | number
    | boolean
    | globalThis.ReadonlyArray<unknown>
    | { readonly [x: string]: unknown }
    | null
  readonly organization_id: number | null
  readonly organization_slug: string
  readonly resources: globalThis.ReadonlyArray<string> | null
  readonly restrictive: boolean | null
  readonly project_ids: globalThis.ReadonlyArray<number> | null
  readonly project_refs: globalThis.ReadonlyArray<string> | null
}

export type UserPermissionsResponse_Output = {
  readonly organizations: globalThis.ReadonlyArray<{
    readonly slug: string
    readonly role: 'member' | 'readonly' | 'developer' | 'administrator' | 'owner'
    readonly permissions: globalThis.ReadonlyArray<string>
    readonly projects: globalThis.ReadonlyArray<{
      readonly ref: string
      readonly role: 'member' | 'readonly' | 'developer' | 'administrator' | 'owner'
      readonly permissions: globalThis.ReadonlyArray<string>
    }>
  }>
}

export type ProfileResponse_Output = {
  readonly id: number
  readonly auth0_id: string
  readonly primary_email: string | null
  readonly username: string
  readonly first_name: string | null
  readonly last_name: string | null
  readonly mobile: string | null
  readonly is_alpha_user: boolean
  readonly is_sso_user?: boolean
  readonly gotrue_id: string
  readonly free_project_limit: number | null
  readonly disabled_features?: globalThis.ReadonlyArray<string>
}

export type UpdateProfileBody = {
  readonly first_name?: string
  readonly last_name?: string
  readonly primary_email?: string
  readonly username?: string
}

export type GetScopedAccessTokensResponse_Output = {
  readonly tokens: globalThis.ReadonlyArray<{
    readonly id: string
    readonly name: string
    readonly token_alias: string
    readonly created_at: string
    readonly expires_at: string | null
    readonly last_used_at: string | null
  }>
}

export type GetScopedAccessTokenResponse_Output = {
  readonly id: string
  readonly name: string
  readonly token_alias: string
  readonly permissions: globalThis.ReadonlyArray<string>
  readonly scope: 'user' | 'organization' | 'project'
  readonly organization_slugs?: globalThis.ReadonlyArray<string>
  readonly project_refs?: globalThis.ReadonlyArray<string>
  readonly created_at: string
  readonly expires_at: string | null
  readonly last_used_at: string | null
}

export type CreateScopedAccessTokenBody = {
  readonly name: string
  readonly permissions: globalThis.ReadonlyArray<
    | 'organizations_read'
    | 'organizations_create'
    | 'projects_read'
    | 'snippets_read'
    | 'organization_admin_read'
    | 'organization_admin_write'
    | 'audit_logs_read'
    | 'billing_read'
    | 'billing_write'
    | 'organization_config_read'
    | 'organization_config_write'
    | 'members_read'
    | 'members_write'
    | 'organization_projects_read'
    | 'organization_projects_create'
    | 'platform_webhooks_organization_read'
    | 'platform_webhooks_organization_write'
    | 'project_admin_read'
    | 'project_admin_write'
    | 'action_runs_read'
    | 'action_runs_write'
    | 'advisors_read'
    | 'analytics_config_read'
    | 'analytics_config_write'
    | 'analytics_logs_read'
    | 'analytics_usage_read'
    | 'api_gateway_keys_read'
    | 'api_gateway_keys_secret_read'
    | 'api_gateway_keys_write'
    | 'auth_config_read'
    | 'auth_config_write'
    | 'auth_hooks_read'
    | 'auth_hooks_write'
    | 'auth_signing_keys_read'
    | 'auth_signing_keys_write'
    | 'auth_users_read'
    | 'auth_users_write'
    | 'backups_read'
    | 'backups_write'
    | 'branching_development_create'
    | 'branching_development_delete'
    | 'branching_development_read'
    | 'branching_development_write'
    | 'branching_production_create'
    | 'branching_production_delete'
    | 'branching_production_read'
    | 'branching_production_write'
    | 'custom_domain_read'
    | 'custom_domain_write'
    | 'data_api_config_read'
    | 'data_api_config_secret_read'
    | 'data_api_config_write'
    | 'database_read'
    | 'database_write'
    | 'database_config_read'
    | 'database_config_write'
    | 'database_jit_read'
    | 'database_jit_write'
    | 'database_network_bans_read'
    | 'database_network_bans_write'
    | 'database_network_restrictions_read'
    | 'database_network_restrictions_write'
    | 'database_migrations_read'
    | 'database_migrations_write'
    | 'database_pooling_config_read'
    | 'database_pooling_config_write'
    | 'database_readonly_config_read'
    | 'database_readonly_config_write'
    | 'database_ssl_config_read'
    | 'database_ssl_config_write'
    | 'database_webhooks_config_read'
    | 'database_webhooks_config_write'
    | 'edge_functions_read'
    | 'edge_functions_write'
    | 'edge_functions_secrets_read'
    | 'edge_functions_secrets_write'
    | 'infra_add_ons_read'
    | 'infra_add_ons_write'
    | 'infra_disk_config_read'
    | 'infra_disk_config_write'
    | 'project_operations_write'
    | 'infra_read_replicas_read'
    | 'infra_read_replicas_write'
    | 'project_snippets_read'
    | 'project_snippets_write'
    | 'realtime_config_read'
    | 'realtime_config_write'
    | 'storage_read'
    | 'storage_write'
    | 'storage_config_read'
    | 'storage_config_write'
    | 'vanity_subdomain_read'
    | 'vanity_subdomain_write'
    | 'platform_webhooks_projects_read'
    | 'platform_webhooks_projects_write'
    | 'workers_read'
    | 'workers_write'
    | 'project_notebooks_read'
    | 'project_notebooks_write'
    | 'environment_variables_read'
    | 'environment_variables_write'
    | 'environment_secrets_read'
    | 'environment_secrets_write'
  >
  readonly organization_slugs?: globalThis.ReadonlyArray<string>
  readonly project_refs?: globalThis.ReadonlyArray<string>
  readonly expires_at?: string
}

export type CreateScopedAccessTokenResponse_Output = {
  readonly id: string
  readonly name: string
  readonly token_alias: string
  readonly token: string
  readonly permissions: globalThis.ReadonlyArray<string>
  readonly organization_slugs?: globalThis.ReadonlyArray<string>
  readonly project_refs?: globalThis.ReadonlyArray<string>
  readonly created_at: string
  readonly expires_at: string | null
  readonly last_used_at: string | null
}

export type TemporaryApiKeyResponse_Output = { readonly api_key: string }

export type GetUserContentResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly id: string
    readonly inserted_at: string
    readonly updated_at: string
    readonly type: 'sql' | 'report' | 'log_sql' | 'notebook'
    readonly visibility: 'user' | 'project' | 'org' | 'public'
    readonly name: string
    readonly description?: string | null
    readonly content?: { readonly [x: string]: unknown } | null
    readonly project_id: number
    readonly owner_id: number
    readonly last_updated_by?: number | null
    readonly folder_id?: string | null
    readonly favorite: boolean
    readonly owner: { readonly id: number; readonly username: string }
    readonly updated_by: { readonly id: number; readonly username: string } | null
  }>
  readonly cursor?: string
}

export type GetContentCountV2Response_Output = {
  readonly private: number
  readonly shared: number
  readonly favorites: number
}

export type GetUserContentByIdResponse_Output = {
  readonly id: string
  readonly inserted_at: string
  readonly updated_at: string
  readonly type: 'sql' | 'report' | 'log_sql' | 'notebook'
  readonly visibility: 'user' | 'project' | 'org' | 'public'
  readonly name: string
  readonly description?: string | null
  readonly content?: { readonly [x: string]: unknown } | null
  readonly project_id: number
  readonly owner_id: number
  readonly last_updated_by?: number | null
  readonly folder_id?: string | null
  readonly favorite: boolean
}

export type UpsertContentBody = {
  readonly id?: string
  readonly name: string
  readonly description?: string
  readonly type: 'sql' | 'report' | 'log_sql' | 'notebook'
  readonly visibility: 'user' | 'project' | 'org' | 'public'
  readonly content?:
    | { readonly [x: string]: unknown }
    | {
        readonly schema_version: number
        readonly cells: globalThis.ReadonlyArray<
          | {
              readonly _tag: 'database_cell'
              readonly _id?: string
              readonly sql: string
              readonly row_limit: number
              readonly title?: string
              readonly database_identifier?: string
              readonly view?: 'table' | 'chart'
              readonly chart?: {
                readonly type: 'bar' | 'line'
                readonly x_column: string
                readonly y_series: globalThis.ReadonlyArray<string>
                readonly scale: 'linear' | 'log'
                readonly cumulative: boolean
                readonly show_labels: boolean
              }
            }
          | {
              readonly _tag: 'log_cell'
              readonly _id?: string
              readonly sql: string
              readonly time_range:
                | {
                    readonly _tag: 'absolute_time_range'
                    readonly start: string
                    readonly end: string
                  }
                | {
                    readonly _tag: 'relative_time_range'
                    readonly unit: 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year'
                    readonly amount: number
                  }
              readonly title?: string
              readonly view?: 'table' | 'chart'
              readonly chart?: {
                readonly type: 'bar' | 'line'
                readonly x_column: string
                readonly y_series: globalThis.ReadonlyArray<string>
                readonly scale: 'linear' | 'log'
                readonly cumulative: boolean
                readonly show_labels: boolean
              }
            }
          | { readonly _tag: 'markdown_cell'; readonly _id?: string; readonly text: string }
        >
      }
  readonly folder_id?: string | null
  readonly owner_id?: number
  readonly project_id?: number
  readonly favorite?: boolean
}

export type BulkDeleteUserContentResponse_Output = { readonly id: string }

export type GetUserContentFolderResponse_Output = {
  readonly data: {
    readonly folders: globalThis.ReadonlyArray<{
      readonly id: string
      readonly name: string
      readonly project_id: number
      readonly owner_id: number
      readonly parent_id?: string | null
    }>
    readonly contents: globalThis.ReadonlyArray<{
      readonly id: string
      readonly inserted_at: string
      readonly updated_at: string
      readonly type: 'sql' | 'report' | 'log_sql' | 'notebook'
      readonly visibility: 'user' | 'project' | 'org' | 'public'
      readonly name: string
      readonly description?: string | null
      readonly project_id: number
      readonly owner_id: number
      readonly last_updated_by?: number | null
      readonly folder_id?: string | null
      readonly favorite: boolean
    }>
  }
  readonly cursor?: string
}

export type CreateContentFolderBody = { readonly name: string; readonly parent_id?: string }

export type CreateUserContentFolderResponse_Output = {
  readonly id: string
  readonly name: string
  readonly project_id: number
  readonly owner_id: number
  readonly parent_id?: string | null
}

export type UpdateContentFolderBody = { readonly name: string }

export type DatabaseDetailResponse_Output = {
  readonly identifier: string
  readonly inserted_at: string
  readonly status:
    | 'ACTIVE_HEALTHY'
    | 'ACTIVE_UNHEALTHY'
    | 'COMING_UP'
    | 'GOING_DOWN'
    | 'INIT_FAILED'
    | 'REMOVED'
    | 'RESTORING'
    | 'UNKNOWN'
    | 'INIT_READ_REPLICA'
    | 'INIT_READ_REPLICA_FAILED'
    | 'RESTARTING'
    | 'RESIZING'
  readonly size: string | null
  readonly region: string
  readonly cloud_provider: 'AWS' | 'AWS_K8S' | 'AWS_NIMBUS' | 'AWS_SPARK'
  readonly db_port: number
  readonly db_name: string
  readonly db_user: string
  readonly restUrl: string
  readonly db_host: string
  readonly connectionString: string | null
  readonly connection_string_read_only: string | null
}

export type DatabaseStatusResponse_Output = {
  readonly identifier: string
  readonly status:
    | 'ACTIVE_HEALTHY'
    | 'ACTIVE_UNHEALTHY'
    | 'COMING_UP'
    | 'GOING_DOWN'
    | 'INIT_FAILED'
    | 'REMOVED'
    | 'RESTORING'
    | 'UNKNOWN'
    | 'INIT_READ_REPLICA'
    | 'INIT_READ_REPLICA_FAILED'
    | 'RESTARTING'
    | 'RESIZING'
  readonly replicaInitializationStatus?:
    | {
        readonly status: 'in_progress'
        readonly progress?:
          | '0_requested'
          | '1_started'
          | '2_launched_read_replica_instance'
          | '3_initiated_read_replica_setup'
          | '4_downloaded_base_backup'
          | '5_replayed_wal_archives'
          | '6_completed_read_replica_setup'
        readonly estimations?: {
          readonly baseBackupDownloadEstimateSeconds: number
          readonly walArchiveReplayEstimateSeconds: number
        }
      }
    | { readonly status: 'completed' }
    | {
        readonly status: 'failed'
        readonly error?:
          | '1_read_replica_instance_launch_failed'
          | '2_initiate_read_replica_setup_failed'
          | '3_download_base_backup_failed'
          | '4_replay_wal_archives_failed'
          | '5_complete_read_replica_setup_failed'
      }
}

export type UpdatePasswordBody = { readonly password: string }

export type UpdatePasswordResponse_Output = { readonly message: string }

export type LoadBalancerDetailResponse_Output = {
  readonly endpoint: string
  readonly databases: globalThis.ReadonlyArray<{
    readonly identifier: string
    readonly type: 'PRIMARY' | 'READ_REPLICA'
    readonly status: string
  }>
}

export type Buffer = { readonly [x: string]: unknown }

export type PauseStatusResponse_Output = {
  readonly max_days_till_restore_disabled: number
  readonly remaining_days_till_restore_disabled: number | null
  readonly can_restore: boolean
  readonly latest_downloadable_backup_id: number | null
  readonly last_paused_on: string | null
}

export type GetPrivateLinkResponse_Output = {
  readonly private_link_associations: globalThis.ReadonlyArray<{
    readonly aws_account_id: string
    readonly account_name?: string
    readonly status:
      | 'CREATING'
      | 'READY'
      | 'ASSOCIATION_REQUEST_EXPIRED'
      | 'ASSOCIATION_ACCEPTED'
      | 'CREATION_FAILED'
      | 'DELETING'
    readonly shared_at: string | null
    readonly database_type: 'PRIMARY' | 'READ_REPLICA'
    readonly database_identifier: string
    readonly custom_dns_name: string
    readonly resource_access_manager_resource_config_id?: string
    readonly resource_access_manager_resource_config_arn?: string
    readonly resource_access_manager_share_arn?: string
  }>
}

export type AddAwsAccountToPrivateLinkBody = {
  readonly aws_account_id: string
  readonly account_name?: string
  readonly database_identifier?: string
}

export type ResizeBody = { readonly volume_size_gb: number }

export type DiskResponse_Output = {
  readonly attributes:
    | {
        readonly size_gb: number
        readonly iops: number
        readonly type: 'gp3'
        readonly throughput_mbps: number
        readonly throughput_mibps: number
      }
    | { readonly size_gb: number; readonly iops: number; readonly type: 'io2' }
  readonly requested_modification?:
    | {
        readonly size_gb: number
        readonly iops: number
        readonly type: 'gp3'
        readonly throughput_mbps: number
        readonly throughput_mibps: number
      }
    | { readonly size_gb: number; readonly iops: number; readonly type: 'io2' }
  readonly last_modified_at?: string
}

export type DiskRequestBody = {
  readonly attributes:
    | {
        readonly iops: number
        readonly size_gb: number
        readonly throughput_mbps?: number
        readonly throughput_mibps?: number
        readonly type: 'gp3'
      }
    | { readonly iops: number; readonly size_gb: number; readonly type: 'io2' }
}

export type DiskUtilMetricsResponse_Output = {
  readonly timestamp: string
  readonly metrics: {
    readonly fs_size_bytes: number
    readonly fs_avail_bytes: number
    readonly fs_used_bytes: number
  }
}

export type DiskAutoscaleConfig_Output = {
  readonly growth_percent: number | null
  readonly min_increment_gb: number | null
  readonly max_size_gb: number | null
}

export type UpdateDiskAutoscaleConfig = {
  readonly growth_percent?: number | null
  readonly min_increment_gb?: number | null
  readonly max_size_gb?: number | null
}

export type RestartProjectBody = { readonly database_identifier?: string }

export type GetProjectLintsResponse_Output = globalThis.ReadonlyArray<{
  readonly name:
    | 'unindexed_foreign_keys'
    | 'auth_users_exposed'
    | 'auth_rls_initplan'
    | 'no_primary_key'
    | 'unused_index'
    | 'multiple_permissive_policies'
    | 'policy_exists_rls_disabled'
    | 'rls_enabled_no_policy'
    | 'duplicate_index'
    | 'security_definer_view'
    | 'function_search_path_mutable'
    | 'rls_disabled_in_public'
    | 'extension_in_public'
    | 'rls_references_user_metadata'
    | 'materialized_view_in_api'
    | 'foreign_table_in_api'
    | 'unsupported_reg_types'
    | 'auth_otp_long_expiry'
    | 'auth_otp_short_length'
    | 'ssl_not_enforced'
    | 'log_connections_not_enabled'
    | 'network_restrictions_not_set'
    | 'password_requirements_min_length'
    | 'pitr_not_enabled'
    | 'auth_leaked_password_protection'
    | 'auth_insufficient_mfa_options'
    | 'auth_password_policy_missing'
    | 'leaked_service_key'
    | 'no_backup_admin'
    | 'vulnerable_postgres_version'
    | 'db_not_reachable'
    | 'db_connection_failing'
    | 'db_connection_limit_reached'
    | 'instance_telemetry_lost'
    | 'instance_db_down'
    | 'instance_alert_firing'
    | 'log_data_api_error_rate_high'
    | 'log_auth_error_rate_high'
    | 'log_storage_error_rate_high'
    | 'log_edge_function_error_rate_high'
    | 'realtime_authorization_timeouts'
    | 'realtime_postgres_changes_spike'
    | 'realtime_concurrent_users_near_limit'
    | 'project_not_active'
    | 'advisor_check_unavailable'
  readonly title: string
  readonly level: 'ERROR' | 'WARN' | 'INFO'
  readonly facing: 'EXTERNAL'
  readonly categories: globalThis.ReadonlyArray<'PERFORMANCE' | 'SECURITY' | 'HEALTH'>
  readonly description: string
  readonly detail: string
  readonly remediation: string
  readonly metadata?: {
    readonly schema?: string
    readonly name?: string
    readonly entity?: string
    readonly type?:
      | 'table'
      | 'view'
      | 'materialized view'
      | 'foreign table'
      | 'auth'
      | 'function'
      | 'extension'
      | 'compliance'
      | 'health'
    readonly fkey_name?: string
    readonly fkey_columns?: globalThis.ReadonlyArray<number>
  }
  readonly cache_key: string
  readonly observed_at?: string
}>

export type ProjectDetailResponse_Output = {
  readonly cloud_provider: string
  readonly db_host: string
  readonly id: number
  readonly inserted_at: string
  readonly updated_at: string
  readonly name: string
  readonly organization_id: number
  readonly ref: string
  readonly region: string
  readonly status:
    | 'INACTIVE'
    | 'ACTIVE_HEALTHY'
    | 'ACTIVE_UNHEALTHY'
    | 'COMING_UP'
    | 'UNKNOWN'
    | 'GOING_DOWN'
    | 'INIT_FAILED'
    | 'REMOVED'
    | 'RESTORING'
    | 'UPGRADING'
    | 'PAUSING'
    | 'RESTORE_FAILED'
    | 'RESTARTING'
    | 'PAUSE_FAILED'
    | 'RESIZING'
    | 'PROMOTING'
    | 'RIGHTSIZING'
  readonly subscription_id: string
  readonly connectionString: string | null
  readonly dbVersion?: string
  readonly restUrl: string
  readonly volumeSizeGb?: number | null
  readonly maxDatabasePreprovisionGb?: number | null
  readonly lastDatabaseResizeAt?: string | null
  readonly is_branch_enabled: boolean
  readonly parent_project_ref?: string
  readonly is_physical_backups_enabled: boolean
  readonly high_availability: boolean
  readonly infra_compute_size?:
    | 'spark'
    | 'pico'
    | 'nano'
    | 'micro'
    | 'small'
    | 'medium'
    | 'large'
    | 'xlarge'
    | '2xlarge'
    | '4xlarge'
    | '8xlarge'
    | '12xlarge'
    | '16xlarge'
    | '24xlarge'
    | '24xlarge_optimized_memory'
    | '24xlarge_optimized_cpu'
    | '24xlarge_high_memory'
    | '48xlarge'
    | '48xlarge_optimized_memory'
    | '48xlarge_optimized_cpu'
    | '48xlarge_high_memory'
  readonly integration_source: string | null
  readonly is_hibernating?: boolean
}

export type RemoveProjectResponse_Output = {
  readonly id: number
  readonly ref: string
  readonly name: string
  readonly vercel?: { readonly resourceUninstallFailure: boolean }
}

export type UpdateProjectBody = { readonly name: string }

export type ProjectRefResponse_Output = {
  readonly id: number
  readonly ref: string
  readonly name: string
}

export type PromoteReadReplicaBody = { readonly database_identifier: string }

export type UnpauseProjectBody = {
  readonly release_channel?: 'internal' | 'alpha' | 'beta' | 'ga' | 'withdrawn' | 'preview'
  readonly postgres_engine?: '15' | '17' | '17-oriole'
}

export type UnpauseProjectResponse_Output = {
  readonly id: number
  readonly status: string
  readonly organization_id: number
  readonly region: string
  readonly cloud_provider: string
  readonly back_ups: globalThis.ReadonlyArray<{ readonly id: number }>
}

export type UnpauseProjectAvailableVersionsResponse_Output = {
  readonly available_versions: globalThis.ReadonlyArray<{
    readonly version: string
    readonly release_channel: 'internal' | 'alpha' | 'beta' | 'ga' | 'withdrawn' | 'preview'
    readonly postgres_engine: '13' | '14' | '15' | '17' | '17-oriole'
  }>
}

export type RestartServicesBody = {
  readonly restartRequest: {
    readonly services: globalThis.ReadonlyArray<
      | 'adminapi'
      | 'api-gateway'
      | 'envoy'
      | 'functions'
      | 'gotrue'
      | 'kong'
      | 'pgbouncer'
      | 'pgsodium'
      | 'postgresql'
      | 'postgrest'
      | 'realtime'
      | 'storage'
      | 'walg'
      | 'autoshutdown'
    >
    readonly source_notification_id?: string
    readonly region: string
    readonly database_identifier?: string
  }
}

export type ProjectSettingsResponse_Output = {
  readonly name: string
  readonly ref: string
  readonly status: string
  readonly inserted_at: string
  readonly db_dns_name: string
  readonly db_host: string
  readonly db_name: string
  readonly db_user: string
  readonly db_port: number
  readonly db_ip_addr_config?: string | null
  readonly ssl_enforced: boolean
  readonly is_sensitive?: boolean | null
  readonly cloud_provider: string
  readonly region: string
  readonly app_config?: {
    readonly db_schema: string
    readonly endpoint: string
    readonly storage_endpoint: string
  }
  readonly jwt_secret?: string
  readonly service_api_keys?: globalThis.ReadonlyArray<{
    readonly api_key: string
    readonly name: string
    readonly tags: string
  }>
}

export type MarkSensitiveBody = { readonly is_sensitive: boolean }

export type ProjectSensitivityResponse_Output = { readonly is_sensitive: boolean }

export type ProjectWakeResponse_Output = {
  readonly connection_string: string | null
  readonly connection_string_read_only: string | null
}

export type TransferProjectBody = { readonly target_organization_slug: string }

export type PreviewProjectTransferResponse_Output = {
  readonly valid: boolean
  readonly warnings: globalThis.ReadonlyArray<{ readonly key: string; readonly message: string }>
  readonly errors: globalThis.ReadonlyArray<{ readonly key: string; readonly message: string }>
  readonly info: globalThis.ReadonlyArray<{ readonly key: string; readonly message: string }>
  readonly members_exceeding_free_project_limit: globalThis.ReadonlyArray<{
    readonly name: string
    readonly limit: number
  }>
  readonly has_permissions_on_source_organization: boolean
  readonly has_access_to_target_organization: boolean
  readonly source_subscription_plan: 'free' | 'pro' | 'team' | 'enterprise' | 'platform'
  readonly target_subscription_plan: 'free' | 'pro' | 'team' | 'enterprise' | 'platform' | null
}

export type ServiceVersions_Output = {
  readonly gotrue?: string
  readonly postgrest?: string
  readonly 'supabase-postgres': string
}

export type ListNotificationExceptionsResponse_Output = {
  readonly exceptions: globalThis.ReadonlyArray<{
    readonly id: string
    readonly project_ref: string
    readonly lint_category: string | null
    readonly lint_name: string | null
    readonly lint_metadata?: { readonly [x: string]: unknown } | null
    readonly assigned_to: string | null
    readonly is_disabled: boolean
    readonly last_updated_by: string
    readonly note: string | null
    readonly inserted_at: string
  }>
}

export type CreateNotificationExceptionsBody = {
  readonly exceptions: globalThis.ReadonlyArray<{
    readonly lint_category?: 'PERFORMANCE' | 'SECURITY'
    readonly lint_name?:
      | 'ssl_not_enforced'
      | 'network_restrictions_not_set'
      | 'pitr_not_enabled'
      | 'password_requirements_min_length'
      | 'unindexed_foreign_keys'
      | 'auth_users_exposed'
      | 'auth_rls_initplan'
      | 'no_primary_key'
      | 'unused_index'
      | 'multiple_permissive_policies'
      | 'policy_exists_rls_disabled'
      | 'rls_enabled_no_policy'
      | 'duplicate_index'
      | 'security_definer_view'
      | 'function_search_path_mutable'
      | 'rls_disabled_in_public'
      | 'extension_in_public'
      | 'rls_references_user_metadata'
      | 'materialized_view_in_api'
      | 'foreign_table_in_api'
      | 'unsupported_reg_types'
      | 'auth_otp_long_expiry'
      | 'auth_otp_short_length'
      | 'auth_leaked_password_protection'
      | 'auth_insufficient_mfa_options'
      | 'auth_password_policy_missing'
      | 'no_backup_admin'
      | string
    readonly lint_metadata?: { readonly [x: string]: unknown }
    readonly assigned_to?: string
    readonly is_disabled: boolean
    readonly note?: string
  }>
}

export type CreateNotificationExceptionsResponse_Output = {
  readonly exceptions: globalThis.ReadonlyArray<{
    readonly id: string
    readonly project_ref: string
    readonly lint_category: string | null
    readonly lint_name: string | null
    readonly lint_metadata?: { readonly [x: string]: unknown } | null
    readonly assigned_to: string | null
    readonly is_disabled: boolean
    readonly last_updated_by: string
    readonly note: string | null
    readonly inserted_at: string
  }>
}

export type UpdateNotificationExceptionBody = {
  readonly lint_category?: string
  readonly lint_name?: string
  readonly lint_metadata?: { readonly [x: string]: unknown }
  readonly assigned_to?: string
  readonly is_disabled?: boolean
  readonly note?: string
}

export type ProjectMembersResponse_Output = {
  readonly members: globalThis.ReadonlyArray<{
    readonly primary_email: string
    readonly username: string
    readonly user_id: string
  }>
}

export type RegionsInfoPlatform_Output = {
  readonly recommendations: {
    readonly smartGroup?: {
      readonly name: string
      readonly code: 'americas' | 'emea' | 'apac'
      readonly type: 'smartGroup'
    }
    readonly specific?: globalThis.ReadonlyArray<{
      readonly name: string
      readonly code:
        | 'us-east-1'
        | 'us-east-2'
        | 'us-west-1'
        | 'us-west-2'
        | 'ap-southeast-1'
        | 'ap-northeast-1'
        | 'ap-northeast-2'
        | 'ap-east-1'
        | 'ap-southeast-2'
        | 'eu-west-1'
        | 'eu-west-2'
        | 'eu-west-3'
        | 'eu-north-1'
        | 'eu-central-1'
        | 'eu-central-2'
        | 'ca-central-1'
        | 'ap-south-1'
        | 'sa-east-1'
      readonly type: 'specific'
      readonly provider: 'AWS' | 'AWS_K8S' | 'AWS_NIMBUS' | 'AWS_SPARK'
      readonly status?: 'capacity' | 'other'
    }>
    readonly auto?: { readonly type: 'auto'; readonly code: 'auto'; readonly name: string }
  }
  readonly all: {
    readonly smartGroup: globalThis.ReadonlyArray<{
      readonly name: string
      readonly code: 'americas' | 'emea' | 'apac'
      readonly type: 'smartGroup'
    }>
    readonly specific: globalThis.ReadonlyArray<{
      readonly name: string
      readonly code:
        | 'us-east-1'
        | 'us-east-2'
        | 'us-west-1'
        | 'us-west-2'
        | 'ap-southeast-1'
        | 'ap-northeast-1'
        | 'ap-northeast-2'
        | 'ap-east-1'
        | 'ap-southeast-2'
        | 'eu-west-1'
        | 'eu-west-2'
        | 'eu-west-3'
        | 'eu-north-1'
        | 'eu-central-1'
        | 'eu-central-2'
        | 'ca-central-1'
        | 'ap-south-1'
        | 'sa-east-1'
      readonly type: 'specific'
      readonly provider: 'AWS' | 'AWS_K8S' | 'AWS_NIMBUS' | 'AWS_SPARK'
      readonly status?: 'capacity' | 'other'
    }>
    readonly auto?: { readonly type: 'auto'; readonly code: 'auto'; readonly name: string }
  }
}

export type ListProjectsPaginatedResponse_Output = {
  readonly projects: globalThis.ReadonlyArray<{
    readonly id: number
    readonly cloud_provider: string
    readonly inserted_at: string | null
    readonly name: string
    readonly organization_id: number
    readonly organization_slug: string
    readonly ref: string
    readonly region: string
    readonly status: string
    readonly subscription_id: string | null
    readonly is_branch_enabled: boolean
    readonly is_physical_backups_enabled: boolean | null
    readonly preview_branch_refs: globalThis.ReadonlyArray<string>
    readonly disk_volume_size_gb?: number
    readonly infra_compute_size?:
      | 'spark'
      | 'pico'
      | 'nano'
      | 'micro'
      | 'small'
      | 'medium'
      | 'large'
      | 'xlarge'
      | '2xlarge'
      | '4xlarge'
      | '8xlarge'
      | '12xlarge'
      | '16xlarge'
      | '24xlarge'
      | '24xlarge_optimized_memory'
      | '24xlarge_optimized_cpu'
      | '24xlarge_high_memory'
      | '48xlarge'
      | '48xlarge_optimized_memory'
      | '48xlarge_optimized_cpu'
      | '48xlarge_high_memory'
  }>
  readonly pagination: { readonly count: number; readonly limit: number; readonly offset: number }
}

export type CreateProjectBody = {
  readonly cloud_provider: 'AWS' | 'AWS_K8S' | 'AWS_NIMBUS' | 'AWS_SPARK'
  readonly organization_slug: string
  readonly name: string
  readonly db_pass: string
  readonly db_region?: string
  readonly db_pricing_tier_id?: string
  readonly db_sql?: string
  readonly auth_site_url?: string
  readonly custom_supabase_internal_requests?: {
    readonly ami?: {
      readonly search_tags?: { readonly [x: string]: string }
      readonly instance_type?:
        | 't4g.nano'
        | 't3a.nano'
        | 't3.nano'
        | 't8i.nano'
        | 't4g.micro'
        | 't3a.micro'
        | 't3.micro'
        | 't4g.small'
        | 't3a.small'
        | 't3.small'
        | 't4g.medium'
        | 't3a.medium'
        | 't3.medium'
        | 'm6g.medium'
        | 'm7g.medium'
        | 'm8g.medium'
        | 'm9g.medium'
        | 'c6g.medium'
        | 'c7g.medium'
        | 'c8g.medium'
        | 'm6g.large'
        | 'm6a.large'
        | 'm6i.large'
        | 'm7i.large'
        | 'm8i.large'
        | 'm7a.large'
        | 'm8a.large'
        | 'c6a.large'
        | 'm6g.xlarge'
        | 'm6a.xlarge'
        | 'm6i.xlarge'
        | 'm7i.xlarge'
        | 'm8i.xlarge'
        | 'm7a.xlarge'
        | 'm8a.xlarge'
        | 'm6g.2xlarge'
        | 'm6a.2xlarge'
        | 'm6i.2xlarge'
        | 'm7i.2xlarge'
        | 'm8i.2xlarge'
        | 'm7a.2xlarge'
        | 'm8a.2xlarge'
        | 'm6g.4xlarge'
        | 'm6a.4xlarge'
        | 'm6i.4xlarge'
        | 'm7i.4xlarge'
        | 'm8i.4xlarge'
        | 'm7a.4xlarge'
        | 'm8a.4xlarge'
        | 'm6g.8xlarge'
        | 'm6a.8xlarge'
        | 'm6i.8xlarge'
        | 'm7i.8xlarge'
        | 'm8i.8xlarge'
        | 'm7a.8xlarge'
        | 'm8a.8xlarge'
        | 'm6g.12xlarge'
        | 'm6a.12xlarge'
        | 'm6i.12xlarge'
        | 'm7i.12xlarge'
        | 'm8i.12xlarge'
        | 'm7a.12xlarge'
        | 'm8a.12xlarge'
        | 'm6g.16xlarge'
        | 'm6a.16xlarge'
        | 'm6i.16xlarge'
        | 'm7i.16xlarge'
        | 'm8i.16xlarge'
        | 'm7a.16xlarge'
        | 'm8a.16xlarge'
        | 'm8g.24xlarge'
        | 'm6a.24xlarge'
        | 'm6i.24xlarge'
        | 'm7i.24xlarge'
        | 'm8i.24xlarge'
        | 'm7a.24xlarge'
        | 'm8a.24xlarge'
        | 'c8g.24xlarge'
        | 'c6a.24xlarge'
        | 'c6i.24xlarge'
        | 'c7i.24xlarge'
        | 'c8i.24xlarge'
        | 'c7a.24xlarge'
        | 'c8a.24xlarge'
        | 'r8g.24xlarge'
        | 'r6a.24xlarge'
        | 'r6i.24xlarge'
        | 'r7i.24xlarge'
        | 'r8i.24xlarge'
        | 'r7a.24xlarge'
        | 'r8a.24xlarge'
        | 'x8g.24xlarge'
        | 'x8i.24xlarge'
        | 'm8g.48xlarge'
        | 'm6a.48xlarge'
        | 'm7i.48xlarge'
        | 'm8i.48xlarge'
        | 'm7a.48xlarge'
        | 'm8a.48xlarge'
        | 'c8g.48xlarge'
        | 'c6a.48xlarge'
        | 'c7i.48xlarge'
        | 'c8i.48xlarge'
        | 'c7a.48xlarge'
        | 'c8a.48xlarge'
        | 'r8g.48xlarge'
        | 'r6a.48xlarge'
        | 'r7i.48xlarge'
        | 'r8i.48xlarge'
        | 'r7a.48xlarge'
        | 'r8a.48xlarge'
        | 'x8g.48xlarge'
        | 'x8i.48xlarge'
      readonly preferred_arch?: 'x86_64' | 'arm64'
    }
    readonly kubernetes_cluster_id?: string
    readonly kubernetes_cluster_force?: boolean
  }
  readonly desired_instance_size?:
    | 'nano'
    | 'micro'
    | 'small'
    | 'medium'
    | 'large'
    | 'xlarge'
    | '2xlarge'
    | '4xlarge'
    | '8xlarge'
    | '12xlarge'
    | '16xlarge'
    | '24xlarge'
    | '24xlarge_optimized_memory'
    | '24xlarge_optimized_cpu'
    | '24xlarge_high_memory'
    | '48xlarge'
    | '48xlarge_optimized_memory'
    | '48xlarge_optimized_cpu'
    | '48xlarge_high_memory'
  readonly data_api_exposed_schemas?: globalThis.ReadonlyArray<string>
  readonly data_api_use_api_schema?: boolean
  readonly data_api_revoke_default_privileges?: boolean
  readonly release_channel?: 'internal' | 'alpha' | 'beta' | 'ga' | 'withdrawn' | 'preview'
  readonly postgres_engine?: '15' | '17' | '17-oriole'
  readonly region_selection?:
    | {
        readonly type: 'specific'
        readonly code:
          | 'us-east-1'
          | 'us-east-2'
          | 'us-west-1'
          | 'us-west-2'
          | 'ap-east-1'
          | 'ap-southeast-1'
          | 'ap-northeast-1'
          | 'ap-northeast-2'
          | 'ap-southeast-2'
          | 'eu-west-1'
          | 'eu-west-2'
          | 'eu-west-3'
          | 'eu-north-1'
          | 'eu-central-1'
          | 'eu-central-2'
          | 'ca-central-1'
          | 'ap-south-1'
          | 'sa-east-1'
      }
    | { readonly type: 'smartGroup'; readonly code: 'americas' | 'emea' | 'apac' }
    | { readonly type: 'auto'; readonly code: 'auto' }
  readonly high_availability?: boolean
  readonly github_installation_id?: number
  readonly github_repository_id?: number
}

export type CreateProjectResponse_Output = {
  readonly id: number
  readonly cloud_provider: string
  readonly inserted_at: string | null
  readonly name: string
  readonly organization_id: number
  readonly organization_slug: string
  readonly ref: string
  readonly region: string
  readonly status: string
  readonly subscription_id: string | null
  readonly is_branch_enabled: boolean
  readonly is_physical_backups_enabled: boolean | null
  readonly preview_branch_refs: globalThis.ReadonlyArray<string>
  readonly disk_volume_size_gb?: number
  readonly infra_compute_size?:
    | 'spark'
    | 'pico'
    | 'nano'
    | 'micro'
    | 'small'
    | 'medium'
    | 'large'
    | 'xlarge'
    | '2xlarge'
    | '4xlarge'
    | '8xlarge'
    | '12xlarge'
    | '16xlarge'
    | '24xlarge'
    | '24xlarge_optimized_memory'
    | '24xlarge_optimized_cpu'
    | '24xlarge_high_memory'
    | '48xlarge'
    | '48xlarge_optimized_memory'
    | '48xlarge_optimized_cpu'
    | '48xlarge_high_memory'
  readonly endpoint: string
  readonly anon_key: string
  readonly service_key: string
}

export type AnalyticsResponse_Output = {
  readonly result?: globalThis.ReadonlyArray<unknown>
  readonly error?:
    | string
    | {
        readonly code: number
        readonly errors: globalThis.ReadonlyArray<{
          readonly domain: string
          readonly location: string
          readonly locationType: string
          readonly message: string
          readonly reason: string
        }>
        readonly message: string
        readonly status: string
      }
}

export type GetProjectLogsBody = {
  readonly sql?: string
  readonly lql?: string
  readonly iso_timestamp_start?: string
  readonly iso_timestamp_end?: string
}

export type LFBackend_Output = {
  readonly token: string
  readonly id: number
  readonly metadata: { readonly project_ref: string; readonly type: 'log-drain' } | null
  readonly name: string
  readonly description?: string | null
  readonly type:
    | 'postgres'
    | 'bigquery'
    | 'clickhouse'
    | 'webhook'
    | 'datadog'
    | 'loki'
    | 'sentry'
    | 's3'
    | 'axiom'
    | 'last9'
    | 'otlp'
    | 'syslog'
  readonly config:
    | {
        readonly url?: string
        readonly http?: 'http1' | 'http2'
        readonly gzip?: boolean
        readonly headers?: { readonly [x: string]: string }
      }
    | { readonly api_key?: string; readonly region?: string }
    | {
        readonly url?: string
        readonly username?: string | null
        readonly password?: string | null
        readonly headers?: { readonly [x: string]: string }
      }
    | { readonly dsn?: string }
    | { readonly domain?: string; readonly api_token?: string; readonly dataset_name?: string }
    | {
        readonly host?: string
        readonly port?: number
        readonly tls: boolean
        readonly structured_data?: string
        readonly cipher_key?: string
        readonly ca_cert?: string
        readonly client_cert?: string
        readonly client_key?: string
      }
    | {
        readonly s3_bucket?: string
        readonly storage_region?: string
        readonly access_key_id?: string
        readonly secret_access_key?: string
        readonly batch_timeout?: number
      }
    | { readonly region?: string; readonly username?: string; readonly password?: string }
    | {
        readonly endpoint?: string
        readonly protocol: string
        readonly gzip: boolean
        readonly headers: { readonly [x: string]: string }
      }
}

export type ProjectLogSettingsResponse_Output = { readonly debug_mode: 'all' | 'errors_only' }

export type UpdateProjectLogSettingsBody = { readonly debug_mode?: 'all' | 'errors_only' }

export type JsonValue_Output =
  | string
  | number
  | boolean
  | null
  | globalThis.ReadonlyArray<JsonValue_Output>
  | { readonly [x: string]: JsonValue_Output }

export type ProjectAddonsResponse_Output = {
  readonly ref: string
  readonly selected_addons: globalThis.ReadonlyArray<{
    readonly type:
      | 'custom_domain'
      | 'compute_instance'
      | 'pitr'
      | 'ipv4'
      | 'auth_mfa_phone'
      | 'auth_mfa_web_authn'
      | 'log_drain'
      | 'etl_pipeline'
    readonly variant: {
      readonly identifier:
        | 'ci_micro'
        | 'ci_small'
        | 'ci_medium'
        | 'ci_large'
        | 'ci_xlarge'
        | 'ci_2xlarge'
        | 'ci_4xlarge'
        | 'ci_8xlarge'
        | 'ci_12xlarge'
        | 'ci_16xlarge'
        | 'ci_24xlarge'
        | 'ci_24xlarge_optimized_cpu'
        | 'ci_24xlarge_optimized_memory'
        | 'ci_24xlarge_high_memory'
        | 'ci_48xlarge'
        | 'ci_48xlarge_optimized_cpu'
        | 'ci_48xlarge_optimized_memory'
        | 'ci_48xlarge_high_memory'
        | 'cd_default'
        | 'pitr_7'
        | 'pitr_14'
        | 'pitr_28'
        | 'ipv4_default'
        | 'auth_mfa_phone_default'
        | 'auth_mfa_web_authn_default'
        | 'log_drain_default'
        | 'etl_pipeline_default'
      readonly name: string
      readonly price_description: string
      readonly price_type: 'fixed' | 'usage'
      readonly price_interval: 'monthly' | 'hourly'
      readonly price: number
      readonly meta?: JsonValue_Output
    }
  }>
  readonly available_addons: globalThis.ReadonlyArray<{
    readonly type:
      | 'custom_domain'
      | 'compute_instance'
      | 'pitr'
      | 'ipv4'
      | 'auth_mfa_phone'
      | 'auth_mfa_web_authn'
      | 'log_drain'
      | 'etl_pipeline'
    readonly name: string
    readonly variants: globalThis.ReadonlyArray<{
      readonly identifier:
        | 'ci_micro'
        | 'ci_small'
        | 'ci_medium'
        | 'ci_large'
        | 'ci_xlarge'
        | 'ci_2xlarge'
        | 'ci_4xlarge'
        | 'ci_8xlarge'
        | 'ci_12xlarge'
        | 'ci_16xlarge'
        | 'ci_24xlarge'
        | 'ci_24xlarge_optimized_cpu'
        | 'ci_24xlarge_optimized_memory'
        | 'ci_24xlarge_high_memory'
        | 'ci_48xlarge'
        | 'ci_48xlarge_optimized_cpu'
        | 'ci_48xlarge_optimized_memory'
        | 'ci_48xlarge_high_memory'
        | 'cd_default'
        | 'pitr_7'
        | 'pitr_14'
        | 'pitr_28'
        | 'ipv4_default'
        | 'auth_mfa_phone_default'
        | 'auth_mfa_web_authn_default'
        | 'log_drain_default'
        | 'etl_pipeline_default'
      readonly name: string
      readonly price_description: string
      readonly price_type: 'fixed' | 'usage'
      readonly price_interval: 'monthly' | 'hourly'
      readonly price: number
      readonly meta?: JsonValue_Output
    }>
  }>
}

export type UpdateAddonBody = {
  readonly addon_variant:
    | 'ci_micro'
    | 'ci_small'
    | 'ci_medium'
    | 'ci_large'
    | 'ci_xlarge'
    | 'ci_2xlarge'
    | 'ci_4xlarge'
    | 'ci_8xlarge'
    | 'ci_12xlarge'
    | 'ci_16xlarge'
    | 'ci_24xlarge'
    | 'ci_24xlarge_optimized_cpu'
    | 'ci_24xlarge_optimized_memory'
    | 'ci_24xlarge_high_memory'
    | 'ci_48xlarge'
    | 'ci_48xlarge_optimized_cpu'
    | 'ci_48xlarge_optimized_memory'
    | 'ci_48xlarge_high_memory'
    | 'cd_default'
    | 'pitr_7'
    | 'pitr_14'
    | 'pitr_28'
    | 'ipv4_default'
    | 'auth_mfa_phone_default'
    | 'auth_mfa_web_authn_default'
    | 'log_drain_default'
    | 'etl_pipeline_default'
  readonly addon_type:
    | 'custom_domain'
    | 'compute_instance'
    | 'pitr'
    | 'ipv4'
    | 'auth_mfa_phone'
    | 'auth_mfa_web_authn'
    | 'log_drain'
    | 'etl_pipeline'
}

export type PgbouncerConfigResponse_Output = {
  readonly ignore_startup_parameters?: string
  readonly pool_mode: 'transaction' | 'session' | 'statement'
  readonly default_pool_size?: number | null
  readonly max_client_conn?: number | null
  readonly server_idle_timeout?: number | null
  readonly server_lifetime?: number | null
  readonly query_wait_timeout?: number | null
  readonly reserve_pool_size?: number | null
  readonly inserted_at: string
  readonly db_dns_name: string
  readonly db_user: string
  readonly db_host: string
  readonly db_port: number
  readonly db_name: string
  readonly ssl_enforced: boolean
  readonly pgbouncer_enabled: boolean
  readonly connection_string: string
}

export type PgbouncerStatusResponse_Output = { readonly active: boolean }

export type UpdatePgbouncerConfigBody = {
  readonly default_pool_size?: number | null
  readonly ignore_startup_parameters?: string
  readonly pgbouncer_enabled?: boolean
  readonly pool_mode?: 'transaction' | 'session' | 'statement'
  readonly max_client_conn?: number
  readonly server_idle_timeout?: number
  readonly server_lifetime?: number
  readonly query_wait_timeout?: number
  readonly reserve_pool_size?: number
}

export type UpdatePoolingConfigResponse_Output = {
  readonly pgbouncer_enabled: boolean
  readonly pgbouncer_status: 'COMING_UP' | 'COMING_DOWN' | 'RELOADING' | 'ENABLED' | 'DISABLED'
  readonly ignore_startup_parameters?: string | null
  readonly pool_mode?: 'transaction' | 'session' | 'statement' | null
  readonly default_pool_size?: number | null
  readonly max_client_conn?: number | null
  readonly server_idle_timeout?: number | null
  readonly server_lifetime?: number | null
}

export type GetPostgrestConfigResponse_Output = {
  readonly db_schema: string
  readonly db_anon_role: string
  readonly role_claim_key: string
  readonly jwt_secret: string
  readonly max_rows: number
  readonly db_extra_search_path: string
}

export type UpdatePostgrestConfigBody = {
  readonly db_extra_search_path?: string
  readonly db_schema?: string
  readonly max_rows?: number
  readonly db_pool?: number
  readonly db_pool_acquisition_timeout?: number
  readonly db_pool_max_lifetime?: number
  readonly db_pool_max_idletime?: number
}

export type UpdatePostgrestConfigResponse_Output = {
  readonly db_schema: string
  readonly max_rows: number
  readonly db_extra_search_path: string
  readonly db_pool: number | null
  readonly db_pool_acquisition_timeout: number | null
  readonly db_pool_max_lifetime: number | null
  readonly db_pool_max_idletime: number | null
}

export type GetJwtSecretUpdateStatus_Output = {
  readonly update_status: {
    readonly change_tracking_id: string
    readonly status: 0 | 1 | 2
    readonly progress: 0 | 1 | 2 | 3 | 4 | 5
    readonly error?: 0 | 1 | 2 | 3 | 4 | 5
  } | null
}

export type UpdateSecretsConfigBody = {
  readonly jwt_secret: string
  readonly change_tracking_id: string
}

export type UpdateSecretsResponse_Output = { readonly message: string }

export type StorageConfigResponse_Output = {
  readonly fileSizeLimit: number
  readonly features: {
    readonly imageTransformation: { readonly enabled: boolean }
    readonly s3Protocol: { readonly enabled: boolean }
    readonly purgeCache: { readonly enabled: boolean }
    readonly icebergCatalog: {
      readonly enabled: boolean
      readonly maxNamespaces: number
      readonly maxTables: number
      readonly maxCatalogs: number
    }
    readonly vectorBuckets: {
      readonly enabled: boolean
      readonly maxBuckets: number
      readonly maxIndexes: number
    }
  }
  readonly capabilities: {
    readonly list_v2: boolean
    readonly iceberg_catalog: boolean
    readonly object_versioning: boolean
  }
  readonly external: { readonly upstreamTarget: 'main' | 'canary' }
  readonly migrationVersion: string | null
}

export type UpdateStorageConfigBody = {
  readonly fileSizeLimit?: number
  readonly features?: {
    readonly imageTransformation?: { readonly enabled: boolean }
    readonly s3Protocol?: { readonly enabled: boolean }
    readonly purgeCache?: { readonly enabled: boolean }
    readonly icebergCatalog?: {
      readonly enabled: boolean
      readonly maxNamespaces: number
      readonly maxTables: number
      readonly maxCatalogs: number
    }
    readonly vectorBuckets?: {
      readonly enabled: boolean
      readonly maxBuckets: number
      readonly maxIndexes: number
    }
  }
  readonly external?: { readonly upstreamTarget: 'main' | 'canary' }
}

export type SupavisorConfigResponse_Output = {
  readonly identifier: string
  readonly database_type: 'PRIMARY' | 'READ_REPLICA'
  readonly is_using_scram_auth: boolean
  readonly db_user: string
  readonly db_host: string
  readonly db_port: number
  readonly db_name: string
  readonly connection_string: string
  readonly connectionString: string
  readonly default_pool_size: number | null
  readonly max_client_conn: number | null
  readonly pool_mode: 'transaction' | 'session'
}

export type RealtimeConfigResponse_Output = {
  readonly private_only?: boolean | null
  readonly connection_pool?: number | null
  readonly postgres_changes_pool?: number | null
  readonly max_concurrent_users?: number | null
  readonly max_events_per_second?: number | null
  readonly max_bytes_per_second?: number | null
  readonly max_channels_per_client?: number | null
  readonly max_joins_per_second?: number | null
  readonly max_presence_events_per_second?: number | null
  readonly max_payload_size_in_kb?: number | null
  readonly suspend?: boolean | null
  readonly presence_enabled?: boolean | null
  readonly admin_suspended_at?: string | null
}

export type UpdateRealtimeConfigBody = {
  readonly private_only?: boolean
  readonly connection_pool?: number
  readonly postgres_changes_pool?: number
  readonly max_concurrent_users?: number
  readonly max_events_per_second?: number
  readonly max_bytes_per_second?: number
  readonly max_channels_per_client?: number
  readonly max_joins_per_second?: number
  readonly max_presence_events_per_second?: number
  readonly max_payload_size_in_kb?: number
  readonly suspend?: boolean
  readonly presence_enabled?: boolean
}

export type CreateTenantSourceResponse_Output = {
  readonly tenant_id: string
  readonly source_id: number
}

export type CreateReplicationDestinationPipelineBody = {
  readonly destination_name: string
  readonly destination_config:
    | {
        readonly big_query: {
          readonly project_id: string
          readonly dataset_id: string
          readonly service_account_key: string
          readonly max_staleness_mins?: number | null
          readonly connection_pool_size?: number | null
          readonly table_options?: {
            readonly tables?: globalThis.ReadonlyArray<{
              readonly table_id: number
              readonly cluster_by?: globalThis.ReadonlyArray<string>
              readonly partition_by?:
                | {
                    readonly kind: 'time_column'
                    readonly column: string
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | {
                    readonly kind: 'integer_range'
                    readonly column: string
                    readonly start: number
                    readonly end: number
                    readonly interval: number
                  }
                | {
                    readonly kind: 'ingestion_time'
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | null
            }>
          }
        }
      }
    | {
        readonly clickhouse: {
          readonly url: string
          readonly user: string
          readonly password?: string | null
          readonly database: string
          readonly engine?: 'merge_tree' | 'replacing_merge_tree'
        }
      }
    | {
        readonly ducklake:
          | {
              readonly catalog_url: string
              readonly data_path: string
              readonly pool_size?: number | null
              readonly s3_access_key_id?: string | null
              readonly s3_secret_access_key?: string | null
              readonly s3_region?: string | null
              readonly s3_endpoint?: string | null
              readonly s3_url_style?: 'path' | 'vhost' | null
              readonly s3_use_ssl?: boolean | null
              readonly metadata_schema?: string | null
              readonly table_namespace?: string | null
              readonly table_sorting?: {
                readonly tables?: globalThis.ReadonlyArray<{
                  readonly schema: string
                  readonly table: string
                  readonly sort_by:
                    | {
                        readonly kind: 'columns'
                        readonly columns: globalThis.ReadonlyArray<{
                          readonly name: string
                          readonly direction?: 'asc' | 'desc'
                          readonly nulls?: 'first' | 'last' | null
                        }>
                      }
                    | { readonly kind: 'primary_key' }
                }>
              }
            }
          | {
              readonly catalog:
                | {
                    readonly type: 'postgres_url'
                    readonly catalog_url: string
                    readonly pool_size?: number | null
                    readonly metadata_schema?: string | null
                  }
                | {
                    readonly type: 'supabase_project'
                    readonly project_ref: string
                    readonly pool_size?: number | null
                    readonly metadata_schema?: string | null
                  }
              readonly storage:
                | {
                    readonly type: 's3'
                    readonly data_path: string
                    readonly s3_access_key_id: string
                    readonly s3_secret_access_key: string
                    readonly s3_region: string
                    readonly s3_endpoint: string
                    readonly s3_url_style?: 'path' | 'vhost' | null
                    readonly s3_use_ssl?: boolean | null
                  }
                | {
                    readonly type: 'supabase_storage'
                    readonly project_ref: string
                    readonly bucket: string
                    readonly path?: string
                    readonly credential_description?: string
                  }
              readonly pool_size?: number | null
              readonly metadata_schema?: string | null
              readonly table_namespace?: string | null
              readonly table_sorting?: {
                readonly tables?: globalThis.ReadonlyArray<{
                  readonly schema: string
                  readonly table: string
                  readonly sort_by:
                    | {
                        readonly kind: 'columns'
                        readonly columns: globalThis.ReadonlyArray<{
                          readonly name: string
                          readonly direction?: 'asc' | 'desc'
                          readonly nulls?: 'first' | 'last' | null
                        }>
                      }
                    | { readonly kind: 'primary_key' }
                }>
              }
            }
      }
    | {
        readonly snowflake: {
          readonly account_id: string
          readonly user: string
          readonly private_key: string
          readonly private_key_passphrase?: string | null
          readonly database: string
          readonly schema: string
          readonly role?: string | null
        }
      }
  readonly source_id: number
  readonly pipeline_config: {
    readonly publication_name: string
    readonly batch?: {
      readonly max_fill_ms?: number
      readonly memory_budget_ratio?: number
      readonly max_bytes?: number
    } | null
    readonly table_error_retry_delay_ms?: number | null
    readonly table_error_retry_max_attempts?: number | null
    readonly max_table_sync_workers?: number | null
    readonly max_copy_connections_per_table?: number | null
    readonly memory_refresh_interval_ms?: number | null
    readonly replication_lag_refresh_interval_ms?: number | null
    readonly memory_backpressure?: {
      readonly activate_threshold: number
      readonly resume_threshold: number
    } | null
    readonly table_sync_copy?:
      | { readonly type: 'include_all_tables' }
      | { readonly type: 'skip_all_tables' }
      | { readonly type: 'include_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | { readonly type: 'skip_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | null
    readonly invalidated_slot_behavior?: 'error' | 'recreate' | null
    readonly log_level?: 'trace' | 'debug' | 'info' | 'warn' | 'error' | null
  }
}

export type CreateDestinationPipelineResponse_Output = {
  readonly destination_id: number
  readonly pipeline_id: string
}

export type UpdateReplicationDestinationPipelineBody = {
  readonly destination_name: string
  readonly destination_config:
    | {
        readonly big_query: {
          readonly project_id?: string | null
          readonly dataset_id?: string | null
          readonly service_account_key?: string | null
          readonly max_staleness_mins?: number | null
          readonly connection_pool_size?: number | null
          readonly table_options?: {
            readonly tables?: globalThis.ReadonlyArray<{
              readonly table_id: number
              readonly cluster_by?: globalThis.ReadonlyArray<string>
              readonly partition_by?:
                | {
                    readonly kind: 'time_column'
                    readonly column: string
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | {
                    readonly kind: 'integer_range'
                    readonly column: string
                    readonly start: number
                    readonly end: number
                    readonly interval: number
                  }
                | {
                    readonly kind: 'ingestion_time'
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | null
            }>
          } | null
        }
      }
    | {
        readonly clickhouse: {
          readonly url?: string | null
          readonly user?: string | null
          readonly password?: string | null
          readonly database?: string | null
          readonly engine?: 'merge_tree' | 'replacing_merge_tree' | null
        }
      }
    | {
        readonly ducklake:
          | {
              readonly catalog_url?: string | null
              readonly data_path?: string | null
              readonly pool_size?: number | null
              readonly s3_access_key_id?: string | null
              readonly s3_secret_access_key?: string | null
              readonly s3_region?: string | null
              readonly s3_endpoint?: string | null
              readonly s3_url_style?: 'path' | 'vhost' | null
              readonly s3_use_ssl?: boolean | null
              readonly metadata_schema?: string | null
              readonly table_namespace?: string | null
              readonly table_sorting?: {
                readonly tables?: globalThis.ReadonlyArray<{
                  readonly schema: string
                  readonly table: string
                  readonly sort_by:
                    | {
                        readonly kind: 'columns'
                        readonly columns: globalThis.ReadonlyArray<{
                          readonly name: string
                          readonly direction?: 'asc' | 'desc'
                          readonly nulls?: 'first' | 'last' | null
                        }>
                      }
                    | { readonly kind: 'primary_key' }
                }>
              } | null
            }
          | {
              readonly catalog:
                | {
                    readonly type: 'postgres_url'
                    readonly catalog_url: string
                    readonly pool_size?: number | null
                    readonly metadata_schema?: string | null
                  }
                | {
                    readonly type: 'supabase_project'
                    readonly project_ref: string
                    readonly pool_size?: number | null
                    readonly metadata_schema?: string | null
                  }
              readonly storage:
                | {
                    readonly type: 's3'
                    readonly data_path: string
                    readonly s3_access_key_id: string
                    readonly s3_secret_access_key: string
                    readonly s3_region: string
                    readonly s3_endpoint: string
                    readonly s3_url_style?: 'path' | 'vhost' | null
                    readonly s3_use_ssl?: boolean | null
                  }
                | {
                    readonly type: 'supabase_storage'
                    readonly project_ref: string
                    readonly bucket: string
                    readonly path?: string
                    readonly credential_description?: string
                  }
              readonly pool_size?: number | null
              readonly metadata_schema?: string | null
              readonly table_namespace?: string | null
              readonly table_sorting?: {
                readonly tables?: globalThis.ReadonlyArray<{
                  readonly schema: string
                  readonly table: string
                  readonly sort_by:
                    | {
                        readonly kind: 'columns'
                        readonly columns: globalThis.ReadonlyArray<{
                          readonly name: string
                          readonly direction?: 'asc' | 'desc'
                          readonly nulls?: 'first' | 'last' | null
                        }>
                      }
                    | { readonly kind: 'primary_key' }
                }>
              } | null
            }
      }
    | {
        readonly snowflake: {
          readonly account_id?: string | null
          readonly user?: string | null
          readonly private_key?: string | null
          readonly private_key_passphrase?: string | null
          readonly database?: string | null
          readonly schema?: string | null
          readonly role?: string | null
        }
      }
  readonly source_id: number
  readonly pipeline_config: {
    readonly publication_name?: string | null
    readonly batch?: {
      readonly max_fill_ms?: number
      readonly memory_budget_ratio?: number
      readonly max_bytes?: number
    } | null
    readonly table_error_retry_delay_ms?: number | null
    readonly table_error_retry_max_attempts?: number | null
    readonly max_table_sync_workers?: number | null
    readonly max_copy_connections_per_table?: number | null
    readonly memory_refresh_interval_ms?: number | null
    readonly replication_lag_refresh_interval_ms?: number | null
    readonly memory_backpressure?: {
      readonly activate_threshold: number
      readonly resume_threshold: number
    } | null
    readonly table_sync_copy?:
      | { readonly type: 'include_all_tables' }
      | { readonly type: 'skip_all_tables' }
      | { readonly type: 'include_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | { readonly type: 'skip_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | null
    readonly invalidated_slot_behavior?: 'error' | 'recreate' | null
    readonly log_level?: 'trace' | 'debug' | 'info' | 'warn' | 'error' | null
  }
}

export type DeleteDestinationPipelineResponse_Output = {
  readonly destination_id: number
  readonly pipeline_id: string
  readonly destination_deleted: boolean
}

export type SourcesResponse_Output = {
  readonly sources: globalThis.ReadonlyArray<{
    readonly tenant_id: string
    readonly id: number
    readonly name: string
    readonly config: {
      readonly host: string
      readonly port: number
      readonly name: string
      readonly username: string
    }
  }>
}

export type CreateSourceResponse_Output = { readonly id: number }

export type PublicationsResponse_Output = {
  readonly publications: globalThis.ReadonlyArray<{
    readonly name: string
    readonly tables: globalThis.ReadonlyArray<{
      readonly id: number
      readonly schema: string
      readonly name: string
    }>
  }>
}

export type TablesResponse_Output = {
  readonly tables: globalThis.ReadonlyArray<{
    readonly id: number
    readonly schema: string
    readonly name: string
  }>
}

export type CostEstimateResponse_Output = {
  readonly currency: 'usd'
  readonly pipeline: { readonly hourly_cost: number; readonly monthly_cost: number }
  readonly table_copy: {
    readonly rate_per_gb: number
    readonly total_bytes: number
    readonly total_cost: number
    readonly tables: globalThis.ReadonlyArray<{
      readonly schema: string
      readonly name: string
      readonly estimated_bytes: number
      readonly estimated_cost: number
      readonly is_row_filtered: boolean
    }>
  }
  readonly streaming: { readonly rate_per_gb: number }
}

export type CreatePublicationBody = {
  readonly name: string
  readonly tables: globalThis.ReadonlyArray<{ readonly schema: string; readonly name: string }>
}

export type UpdatePublicationBody = {
  readonly tables: globalThis.ReadonlyArray<{ readonly schema: string; readonly name: string }>
}

export type DestinationsResponse_Output = {
  readonly destinations: globalThis.ReadonlyArray<{
    readonly tenant_id: string
    readonly id: number
    readonly name: string
    readonly config:
      | {
          readonly big_query: {
            readonly project_id: string
            readonly dataset_id: string
            readonly max_staleness_mins?: number | null
            readonly connection_pool_size?: number | null
            readonly table_options?: {
              readonly tables?: globalThis.ReadonlyArray<{
                readonly table_id: number
                readonly cluster_by?: globalThis.ReadonlyArray<string>
                readonly partition_by?:
                  | {
                      readonly kind: 'time_column'
                      readonly column: string
                      readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                    }
                  | {
                      readonly kind: 'integer_range'
                      readonly column: string
                      readonly start: number
                      readonly end: number
                      readonly interval: number
                    }
                  | {
                      readonly kind: 'ingestion_time'
                      readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                    }
                  | null
              }>
            }
          }
        }
      | {
          readonly clickhouse: {
            readonly url: string
            readonly user: string
            readonly database: string
            readonly engine: 'merge_tree' | 'replacing_merge_tree'
          }
        }
      | {
          readonly ducklake: {
            readonly data_path: string
            readonly pool_size?: number | null
            readonly s3_region?: string | null
            readonly s3_endpoint?: string | null
            readonly s3_url_style?: string | null
            readonly s3_use_ssl?: boolean | null
            readonly metadata_schema?: string | null
            readonly table_namespace?: string | null
            readonly table_sorting?: {
              readonly tables: globalThis.ReadonlyArray<{
                readonly schema: string
                readonly table: string
                readonly sort_by:
                  | {
                      readonly kind: 'columns'
                      readonly columns: globalThis.ReadonlyArray<{
                        readonly name: string
                        readonly direction: 'asc' | 'desc'
                        readonly nulls?: 'first' | 'last' | null
                      }>
                    }
                  | { readonly kind: 'primary_key' }
              }>
            }
          }
        }
      | {
          readonly snowflake: {
            readonly account_id: string
            readonly user: string
            readonly database: string
            readonly schema: string
            readonly role?: string | null
          }
        }
      | { readonly unknown: { readonly [x: string]: unknown } }
  }>
}

export type CreateDestinationBody = {
  readonly name: string
  readonly config:
    | {
        readonly big_query: {
          readonly project_id: string
          readonly dataset_id: string
          readonly service_account_key: string
          readonly max_staleness_mins?: number | null
          readonly connection_pool_size?: number | null
          readonly table_options?: {
            readonly tables?: globalThis.ReadonlyArray<{
              readonly table_id: number
              readonly cluster_by?: globalThis.ReadonlyArray<string>
              readonly partition_by?:
                | {
                    readonly kind: 'time_column'
                    readonly column: string
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | {
                    readonly kind: 'integer_range'
                    readonly column: string
                    readonly start: number
                    readonly end: number
                    readonly interval: number
                  }
                | {
                    readonly kind: 'ingestion_time'
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | null
            }>
          }
        }
      }
    | {
        readonly clickhouse: {
          readonly url: string
          readonly user: string
          readonly password?: string | null
          readonly database: string
          readonly engine?: 'merge_tree' | 'replacing_merge_tree'
        }
      }
    | {
        readonly ducklake:
          | {
              readonly catalog_url: string
              readonly data_path: string
              readonly pool_size?: number | null
              readonly s3_access_key_id?: string | null
              readonly s3_secret_access_key?: string | null
              readonly s3_region?: string | null
              readonly s3_endpoint?: string | null
              readonly s3_url_style?: 'path' | 'vhost' | null
              readonly s3_use_ssl?: boolean | null
              readonly metadata_schema?: string | null
              readonly table_namespace?: string | null
              readonly table_sorting?: {
                readonly tables?: globalThis.ReadonlyArray<{
                  readonly schema: string
                  readonly table: string
                  readonly sort_by:
                    | {
                        readonly kind: 'columns'
                        readonly columns: globalThis.ReadonlyArray<{
                          readonly name: string
                          readonly direction?: 'asc' | 'desc'
                          readonly nulls?: 'first' | 'last' | null
                        }>
                      }
                    | { readonly kind: 'primary_key' }
                }>
              }
            }
          | {
              readonly catalog:
                | {
                    readonly type: 'postgres_url'
                    readonly catalog_url: string
                    readonly pool_size?: number | null
                    readonly metadata_schema?: string | null
                  }
                | {
                    readonly type: 'supabase_project'
                    readonly project_ref: string
                    readonly pool_size?: number | null
                    readonly metadata_schema?: string | null
                  }
              readonly storage:
                | {
                    readonly type: 's3'
                    readonly data_path: string
                    readonly s3_access_key_id: string
                    readonly s3_secret_access_key: string
                    readonly s3_region: string
                    readonly s3_endpoint: string
                    readonly s3_url_style?: 'path' | 'vhost' | null
                    readonly s3_use_ssl?: boolean | null
                  }
                | {
                    readonly type: 'supabase_storage'
                    readonly project_ref: string
                    readonly bucket: string
                    readonly path?: string
                    readonly credential_description?: string
                  }
              readonly pool_size?: number | null
              readonly metadata_schema?: string | null
              readonly table_namespace?: string | null
              readonly table_sorting?: {
                readonly tables?: globalThis.ReadonlyArray<{
                  readonly schema: string
                  readonly table: string
                  readonly sort_by:
                    | {
                        readonly kind: 'columns'
                        readonly columns: globalThis.ReadonlyArray<{
                          readonly name: string
                          readonly direction?: 'asc' | 'desc'
                          readonly nulls?: 'first' | 'last' | null
                        }>
                      }
                    | { readonly kind: 'primary_key' }
                }>
              }
            }
      }
    | {
        readonly snowflake: {
          readonly account_id: string
          readonly user: string
          readonly private_key: string
          readonly private_key_passphrase?: string | null
          readonly database: string
          readonly schema: string
          readonly role?: string | null
        }
      }
}

export type CreateDestinationResponse_Output = { readonly id: number }

export type ValidateDestinationBody = {
  readonly source_id?: number | null
  readonly config:
    | {
        readonly big_query: {
          readonly project_id: string
          readonly dataset_id: string
          readonly service_account_key: string
          readonly max_staleness_mins?: number | null
          readonly connection_pool_size?: number | null
          readonly table_options?: {
            readonly tables?: globalThis.ReadonlyArray<{
              readonly table_id: number
              readonly cluster_by?: globalThis.ReadonlyArray<string>
              readonly partition_by?:
                | {
                    readonly kind: 'time_column'
                    readonly column: string
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | {
                    readonly kind: 'integer_range'
                    readonly column: string
                    readonly start: number
                    readonly end: number
                    readonly interval: number
                  }
                | {
                    readonly kind: 'ingestion_time'
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | null
            }>
          }
        }
      }
    | {
        readonly clickhouse: {
          readonly url: string
          readonly user: string
          readonly password?: string | null
          readonly database: string
          readonly engine?: 'merge_tree' | 'replacing_merge_tree'
        }
      }
    | {
        readonly ducklake:
          | {
              readonly catalog_url: string
              readonly data_path: string
              readonly pool_size?: number | null
              readonly s3_access_key_id?: string | null
              readonly s3_secret_access_key?: string | null
              readonly s3_region?: string | null
              readonly s3_endpoint?: string | null
              readonly s3_url_style?: 'path' | 'vhost' | null
              readonly s3_use_ssl?: boolean | null
              readonly metadata_schema?: string | null
              readonly table_namespace?: string | null
              readonly table_sorting?: {
                readonly tables?: globalThis.ReadonlyArray<{
                  readonly schema: string
                  readonly table: string
                  readonly sort_by:
                    | {
                        readonly kind: 'columns'
                        readonly columns: globalThis.ReadonlyArray<{
                          readonly name: string
                          readonly direction?: 'asc' | 'desc'
                          readonly nulls?: 'first' | 'last' | null
                        }>
                      }
                    | { readonly kind: 'primary_key' }
                }>
              }
            }
          | {
              readonly catalog:
                | {
                    readonly type: 'postgres_url'
                    readonly catalog_url: string
                    readonly pool_size?: number | null
                    readonly metadata_schema?: string | null
                  }
                | {
                    readonly type: 'supabase_project'
                    readonly project_ref: string
                    readonly pool_size?: number | null
                    readonly metadata_schema?: string | null
                  }
              readonly storage:
                | {
                    readonly type: 's3'
                    readonly data_path: string
                    readonly s3_access_key_id: string
                    readonly s3_secret_access_key: string
                    readonly s3_region: string
                    readonly s3_endpoint: string
                    readonly s3_url_style?: 'path' | 'vhost' | null
                    readonly s3_use_ssl?: boolean | null
                  }
                | {
                    readonly type: 'supabase_storage'
                    readonly project_ref: string
                    readonly bucket: string
                    readonly path?: string
                    readonly credential_description?: string
                  }
              readonly pool_size?: number | null
              readonly metadata_schema?: string | null
              readonly table_namespace?: string | null
              readonly table_sorting?: {
                readonly tables?: globalThis.ReadonlyArray<{
                  readonly schema: string
                  readonly table: string
                  readonly sort_by:
                    | {
                        readonly kind: 'columns'
                        readonly columns: globalThis.ReadonlyArray<{
                          readonly name: string
                          readonly direction?: 'asc' | 'desc'
                          readonly nulls?: 'first' | 'last' | null
                        }>
                      }
                    | { readonly kind: 'primary_key' }
                }>
              }
            }
      }
    | {
        readonly snowflake: {
          readonly account_id: string
          readonly user: string
          readonly private_key: string
          readonly private_key_passphrase?: string | null
          readonly database: string
          readonly schema: string
          readonly role?: string | null
        }
      }
  readonly pipeline_config?: {
    readonly publication_name: string
    readonly batch?: {
      readonly max_fill_ms?: number
      readonly memory_budget_ratio?: number
      readonly max_bytes?: number
    } | null
    readonly table_error_retry_delay_ms?: number | null
    readonly table_error_retry_max_attempts?: number | null
    readonly max_table_sync_workers?: number | null
    readonly max_copy_connections_per_table?: number | null
    readonly memory_refresh_interval_ms?: number | null
    readonly replication_lag_refresh_interval_ms?: number | null
    readonly memory_backpressure?: {
      readonly activate_threshold: number
      readonly resume_threshold: number
    } | null
    readonly table_sync_copy?:
      | { readonly type: 'include_all_tables' }
      | { readonly type: 'skip_all_tables' }
      | { readonly type: 'include_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | { readonly type: 'skip_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | null
    readonly invalidated_slot_behavior?: 'error' | 'recreate' | null
    readonly log_level?: 'trace' | 'debug' | 'info' | 'warn' | 'error' | null
  } | null
}

export type ValidateDestinationResponse_Output = {
  readonly validation_failures: globalThis.ReadonlyArray<{
    readonly name: string
    readonly reason: string
    readonly failure_type: 'critical' | 'warning'
  }>
}

export type UpdateDestinationBody = {
  readonly name: string
  readonly config:
    | {
        readonly big_query: {
          readonly project_id?: string | null
          readonly dataset_id?: string | null
          readonly service_account_key?: string | null
          readonly max_staleness_mins?: number | null
          readonly connection_pool_size?: number | null
          readonly table_options?: {
            readonly tables?: globalThis.ReadonlyArray<{
              readonly table_id: number
              readonly cluster_by?: globalThis.ReadonlyArray<string>
              readonly partition_by?:
                | {
                    readonly kind: 'time_column'
                    readonly column: string
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | {
                    readonly kind: 'integer_range'
                    readonly column: string
                    readonly start: number
                    readonly end: number
                    readonly interval: number
                  }
                | {
                    readonly kind: 'ingestion_time'
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | null
            }>
          } | null
        }
      }
    | {
        readonly clickhouse: {
          readonly url?: string | null
          readonly user?: string | null
          readonly password?: string | null
          readonly database?: string | null
          readonly engine?: 'merge_tree' | 'replacing_merge_tree' | null
        }
      }
    | {
        readonly ducklake:
          | {
              readonly catalog_url?: string | null
              readonly data_path?: string | null
              readonly pool_size?: number | null
              readonly s3_access_key_id?: string | null
              readonly s3_secret_access_key?: string | null
              readonly s3_region?: string | null
              readonly s3_endpoint?: string | null
              readonly s3_url_style?: 'path' | 'vhost' | null
              readonly s3_use_ssl?: boolean | null
              readonly metadata_schema?: string | null
              readonly table_namespace?: string | null
              readonly table_sorting?: {
                readonly tables?: globalThis.ReadonlyArray<{
                  readonly schema: string
                  readonly table: string
                  readonly sort_by:
                    | {
                        readonly kind: 'columns'
                        readonly columns: globalThis.ReadonlyArray<{
                          readonly name: string
                          readonly direction?: 'asc' | 'desc'
                          readonly nulls?: 'first' | 'last' | null
                        }>
                      }
                    | { readonly kind: 'primary_key' }
                }>
              } | null
            }
          | {
              readonly catalog:
                | {
                    readonly type: 'postgres_url'
                    readonly catalog_url: string
                    readonly pool_size?: number | null
                    readonly metadata_schema?: string | null
                  }
                | {
                    readonly type: 'supabase_project'
                    readonly project_ref: string
                    readonly pool_size?: number | null
                    readonly metadata_schema?: string | null
                  }
              readonly storage:
                | {
                    readonly type: 's3'
                    readonly data_path: string
                    readonly s3_access_key_id: string
                    readonly s3_secret_access_key: string
                    readonly s3_region: string
                    readonly s3_endpoint: string
                    readonly s3_url_style?: 'path' | 'vhost' | null
                    readonly s3_use_ssl?: boolean | null
                  }
                | {
                    readonly type: 'supabase_storage'
                    readonly project_ref: string
                    readonly bucket: string
                    readonly path?: string
                    readonly credential_description?: string
                  }
              readonly pool_size?: number | null
              readonly metadata_schema?: string | null
              readonly table_namespace?: string | null
              readonly table_sorting?: {
                readonly tables?: globalThis.ReadonlyArray<{
                  readonly schema: string
                  readonly table: string
                  readonly sort_by:
                    | {
                        readonly kind: 'columns'
                        readonly columns: globalThis.ReadonlyArray<{
                          readonly name: string
                          readonly direction?: 'asc' | 'desc'
                          readonly nulls?: 'first' | 'last' | null
                        }>
                      }
                    | { readonly kind: 'primary_key' }
                }>
              } | null
            }
      }
    | {
        readonly snowflake: {
          readonly account_id?: string | null
          readonly user?: string | null
          readonly private_key?: string | null
          readonly private_key_passphrase?: string | null
          readonly database?: string | null
          readonly schema?: string | null
          readonly role?: string | null
        }
      }
}

export type DestinationResponse_Output = {
  readonly tenant_id: string
  readonly id: number
  readonly name: string
  readonly config:
    | {
        readonly big_query: {
          readonly project_id: string
          readonly dataset_id: string
          readonly max_staleness_mins?: number | null
          readonly connection_pool_size?: number | null
          readonly table_options?: {
            readonly tables?: globalThis.ReadonlyArray<{
              readonly table_id: number
              readonly cluster_by?: globalThis.ReadonlyArray<string>
              readonly partition_by?:
                | {
                    readonly kind: 'time_column'
                    readonly column: string
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | {
                    readonly kind: 'integer_range'
                    readonly column: string
                    readonly start: number
                    readonly end: number
                    readonly interval: number
                  }
                | {
                    readonly kind: 'ingestion_time'
                    readonly granularity?: 'hour' | 'day' | 'month' | 'year'
                  }
                | null
            }>
          }
        }
      }
    | {
        readonly clickhouse: {
          readonly url: string
          readonly user: string
          readonly database: string
          readonly engine: 'merge_tree' | 'replacing_merge_tree'
        }
      }
    | {
        readonly ducklake: {
          readonly data_path: string
          readonly pool_size?: number | null
          readonly s3_region?: string | null
          readonly s3_endpoint?: string | null
          readonly s3_url_style?: string | null
          readonly s3_use_ssl?: boolean | null
          readonly metadata_schema?: string | null
          readonly table_namespace?: string | null
          readonly table_sorting?: {
            readonly tables: globalThis.ReadonlyArray<{
              readonly schema: string
              readonly table: string
              readonly sort_by:
                | {
                    readonly kind: 'columns'
                    readonly columns: globalThis.ReadonlyArray<{
                      readonly name: string
                      readonly direction: 'asc' | 'desc'
                      readonly nulls?: 'first' | 'last' | null
                    }>
                  }
                | { readonly kind: 'primary_key' }
            }>
          }
        }
      }
    | {
        readonly snowflake: {
          readonly account_id: string
          readonly user: string
          readonly database: string
          readonly schema: string
          readonly role?: string | null
        }
      }
    | { readonly unknown: { readonly [x: string]: unknown } }
}

export type PipelinesResponse_Output = {
  readonly pipelines: globalThis.ReadonlyArray<{
    readonly cluster_id: string
    readonly id: string
    readonly tenant_id: string
    readonly source_id: number
    readonly source_name: string
    readonly destination_id: number
    readonly destination_name: string
    readonly replicator_id: number
    readonly config: {
      readonly publication_name: string
      readonly batch?: {
        readonly max_fill_ms?: number
        readonly memory_budget_ratio?: number
        readonly max_bytes?: number
      } | null
      readonly table_error_retry_delay_ms?: number | null
      readonly table_error_retry_max_attempts?: number | null
      readonly max_table_sync_workers?: number | null
      readonly max_copy_connections_per_table?: number | null
      readonly memory_refresh_interval_ms?: number | null
      readonly replication_lag_refresh_interval_ms?: number | null
      readonly memory_backpressure?: {
        readonly activate_threshold: number
        readonly resume_threshold: number
      } | null
      readonly table_sync_copy?:
        | { readonly type: 'include_all_tables' }
        | { readonly type: 'skip_all_tables' }
        | { readonly type: 'include_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
        | { readonly type: 'skip_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
        | null
      readonly invalidated_slot_behavior?: 'error' | 'recreate' | null
      readonly log_level?: 'trace' | 'debug' | 'info' | 'warn' | 'error' | null
    }
    readonly lifecycle_state: 'ready' | 'creating' | 'deleting' | 'moving' | 'moved' | 'unknown'
  }>
}

export type CreatePipelineBody = {
  readonly source_id: number
  readonly destination_id: number
  readonly config: {
    readonly publication_name: string
    readonly batch?: {
      readonly max_fill_ms?: number
      readonly memory_budget_ratio?: number
      readonly max_bytes?: number
    } | null
    readonly table_error_retry_delay_ms?: number | null
    readonly table_error_retry_max_attempts?: number | null
    readonly max_table_sync_workers?: number | null
    readonly max_copy_connections_per_table?: number | null
    readonly memory_refresh_interval_ms?: number | null
    readonly replication_lag_refresh_interval_ms?: number | null
    readonly memory_backpressure?: {
      readonly activate_threshold: number
      readonly resume_threshold: number
    } | null
    readonly table_sync_copy?:
      | { readonly type: 'include_all_tables' }
      | { readonly type: 'skip_all_tables' }
      | { readonly type: 'include_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | { readonly type: 'skip_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | null
    readonly invalidated_slot_behavior?: 'error' | 'recreate' | null
    readonly log_level?: 'trace' | 'debug' | 'info' | 'warn' | 'error' | null
  }
}

export type CreatePipelineResponse_Output = { readonly id: string }

export type ValidatePipelineBody = {
  readonly source_id: number
  readonly config: {
    readonly publication_name: string
    readonly batch?: {
      readonly max_fill_ms?: number
      readonly memory_budget_ratio?: number
      readonly max_bytes?: number
    } | null
    readonly table_error_retry_delay_ms?: number | null
    readonly table_error_retry_max_attempts?: number | null
    readonly max_table_sync_workers?: number | null
    readonly max_copy_connections_per_table?: number | null
    readonly memory_refresh_interval_ms?: number | null
    readonly replication_lag_refresh_interval_ms?: number | null
    readonly memory_backpressure?: {
      readonly activate_threshold: number
      readonly resume_threshold: number
    } | null
    readonly table_sync_copy?:
      | { readonly type: 'include_all_tables' }
      | { readonly type: 'skip_all_tables' }
      | { readonly type: 'include_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | { readonly type: 'skip_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | null
    readonly invalidated_slot_behavior?: 'error' | 'recreate' | null
    readonly log_level?: 'trace' | 'debug' | 'info' | 'warn' | 'error' | null
  }
}

export type ValidatePipelineResponse_Output = {
  readonly validation_failures: globalThis.ReadonlyArray<{
    readonly name: string
    readonly reason: string
    readonly failure_type: 'critical' | 'warning'
  }>
}

export type PipelineVersionResponse_Output = {
  readonly pipeline_id: string
  readonly version: { readonly id: number; readonly name: string }
  readonly new_version?: { readonly id: number; readonly name: string } | null
}

export type UpdatePipelineVersionBody = { readonly version_id: number }

export type PipelineStatusResponse_Output = {
  readonly pipeline_id: string
  readonly status: {
    readonly name: 'stopped' | 'starting' | 'started' | 'stopping' | 'unknown' | 'failed'
  }
  readonly diagnostic?: {
    readonly code:
      | 'out_of_memory'
      | 'process_exited'
      | 'crash_loop'
      | 'image_unavailable'
      | 'configuration_error'
      | 'startup_failed'
      | 'runtime_failed'
    readonly message: string
  } | null
}

export type PipelineReplicationStatusResponse_Output = {
  readonly pipeline_id: string
  readonly apply_lag?: {
    readonly active: boolean
    readonly wal_status?: 'reserved' | 'extended' | 'unreserved' | 'lost' | 'unknown' | null
    readonly restart_lsn_bytes?: number | null
    readonly confirmed_flush_lsn_bytes?: number | null
    readonly safe_wal_size_bytes?: number | null
    readonly write_lag?: number | null
    readonly flush_lag?: number | null
    readonly reply_time_lag?: number | null
  } | null
  readonly table_statuses: globalThis.ReadonlyArray<{
    readonly id: number
    readonly schema: string
    readonly name: string
    readonly table_id: number
    readonly table_name: string
    readonly state:
      | { readonly name: 'queued' }
      | { readonly name: 'copying_table' }
      | { readonly name: 'copied_table' }
      | { readonly name: 'following_wal' }
      | {
          readonly name: 'error'
          readonly reason: string
          readonly solution?: string | null
          readonly retry_policy:
            | { readonly policy: 'no_retry' }
            | { readonly policy: 'manual_retry' }
            | { readonly policy: 'timed_retry'; readonly next_retry: string }
        }
    readonly table_sync_lag?: {
      readonly active: boolean
      readonly wal_status?: 'reserved' | 'extended' | 'unreserved' | 'lost' | 'unknown' | null
      readonly restart_lsn_bytes?: number | null
      readonly confirmed_flush_lsn_bytes?: number | null
      readonly safe_wal_size_bytes?: number | null
      readonly write_lag?: number | null
      readonly flush_lag?: number | null
      readonly reply_time_lag?: number | null
    } | null
  }>
}

export type RollbackTablesBody = {
  readonly target:
    | { readonly type: 'single_table'; readonly table_id: number }
    | { readonly type: 'all_errored_tables' }
    | { readonly type: 'all_tables' }
}

export type RollbackTablesResponse_Output = {
  readonly pipeline_id: string
  readonly tables: globalThis.ReadonlyArray<{
    readonly table_id: number
    readonly new_state:
      | { readonly name: 'queued' }
      | { readonly name: 'copying_table' }
      | { readonly name: 'copied_table' }
      | { readonly name: 'following_wal' }
      | {
          readonly name: 'error'
          readonly reason: string
          readonly solution?: string | null
          readonly retry_policy:
            | { readonly policy: 'no_retry' }
            | { readonly policy: 'manual_retry' }
            | { readonly policy: 'timed_retry'; readonly next_retry: string }
        }
  }>
}

export type UpdatePipelineBody = {
  readonly source_id: number
  readonly destination_id: number
  readonly config: {
    readonly publication_name?: string | null
    readonly batch?: {
      readonly max_fill_ms?: number
      readonly memory_budget_ratio?: number
      readonly max_bytes?: number
    } | null
    readonly table_error_retry_delay_ms?: number | null
    readonly table_error_retry_max_attempts?: number | null
    readonly max_table_sync_workers?: number | null
    readonly max_copy_connections_per_table?: number | null
    readonly memory_refresh_interval_ms?: number | null
    readonly replication_lag_refresh_interval_ms?: number | null
    readonly memory_backpressure?: {
      readonly activate_threshold: number
      readonly resume_threshold: number
    } | null
    readonly table_sync_copy?:
      | { readonly type: 'include_all_tables' }
      | { readonly type: 'skip_all_tables' }
      | { readonly type: 'include_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | { readonly type: 'skip_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | null
    readonly invalidated_slot_behavior?: 'error' | 'recreate' | null
    readonly log_level?: 'trace' | 'debug' | 'info' | 'warn' | 'error' | null
  }
}

export type PipelineResponse_Output = {
  readonly cluster_id: string
  readonly id: string
  readonly tenant_id: string
  readonly source_id: number
  readonly source_name: string
  readonly destination_id: number
  readonly destination_name: string
  readonly replicator_id: number
  readonly config: {
    readonly publication_name: string
    readonly batch?: {
      readonly max_fill_ms?: number
      readonly memory_budget_ratio?: number
      readonly max_bytes?: number
    } | null
    readonly table_error_retry_delay_ms?: number | null
    readonly table_error_retry_max_attempts?: number | null
    readonly max_table_sync_workers?: number | null
    readonly max_copy_connections_per_table?: number | null
    readonly memory_refresh_interval_ms?: number | null
    readonly replication_lag_refresh_interval_ms?: number | null
    readonly memory_backpressure?: {
      readonly activate_threshold: number
      readonly resume_threshold: number
    } | null
    readonly table_sync_copy?:
      | { readonly type: 'include_all_tables' }
      | { readonly type: 'skip_all_tables' }
      | { readonly type: 'include_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | { readonly type: 'skip_tables'; readonly table_ids: globalThis.ReadonlyArray<number> }
      | null
    readonly invalidated_slot_behavior?: 'error' | 'recreate' | null
    readonly log_level?: 'trace' | 'debug' | 'info' | 'warn' | 'error' | null
  }
  readonly lifecycle_state: 'ready' | 'creating' | 'deleting' | 'moving' | 'moved' | 'unknown'
}

export type ReadTablesResponse_Output = {
  readonly tables: globalThis.ReadonlyArray<{
    readonly id: number
    readonly schema: string
    readonly name: string
    readonly kind: 'table' | 'partitioned_table'
    readonly partition_parent_id: number | null
  }>
}

export type ReadColumnsResponse_Output = {
  readonly columns: globalThis.ReadonlyArray<{
    readonly name: string
    readonly type: string
    readonly nullable: boolean
    readonly primary_key: boolean
  }>
}

export type ReadPublicationsResponse_Output = {
  readonly publications: globalThis.ReadonlyArray<{ readonly name: string }>
}

export type PublicationDetailsResponse_Output = {
  readonly name: string
  readonly config:
    | {
        readonly type: 'all_tables'
        readonly operations: globalThis.ReadonlyArray<'insert' | 'update' | 'delete' | 'truncate'>
        readonly publish_via_partition_root: boolean
        readonly publish_generated_columns?: 'none' | 'stored'
      }
    | {
        readonly type: 'tables_in_schema'
        readonly schemas: globalThis.ReadonlyArray<string>
        readonly operations: globalThis.ReadonlyArray<'insert' | 'update' | 'delete' | 'truncate'>
        readonly publish_via_partition_root: boolean
        readonly publish_generated_columns?: 'none' | 'stored'
      }
    | {
        readonly type: 'tables'
        readonly tables: globalThis.ReadonlyArray<{
          readonly id: number
          readonly schema: string
          readonly name: string
          readonly columns: globalThis.ReadonlyArray<string> | null
          readonly row_filter: string | null
        }>
        readonly operations: globalThis.ReadonlyArray<'insert' | 'update' | 'delete' | 'truncate'>
        readonly publish_via_partition_root: boolean
        readonly publish_generated_columns?: 'none' | 'stored'
      }
  readonly tables: globalThis.ReadonlyArray<{
    readonly id: number
    readonly schema: string
    readonly name: string
    readonly kind: 'table' | 'partitioned_table'
    readonly partition_parent_id: number | null
  }>
}

export type PutPublicationBody =
  | {
      readonly type: 'all_tables'
      readonly operations: globalThis.ReadonlyArray<'insert' | 'update' | 'delete' | 'truncate'>
      readonly publish_via_partition_root?: boolean
      readonly publish_generated_columns?: 'none' | 'stored' | null
    }
  | {
      readonly type: 'tables_in_schema'
      readonly schemas: globalThis.ReadonlyArray<string>
      readonly operations: globalThis.ReadonlyArray<'insert' | 'update' | 'delete' | 'truncate'>
      readonly publish_via_partition_root?: boolean
      readonly publish_generated_columns?: 'none' | 'stored' | null
    }
  | {
      readonly type: 'tables'
      readonly tables: globalThis.ReadonlyArray<{
        readonly id: number
        readonly columns?: globalThis.ReadonlyArray<string> | null
        readonly row_filter?: string | null
      }>
      readonly operations: globalThis.ReadonlyArray<'insert' | 'update' | 'delete' | 'truncate'>
      readonly publish_via_partition_root?: boolean
      readonly publish_generated_columns?: 'none' | 'stored' | null
    }

export type StorageBucketResponse_Output = {
  readonly id: string
  readonly name: string
  readonly owner: string
  readonly created_at: string
  readonly updated_at: string
  readonly public: boolean
  readonly file_size_limit?: number | null
  readonly allowed_mime_types?: globalThis.ReadonlyArray<string> | null
  readonly type?: 'STANDARD' | 'ANALYTICS' | string
  readonly versioning_status?: 'DISABLED' | 'ENABLED' | 'SUSPENDED'
}

export type UpdateStorageBucketBody = {
  readonly public: boolean
  readonly file_size_limit?: number | null
  readonly allowed_mime_types?: globalThis.ReadonlyArray<string> | null
  readonly versioning_status?: 'ENABLED' | 'SUSPENDED'
}

export type BucketLifecycleResponse_Output = {
  readonly rules: globalThis.ReadonlyArray<{
    readonly id?: string
    readonly status: string
    readonly filter: { readonly [x: string]: unknown }
    readonly noncurrent_version_expiration?: {
      readonly noncurrent_days: number
      readonly newer_noncurrent_versions?: number
    }
  }>
}

export type UpdateBucketLifecycleBody = {
  readonly rules: globalThis.ReadonlyArray<{
    readonly id?: string
    readonly status: 'Enabled' | 'Disabled'
    readonly filter: { readonly [x: string]: never }
    readonly noncurrent_version_expiration: {
      readonly noncurrent_days: number
      readonly newer_noncurrent_versions?: number
    }
  }>
}

export type CreateStorageBucketBody = {
  readonly id: string
  readonly public: boolean
  readonly file_size_limit?: number
  readonly allowed_mime_types?: globalThis.ReadonlyArray<string>
  readonly type?: 'STANDARD' | 'ANALYTICS'
  readonly versioning_status?: 'DISABLED' | 'ENABLED'
}

export type StorageAnalyticsBucketDeleteResponse_Output = { readonly message: string }

export type StorageAnalyticsBucketsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly name: string
    readonly created_at: string
    readonly updated_at: string
  }>
}

export type CreateStorageAnalyticsBucketBody = { readonly bucketName: string }

export type StorageAnalyticsBucketResponse_Output = {
  readonly name: string
  readonly created_at: string
  readonly updated_at: string
}

export type NamespacesResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{ readonly namespace: globalThis.ReadonlyArray<string> }>
}

export type CreateNamespaceBody = { readonly namespace: string }

export type StorageAnalyticsBucketNamespaceTablesResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly namespace: globalThis.ReadonlyArray<string>
    readonly name: string
  }>
}

export type CreateNamespaceTableBody = {
  readonly name: string
  readonly fields: globalThis.ReadonlyArray<{
    readonly id: number
    readonly name: string
    readonly type:
      | 'boolean'
      | 'int'
      | 'long'
      | 'float'
      | 'double'
      | 'string'
      | 'timestamp'
      | 'date'
      | 'time'
      | 'timestamptz'
      | 'uuid'
      | 'binary'
      | string
      | string
    readonly required: boolean
  }>
}

export type NamespaceTableResponse_Output = {
  readonly name?: string
  readonly location: string
  readonly schemas: globalThis.ReadonlyArray<{
    readonly type: string
    readonly fields: globalThis.ReadonlyArray<unknown>
  }>
  readonly 'current-schema-id': number
  readonly 'partition-specs': globalThis.ReadonlyArray<unknown>
  readonly 'default-spec-id'?: number
  readonly 'sort-orders': globalThis.ReadonlyArray<unknown>
  readonly 'default-sort-order-id'?: number
  readonly properties: { readonly [x: string]: string }
  readonly 'metadata-location'?: string
  readonly 'current-snapshot-id'?: number
  readonly snapshots?: globalThis.ReadonlyArray<unknown>
  readonly 'snapshot-log'?: globalThis.ReadonlyArray<unknown>
  readonly 'metadata-log'?: globalThis.ReadonlyArray<unknown>
  readonly refs?: { readonly [x: string]: unknown }
  readonly 'last-updated-ms'?: number
  readonly 'last-column-id'?: number
  readonly 'last-sequence-number'?: number
  readonly 'table-uuid'?: string
  readonly 'format-version'?: number
  readonly 'last-partition-id'?: number
}

export type StorageVectorBucketsResponse_Output = {
  readonly vectorBuckets: globalThis.ReadonlyArray<{ readonly vectorBucketName: string }>
  readonly nextToken?: string
}

export type CreateStorageVectorBucketBody = { readonly bucketName: string }

export type StorageVectorBucketResponse_Output = { readonly vectorBucketName: string }

export type StorageVectorBucketListIndexesResponse_Output = {
  readonly indexes: globalThis.ReadonlyArray<{
    readonly indexName: string
    readonly vectorBucketName: string
    readonly dataType: 'float32' | string
    readonly dimension: number
    readonly distanceMetric: 'cosine' | 'euclidean' | 'dotproduct' | string
    readonly metadataConfiguration?: {
      readonly nonFilterableMetadataKeys?: globalThis.ReadonlyArray<string>
    } | null
    readonly creationTime?: number
  }>
  readonly nextToken?: string
}

export type CreateBucketIndexBody = {
  readonly indexName: string
  readonly dataType: 'float32'
  readonly dimension: number
  readonly distanceMetric: 'cosine' | 'euclidean' | 'dotproduct'
  readonly metadataKeys?: globalThis.ReadonlyArray<string>
}

export type GetObjectsBody = {
  readonly path: string
  readonly options?: {
    readonly limit?: number
    readonly offset?: number
    readonly sortBy?: { readonly column?: string; readonly order?: string }
    readonly search?: string
    readonly noncurrentVersions?: 'exclude' | 'include' | 'only'
    readonly deleteMarkers?: 'exclude' | 'include' | 'only'
    readonly exactMatch?: boolean
  }
}

export type StorageObject_Output = {
  readonly name: string
  readonly bucket_id?: string
  readonly owner?: string
  readonly id: string | null
  readonly updated_at: string | null
  readonly created_at: string | null
  readonly last_accessed_at: string | null
  readonly metadata: { readonly [x: string]: unknown } | null
  readonly buckets?: {
    readonly id: string
    readonly name: string
    readonly owner: string
    readonly created_at: string
    readonly updated_at: string
    readonly public: boolean
    readonly file_size_limit?: number | null
    readonly allowed_mime_types?: globalThis.ReadonlyArray<string> | null
    readonly type?: 'STANDARD' | 'ANALYTICS' | string
    readonly versioning_status?: 'DISABLED' | 'ENABLED' | 'SUSPENDED'
  }
  readonly version?: string | null
  readonly archived_at?: string | null
  readonly is_delete_marker?: boolean | null
  readonly is_versioned?: boolean | null
}

export type GetObjectsV2Body = {
  readonly limit?: number
  readonly prefix?: string
  readonly cursor?: string
  readonly with_delimiter?: boolean
  readonly sortBy?: {
    readonly column: 'name' | 'updated_at' | 'created_at'
    readonly order?: 'asc' | 'desc'
  }
  readonly noncurrentVersions?: 'exclude' | 'include' | 'only'
  readonly deleteMarkers?: 'exclude' | 'include' | 'only'
  readonly exactMatch?: boolean
}

export type StorageListResponseV2_Output = {
  readonly hasNext: boolean
  readonly folders: globalThis.ReadonlyArray<{ readonly key?: string; readonly name: string }>
  readonly objects: globalThis.ReadonlyArray<{
    readonly key?: string
    readonly name: string
    readonly id: string
    readonly updated_at: string
    readonly created_at: string
    readonly last_accessed_at: string
    readonly metadata: {
      readonly eTag?: string | null
      readonly size?: number | null
      readonly mimetype?: string | null
      readonly cacheControl?: string | null
      readonly lastModified?: string | null
      readonly contentLength?: number | null
      readonly httpStatusCode?: number | null
    } | null
    readonly version?: string
    readonly archived_at?: string | null
    readonly is_delete_marker?: boolean
    readonly is_versioned?: boolean
  }>
  readonly nextCursor?: string
}

export type GetPublicUrlBody = {
  readonly path: string
  readonly options?: {
    readonly download?: boolean
    readonly downloadName?: string
    readonly transform?: {
      readonly width?: number
      readonly height?: number
      readonly resize?: 'cover' | 'contain' | 'fill'
      readonly quality?: number
      readonly format?: 'origin'
    }
    readonly versionId?: string
  }
}

export type PublicUrlResponse_Output = { readonly publicUrl: string }

export type GetSignedUrlBody = {
  readonly path: string
  readonly expiresIn: number
  readonly options?: {
    readonly download?: boolean
    readonly downloadName?: string
    readonly transform?: {
      readonly width?: number
      readonly height?: number
      readonly resize?: 'cover' | 'contain' | 'fill'
      readonly quality?: number
      readonly format?: 'origin'
    }
    readonly versionId?: string
  }
}

export type SignedUrlResponse_Output = { readonly signedUrl: string }

export type GetSignedUrlsBody = {
  readonly path: globalThis.ReadonlyArray<string>
  readonly expiresIn: number
  readonly options?: { readonly download?: boolean; readonly downloadName?: string }
}

export type SignedUrlsResponse_Output = {
  readonly signedUrl: string | null
  readonly error: string | null
  readonly path: string | null
}

export type CopyObjectBody = {
  readonly from: string
  readonly to: string
  readonly sourceVersionId?: string
}

export type CopyObjectResponse_Output = { readonly path: string }

export type MoveObjectBody = {
  readonly from: string
  readonly to: string
  readonly sourceVersionId?: string
}

export type DeleteObjectsBody = {
  readonly paths: globalThis.ReadonlyArray<
    string | { readonly path: string; readonly versionId: string }
  >
}

export type GetStorageCredentialsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly id: string
    readonly description: string
    readonly created_at: string
  }>
}

export type CreateStorageCredentialBody = { readonly description: string }

export type CreateStorageCredentialResponse_Output = {
  readonly id: string
  readonly access_key: string
  readonly secret_key: string
  readonly description: string
}

export type ListJwksResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly kid: string
    readonly kind: string
    readonly type: string
    readonly active: boolean
    readonly createdAt?: string
  }>
}

export type CreateStandbyJwkBody = { readonly type: 'HS512' | 'ES256' }

export type CreateStandbyJwkResponse_Output = { readonly kid: string }

export type ToggleJwkBody = { readonly active: boolean }

export type ToggleJwkResponse_Output = { readonly result: boolean }

export type GetArchiveResponse_Output = {
  readonly fileUrl: string
  readonly file_url: string
  readonly archive_empty: boolean
}

export type PurgeBucketCacheBody = { readonly bucket_id: string }

export type PurgeObjectCacheBody = { readonly bucket_id: string; readonly path: string }

export type WarehouseSetupStatusResponse_Output = {
  readonly dns?: {
    readonly hostname: string
    readonly region: string
    readonly status: 'pending' | 'ready' | 'error' | 'removed'
  }
  readonly delete_data?: boolean
  readonly error?: string
  readonly setup_status:
    | 'not_started'
    | 'setting_up'
    | 'copying'
    | 'complete'
    | 'error'
    | 'disabling'
    | 'disabled'
    | 'deletion_failed'
  readonly pipeline_id?: string
  readonly steps: globalThis.ReadonlyArray<{
    readonly name: 'warehouse_pipeline' | 'warehouse_copy'
    readonly status: 'waiting' | 'running' | 'completed' | 'error'
    readonly message?: string
  }>
  readonly tables: globalThis.ReadonlyArray<{
    readonly schema: string
    readonly name: string
    readonly state: 'syncing' | 'live' | 'error'
    readonly lag_ms?: number
    readonly last_synced_at?: string
    readonly copy_name: string
    readonly warehouse_size_bytes?: number
  }>
  readonly repair_available?: boolean
  readonly repair_reason?:
    | 'retries_exhausted'
    | 'confirmation_pending'
    | 'missing_registry_entry'
    | 'registry_status_unavailable'
}

export type WarehouseRepairResponse_Output = {
  readonly status: 'resynced' | 'already_in_sync' | 'operation_in_progress' | 'needs_attention'
  readonly reason?:
    | 'cleanup_identity_unverified'
    | 'conflicting_storage'
    | 'incomplete_setup'
    | 'legacy_revision_requires_review'
    | 'missing_placement'
    | 'missing_registry_entry'
    | 'missing_registry_operation'
    | 'registry_changed'
    | 'registry_conflict'
    | 'routing_conflict'
    | 'unverified_enablement'
    | 'unverified_legacy_operation'
    | 'unverified_placement'
    | 'unverified_storage_ownership'
}

export type WarehouseTablesResponse_Output = {
  readonly tables: globalThis.ReadonlyArray<{
    readonly schema: string
    readonly name: string
    readonly state: 'syncing' | 'live' | 'error'
    readonly lag_ms?: number
    readonly last_synced_at?: string
    readonly copy_name: string
    readonly warehouse_size_bytes?: number
  }>
}

export type WarehouseSetupBody = {
  readonly warehouse_region?: string
  readonly destination_project_ref?: string
  readonly targets: globalThis.ReadonlyArray<
    | { readonly type: 'schema'; readonly schema: string }
    | { readonly type: 'table'; readonly schema: string; readonly name: string }
  >
}

export type WarehouseSetupResponse_Output = {
  readonly tables: globalThis.ReadonlyArray<{
    readonly schema: string
    readonly name: string
    readonly state: 'syncing' | 'live' | 'error'
    readonly lag_ms?: number
    readonly last_synced_at?: string
    readonly copy_name: string
    readonly warehouse_size_bytes?: number
  }>
  readonly pipeline_id: string | null
}

export type WarehouseDeleteResponse_Output = { readonly status: 'accepted' }

export type WarehouseCatalogResponse_Output = {
  readonly enabled: boolean
  readonly credentials?: {
    readonly table_namespace?: string
    readonly catalog_url: string
    readonly data_path: string
    readonly s3_endpoint: string
    readonly s3_region: string
    readonly s3_access_key_id: string
    readonly s3_secret_access_key: string
    readonly metadata_schema: string
  }
}

export type UpdateWarehouseCatalogBody = { readonly enabled: boolean }

export type WarehouseMetricsResponse_Output = {
  readonly metrics: globalThis.ReadonlyArray<{
    readonly project_ref: string
    readonly metric:
      | 'query_rate'
      | 'query_error_rate'
      | 'query_timeout_rate'
      | 'query_canceled_rate'
      | 'query_duration_mean'
      | 'query_duration_p50'
      | 'query_duration_p95'
      | 'query_duration_p99'
      | 'duckdb_duration_mean'
      | 'assignment_wait_mean'
      | 'assignment_wait_p95'
      | 'query_in_flight'
      | 'admission_rejection_rate'
      | 'worker_admission_limit'
      | 'worker_admission_active'
      | 'worker_admission_pending'
      | 'worker_admission_occupied'
      | 'activation_rate'
      | 'activation_duration_mean'
      | 'activation_duration_p95'
      | 'rpc_rate'
      | 'rpc_duration_mean'
      | 'rpc_duration_p95'
      | 'ingestion_events_received_rate'
      | 'ingestion_events_processed_rate'
      | 'ingestion_bytes_received_rate'
      | 'ingestion_bytes_processed_rate'
      | 'replication_wal_lag_bytes'
      | 'replication_receive_wal_lag_bytes'
      | 'maintenance_request_rate'
      | 'maintenance_pause_active'
      | 'maintenance_pause_duration_mean'
      | 'maintenance_run_rate'
      | 'maintenance_results_available'
      | 'maintenance_merge_adjacent_files_created_rate'
      | 'maintenance_rewrite_data_files_created_rate'
      | 'maintenance_expired_snapshots_rate'
      | 'maintenance_cleaned_up_files_rate'
      | 'inline_flush_rows_rate'
      | 'inline_flush_rows_mean'
      | 'inline_flush_duration_mean'
      | 'table_active_data_files_mean'
      | 'table_active_data_bytes_mean'
      | 'table_active_data_file_avg_size_bytes_mean'
      | 'table_small_file_ratio_mean'
      | 'table_active_delete_files_mean'
      | 'table_active_delete_bytes_mean'
      | 'table_deleted_row_ratio_mean'
      | 'table_inlined_data_bytes'
      | 'catalog_active_data_files'
      | 'catalog_snapshots'
      | 'catalog_oldest_snapshot_age'
      | 'catalog_deletion_backlog_files'
      | 'catalog_deletion_backlog_bytes'
      | 'catalog_oldest_deletion_age'
    readonly unit:
      | 'per_second'
      | 'seconds'
      | 'queries'
      | 'grants'
      | 'bytes'
      | 'bytes_per_second'
      | 'files'
      | 'rows'
      | 'ratio'
      | 'boolean'
      | 'snapshots'
    readonly aggregation: 'rate' | 'sum' | 'mean' | 'p50' | 'p95' | 'p99' | 'occupied' | 'max'
    readonly definition: string
    readonly requested: {
      readonly metric:
        | 'query_rate'
        | 'query_error_rate'
        | 'query_timeout_rate'
        | 'query_canceled_rate'
        | 'query_duration_mean'
        | 'query_duration_p50'
        | 'query_duration_p95'
        | 'query_duration_p99'
        | 'duckdb_duration_mean'
        | 'assignment_wait_mean'
        | 'assignment_wait_p95'
        | 'query_in_flight'
        | 'admission_rejection_rate'
        | 'worker_admission_limit'
        | 'worker_admission_active'
        | 'worker_admission_pending'
        | 'worker_admission_occupied'
        | 'activation_rate'
        | 'activation_duration_mean'
        | 'activation_duration_p95'
        | 'rpc_rate'
        | 'rpc_duration_mean'
        | 'rpc_duration_p95'
        | 'ingestion_events_received_rate'
        | 'ingestion_events_processed_rate'
        | 'ingestion_bytes_received_rate'
        | 'ingestion_bytes_processed_rate'
        | 'replication_wal_lag_bytes'
        | 'replication_receive_wal_lag_bytes'
        | 'maintenance_request_rate'
        | 'maintenance_pause_active'
        | 'maintenance_pause_duration_mean'
        | 'maintenance_run_rate'
        | 'maintenance_results_available'
        | 'maintenance_merge_adjacent_files_created_rate'
        | 'maintenance_rewrite_data_files_created_rate'
        | 'maintenance_expired_snapshots_rate'
        | 'maintenance_cleaned_up_files_rate'
        | 'inline_flush_rows_rate'
        | 'inline_flush_rows_mean'
        | 'inline_flush_duration_mean'
        | 'table_active_data_files_mean'
        | 'table_active_data_bytes_mean'
        | 'table_active_data_file_avg_size_bytes_mean'
        | 'table_small_file_ratio_mean'
        | 'table_active_delete_files_mean'
        | 'table_active_delete_bytes_mean'
        | 'table_deleted_row_ratio_mean'
        | 'table_inlined_data_bytes'
        | 'catalog_active_data_files'
        | 'catalog_snapshots'
        | 'catalog_oldest_snapshot_age'
        | 'catalog_deletion_backlog_files'
        | 'catalog_deletion_backlog_bytes'
        | 'catalog_oldest_deletion_age'
      readonly start: number
      readonly end: number
      readonly step?: number
    }
    readonly effective: {
      readonly start: number
      readonly end: number
      readonly step: number
      readonly rate_window_seconds: number
    }
    readonly scrape_interval_seconds: number
    readonly availability:
      | 'ok'
      | 'partial'
      | 'stale'
      | 'no_data'
      | 'insufficient_data'
      | 'not_provisioned'
      | 'disabled'
      | 'unavailable'
    readonly last_sample_at: number | null
    readonly observation_freshness?: 'unknown'
    readonly series: globalThis.ReadonlyArray<{
      readonly labels: { readonly [x: string]: string }
      readonly points: globalThis.ReadonlyArray<{
        readonly timestamp: number
        readonly value: number | null
      }>
      readonly coverage: { readonly returned_points: number; readonly expected_points: number }
    }>
  }>
}

export type AccountRequestDetailsDto_Output = {
  readonly id: string
  readonly email: string
  readonly status: 'pending' | 'complete' | 'expired' | 'error'
  readonly expires_at: string
  readonly email_matches: boolean
  readonly linked_organization?: {
    readonly id: number
    readonly slug: string
    readonly name: string
  }
}

export type ConfirmResponseDto_Output = {
  readonly success: boolean
  readonly organization_slug: string
}

export type PerkApplicationLookupBody = { readonly stripeAtlasToken: string }

export type PerkApplicationDataResponse_Output = {
  readonly stripeAtlasToken: string
  readonly firstname?: string
  readonly lastname?: string
  readonly companyName?: string
}

export type StripeAtlasCompleteApplicationRequestBody = {
  readonly firstname: string
  readonly lastname: string
  readonly companyName: string
  readonly stripeAtlasToken: string
}

export type OverdueInvoiceCount_Output = {
  readonly organization_id: number
  readonly overdue_invoice_count: number
}

export type SetupIntentRequest = { readonly hcaptchaToken?: string }

export type TelemetryEventBodyV2 = {
  readonly action: string
  readonly page_url: string
  readonly page_title: string
  readonly pathname: string
  readonly custom_properties: { readonly [x: string]: unknown }
  readonly groups?: { readonly project?: string; readonly organization?: string }
  readonly ph: {
    readonly language: string
    readonly referrer: string
    readonly user_agent: string
    readonly search: string
    readonly viewport_height: number
    readonly viewport_width: number
  }
  readonly session_id?: string | null
}

export type TelemetryIdentifyBodyV2 = {
  readonly user_id: string
  readonly organization_slug?: string
  readonly project_ref?: string
  readonly anonymous_id?: string
}

export type TelemetryGroupsIdentityBody = {
  readonly organization_slug?: string
  readonly project_ref?: string
}

export type TelemetryGroupsResetBody = {
  readonly reset_organization?: boolean
  readonly reset_project?: boolean
}

export type TelemetryCallFeatureFlagsResponse_Output = { readonly [x: string]: unknown }

export type TelemetryFeatureFlagBody = {
  readonly feature_flag_name: string
  readonly feature_flag_value: unknown
  readonly platform?: string
}

export type VercelRedirectResponse_Output = { readonly url: string }

export type CreateVercelIntegrationBody = {
  readonly code: string
  readonly configuration_id: string
  readonly organization_slug: string
  readonly metadata: { readonly [x: string]: unknown }
  readonly source: string
  readonly teamId?: string
}

export type GetVercelProjectsResponse_Output = {
  readonly projects: globalThis.ReadonlyArray<{
    readonly id: string
    readonly name: string
    readonly framework?: string | null
    readonly link?: {
      readonly type?: string
      readonly deployHooks: globalThis.ReadonlyArray<{
        readonly createdAt?: number
        readonly id: string
        readonly name: string
        readonly ref: string
        readonly url: string
      }>
      readonly gitCredentialId?: string
      readonly productionBranch?: string
    }
  }>
  readonly pagination: {
    readonly count: number
    readonly next: number | null
    readonly prev: number | null
  }
}

export type CreateVercelConnectionsBody = {
  readonly organization_integration_id: string
  readonly connection: {
    readonly foreign_project_id: string
    readonly supabase_project_ref: string
    readonly metadata: { readonly [x: string]: unknown }
  }
}

export type CreateVercelConnectionResponse_Output = {
  readonly id: string
  readonly env_sync_error?: { readonly message: string }
}

export type UpdateVercelConnectionsBody = {
  readonly env_sync_targets?: globalThis.ReadonlyArray<'production' | 'preview' | 'development'>
  readonly public_env_var_prefix?: string
}

export type DeleteVercelConnectionResponse_Output = { readonly id: string }

export type GetProjectVercelConnectionsResponse_Output = {
  readonly integrations: globalThis.ReadonlyArray<{
    readonly id: string
    readonly inserted_at: string
    readonly updated_at: string
    readonly added_by: { readonly username: string; readonly primary_email: string }
    readonly organization_slug: string
    readonly connections: globalThis.ReadonlyArray<{
      readonly id: string
      readonly inserted_at: string
      readonly updated_at: string
      readonly organization_integration_id: string
      readonly supabase_project_ref: string
      readonly foreign_project_id: string
      readonly env_sync_targets: globalThis.ReadonlyArray<string>
      readonly public_env_var_prefix: string
      readonly added_by: { readonly username: string; readonly primary_email: string }
      readonly metadata: {
        readonly name: string
        readonly framework?: string | null
        readonly supabaseConfig: { readonly projectEnvVars: { readonly write: boolean } }
      }
    }>
    readonly metadata: {
      readonly account: {
        readonly name: string
        readonly type: string
        readonly avatar: string | null
        readonly source: string
        readonly team_id: string | null
        readonly team_slug: string | null
      }
      readonly configuration_id: string
    }
  }>
  readonly marketplace_integrations: globalThis.ReadonlyArray<{
    readonly id: string
    readonly inserted_at: string
    readonly updated_at: string
    readonly organization_slug: string
    readonly connections: globalThis.ReadonlyArray<{
      readonly id: string
      readonly inserted_at: string
      readonly updated_at: string
      readonly marketplace_installation_id: string
      readonly foreign_project_id: string
      readonly name: string
      readonly framework: string | null
      readonly vercel_owner_id: string | null
    }>
  }>
}

export type GitHubAuthorizationResponse_Output = {
  readonly id: number
  readonly user_id: number
  readonly sender_id: number
}

export type CreateGitHubAuthorizationBody = { readonly code: string }

export type ListGitHubConnectionsResponse_Output = {
  readonly connections: globalThis.ReadonlyArray<{
    readonly workdir: string
    readonly supabase_changes_only: boolean
    readonly branch_limit: number
    readonly new_branch_per_pr: boolean
    readonly id: number
    readonly inserted_at: string
    readonly updated_at: string
    readonly installation_id: number
    readonly project: { readonly id: number; readonly ref: string; readonly name: string }
    readonly repository: { readonly id: number; readonly name: string }
    readonly user: {
      readonly id: number
      readonly username: string
      readonly primary_email: string | null
    } | null
  }>
}

export type GetGitHubConnectionConfigResponse_Output = {
  readonly path: string
  readonly ref: string | null
  readonly sha: string
  readonly config: { readonly [x: string]: unknown }
}

export type CreateGitHubConnectionBody = {
  readonly workdir?: string
  readonly supabase_changes_only?: boolean
  readonly branch_limit?: number
  readonly new_branch_per_pr?: boolean
  readonly project_ref: string
  readonly installation_id: number
  readonly repository_id: number
}

export type CreateGitHubConnectionResponse_Output = {
  readonly workdir: string
  readonly supabase_changes_only: boolean
  readonly branch_limit: number
  readonly new_branch_per_pr: boolean
  readonly id: number
  readonly inserted_at: string
  readonly updated_at: string
  readonly installation_id: number
}

export type UpdateGitHubConnectionBody = {
  readonly workdir?: string
  readonly supabase_changes_only?: boolean
  readonly branch_limit?: number
  readonly new_branch_per_pr?: boolean
}

export type ListGitHubRepositoriesResponse_Output = {
  readonly partial_response_due_to_sso: boolean
  readonly repositories: globalThis.ReadonlyArray<{
    readonly id: number
    readonly name: string
    readonly installation_id: number
    readonly default_branch: string
  }>
}

export type ListRepositoryBranchesResponse_Output = {
  readonly branches: globalThis.ReadonlyArray<{ readonly name: string }>
}

export type GitHubBranchResponse_Output = { readonly name: string }

export type PartnerIntegrationsResponse_Output = { readonly redirectUrl: string }

export type PartnerIntegrationListResponse_Output = {
  readonly integrations: globalThis.ReadonlyArray<{
    readonly status: 'installing' | 'ready' | 'error'
    readonly version?: string
    readonly partner_links?: { readonly dashboard?: string; readonly manage?: string }
    readonly user_alert?: { readonly message: string }
    readonly listing_slug: string
  }>
}

export type PartnerIntegrationStatusResponse_Output = {
  readonly installed: boolean
  readonly install_state?: {
    readonly status: 'installing' | 'ready' | 'error'
    readonly version?: string
    readonly partner_links?: { readonly dashboard?: string; readonly manage?: string }
    readonly user_alert?: { readonly message: string }
  }
}

export type GetUserOrganizationIntegrationResponse = {
  readonly id: string
  readonly inserted_at: string
  readonly updated_at: string
  readonly metadata: JsonValue
  readonly integration: { readonly name: string }
  readonly added_by: { readonly username: string; readonly primary_email: string }
  readonly organization: { readonly slug: string }
}

export type GetOrganizationIntegrationResponse = {
  readonly id: string
  readonly inserted_at: string
  readonly updated_at: string
  readonly metadata: JsonValue
  readonly integration: { readonly name: string }
  readonly added_by: { readonly username: string; readonly primary_email: string }
  readonly organization: { readonly slug: string }
  readonly connections: globalThis.ReadonlyArray<{
    readonly id: string
    readonly inserted_at: string
    readonly updated_at: string
    readonly organization_integration_id: string
    readonly supabase_project_ref: string
    readonly added_by: { readonly username: string; readonly primary_email: string }
  }>
}

export type PrivateLinkResponse_Output = {
  readonly currentConfig: { readonly enabled: boolean }
  readonly appliedSuccessfully: boolean
}

export type UpdatePrivateLinkBody = { readonly requestedConfig: { readonly enabled: boolean } }

export type CreateCliLoginSessionBody = {
  readonly session_id: string
  readonly public_key: string
  readonly token_name?: string
}

export type GetOAuthAuthorizationResponse_Output = {
  readonly app_id: string
  readonly name: string
  readonly website: string
  readonly icon?: string
  readonly domain: string
  readonly redirect_uri: string
  readonly expires_at: string
  readonly approved_at?: string
  readonly approved_organization_slug?: string
  readonly approved_project_refs?: globalThis.ReadonlyArray<string>
  readonly scopes: globalThis.ReadonlyArray<
    | 'analytics:read'
    | 'analytics:write'
    | 'analytics_config:read'
    | 'analytics_config:write'
    | 'auth:read'
    | 'auth:write'
    | 'database:read'
    | 'database:write'
    | 'database_token_access:read'
    | 'database_token_access:write'
    | 'domains:read'
    | 'domains:write'
    | 'edge_functions:read'
    | 'edge_functions:write'
    | 'environment:read'
    | 'environment:write'
    | 'organizations:read'
    | 'organizations:write'
    | 'projects:read'
    | 'projects:write'
    | 'rest:read'
    | 'rest:write'
    | 'secrets:read'
    | 'secrets:write'
    | 'storage:read'
    | 'storage:write'
  >
  readonly registration_type: 'manual' | 'dynamic'
  readonly grant_kind: 'organization_bound' | 'member_bound'
  readonly project_scoping_mode: boolean
  readonly allow_partial_grants: boolean
}

export type DynamicRegisterOAuthAppBody = {
  readonly client_name: string
  readonly client_uri?: string
  readonly redirect_uris: globalThis.ReadonlyArray<string>
  readonly scope?: string
  readonly token_endpoint_auth_method?: string
  readonly grant_types?: globalThis.ReadonlyArray<string>
  readonly response_types?: globalThis.ReadonlyArray<string>
  readonly logo_uri?: string
}

export type CloudMarketplaceOnboardingInfoResponse_Output = {
  readonly plan_name_selected_on_marketplace: string
  readonly aws_contract_start_date: string
  readonly aws_contract_end_date: string
  readonly aws_contract_auto_renewal: boolean
  readonly aws_contract_settings_url: string
  readonly aws_contract_is_private_offer: boolean
  readonly organization_linking_eligibility: globalThis.ReadonlyArray<{
    readonly slug: string
    readonly is_eligible: boolean
    readonly reasons: globalThis.ReadonlyArray<
      | 'ALREADY_MANAGED_BY_PARTNER'
      | 'ALREADY_MANAGED_BY_PARTNER_AWS'
      | 'OVERDUE_INVOICES'
      | 'IN_ARREARS_BILLING_MODE'
    >
  }>
}

export type CloudMarketplaceContractLinkingEligibilityResponse_Output = {
  readonly eligibility: {
    readonly aws_agreement_id?: string
    readonly is_eligible: boolean
    readonly reasons: globalThis.ReadonlyArray<
      | 'AWS_ACTIVATE_CREDITS_DEAL'
      | 'AGREEMENT_BASED_OFFER'
      | 'NO_CONTRACT_FOUND'
      | 'CONTRACT_INACTIVE'
      | 'CONTRACT_TERMINATED_EARLY'
      | 'CONTRACT_IN_SETTLING_WINDOW'
    >
  }
}

export type NotificationResponse_Output = {
  readonly id: string
  readonly inserted_at: string
  readonly status: 'new' | 'seen' | 'archived'
  readonly priority: 'Critical' | 'Warning' | 'Info'
  readonly name: string
  readonly data: JsonValue_Output
  readonly meta: JsonValue_Output
}

export type NotificationsSummary_Output = {
  readonly unread_count: number
  readonly has_warning: boolean
  readonly has_critical: boolean
}

export type UpdateNotificationBody = globalThis.ReadonlyArray<{
  readonly id: string
  readonly status: 'new' | 'seen' | 'archived'
}>

export type ResetPasswordBody = { readonly email: string; readonly redirectTo?: string }

export type SignUpBody = {
  readonly email: string
  readonly password: string
  readonly redirectTo?: string
}

export type UpdateEmailBody = { readonly newEmail: string }

export type ProjectResourceWarningsResponse_Output = {
  readonly project: string
  readonly is_readonly_mode_enabled: boolean
  readonly need_pitr: 'critical' | 'warning' | null
  readonly disk_io_exhaustion: 'critical' | 'warning' | null
  readonly disk_space_exhaustion: 'critical' | 'warning' | null
  readonly cpu_exhaustion: 'critical' | 'warning' | null
  readonly memory_and_swap_exhaustion: 'critical' | 'warning' | null
  readonly auth_rate_limit_exhaustion: 'critical' | 'warning' | null
  readonly auth_restricted_email_sending: 'critical' | 'warning' | null
  readonly auth_email_offender: 'critical' | 'warning' | null
}

export type WorkflowRunResponse = {
  readonly id: string
  readonly branch_id: string
  readonly status:
    | 'CREATING_PROJECT'
    | 'RUNNING_MIGRATIONS'
    | 'MIGRATIONS_PASSED'
    | 'MIGRATIONS_FAILED'
    | 'FUNCTIONS_DEPLOYED'
    | 'FUNCTIONS_FAILED'
  readonly git_config?: unknown
  readonly workdir: string | null
  readonly check_run_id: number | null
  readonly created_at: string
  readonly updated_at: string
}

export type SendFeedbackBody = {
  readonly message: string
  readonly affectedServices?: string
  readonly library?: string
  readonly category: string
  readonly subject?: string
  readonly tags: globalThis.ReadonlyArray<string>
  readonly additionalRedirectUrls?: string
  readonly pathname?: string
  readonly projectRef?: string
  readonly organizationSlug?: string
  readonly severity?: string
  readonly siteUrl?: string
  readonly urlToAirTable?: string
  readonly allowSupportAccess?: boolean
  readonly verified?: boolean
  readonly browserInformation?: string
  readonly dashboardSentryIssueId?: string
  readonly dashboardLogs?: string
  readonly dashboardStudioVersion?: string
  readonly threadRef?: string
}

export type SendFeedbackResponse_Output = {
  readonly result: string
  readonly conversationId?: string
}

export type SendExitSurveyBody = {
  readonly projectRef?: string
  readonly orgSlug?: string
  readonly reasons: string
  readonly additionalFeedback?: string
  readonly exitAction?: string
}

export type SendUpgradeSurveyBody = {
  readonly orgSlug?: string
  readonly prevPlan?: string
  readonly currentPlan?: string
  readonly reasons: globalThis.ReadonlyArray<string>
  readonly additionalFeedback?: string
}

export type UpdateConversationCustomFieldsBody = {
  readonly org_id: number
  readonly project_ref?: string
  readonly category?: string
  readonly allow_support_access?: boolean
}

export type UpdateConversationCustomFieldsResponse_Output = { readonly result: 'success' }

export type SyncConversationMessagesBody = {
  readonly chatId: string
  readonly subject: string
  readonly conversationId?: string
  readonly messages: globalThis.ReadonlyArray<{
    readonly id: string
    readonly role: 'user' | 'assistant'
    readonly content: string
  }>
  readonly isInitial?: boolean
  readonly organizationSlug?: string
  readonly projectRef?: string
  readonly category?: string
  readonly severity?: string
  readonly affectedServices?: string
  readonly library?: string
  readonly allowSupportAccess?: boolean
  readonly browserInformation?: string
}

export type SyncConversationMessagesResponse_Output = {
  readonly result: 'success'
  readonly conversationId?: string
}

export type EscalateConversationBody = { readonly chatId: string; readonly conversationId: string }

export type UpdateConversationLifecycleResponse_Output = {
  readonly result: 'success'
  readonly conversationId: string
  readonly aiSupportStatus: 'bot_active' | 'escalated' | 'user_resolved' | 'bot_resolved'
}

export type ResolveConversationBody = {
  readonly chatId: string
  readonly conversationId: string
  readonly aiSupportStatus: 'user_resolved' | 'bot_resolved'
}

export type PlanFeaturesResponse_Output = {
  readonly free: {
    readonly [x: string]: {
      readonly type: 'boolean' | 'numeric' | 'set'
      readonly config:
        | { readonly enabled: boolean }
        | {
            readonly enabled: boolean
            readonly value: number
            readonly unlimited: boolean
            readonly unit: string
          }
        | { readonly enabled: boolean; readonly set: globalThis.ReadonlyArray<string> }
    }
  }
  readonly pro: {
    readonly [x: string]: {
      readonly type: 'boolean' | 'numeric' | 'set'
      readonly config:
        | { readonly enabled: boolean }
        | {
            readonly enabled: boolean
            readonly value: number
            readonly unlimited: boolean
            readonly unit: string
          }
        | { readonly enabled: boolean; readonly set: globalThis.ReadonlyArray<string> }
    }
  }
  readonly team: {
    readonly [x: string]: {
      readonly type: 'boolean' | 'numeric' | 'set'
      readonly config:
        | { readonly enabled: boolean }
        | {
            readonly enabled: boolean
            readonly value: number
            readonly unlimited: boolean
            readonly unit: string
          }
        | { readonly enabled: boolean; readonly set: globalThis.ReadonlyArray<string> }
    }
  }
  readonly enterprise: {
    readonly [x: string]: {
      readonly type: 'boolean' | 'numeric' | 'set'
      readonly config:
        | { readonly enabled: boolean }
        | {
            readonly enabled: boolean
            readonly value: number
            readonly unlimited: boolean
            readonly unit: string
          }
        | { readonly enabled: boolean; readonly set: globalThis.ReadonlyArray<string> }
    }
  }
} & {
  readonly [x: string]: {
    readonly [x: string]: {
      readonly type: 'boolean' | 'numeric' | 'set'
      readonly config:
        | { readonly enabled: boolean }
        | {
            readonly enabled: boolean
            readonly value: number
            readonly unlimited: boolean
            readonly unit: string
          }
        | { readonly enabled: boolean; readonly set: globalThis.ReadonlyArray<string> }
    }
  }
}

export type PipelineRegionsResponse_Output = {
  readonly default_cluster_id: string
  readonly regions: globalThis.ReadonlyArray<{
    readonly cluster_id: string
    readonly region_code: string | null
    readonly region_name: string
    readonly accepts_new_pipelines: boolean
  }>
}

export type VerifyEmailBody = { readonly token: string }

export type VerifyEmailResponse_Output = { readonly result: 'success' }

export type CsatBody = {
  readonly conversation_id: string
  readonly satisfied: boolean
  readonly comment?: string
}

export type CsatResponse_Output = { readonly result: 'success' }

export type PreviewDelegatedHipaaAgreementBody = { readonly token: string }

export type PreviewDelegatedHipaaAgreementResponse_Output = {
  readonly organization_name: string
  readonly agreement: {
    readonly document_url: string | null
    readonly legal_entity_name: string
    readonly legal_entity_address: {
      readonly city?: string | null
      readonly country: string
      readonly line1: string
      readonly line2?: string | null
      readonly postal_code?: string | null
      readonly state?: string | null
    }
    readonly signatory_name: string
    readonly signatory_title: string
    readonly signatory_email: string
    readonly acceptance_expires_at: string | null
  }
}

export type AcceptDelegatedHipaaAgreementBody = { readonly token: string }

export type GoTrueConfigControllerGetGoTrueConfigPath = { readonly ref: string }

export type GoTrueConfigControllerUpdateGoTrueConfigPath = { readonly ref: string }

export type GoTrueConfigControllerUpdateGoTrueConfigHooksPath = { readonly ref: string }

export type AuthInviteControllerSendInvitePath = { readonly ref: string }

export type MagicLinkControllerSendMagicLinkPath = { readonly ref: string }

export type OtpControllerSendOtpPath = { readonly ref: string }

export type RecoverControllerSendRecoverPath = { readonly ref: string }

export type TemplateControllerGetTemplatePath = {
  readonly ref: string
  readonly template:
    | 'confirmation'
    | 'email-change'
    | 'invite'
    | 'magic-link'
    | 'recovery'
    | 'reauthentication'
    | 'password-changed-notification'
    | 'email-changed-notification'
    | 'phone-changed-notification'
    | 'mfa-factor-enrolled-notification'
    | 'mfa-factor-unenrolled-notification'
    | 'identity-linked-notification'
    | 'identity-unlinked-notification'
}

export type TemplateControllerResetTemplatePath = {
  readonly ref: string
  readonly template:
    | 'confirmation'
    | 'email-change'
    | 'invite'
    | 'magic-link'
    | 'recovery'
    | 'reauthentication'
    | 'password-changed-notification'
    | 'email-changed-notification'
    | 'phone-changed-notification'
    | 'mfa-factor-enrolled-notification'
    | 'mfa-factor-unenrolled-notification'
    | 'identity-linked-notification'
    | 'identity-unlinked-notification'
}

export type UsersControllerCreateUserPath = { readonly ref: string }

export type UsersControllerDeleteUserByIdQuery = { readonly soft_delete?: string }

export type UsersControllerDeleteUserByIdPath = { readonly id: string; readonly ref: string }

export type UsersControllerUpdateUserByIdPath = { readonly id: string; readonly ref: string }

export type FactorsControllerDeleteFactorsPath = { readonly id: string; readonly ref: string }

export type CliLoginControllerGetCliLoginSessionQuery = { readonly device_code?: string }

export type CliLoginControllerGetCliLoginSessionPath = { readonly session_id: string }

export type ClazarControllerCheckContractLinkingEligibilityPath = { readonly buyer_id: string }

export type ClazarControllerGetCloudMarketplaceOnboardingInfoPath = { readonly buyer_id: string }

export type BackupsControllerGetBackupsPath = { readonly ref: string }

export type BackupsControllerDownloadBackupPath = { readonly ref: string }

export type BackupsControllerGetDownloadableBackupsPath = { readonly ref: string }

export type BackupsControllerEnablePhysicalBackupPath = { readonly ref: string }

export type BackupsControllerRestorePointInTimeBackupPath = { readonly ref: string }

export type BackupsControllerRestoreBackupPath = { readonly ref: string }

export type BackupsControllerRestorePhysicalBackupPath = { readonly ref: string }

export type CloneControllerGetValidBackupsPath = { readonly ref: string }

export type CloneControllerCloneCurrentProjectPath = { readonly ref: string }

export type CloneControllerCloneProjectStatusPath = { readonly ref: string }

export type DatabaseDbIntegrityControllerStatusPath = {
  readonly op: 'collation' | 'collation_check'
  readonly ref: string
}

export type DatabaseDbIntegrityControllerSubmitPath = {
  readonly op: 'collation' | 'collation_check'
  readonly ref: string
}

export type HooksControllerEnableHooksPath = { readonly ref: string }

export type LinkConversationControllerUpdateConversationCustomFieldsPath = {
  readonly conversation_id: string
}

export type DelegatedHipaaAgreementControllerAcceptAgreementPath = { readonly id: string }

export type DelegatedHipaaAgreementControllerPreviewAgreementPath = { readonly id: string }

export type IntegrationsControllerGetUserInstallations200ApplicationJson =
  globalThis.ReadonlyArray<GetUserOrganizationIntegrationResponse>

export type GitHubConnectionsControllerListOrganizationGitHubConnectionsQuery = {
  readonly organization_id: number
  readonly project_ref?: string
}

export type GitHubConnectionsControllerDeleteGitHubConnectionPath = {
  readonly connection_id: string
}

export type GitHubConnectionsControllerUpdateGitHubConnectionPath = {
  readonly connection_id: string
}

export type GitHubConnectionsControllerGetGitHubConnectionConfigQuery = { readonly ref?: string }

export type GitHubConnectionsControllerGetGitHubConnectionConfigPath = {
  readonly connection_id: number
}

export type GitHubRepositoriesControllerListRepositoryBranchesPath = {
  readonly repository_id: number
}

export type GitHubRepositoriesControllerGetRepositoryPath = {
  readonly branch_name: string
  readonly repository_id: number
}

export type PartnerIntegrationsControllerListIntegrationsPath = { readonly ref: string }

export type PartnerIntegrationsControllerGetIntegrationPath = {
  readonly listing_slug: string
  readonly ref: string
}

export type PartnerIntegrationsControllerCreateIntegrationPath = {
  readonly listing_slug: string
  readonly ref: string
}

export type PrivateLinkControllerGetPrivateLinkConfigPath = { readonly slug: string }

export type PrivateLinkControllerUpdatePrivateLinkConfigPath = { readonly slug: string }

export type VercelConnectionsControllerGetProjectVercelConnectionsPath = { readonly ref: string }

export type VercelConnectionsControllerDeleteVercelConnectionPath = {
  readonly connection_id: string
}

export type VercelConnectionsControllerUpdateVercelConnectionPath = {
  readonly connection_id: string
}

export type VercelConnectionsControllerEnableVercelConnectionJitAccessPath = {
  readonly connection_id: string
}

export type VercelConnectionsControllerSyncVercelConnectionEnvironmentsPath = {
  readonly connection_id: string
}

export type VercelProjectControllerGetVercelProjectsQuery = {
  readonly from?: number
  readonly limit?: number
  readonly search?: string
}

export type VercelProjectControllerGetVercelProjectsPath = {
  readonly organization_integration_id: string
}

export type IntegrationsControllerGetUserInstallationForOrgPath = { readonly slug: string }

export type IntegrationsControllerGetUserInstallationForOrg200ApplicationJson =
  globalThis.ReadonlyArray<GetOrganizationIntegrationResponse>

export type GetMcpToolsPermissions200ApplicationJson = {
  readonly [x: string]: globalThis.ReadonlyArray<globalThis.ReadonlyArray<string>>
}

export type NotificationsControllerGetNotificationsQuery = {
  readonly limit?: number
  readonly offset?: number
  readonly org_slug?: string
  readonly priority?: string
  readonly project_ref?: string
  readonly status?: string
}

export type NotificationsControllerGetNotifications200ApplicationJson =
  globalThis.ReadonlyArray<NotificationResponse_Output>

export type NotificationsControllerUpdateNotificationsV2200ApplicationJson =
  globalThis.ReadonlyArray<NotificationResponse_Output>

export type OAuthAuthorizationsControllerGetAuthorizationRequestPath = { readonly id: string }

export type OrganizationsControllerGetOrganizations200ApplicationJson =
  globalThis.ReadonlyArray<OrganizationResponse_Output>

export type OrganizationsControllerCreateOrganizationWithTier201ApplicationJson =
  | { readonly pending_payment_intent_secret: string | null }
  | {
      readonly id: number
      readonly slug: string
      readonly name: string
      readonly billing_email: string | null
      readonly billing_partner: 'aws_marketplace' | 'vercel_marketplace' | null
      readonly integration_source: string | null
      readonly is_owner: boolean
      readonly stripe_customer_id: string | null
      readonly subscription_id: string | null
      readonly opt_in_tags: globalThis.ReadonlyArray<string>
      readonly restriction_data: {
        readonly grace_period_end?: string
        readonly grace_period_manually_extended?: boolean
        readonly billing_period_end?: string
        readonly restrictions?: globalThis.ReadonlyArray<'drop_requests_402'>
        readonly violations?: globalThis.ReadonlyArray<
          | 'exceed_db_size_quota'
          | 'exceed_egress_quota'
          | 'exceed_cached_egress_quota'
          | 'exceed_edge_functions_count_quota'
          | 'exceed_edge_functions_invocations_quota'
          | 'exceed_monthly_active_users_quota'
          | 'exceed_realtime_connection_count_quota'
          | 'exceed_realtime_message_count_quota'
          | 'exceed_storage_size_quota'
          | 'exceed_log_query_quota'
          | 'overdue_payment'
        >
        readonly report_date?: string
        readonly reason?: string
        readonly lifted_at?: string
        readonly violation_data?: {
          readonly [x: string]: { readonly current: number; readonly limit: number }
        }
        readonly usage_stats?: {
          readonly report_date: string
          readonly total_db_size_gb_billing_period?: number
          readonly total_regular_egress_gb_billing_period?: number
          readonly total_cached_egress_gb_billing_period?: number
          readonly total_auth_billing_period_mau_billing_period?: number
          readonly total_storage_size_gb_billing_period?: number
          readonly total_realtime_message_count_billing_period?: number
          readonly total_func_invocations_billing_period?: number
          readonly total_realtime_peak_connection_billing_period?: number
          readonly total_log_query_gb_billing_period?: number
        }
      } | null
      readonly restriction_status: 'grace_period' | 'grace_period_over' | 'restricted' | null
      readonly plan: {
        readonly id: 'free' | 'pro' | 'team' | 'enterprise' | 'platform'
        readonly name: string
      }
      readonly usage_billing_enabled: boolean
      readonly organization_requires_mfa: boolean
      readonly requires_indirect_tax_declaration: boolean
      readonly organization_missing_address: boolean
      readonly organization_missing_tax_id: boolean
    }

export type OrganizationsControllerConfirmSubscription201ApplicationJson =
  | { readonly pending_payment_intent_secret: string | null }
  | {
      readonly id: number
      readonly slug: string
      readonly name: string
      readonly billing_email: string | null
      readonly billing_partner: 'aws_marketplace' | 'vercel_marketplace' | null
      readonly integration_source: string | null
      readonly is_owner: boolean
      readonly stripe_customer_id: string | null
      readonly subscription_id: string | null
      readonly opt_in_tags: globalThis.ReadonlyArray<string>
      readonly restriction_data: {
        readonly grace_period_end?: string
        readonly grace_period_manually_extended?: boolean
        readonly billing_period_end?: string
        readonly restrictions?: globalThis.ReadonlyArray<'drop_requests_402'>
        readonly violations?: globalThis.ReadonlyArray<
          | 'exceed_db_size_quota'
          | 'exceed_egress_quota'
          | 'exceed_cached_egress_quota'
          | 'exceed_edge_functions_count_quota'
          | 'exceed_edge_functions_invocations_quota'
          | 'exceed_monthly_active_users_quota'
          | 'exceed_realtime_connection_count_quota'
          | 'exceed_realtime_message_count_quota'
          | 'exceed_storage_size_quota'
          | 'exceed_log_query_quota'
          | 'overdue_payment'
        >
        readonly report_date?: string
        readonly reason?: string
        readonly lifted_at?: string
        readonly violation_data?: {
          readonly [x: string]: { readonly current: number; readonly limit: number }
        }
        readonly usage_stats?: {
          readonly report_date: string
          readonly total_db_size_gb_billing_period?: number
          readonly total_regular_egress_gb_billing_period?: number
          readonly total_cached_egress_gb_billing_period?: number
          readonly total_auth_billing_period_mau_billing_period?: number
          readonly total_storage_size_gb_billing_period?: number
          readonly total_realtime_message_count_billing_period?: number
          readonly total_func_invocations_billing_period?: number
          readonly total_realtime_peak_connection_billing_period?: number
          readonly total_log_query_gb_billing_period?: number
        }
      } | null
      readonly restriction_status: 'grace_period' | 'grace_period_over' | 'restricted' | null
      readonly plan: {
        readonly id: 'free' | 'pro' | 'team' | 'enterprise' | 'platform'
        readonly name: string
      }
      readonly usage_billing_enabled: boolean
      readonly organization_requires_mfa: boolean
      readonly requires_indirect_tax_declaration: boolean
      readonly organization_missing_address: boolean
      readonly organization_missing_tax_id: boolean
    }

export type OrganizationSlugControllerGetOrganizationPath = { readonly slug: string }

export type OrganizationSlugControllerDeleteOrganizationPath = { readonly slug: string }

export type OrganizationSlugControllerUpdateOrganizationPath = { readonly slug: string }

export type AuditLogDrainControllerListAuditLogDrainsPath = { readonly slug: string }

export type AuditLogDrainControllerListAuditLogDrains200ApplicationJson =
  globalThis.ReadonlyArray<LFAuditBackend_Output>

export type AuditLogDrainControllerCreateAuditLogDrainPath = { readonly slug: string }

export type AuditLogDrainControllerUpdateAuditLogDrainPath = {
  readonly slug: string
  readonly token: string
}

export type AuditLogDrainControllerDeleteAuditLogDrainPath = {
  readonly slug: string
  readonly token: string
}

export type AuditLogDrainControllerPatchAuditLogDrainPath = {
  readonly slug: string
  readonly token: string
}

export type AuditLogDrainControllerTestAuditLogDrainPath = {
  readonly slug: string
  readonly token: string
}

export type PlatformAppsControllerListPlatformAppsPath = { readonly slug: string }

export type PlatformAppsControllerCreatePlatformAppPath = { readonly slug: string }

export type PlatformAppInstallationsControllerListPlatformAppInstallationsPath = {
  readonly slug: string
}

export type PlatformAppInstallationsControllerInstallPlatformAppPath = { readonly slug: string }

export type PlatformAppInstallationsControllerGetPlatformAppInstallationPath = {
  readonly installation_id: string
  readonly slug: string
}

export type PlatformAppInstallationsControllerUninstallPlatformInstallationPath = {
  readonly installation_id: string
  readonly slug: string
}

export type PlatformAppInstallationsControllerUpdatePlatformAppInstallationPath = {
  readonly installation_id: string
  readonly slug: string
}

export type PlatformAppsControllerGetPlatformAppPath = {
  readonly app_id: string
  readonly slug: string
}

export type PlatformAppsControllerDeletePlatformAppPath = {
  readonly app_id: string
  readonly slug: string
}

export type PlatformAppsControllerUpdatePlatformAppPath = {
  readonly app_id: string
  readonly slug: string
}

export type PlatformAppSigningKeysControllerListPlatformAppSigningKeysPath = {
  readonly app_id: string
  readonly slug: string
}

export type PlatformAppSigningKeysControllerCreatePlatformAppSigningKeyPath = {
  readonly app_id: string
  readonly slug: string
}

export type PlatformAppSigningKeysControllerDeletePlatformAppSigningKeyPath = {
  readonly app_id: string
  readonly key_id: string
  readonly slug: string
}

export type OrgAuditLogsControllerGetAuditLogsQuery = {
  readonly iso_timestamp_end: string
  readonly iso_timestamp_start: string
}

export type OrgAuditLogsControllerGetAuditLogsPath = { readonly slug: string }

export type OrganizationSlugControllerGetAvailableImageVersionsPath = { readonly slug: string }

export type OrgCreditsControllerGetBalancePath = { readonly slug: string }

export type OrgCreditsControllerGetBurndownQuery = {
  readonly end_date?: string | string
  readonly start_date?: string | string
}

export type OrgCreditsControllerGetBurndownPath = { readonly slug: string }

export type OrgCreditsControllerPreviewTopUpPath = { readonly slug: string }

export type OrgCreditsControllerRedeemCodePath = { readonly slug: string }

export type OrgCreditsControllerCreateTopUpPath = { readonly slug: string }

export type OrgInvoicesControllerGetInvoicesQuery = {
  readonly limit?: number
  readonly offset?: number
}

export type OrgInvoicesControllerGetInvoicesPath = { readonly slug: string }

export type OrgInvoicesControllerGetInvoices200ApplicationJson =
  globalThis.ReadonlyArray<Invoice_Output>

export type OrgInvoicesControllerCountInvoicesPath = { readonly slug: string }

export type OrgInvoicesControllerGetUpcomingInvoiceQuery = { readonly enable_v2?: string }

export type OrgInvoicesControllerGetUpcomingInvoicePath = { readonly slug: string }

export type OrgInvoicesControllerGetInvoicePath = {
  readonly invoice_id: string
  readonly slug: string
}

export type OrgInvoicesControllerGetInvoicePaymentLinkPath = {
  readonly invoice_id: string
  readonly slug: string
}

export type OrgInvoicesControllerGetInvoiceReceiptPath = {
  readonly invoice_id: string
  readonly slug: string
}

export type OrgPlansControllerGetAvailablePlansPath = { readonly slug: string }

export type SubscriptionControllerGetSubscriptionPath = { readonly slug: string }

export type SubscriptionControllerUpdateSubscriptionPath = { readonly slug: string }

export type SubscriptionControllerConfirmSubscriptionChangePath = { readonly slug: string }

export type SubscriptionControllerPreviewSubscriptionChangePath = { readonly slug: string }

export type UpgradeRequestControllerRequestUpgradePath = { readonly slug: string }

export type ClazarControllerLinkPath = { readonly slug: string }

export type ClazarControllerGetRedirectUrlPath = { readonly slug: string }

export type CustomerControllerGetCustomerPath = { readonly slug: string }

export type CustomerControllerUpdateCustomerPath = { readonly slug: string }

export type OrgDocumentsControllerGetIso27001CertificateUrlPath = { readonly slug: string }

export type OrgDocumentsControllerGetSoc2Type2ReportUrlPath = { readonly slug: string }

export type OrgDocumentsControllerGetStandardSecurityQuestionnaireUrlPath = {
  readonly slug: string
}

export type OrganizationEntitlementsControllerGetEntitlementsPath = { readonly slug: string }

export type HipaaControllerGetStatusPath = { readonly slug: string }

export type HipaaControllerAcceptAgreementPath = { readonly slug: string }

export type HipaaControllerDelegateAgreementPath = { readonly slug: string }

export type HipaaControllerUpdateAgreementPath = { readonly id: string; readonly slug: string }

export type HipaaControllerCancelAgreementPath = { readonly id: string; readonly slug: string }

export type HipaaControllerResendAgreementPath = { readonly id: string; readonly slug: string }

export type HipaaControllerDisablePath = { readonly slug: string }

export type HipaaControllerGetProjectsQuery = { readonly limit?: number; readonly offset?: number }

export type HipaaControllerGetProjectsPath = { readonly slug: string }

export type MembersControllerGetMembersPath = { readonly slug: string }

export type MembersControllerGetMembers200ApplicationJson = globalThis.ReadonlyArray<Member_Output>

export type InvitationsControllerGetAllInvitationsPath = { readonly slug: string }

export type InvitationsControllerCreateInvitationPath = { readonly slug: string }

export type InvitationsControllerCreateInvitation201ApplicationJson = {
  readonly succeeded: globalThis.ReadonlyArray<string>
  readonly failed: globalThis.ReadonlyArray<{ readonly email: string; readonly error: string }>
} | null

export type InvitationsControllerDeleteInvitationPath = {
  readonly id: number
  readonly slug: string
}

export type InvitationsControllerGetInvitationByTokenPath = {
  readonly slug: string
  readonly token: string
}

export type InvitationsControllerAcceptInvitationByTokenPath = {
  readonly slug: string
  readonly token: string
}

export type MfaControllerGetMFAStatePath = { readonly slug: string }

export type MfaControllerUpdateMFAStatePath = { readonly slug: string }

export type ReachedFreeProjectLimitControllerGetMembersWhoReachedFreeProjectLimitPath = {
  readonly slug: string
}

export type ReachedFreeProjectLimitControllerGetMembersWhoReachedFreeProjectLimit200ApplicationJson =
  globalThis.ReadonlyArray<MemberWithFreeProjectLimit_Output>

export type MembersControllerDeleteMemberPath = {
  readonly gotrue_id: string
  readonly slug: string
}

export type MembersControllerAssignMemberRoleV22Path = {
  readonly gotrue_id: string
  readonly slug: string
}

export type MembersControllerUpdateMemberRolePath = {
  readonly gotrue_id: string
  readonly role_id: number
  readonly slug: string
}

export type MembersControllerDeleteMemberRolePath = {
  readonly gotrue_id: string
  readonly role_id: number
  readonly slug: string
}

export type OAuthApprovalsControllerListApprovalsQuery = {
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
  readonly sort?:
    | 'name'
    | '-name'
    | 'created_by'
    | '-created_by'
    | 'last_approved_at'
    | '-last_approved_at'
}

export type OAuthApprovalsControllerListApprovalsPath = { readonly slug: string }

export type OAuthApprovalsControllerRevokeOAuthAppApprovalPath = {
  readonly app_id: string
  readonly slug: string
}

export type OAuthApprovalsControllerListGrantsQuery = {
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
  readonly sort?: 'user_email' | '-user_email' | 'approved_at' | '-approved_at'
}

export type OAuthApprovalsControllerListGrantsPath = {
  readonly app_id: string
  readonly slug: string
}

export type OAuthAppsControllerListOAuthAppsQuery = { readonly type: 'published' | 'authorized' }

export type OAuthAppsControllerListOAuthAppsPath = { readonly slug: string }

export type OAuthAppsControllerListOAuthApps200ApplicationJson =
  globalThis.ReadonlyArray<OAuthAppResponse_Output>

export type OAuthAppsControllerCreateOAuthAppPath = { readonly slug: string }

export type OAuthAppClientSecretsControllerListClientSecretsPath = {
  readonly app_id: string
  readonly slug: string
}

export type OAuthAppClientSecretsControllerCreateClientSecretPath = {
  readonly app_id: string
  readonly slug: string
}

export type OAuthAppClientSecretsControllerRemoveClientSecretPath = {
  readonly app_id: string
  readonly secret_id: string
  readonly slug: string
}

export type OAuthAppsControllerUpdateOAuthAppPath = { readonly id: string; readonly slug: string }

export type OAuthAppsControllerRemoveOAuthAppPath = { readonly id: string; readonly slug: string }

export type OAuthAppsControllerRevokeAuthorizedOAuthAppPath = {
  readonly id: string
  readonly slug: string
}

export type OrganizationOAuthAuthorizationsControllerApproveAuthorizationRequestPath = {
  readonly id: string
  readonly slug: string
}

export type OrganizationOAuthAuthorizationsControllerDeclineAuthorizationRequestPath = {
  readonly id: string
  readonly slug: string
}

export type OrganizationOAuthAuthorizationsControllerPreflightAuthorizationRequestPath = {
  readonly id: string
  readonly slug: string
}

export type OrganizationOAuthAuthorizationsControllerGetAuthorizationDatabaseAccessPath = {
  readonly id: string
  readonly ref: string
  readonly slug: string
}

export type PaymentsControllerGetPaymentMethodsPath = { readonly slug: string }

export type PaymentsControllerDetachPaymentMethodPath = { readonly slug: string }

export type PaymentsControllerMarkPaymentMethodAsDefaultPath = { readonly slug: string }

export type SetupIntentOrgControllerSetUpPaymentMethodPath = { readonly slug: string }

export type OrganizationProjectsControllerGetOrganizationProjectsQuery = {
  readonly limit?: number
  readonly offset?: number
  readonly refs?: string
  readonly search?: string
  readonly sort?: 'name_asc' | 'name_desc' | 'created_asc' | 'created_desc'
  readonly statuses?: string
}

export type OrganizationProjectsControllerGetOrganizationProjectsPath = { readonly slug: string }

export type OrganizationRolesControllerGetAllRolesPath = { readonly slug: string }

export type SSOProvidersControllerGetSSOProviderPath = { readonly slug: string }

export type SSOProvidersControllerGetSSOProvider200ApplicationJson =
  | {
      readonly enabled: boolean
      readonly metadata_xml_url?: string
      readonly metadata_xml_file: string
      readonly domains: globalThis.ReadonlyArray<string>
      readonly email_mapping: globalThis.ReadonlyArray<string>
      readonly user_name_mapping?: globalThis.ReadonlyArray<string>
      readonly first_name_mapping?: globalThis.ReadonlyArray<string>
      readonly last_name_mapping?: globalThis.ReadonlyArray<string>
      readonly join_org_on_signup_enabled: boolean
      readonly join_org_on_signup_role?:
        | 'Administrator'
        | 'Developer'
        | 'Owner'
        | 'Read-only'
        | 'None'
      readonly idjag_issuer_url?: string | null
    }
  | {
      readonly enabled: boolean
      readonly metadata_xml_url: string
      readonly metadata_xml_file?: string
      readonly domains: globalThis.ReadonlyArray<string>
      readonly email_mapping: globalThis.ReadonlyArray<string>
      readonly user_name_mapping?: globalThis.ReadonlyArray<string>
      readonly first_name_mapping?: globalThis.ReadonlyArray<string>
      readonly last_name_mapping?: globalThis.ReadonlyArray<string>
      readonly join_org_on_signup_enabled: boolean
      readonly join_org_on_signup_role?:
        | 'Administrator'
        | 'Developer'
        | 'Owner'
        | 'Read-only'
        | 'None'
      readonly idjag_issuer_url?: string | null
    }

export type SSOProvidersControllerUpdateSSOProviderPath = { readonly slug: string }

export type SSOProvidersControllerUpdateSSOProviderRequestApplicationJson =
  | {
      readonly enabled: boolean
      readonly metadata_xml_url?: string
      readonly metadata_xml_file: string
      readonly domains: globalThis.ReadonlyArray<string>
      readonly email_mapping: globalThis.ReadonlyArray<string>
      readonly user_name_mapping?: globalThis.ReadonlyArray<string>
      readonly first_name_mapping?: globalThis.ReadonlyArray<string>
      readonly last_name_mapping?: globalThis.ReadonlyArray<string>
      readonly join_org_on_signup_enabled: boolean
      readonly join_org_on_signup_role?:
        | 'Administrator'
        | 'Developer'
        | 'Owner'
        | 'Read-only'
        | 'None'
      readonly idjag_issuer_url?: string | null
    }
  | {
      readonly enabled: boolean
      readonly metadata_xml_url: string
      readonly metadata_xml_file?: string
      readonly domains: globalThis.ReadonlyArray<string>
      readonly email_mapping: globalThis.ReadonlyArray<string>
      readonly user_name_mapping?: globalThis.ReadonlyArray<string>
      readonly first_name_mapping?: globalThis.ReadonlyArray<string>
      readonly last_name_mapping?: globalThis.ReadonlyArray<string>
      readonly join_org_on_signup_enabled: boolean
      readonly join_org_on_signup_role?:
        | 'Administrator'
        | 'Developer'
        | 'Owner'
        | 'Read-only'
        | 'None'
      readonly idjag_issuer_url?: string | null
    }

export type SSOProvidersControllerUpdateSSOProvider200ApplicationJson =
  | {
      readonly enabled: boolean
      readonly metadata_xml_url?: string
      readonly metadata_xml_file: string
      readonly domains: globalThis.ReadonlyArray<string>
      readonly email_mapping: globalThis.ReadonlyArray<string>
      readonly user_name_mapping?: globalThis.ReadonlyArray<string>
      readonly first_name_mapping?: globalThis.ReadonlyArray<string>
      readonly last_name_mapping?: globalThis.ReadonlyArray<string>
      readonly join_org_on_signup_enabled: boolean
      readonly join_org_on_signup_role?:
        | 'Administrator'
        | 'Developer'
        | 'Owner'
        | 'Read-only'
        | 'None'
      readonly idjag_issuer_url?: string | null
    }
  | {
      readonly enabled: boolean
      readonly metadata_xml_url: string
      readonly metadata_xml_file?: string
      readonly domains: globalThis.ReadonlyArray<string>
      readonly email_mapping: globalThis.ReadonlyArray<string>
      readonly user_name_mapping?: globalThis.ReadonlyArray<string>
      readonly first_name_mapping?: globalThis.ReadonlyArray<string>
      readonly last_name_mapping?: globalThis.ReadonlyArray<string>
      readonly join_org_on_signup_enabled: boolean
      readonly join_org_on_signup_role?:
        | 'Administrator'
        | 'Developer'
        | 'Owner'
        | 'Read-only'
        | 'None'
      readonly idjag_issuer_url?: string | null
    }

export type SSOProvidersControllerCreateSSOProviderPath = { readonly slug: string }

export type SSOProvidersControllerCreateSSOProviderRequestApplicationJson =
  | {
      readonly enabled: boolean
      readonly metadata_xml_url?: string
      readonly metadata_xml_file: string
      readonly domains: globalThis.ReadonlyArray<string>
      readonly email_mapping: globalThis.ReadonlyArray<string>
      readonly user_name_mapping?: globalThis.ReadonlyArray<string>
      readonly first_name_mapping?: globalThis.ReadonlyArray<string>
      readonly last_name_mapping?: globalThis.ReadonlyArray<string>
      readonly join_org_on_signup_enabled: boolean
      readonly join_org_on_signup_role?:
        | 'Administrator'
        | 'Developer'
        | 'Owner'
        | 'Read-only'
        | 'None'
      readonly idjag_issuer_url?: string | null
    }
  | {
      readonly enabled: boolean
      readonly metadata_xml_url: string
      readonly metadata_xml_file?: string
      readonly domains: globalThis.ReadonlyArray<string>
      readonly email_mapping: globalThis.ReadonlyArray<string>
      readonly user_name_mapping?: globalThis.ReadonlyArray<string>
      readonly first_name_mapping?: globalThis.ReadonlyArray<string>
      readonly last_name_mapping?: globalThis.ReadonlyArray<string>
      readonly join_org_on_signup_enabled: boolean
      readonly join_org_on_signup_role?:
        | 'Administrator'
        | 'Developer'
        | 'Owner'
        | 'Read-only'
        | 'None'
      readonly idjag_issuer_url?: string | null
    }

export type SSOProvidersControllerCreateSSOProvider201ApplicationJson =
  | {
      readonly enabled: boolean
      readonly metadata_xml_url?: string
      readonly metadata_xml_file: string
      readonly domains: globalThis.ReadonlyArray<string>
      readonly email_mapping: globalThis.ReadonlyArray<string>
      readonly user_name_mapping?: globalThis.ReadonlyArray<string>
      readonly first_name_mapping?: globalThis.ReadonlyArray<string>
      readonly last_name_mapping?: globalThis.ReadonlyArray<string>
      readonly join_org_on_signup_enabled: boolean
      readonly join_org_on_signup_role?:
        | 'Administrator'
        | 'Developer'
        | 'Owner'
        | 'Read-only'
        | 'None'
      readonly idjag_issuer_url?: string | null
    }
  | {
      readonly enabled: boolean
      readonly metadata_xml_url: string
      readonly metadata_xml_file?: string
      readonly domains: globalThis.ReadonlyArray<string>
      readonly email_mapping: globalThis.ReadonlyArray<string>
      readonly user_name_mapping?: globalThis.ReadonlyArray<string>
      readonly first_name_mapping?: globalThis.ReadonlyArray<string>
      readonly last_name_mapping?: globalThis.ReadonlyArray<string>
      readonly join_org_on_signup_enabled: boolean
      readonly join_org_on_signup_role?:
        | 'Administrator'
        | 'Developer'
        | 'Owner'
        | 'Read-only'
        | 'None'
      readonly idjag_issuer_url?: string | null
    }

export type SSOProvidersControllerDeleteSSOProviderPath = { readonly slug: string }

export type TaxIdsControllerGetTaxIdPath = { readonly slug: string }

export type OrgUsageControllerGetOrgUsageQuery = {
  readonly apikey?: string
  readonly end?: string
  readonly project_ref?: string
  readonly start?: string
}

export type OrgUsageControllerGetOrgUsagePath = { readonly slug: string }

export type OrgUsageControllerGetDailyOrgUsageQuery = {
  readonly apikey?: string
  readonly end?: string
  readonly project_ref?: string
  readonly start?: string
}

export type OrgUsageControllerGetDailyOrgUsagePath = { readonly slug: string }

export type ColumnPrivilegesControllerGetColumnPrivilegesHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type ColumnPrivilegesControllerGetColumnPrivilegesPath = { readonly ref: string }

export type ColumnPrivilegesControllerGetColumnPrivileges200ApplicationJson =
  globalThis.ReadonlyArray<PostgresColumnPrivileges>

export type ExtensionsControllerGetExtensionsHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type ExtensionsControllerGetExtensionsPath = { readonly ref: string }

export type ExtensionsControllerGetExtensions200ApplicationJson =
  globalThis.ReadonlyArray<PostgresExtension_Output>

export type ForeignTablesControllerGetForeignTablesQuery = {
  readonly id?: string
  readonly include_columns?: string
  readonly limit?: string
  readonly offset?: string
}

export type ForeignTablesControllerGetForeignTablesHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type ForeignTablesControllerGetForeignTablesPath = { readonly ref: string }

export type ForeignTablesControllerGetForeignTables200ApplicationJson =
  globalThis.ReadonlyArray<PostgresForeignTable>

export type MaterializedViewsControllerGetMaterializedViewsQuery = {
  readonly excluded_schemas?: string
  readonly id?: string
  readonly include_columns?: string
  readonly include_system_schemas?: string
  readonly included_schemas?: string
  readonly limit?: string
  readonly offset?: string
}

export type MaterializedViewsControllerGetMaterializedViewsHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type MaterializedViewsControllerGetMaterializedViewsPath = { readonly ref: string }

export type MaterializedViewsControllerGetMaterializedViews200ApplicationJson =
  globalThis.ReadonlyArray<PostgresMaterializedView>

export type PoliciesControllerGetPoliciesQuery = {
  readonly excluded_schemas?: string
  readonly included_schemas?: string
}

export type PoliciesControllerGetPoliciesHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type PoliciesControllerGetPoliciesPath = { readonly ref: string }

export type PoliciesControllerGetPolicies200ApplicationJson =
  globalThis.ReadonlyArray<PostgresPolicy>

export type PublicationsControllerGetPublicationsHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type PublicationsControllerGetPublicationsPath = { readonly ref: string }

export type PublicationsControllerGetPublications200ApplicationJson =
  globalThis.ReadonlyArray<PostgresPublication>

export type QueryControllerRunQueryHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type QueryControllerRunQueryPath = { readonly ref: string }

export type TablesControllerGetTablesQuery = {
  readonly excluded_schemas?: string
  readonly id?: string
  readonly include_columns?: string
  readonly include_system_schemas?: string
  readonly included_schemas?: string
  readonly limit?: string
  readonly offset?: string
}

export type TablesControllerGetTablesHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type TablesControllerGetTablesPath = { readonly ref: string }

export type TablesControllerGetTables200ApplicationJson = globalThis.ReadonlyArray<PostgresTable>

export type TriggersControllerGetTriggersQuery = {
  readonly excluded_schemas?: string
  readonly included_schemas?: string
}

export type TriggersControllerGetTriggersHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type TriggersControllerGetTriggersPath = { readonly ref: string }

export type TriggersControllerGetTriggers200ApplicationJson =
  globalThis.ReadonlyArray<PostgresTrigger>

export type TypesControllerGetTypesQuery = {
  readonly excluded_schemas?: string
  readonly included_schemas?: string
}

export type TypesControllerGetTypesHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type TypesControllerGetTypesPath = { readonly ref: string }

export type TypesControllerGetTypes200ApplicationJson = globalThis.ReadonlyArray<PostgresType>

export type ViewsControllerGetViewsQuery = {
  readonly excluded_schemas?: string
  readonly id?: string
  readonly include_columns?: string
  readonly include_system_schemas?: string
  readonly included_schemas?: string
  readonly limit?: string
  readonly offset?: string
}

export type ViewsControllerGetViewsHeader = {
  readonly 'x-connection-encrypted': string
  readonly 'x-pg-application-name'?: string
}

export type ViewsControllerGetViewsPath = { readonly ref: string }

export type ViewsControllerGetViews200ApplicationJson = globalThis.ReadonlyArray<PostgresView>

export type PlanFeaturesControllerGetPlanFeaturesQuery = {
  readonly featureKey?:
    | 'instances.compute_update_available_sizes'
    | 'instances.read_replicas'
    | 'instances.disk_modifications'
    | 'instances.high_availability'
    | 'instances.orioledb'
    | 'replication.etl'
    | 'storage.max_file_size'
    | 'storage.max_file_size.configurable'
    | 'storage.image_transformations'
    | 'storage.vector_buckets'
    | 'storage.iceberg_catalog'
    | 'storage.purge_cache'
    | 'security.audit_logs_days'
    | 'security.questionnaire'
    | 'security.soc2_report'
    | 'security.iso27001_certificate'
    | 'security.private_link'
    | 'security.enforce_mfa'
    | 'log.retention_days'
    | 'custom_domain'
    | 'vanity_subdomain'
    | 'ipv4'
    | 'pitr.available_variants'
    | 'log_drains'
    | 'audit_log_drains'
    | 'branching_limit'
    | 'branching_persistent'
    | 'auth.mfa_phone'
    | 'auth.mfa_web_authn'
    | 'auth.mfa_enhanced_security'
    | 'auth.hooks'
    | 'auth.platform.sso'
    | 'auth.custom_jwt_template'
    | 'auth.saml_2'
    | 'auth.user_sessions'
    | 'auth.leaked_password_protection'
    | 'auth.advanced_auth_settings'
    | 'auth.performance_settings'
    | 'auth.password_hibp'
    | 'auth.custom_oauth.max_providers'
    | 'backup.retention_days'
    | 'backup.restore_to_new_project'
    | 'backup.schedule'
    | 'function.max_count'
    | 'function.size_limit_mb'
    | 'realtime.max_concurrent_users'
    | 'realtime.max_events_per_second'
    | 'realtime.max_joins_per_second'
    | 'realtime.max_channels_per_client'
    | 'realtime.max_bytes_per_second'
    | 'realtime.max_presence_events_per_second'
    | 'realtime.max_payload_size_in_kb'
    | 'project_scoped_roles'
    | 'security.member_roles'
    | 'project_pausing'
    | 'project_cloning'
    | 'project_restore_after_expiry'
    | 'assistant.advance_model'
    | 'integrations.github_connections'
    | 'integrations.github_push_webhooks_limit'
    | 'dedicated_pooler'
    | 'observability.dashboard_advanced_metrics'
    | 'api.members.invitations'
    | 'api.members.roles'
}

export type AccessTokensControllerGetAccessTokens200ApplicationJson =
  globalThis.ReadonlyArray<AccessToken_Output>

export type AccessTokensControllerGetAccessTokenPath = { readonly id: number }

export type AccessTokensControllerDeleteAccessTokenPath = { readonly id: number }

export type UserAuditLogsControllerGetAuditLogsQuery = {
  readonly iso_timestamp_end: string
  readonly iso_timestamp_start: string
}

export type OAuthGrantsControllerListGrantsQuery = {
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
  readonly sort?:
    | 'app_name'
    | '-app_name'
    | 'organization_name'
    | '-organization_name'
    | 'approved_at'
    | '-approved_at'
}

export type OAuthGrantsControllerRevokeOAuthGrantPath = { readonly grant_id: string }

export type PermissionsControllerGetPermissions200ApplicationJson =
  globalThis.ReadonlyArray<AccessControlPermission>

export type ScopedAccessTokensControllerGetAccessTokenPath = { readonly id: string }

export type ScopedAccessTokensControllerDeleteAccessTokenPath = { readonly id: string }

export type ProjectsControllerGetProjectsQuery = {
  readonly limit?: number
  readonly offset?: number
  readonly refs?: string
  readonly search?: string
  readonly sort?: 'name_asc' | 'name_desc' | 'created_asc' | 'created_desc'
}

export type ProjectsResourceWarningsControllerGetProjectsResourceWarningsQuery = {
  readonly ref?: string
  readonly slug?: string
}

export type ProjectsResourceWarningsControllerGetProjectsResourceWarnings200ApplicationJson =
  globalThis.ReadonlyArray<ProjectResourceWarningsResponse_Output>

export type ProjectsControllerGetRegionsQuery = {
  readonly cloud_provider: 'AWS' | 'AWS_K8S' | 'AWS_NIMBUS' | 'AWS_SPARK'
  readonly desired_instance_size?:
    | 'nano'
    | 'micro'
    | 'small'
    | 'medium'
    | 'large'
    | 'xlarge'
    | '2xlarge'
    | '4xlarge'
    | '8xlarge'
    | '12xlarge'
    | '16xlarge'
    | '24xlarge'
    | '24xlarge_optimized_memory'
    | '24xlarge_optimized_cpu'
    | '24xlarge_high_memory'
    | '48xlarge'
    | '48xlarge_optimized_memory'
    | '48xlarge_optimized_cpu'
    | '48xlarge_high_memory'
  readonly high_availability?: string
  readonly organization_slug: string
}

export type ProjectsRefControllerGetProjectPath = { readonly ref: string }

export type ProjectsRefControllerDeleteProjectPath = { readonly ref: string }

export type ProjectsRefControllerUpdateProjectPath = { readonly ref: string }

export type ApiKeysLastUsedControllerGetApiKeysLastUsedQuery = {
  readonly days?: string
  readonly iso_timestamp_end?: string
  readonly iso_timestamp_start?: string
}

export type ApiKeysLastUsedControllerGetApiKeysLastUsedPath = { readonly ref: string }

export type AuthMetricsControllerGetAuthMetricsQuery = {
  readonly interval: '15min' | '1hr' | '3hr' | '1day' | '3day' | '7day'
}

export type AuthMetricsControllerGetAuthMetricsPath = { readonly ref: string }

export type FunctionsLogsControllerGetCombinedStatsQuery = {
  readonly function_id: string
  readonly interval: '15min' | '1hr' | '3hr' | '1day'
}

export type FunctionsLogsControllerGetCombinedStatsPath = { readonly ref: string }

export type FunctionsLogsControllerGetRequestStatsQuery = {
  readonly function_id: string
  readonly interval: '15min' | '1hr' | '3hr' | '1day'
}

export type FunctionsLogsControllerGetRequestStatsPath = { readonly ref: string }

export type FunctionsLogsControllerGetResourceUsageQuery = {
  readonly function_id: string
  readonly interval: '15min' | '1hr' | '3hr' | '1day'
}

export type FunctionsLogsControllerGetResourceUsagePath = { readonly ref: string }

export type LogsControllerGetProjectLogsViaGetNewQuery = {
  readonly iso_timestamp_end?: string
  readonly iso_timestamp_start?: string
  readonly lql?: string
  readonly sql?: string
}

export type LogsControllerGetProjectLogsViaGetNewPath = { readonly ref: string }

export type LogsControllerGetProjectLogsViaPostNewPath = { readonly ref: string }

export type LogsControllerGetProjectLogsViaGetQuery = {
  readonly iso_timestamp_end?: string
  readonly iso_timestamp_start?: string
  readonly lql?: string
  readonly sql?: string
}

export type LogsControllerGetProjectLogsViaGetPath = { readonly ref: string }

export type LogsControllerGetProjectLogsViaPostPath = { readonly ref: string }

export type LogsControllerGetProjectLogsOtelViaGetQuery = {
  readonly iso_timestamp_end?: string
  readonly iso_timestamp_start?: string
  readonly lql?: string
  readonly sql?: string
}

export type LogsControllerGetProjectLogsOtelViaGetPath = { readonly ref: string }

export type LogsControllerGetProjectLogsOtelViaPostPath = { readonly ref: string }

export type ProjectMetricsControllerGetProjectMetricsQuery = {
  readonly interval: '15min' | '1hr' | '3hr' | '1day' | '3day' | '7day'
}

export type ProjectMetricsControllerGetProjectMetricsPath = { readonly ref: string }

export type ProjectMetricsOtelControllerGetProjectMetricsOtelQuery = {
  readonly interval: '15min' | '1hr' | '3hr' | '1day' | '3day' | '7day'
}

export type ProjectMetricsOtelControllerGetProjectMetricsOtelPath = { readonly ref: string }

export type UsageApiControllerGetProjectServiceHealthQuery = {
  readonly granularity?: 'day' | 'hour' | 'minute'
  readonly iso_timestamp_end: string
  readonly iso_timestamp_start: string
  readonly lql?: string
  readonly sql?: string
}

export type UsageApiControllerGetProjectServiceHealthPath = { readonly ref: string }

export type UsageApiControllerGetApiCountsQuery = {
  readonly interval?: '15min' | '30min' | '1hr' | '3hr' | '1day' | '3day' | '7day'
}

export type UsageApiControllerGetApiCountsPath = { readonly ref: string }

export type UsageApiControllerGetApiRequestsCountPath = { readonly ref: string }

export type LogDrainControllerListLogDrainsPath = { readonly ref: string }

export type LogDrainControllerListLogDrains200ApplicationJson =
  globalThis.ReadonlyArray<LFBackend_Output>

export type LogDrainControllerCreateLogDrainPath = { readonly ref: string }

export type LogDrainControllerUpdateLogDrainPath = { readonly ref: string; readonly token: string }

export type LogDrainControllerDeleteLogDrainPath = { readonly ref: string; readonly token: string }

export type LogDrainControllerPatchLogDrainPath = { readonly ref: string; readonly token: string }

export type LogDrainControllerTestLogDrainPath = { readonly ref: string; readonly token: string }

export type LogSettingsControllerGetLogSettingsPath = { readonly ref: string }

export type LogSettingsControllerUpdateLogSettingsPath = { readonly ref: string }

export type ScrapeProjectMetricsQuery = {
  readonly instance_id?: string
  readonly services?: string
}

export type ScrapeProjectMetricsPath = { readonly ref: string }

export type ScrapeProjectMetrics200ApplicationOpenmetricsText = string

export type ScrapeProjectMetrics200TextPlain = string

export type ApiKeysControllerCreateTemporaryApiKeyQuery = {
  readonly authorization_exp: string
  readonly claims: string
}

export type ApiKeysControllerCreateTemporaryApiKeyPath = { readonly ref: string }

export type ProjectsApiControllerProjectGraphqlHeader = {
  readonly 'x-graphql-authorization': string
}

export type ProjectsApiControllerProjectGraphqlPath = { readonly ref: string }

export type ProjectsApiControllerProjectOpenApiPath = { readonly ref: string }

export type ProjectAddonControllerGetProjectAddonsPath = { readonly ref: string }

export type ProjectAddonControllerUpdateAddonPath = { readonly ref: string }

export type ProjectAddonControllerRemoveAddonPath = {
  readonly addon_variant:
    | 'ci_micro'
    | 'ci_small'
    | 'ci_medium'
    | 'ci_large'
    | 'ci_xlarge'
    | 'ci_2xlarge'
    | 'ci_4xlarge'
    | 'ci_8xlarge'
    | 'ci_12xlarge'
    | 'ci_16xlarge'
    | 'ci_24xlarge'
    | 'ci_24xlarge_optimized_cpu'
    | 'ci_24xlarge_optimized_memory'
    | 'ci_24xlarge_high_memory'
    | 'ci_48xlarge'
    | 'ci_48xlarge_optimized_cpu'
    | 'ci_48xlarge_optimized_memory'
    | 'ci_48xlarge_high_memory'
    | 'cd_default'
    | 'pitr_7'
    | 'pitr_14'
    | 'pitr_28'
    | 'ipv4_default'
    | 'auth_mfa_phone_default'
    | 'auth_mfa_web_authn_default'
    | 'log_drain_default'
    | 'etl_pipeline_default'
  readonly ref: string
}

export type PgbouncerConfigControllerGetPgbouncerConfigPath = { readonly ref: string }

export type PgbouncerConfigControllerUpdatePgbouncerConfigPath = { readonly ref: string }

export type PgbouncerConfigControllerGetPgbouncerStatusPath = { readonly ref: string }

export type PostgrestConfigControllerGetPostgRESTConfigPath = { readonly ref: string }

export type PostgrestConfigControllerUpdatePostgRESTConfigPath = { readonly ref: string }

export type RealtimeConfigControllerGetConfigPath = { readonly ref: string }

export type RealtimeConfigControllerUpdateConfigPath = { readonly ref: string }

export type RealtimeConfigControllerShutdownPath = { readonly ref: string }

export type SecretsConfigControllerUpdateConfigPath = { readonly ref: string }

export type SecretsConfigControllerGetJwtSecretUpdateStatusPath = { readonly ref: string }

export type StorageConfigControllerGetConfigPath = { readonly ref: string }

export type StorageConfigControllerUpdateConfigPath = { readonly ref: string }

export type SupavisorConfigControllerGetSupavisorConfigPath = { readonly ref: string }

export type SupavisorConfigControllerGetSupavisorConfig200ApplicationJson =
  globalThis.ReadonlyArray<SupavisorConfigResponse_Output>

export type ContentControllerGetContentQuery = {
  readonly cursor?: string
  readonly favorite?: string
  readonly limit?: string
  readonly name?: string
  readonly sort_by?: 'name' | 'inserted_at'
  readonly sort_order?: 'asc' | 'desc'
  readonly type?: 'sql' | 'report' | 'log_sql' | 'notebook'
  readonly visibility?: string
}

export type ContentControllerGetContentPath = { readonly ref: string }

export type ContentControllerUpdateWholeContentPath = { readonly ref: string }

export type ContentControllerDeleteContentsQuery = { readonly ids: string }

export type ContentControllerDeleteContentsPath = { readonly ref: string }

export type ContentControllerDeleteContents200ApplicationJson =
  globalThis.ReadonlyArray<BulkDeleteUserContentResponse_Output>

export type ContentControllerGetContentCountV2Query = {
  readonly name?: string
  readonly type?: 'sql' | 'report' | 'log_sql' | 'notebook'
}

export type ContentControllerGetContentCountV2Path = { readonly ref: string }

export type ContentFoldersControllerGetRootFolderQuery = {
  readonly cursor?: string
  readonly limit?: string
  readonly name?: string
  readonly sort_by?: 'name' | 'inserted_at'
  readonly sort_order?: 'asc' | 'desc'
  readonly type?: 'sql' | 'report' | 'log_sql' | 'notebook'
  readonly visibility?: string
}

export type ContentFoldersControllerGetRootFolderPath = { readonly ref: string }

export type ContentFoldersControllerCreateFolderPath = { readonly ref: string }

export type ContentFoldersControllerDeleteFolderQuery = { readonly ids: string }

export type ContentFoldersControllerDeleteFolderPath = { readonly ref: string }

export type ContentFoldersControllerGetFolderQuery = {
  readonly cursor?: string
  readonly limit?: string
  readonly name?: string
  readonly sort_by?: 'name' | 'inserted_at'
  readonly sort_order?: 'asc' | 'desc'
}

export type ContentFoldersControllerGetFolderPath = { readonly id: string; readonly ref: string }

export type ContentFoldersControllerUpdateFolderPath = { readonly id: string; readonly ref: string }

export type ContentControllerGetContentByIdPath = { readonly id: string; readonly ref: string }

export type DailyStatsControllerGetDailyStatsQuery = {
  readonly attribute:
    | 'total_realtime_requests'
    | 'total_realtime_egress'
    | 'total_egress'
    | 'total_cached_egress'
    | 'total_requests'
    | 'total_delete_requests'
    | 'total_supavisor_egress_bytes'
    | 'total_rest_egress'
    | 'total_rest_requests'
    | 'total_auth_billing_period_mau'
    | 'total_auth_billing_period_sso_mau'
    | 'total_auth_egress'
    | 'total_auth_requests'
    | 'total_storage_ingress'
    | 'total_storage_egress'
    | 'total_storage_image_render_count'
    | 'total_storage_requests'
    | 'total_logdrain_egress'
    | 'total_func_invocations'
    | 'total_func_cpu_time_ms'
  readonly endDate: string
  readonly startDate: string
}

export type DailyStatsControllerGetDailyStatsPath = { readonly ref: string }

export type DatabasesControllerGetDatabasesPath = { readonly ref: string }

export type DatabasesControllerGetDatabases200ApplicationJson =
  globalThis.ReadonlyArray<DatabaseDetailResponse_Output>

export type DatabasesStatusesControllerGetStatusPath = { readonly ref: string }

export type DatabasesStatusesControllerGetStatus200ApplicationJson =
  globalThis.ReadonlyArray<DatabaseStatusResponse_Output>

export type DbPasswordControllerUpdatePasswordPath = { readonly ref: string }

export type DiskControllerGetDiskPath = { readonly ref: string }

export type DiskControllerModifyDiskPath = { readonly ref: string }

export type DiskControllerGetDiskAutoscaleConfigPath = { readonly ref: string }

export type DiskControllerUpdateDiskAutoscaleConfigPath = { readonly ref: string }

export type DiskControllerGetDiskUtilizationPath = { readonly ref: string }

export type InfraMonitoringControllerGetUsageMetricsQuery = {
  readonly attribute?:
    | 'cpu_usage'
    | 'cpu_usage_busy_system'
    | 'cpu_usage_busy_user'
    | 'cpu_usage_busy_iowait'
    | 'cpu_usage_busy_irqs'
    | 'cpu_usage_busy_other'
    | 'cpu_usage_busy_idle'
    | 'max_cpu_usage'
    | 'avg_cpu_usage'
    | 'ram_usage'
    | 'ram_usage_total'
    | 'ram_usage_available'
    | 'ram_usage_used'
    | 'ram_usage_free'
    | 'ram_usage_cache_and_buffers'
    | 'ram_usage_swap'
    | 'ram_commit_used'
    | 'ram_commit_limit'
    | 'swap_usage'
    | 'client_connections_pgbouncer'
    | 'network_receive_bytes'
    | 'network_transmit_bytes'
    | 'pgbouncer_pools_client_active_connections'
    | 'supavisor_connections_active'
    | 'client_connections_postgres'
    | 'client_connections_authenticator'
    | 'client_connections_supabase_auth_admin'
    | 'client_connections_supabase_storage_admin'
    | 'client_connections_supabase_admin'
    | 'client_connections_other'
    | 'realtime_connections_connected'
    | 'realtime_channel_joins'
    | 'realtime_channel_events'
    | 'realtime_channel_presence_events'
    | 'realtime_channel_db_events'
    | 'realtime_authorization_rls_execution_time'
    | 'realtime_read_authorization_rls_execution_time'
    | 'realtime_write_authorization_rls_execution_time'
    | 'realtime_payload_size'
    | 'realtime_replication_connection_lag'
    | 'realtime_sum_connections_connected'
    | 'disk_io_budget'
    | 'disk_io_consumption'
    | 'disk_io_usage'
    | 'disk_iops_read'
    | 'disk_iops_write'
    | 'disk_bytes_read'
    | 'disk_bytes_written'
    | 'pg_database_size'
    | 'orioledb_undo_size'
    | 'disk_fs_size'
    | 'disk_fs_avail'
    | 'disk_fs_used'
    | 'disk_fs_used_wal'
    | 'disk_fs_used_system'
    | 'physical_replication_lag_physical_replication_lag_seconds'
    | 'pg_stat_database_num_backends'
    | 'max_db_connections'
  readonly attributes?:
    | string
    | globalThis.ReadonlyArray<
        | 'cpu_usage'
        | 'cpu_usage_busy_system'
        | 'cpu_usage_busy_user'
        | 'cpu_usage_busy_iowait'
        | 'cpu_usage_busy_irqs'
        | 'cpu_usage_busy_other'
        | 'cpu_usage_busy_idle'
        | 'max_cpu_usage'
        | 'avg_cpu_usage'
        | 'ram_usage'
        | 'ram_usage_total'
        | 'ram_usage_available'
        | 'ram_usage_used'
        | 'ram_usage_free'
        | 'ram_usage_cache_and_buffers'
        | 'ram_usage_swap'
        | 'ram_commit_used'
        | 'ram_commit_limit'
        | 'swap_usage'
        | 'client_connections_pgbouncer'
        | 'network_receive_bytes'
        | 'network_transmit_bytes'
        | 'pgbouncer_pools_client_active_connections'
        | 'supavisor_connections_active'
        | 'client_connections_postgres'
        | 'client_connections_authenticator'
        | 'client_connections_supabase_auth_admin'
        | 'client_connections_supabase_storage_admin'
        | 'client_connections_supabase_admin'
        | 'client_connections_other'
        | 'realtime_connections_connected'
        | 'realtime_channel_joins'
        | 'realtime_channel_events'
        | 'realtime_channel_presence_events'
        | 'realtime_channel_db_events'
        | 'realtime_authorization_rls_execution_time'
        | 'realtime_read_authorization_rls_execution_time'
        | 'realtime_write_authorization_rls_execution_time'
        | 'realtime_payload_size'
        | 'realtime_replication_connection_lag'
        | 'realtime_sum_connections_connected'
        | 'disk_io_budget'
        | 'disk_io_consumption'
        | 'disk_io_usage'
        | 'disk_iops_read'
        | 'disk_iops_write'
        | 'disk_bytes_read'
        | 'disk_bytes_written'
        | 'pg_database_size'
        | 'orioledb_undo_size'
        | 'disk_fs_size'
        | 'disk_fs_avail'
        | 'disk_fs_used'
        | 'disk_fs_used_wal'
        | 'disk_fs_used_system'
        | 'physical_replication_lag_physical_replication_lag_seconds'
        | 'pg_stat_database_num_backends'
        | 'max_db_connections'
      >
  readonly databaseIdentifier?: string
  readonly endDate: string
  readonly interval?: '1m' | '5m' | '10m' | '30m' | '1h' | '1d'
  readonly startDate: string
}

export type InfraMonitoringControllerGetUsageMetricsPath = { readonly ref: string }

export type LoadBalancersControllerGetLoadBalancersPath = { readonly ref: string }

export type LoadBalancersControllerGetLoadBalancers200ApplicationJson =
  globalThis.ReadonlyArray<LoadBalancerDetailResponse_Output>

export type ProjectMembersControllerGetProjecMembersPath = { readonly ref: string }

export type ProjectAdvisorNotificationsControllerListNotificationExceptionsPath = {
  readonly ref: string
}

export type ProjectAdvisorNotificationsControllerCreateNotificationExceptionsPath = {
  readonly ref: string
}

export type ProjectAdvisorNotificationsControllerDeleteNotificationExceptionsQuery = {
  readonly ids: string
}

export type ProjectAdvisorNotificationsControllerDeleteNotificationExceptionsPath = {
  readonly ref: string
}

export type ProjectAdvisorNotificationsControllerUpdateNotificationExceptionsPath = {
  readonly id: string
  readonly ref: string
}

export type PauseControllerPauseProjectPath = { readonly ref: string }

export type PauseControllerGetProjectPath = { readonly ref: string }

export type ProjectPrivateLinkControllerGetPrivateLinkPath = { readonly ref: string }

export type ProjectPrivateLinkControllerAddAwsAccountToPrivateLinkPath = { readonly ref: string }

export type ProjectPrivateLinkControllerRemoveAwsAccountFromPrivateLinkPath = {
  readonly aws_account_id: string
  readonly ref: string
}

export type ProjectPrivateLinkControllerRemoveAwsAccountFromPrivateLinkForDatabasePath = {
  readonly aws_account_id: string
  readonly database_identifier: string
  readonly ref: string
}

export type V0PromoteAReadReplicaPath = { readonly ref: string }

export type ResizeControllerResizeDatabasePath = { readonly ref: string }

export type RestartControllerRestartProjectPath = { readonly ref: string }

export type RestartServicesControllerRestartServicesPath = { readonly ref: string }

export type UnpauseControllerUnpauseProjectPath = { readonly ref: string }

export type UnpauseControllerGetAvailableImageVersionsPath = { readonly ref: string }

export type ProjectRunLintsControllerRunProjectLintsPath = { readonly ref: string }

export type ProjectServiceVersionsControllerGetServiceVersionsPath = { readonly ref: string }

export type SettingsControllerGetProjectSettingsPath = { readonly ref: string }

export type SensitivityControllerUpdateProjectSensitivityPath = { readonly ref: string }

export type ProjectStatusControllerGetStatusPath = { readonly ref: string }

export type ProjectTransferControllerTransferProjectPath = { readonly ref: string }

export type ProjectTransferControllerPreviewTransferPath = { readonly ref: string }

export type ProjectWakeControllerWakeUpProjectPath = { readonly ref: string }

export type V2SourcesControllerGetPublicationsQuery = { readonly cluster_id?: string }

export type V2SourcesControllerGetPublicationsPath = {
  readonly ref: string
  readonly source_id: number
}

export type V2SourcesControllerGetPublicationQuery = { readonly cluster_id?: string }

export type V2SourcesControllerGetPublicationPath = {
  readonly publication_name: string
  readonly ref: string
  readonly source_id: number
}

export type V2SourcesControllerPutPublicationQuery = { readonly cluster_id?: string }

export type V2SourcesControllerPutPublicationPath = {
  readonly publication_name: string
  readonly ref: string
  readonly source_id: number
}

export type V2SourcesControllerDeletePublicationQuery = { readonly cluster_id?: string }

export type V2SourcesControllerDeletePublicationPath = {
  readonly publication_name: string
  readonly ref: string
  readonly source_id: number
}

export type V2SourcesControllerGetTablesQuery = {
  readonly cluster_id?: string
  readonly schema?: string
}

export type V2SourcesControllerGetTablesPath = { readonly ref: string; readonly source_id: number }

export type V2SourcesControllerGetTableColumnsQuery = { readonly cluster_id?: string }

export type V2SourcesControllerGetTableColumnsPath = {
  readonly ref: string
  readonly source_id: number
  readonly table_id: number
}

export type DestinationsControllerGetDestinationsQuery = { readonly cluster_id?: string }

export type DestinationsControllerGetDestinationsPath = { readonly ref: string }

export type DestinationsControllerCreateDestinationQuery = { readonly cluster_id?: string }

export type DestinationsControllerCreateDestinationPath = { readonly ref: string }

export type DestinationsPipelinesControllerCreateDestinationPipelineQuery = {
  readonly cluster_id?: string
}

export type DestinationsPipelinesControllerCreateDestinationPipelinePath = { readonly ref: string }

export type DestinationsPipelinesControllerUpdateDestinationPipelineQuery = {
  readonly cluster_id?: string
}

export type DestinationsPipelinesControllerUpdateDestinationPipelinePath = {
  readonly destination_id: number
  readonly pipeline_id: string
  readonly ref: string
}

export type DestinationsPipelinesControllerDeleteDestinationPipelineQuery = {
  readonly cluster_id?: string
}

export type DestinationsPipelinesControllerDeleteDestinationPipelinePath = {
  readonly destination_id: number
  readonly pipeline_id: string
  readonly ref: string
}

export type DestinationsControllerValidateDestinationQuery = { readonly cluster_id?: string }

export type DestinationsControllerValidateDestinationPath = { readonly ref: string }

export type DestinationsControllerGetDestinationQuery = { readonly cluster_id?: string }

export type DestinationsControllerGetDestinationPath = {
  readonly destination_id: number
  readonly ref: string
}

export type DestinationsControllerUpdateDestinationQuery = { readonly cluster_id?: string }

export type DestinationsControllerUpdateDestinationPath = {
  readonly destination_id: number
  readonly ref: string
}

export type DestinationsControllerDeleteDestinationQuery = { readonly cluster_id?: string }

export type DestinationsControllerDeleteDestinationPath = {
  readonly destination_id: number
  readonly ref: string
}

export type PipelinesControllerGetPipelinesQuery = { readonly cluster_id?: string }

export type PipelinesControllerGetPipelinesPath = { readonly ref: string }

export type PipelinesControllerCreatePipelineQuery = { readonly cluster_id?: string }

export type PipelinesControllerCreatePipelinePath = { readonly ref: string }

export type PipelinesControllerValidatePipelineQuery = { readonly cluster_id?: string }

export type PipelinesControllerValidatePipelinePath = { readonly ref: string }

export type PipelinesControllerGetPipelineQuery = { readonly cluster_id?: string }

export type PipelinesControllerGetPipelinePath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type PipelinesControllerUpdatePipelineQuery = { readonly cluster_id?: string }

export type PipelinesControllerUpdatePipelinePath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type PipelinesControllerDeletePipelineQuery = { readonly cluster_id?: string }

export type PipelinesControllerDeletePipelinePath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type PipelinesControllerGetPipelineReplicationStatusQuery = { readonly cluster_id?: string }

export type PipelinesControllerGetPipelineReplicationStatusPath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type PipelinesControllerRestartPipelineQuery = { readonly cluster_id?: string }

export type PipelinesControllerRestartPipelinePath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type PipelinesControllerRollbackTablesQuery = { readonly cluster_id?: string }

export type PipelinesControllerRollbackTablesPath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type PipelinesControllerStartPipelineQuery = { readonly cluster_id?: string }

export type PipelinesControllerStartPipelinePath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type PipelinesControllerGetPipelineStatusQuery = { readonly cluster_id?: string }

export type PipelinesControllerGetPipelineStatusPath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type PipelinesControllerStopPipelineQuery = { readonly cluster_id?: string }

export type PipelinesControllerStopPipelinePath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type PipelinesControllerGetPipelineVersionQuery = { readonly cluster_id?: string }

export type PipelinesControllerGetPipelineVersionPath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type PipelinesControllerUpdatePipelineVersionQuery = { readonly cluster_id?: string }

export type PipelinesControllerUpdatePipelineVersionPath = {
  readonly pipeline_id: string
  readonly ref: string
}

export type SourcesControllerGetSourcesQuery = { readonly cluster_id?: string }

export type SourcesControllerGetSourcesPath = { readonly ref: string }

export type SourcesControllerCreateSourceQuery = { readonly cluster_id?: string }

export type SourcesControllerCreateSourcePath = { readonly ref: string }

export type SourcesControllerGetPublicationsQuery = { readonly cluster_id?: string }

export type SourcesControllerGetPublicationsPath = {
  readonly ref: string
  readonly source_id: number
}

export type SourcesControllerCreatePublicationQuery = { readonly cluster_id?: string }

export type SourcesControllerCreatePublicationPath = {
  readonly ref: string
  readonly source_id: number
}

export type SourcesControllerUpdatePublicationPath = {
  readonly publication_name: string
  readonly ref: string
  readonly source_id: number
}

export type SourcesControllerDeletePublicationQuery = { readonly cluster_id?: string }

export type SourcesControllerDeletePublicationPath = {
  readonly publication_name: string
  readonly ref: string
  readonly source_id: number
}

export type SourcesControllerGetCostEstimatePath = {
  readonly publication_name: string
  readonly ref: string
  readonly source_id: number
}

export type SourcesControllerGetTablesQuery = { readonly cluster_id?: string }

export type SourcesControllerGetTablesPath = { readonly ref: string; readonly source_id: number }

export type TenantsControllerDeleteTenantQuery = { readonly cluster_id?: string }

export type TenantsControllerDeleteTenantPath = { readonly ref: string }

export type TenantsSourcesControllerCreateTenantSourceQuery = { readonly cluster_id?: string }

export type TenantsSourcesControllerCreateTenantSourcePath = { readonly ref: string }

export type StorageAnalyticsBucketsControllerGetBucketsQuery = {
  readonly limit?: number
  readonly offset?: number
  readonly search?: string
  readonly sortColumn?: 'name' | 'created_at' | 'updated_at'
  readonly sortOrder?: 'asc' | 'desc'
}

export type StorageAnalyticsBucketsControllerGetBucketsPath = { readonly ref: string }

export type StorageAnalyticsBucketsControllerCreateBucketPath = { readonly ref: string }

export type StorageAnalyticsBucketIdControllerDeleteBucketPath = {
  readonly id: string
  readonly ref: string
}

export type StorageAnalyticsBucketNamespacesControllerGetNamespacesPath = {
  readonly id: string
  readonly ref: string
}

export type StorageAnalyticsBucketNamespacesControllerCreateNamespacePath = {
  readonly id: string
  readonly ref: string
}

export type StorageAnalyticsBucketNamespaceControllerDeleteNamespacePath = {
  readonly id: string
  readonly namespace: string
  readonly ref: string
}

export type StorageAnalyticsBucketNamespaceTablesControllerGetTablesPath = {
  readonly id: string
  readonly namespace: string
  readonly ref: string
}

export type StorageAnalyticsBucketNamespaceTablesControllerCreateTablePath = {
  readonly id: string
  readonly namespace: string
  readonly ref: string
}

export type StorageAnalyticsBucketNamespaceTableControllerDropTableQuery = {
  readonly purge?: string
}

export type StorageAnalyticsBucketNamespaceTableControllerDropTablePath = {
  readonly id: string
  readonly namespace: string
  readonly ref: string
  readonly table: string
}

export type StorageArchiveControllerGetArchivePath = { readonly ref: string }

export type StorageArchiveControllerCreateArchivePath = { readonly ref: string }

export type StorageBucketsControllerGetBucketsQuery = {
  readonly limit?: number
  readonly offset?: number
  readonly search?: string
  readonly sortColumn?: 'id' | 'name' | 'updated_at' | 'created_at'
  readonly sortOrder?: 'asc' | 'desc'
}

export type StorageBucketsControllerGetBucketsPath = { readonly ref: string }

export type StorageBucketsControllerGetBuckets200ApplicationJson =
  globalThis.ReadonlyArray<StorageBucketResponse_Output>

export type StorageBucketsControllerCreateBucketPath = { readonly ref: string }

export type StorageBucketIdControllerGetBucketPath = { readonly id: string; readonly ref: string }

export type StorageBucketIdControllerDeleteBucketPath = {
  readonly id: string
  readonly ref: string
}

export type StorageBucketIdControllerUpdateBucketPath = {
  readonly id: string
  readonly ref: string
}

export type StorageBucketIdControllerEmptyBucketPath = { readonly id: string; readonly ref: string }

export type StorageBucketLifecycleControllerGetBucketLifecyclePath = {
  readonly id: string
  readonly ref: string
}

export type StorageBucketLifecycleControllerUpdateBucketLifecyclePath = {
  readonly id: string
  readonly ref: string
}

export type StorageBucketLifecycleControllerDeleteBucketLifecyclePath = {
  readonly id: string
  readonly ref: string
}

export type StorageObjectsControllerDeleteObjectsPath = {
  readonly id: string
  readonly ref: string
}

export type StorageObjectsControllerCopyObjectPath = { readonly id: string; readonly ref: string }

export type StorageObjectsControllerGetObjectsPath = { readonly id: string; readonly ref: string }

export type StorageObjectsControllerGetObjects201ApplicationJson =
  globalThis.ReadonlyArray<StorageObject_Output>

export type StorageObjectsControllerGetObjectsV2Path = { readonly id: string; readonly ref: string }

export type StorageObjectsControllerMoveObjectPath = { readonly id: string; readonly ref: string }

export type StorageObjectsControllerCreatePublicUrlPath = {
  readonly id: string
  readonly ref: string
}

export type StorageObjectsControllerCreateSignedUrlPath = {
  readonly id: string
  readonly ref: string
}

export type StorageObjectsControllerCreateSignedUrlsPath = {
  readonly id: string
  readonly ref: string
}

export type StorageObjectsControllerCreateSignedUrls201ApplicationJson =
  globalThis.ReadonlyArray<SignedUrlsResponse_Output>

export type StorageCdnControllerPurgeBucketCachePath = { readonly ref: string }

export type StorageCdnControllerPurgeObjectCachePath = { readonly ref: string }

export type StorageS3CredentialsControllerGetAllCredentialsPath = { readonly ref: string }

export type StorageS3CredentialsControllerCreateCredentialPath = { readonly ref: string }

export type StorageS3CredentialsControllerDeleteCredentialPath = {
  readonly id: string
  readonly ref: string
}

export type StorageJwksControllerListJwksPath = { readonly ref: string }

export type StorageJwksControllerCreateStandbyJwkPath = { readonly ref: string }

export type StorageJwksControllerSwapStandbyJwkPath = { readonly kid: string; readonly ref: string }

export type StorageJwksControllerToggleJwkPath = { readonly kid: string; readonly ref: string }

export type StorageJwksControllerDeleteJwkPath = { readonly kid: string; readonly ref: string }

export type StorageVectorBucketsControllerGetBucketsQuery = { readonly nextToken?: string }

export type StorageVectorBucketsControllerGetBucketsPath = { readonly ref: string }

export type StorageVectorBucketsControllerCreateBucketPath = { readonly ref: string }

export type StorageVectorBucketIdControllerGetBucketPath = {
  readonly id: string
  readonly ref: string
}

export type StorageVectorBucketIdControllerDeleteBucketPath = {
  readonly id: string
  readonly ref: string
}

export type StorageVectorBucketIdIndexesControllerGetBucketIndexesPath = {
  readonly id: string
  readonly ref: string
}

export type StorageVectorBucketIdIndexesControllerCreateBucketIndexPath = {
  readonly id: string
  readonly ref: string
}

export type StorageVectorBucketIdIndexesControllerDeleteBucketIndexPath = {
  readonly id: string
  readonly indexName: string
  readonly ref: string
}

export type InvoicesControllerGetOverdueInvoices200ApplicationJson =
  globalThis.ReadonlyArray<OverdueInvoiceCount_Output>

export type AccountRequestsControllerGetAccountRequestPath = { readonly id: string }

export type AccountRequestsControllerConfirmAccountRequestPath = { readonly id: string }

export type TelemetryFeatureFlagsControllerCallFeatureFlagQuery = {
  readonly organization_slug?: string
  readonly project_ref?: string
}

export type TelemetryStreamControllerStreamEventsQuery = { readonly session_id?: string }

export type VercelRedirectControllerGetRedirectUrlPath = { readonly installation_id: string }

export type WarehouseControllerDeleteWarehouseQuery = { readonly delete_data?: 'true' | 'false' }

export type WarehouseControllerDeleteWarehousePath = { readonly ref: string }

export type WarehouseControllerGetCatalogPath = { readonly ref: string }

export type WarehouseControllerUpdateCatalogPath = { readonly ref: string }

export type WarehouseMetricsControllerGetMetricsQuery = {
  readonly attribute?:
    | 'query_rate'
    | 'query_error_rate'
    | 'query_timeout_rate'
    | 'query_canceled_rate'
    | 'query_duration_mean'
    | 'query_duration_p50'
    | 'query_duration_p95'
    | 'query_duration_p99'
    | 'duckdb_duration_mean'
    | 'assignment_wait_mean'
    | 'assignment_wait_p95'
    | 'query_in_flight'
    | 'admission_rejection_rate'
    | 'worker_admission_limit'
    | 'worker_admission_active'
    | 'worker_admission_pending'
    | 'worker_admission_occupied'
    | 'activation_rate'
    | 'activation_duration_mean'
    | 'activation_duration_p95'
    | 'rpc_rate'
    | 'rpc_duration_mean'
    | 'rpc_duration_p95'
    | 'ingestion_events_received_rate'
    | 'ingestion_events_processed_rate'
    | 'ingestion_bytes_received_rate'
    | 'ingestion_bytes_processed_rate'
    | 'replication_wal_lag_bytes'
    | 'replication_receive_wal_lag_bytes'
    | 'maintenance_request_rate'
    | 'maintenance_pause_active'
    | 'maintenance_pause_duration_mean'
    | 'maintenance_run_rate'
    | 'maintenance_results_available'
    | 'maintenance_merge_adjacent_files_created_rate'
    | 'maintenance_rewrite_data_files_created_rate'
    | 'maintenance_expired_snapshots_rate'
    | 'maintenance_cleaned_up_files_rate'
    | 'inline_flush_rows_rate'
    | 'inline_flush_rows_mean'
    | 'inline_flush_duration_mean'
    | 'table_active_data_files_mean'
    | 'table_active_data_bytes_mean'
    | 'table_active_data_file_avg_size_bytes_mean'
    | 'table_small_file_ratio_mean'
    | 'table_active_delete_files_mean'
    | 'table_active_delete_bytes_mean'
    | 'table_deleted_row_ratio_mean'
    | 'table_inlined_data_bytes'
    | 'catalog_active_data_files'
    | 'catalog_snapshots'
    | 'catalog_oldest_snapshot_age'
    | 'catalog_deletion_backlog_files'
    | 'catalog_deletion_backlog_bytes'
    | 'catalog_oldest_deletion_age'
  readonly attributes?:
    | string
    | globalThis.ReadonlyArray<
        | 'query_rate'
        | 'query_error_rate'
        | 'query_timeout_rate'
        | 'query_canceled_rate'
        | 'query_duration_mean'
        | 'query_duration_p50'
        | 'query_duration_p95'
        | 'query_duration_p99'
        | 'duckdb_duration_mean'
        | 'assignment_wait_mean'
        | 'assignment_wait_p95'
        | 'query_in_flight'
        | 'admission_rejection_rate'
        | 'worker_admission_limit'
        | 'worker_admission_active'
        | 'worker_admission_pending'
        | 'worker_admission_occupied'
        | 'activation_rate'
        | 'activation_duration_mean'
        | 'activation_duration_p95'
        | 'rpc_rate'
        | 'rpc_duration_mean'
        | 'rpc_duration_p95'
        | 'ingestion_events_received_rate'
        | 'ingestion_events_processed_rate'
        | 'ingestion_bytes_received_rate'
        | 'ingestion_bytes_processed_rate'
        | 'replication_wal_lag_bytes'
        | 'replication_receive_wal_lag_bytes'
        | 'maintenance_request_rate'
        | 'maintenance_pause_active'
        | 'maintenance_pause_duration_mean'
        | 'maintenance_run_rate'
        | 'maintenance_results_available'
        | 'maintenance_merge_adjacent_files_created_rate'
        | 'maintenance_rewrite_data_files_created_rate'
        | 'maintenance_expired_snapshots_rate'
        | 'maintenance_cleaned_up_files_rate'
        | 'inline_flush_rows_rate'
        | 'inline_flush_rows_mean'
        | 'inline_flush_duration_mean'
        | 'table_active_data_files_mean'
        | 'table_active_data_bytes_mean'
        | 'table_active_data_file_avg_size_bytes_mean'
        | 'table_small_file_ratio_mean'
        | 'table_active_delete_files_mean'
        | 'table_active_delete_bytes_mean'
        | 'table_deleted_row_ratio_mean'
        | 'table_inlined_data_bytes'
        | 'catalog_active_data_files'
        | 'catalog_snapshots'
        | 'catalog_oldest_snapshot_age'
        | 'catalog_deletion_backlog_files'
        | 'catalog_deletion_backlog_bytes'
        | 'catalog_oldest_deletion_age'
      >
  readonly endDate: string
  readonly interval?: '1m' | '5m' | '10m' | '30m' | '1h' | '1d'
  readonly startDate: string
}

export type WarehouseMetricsControllerGetMetricsPath = { readonly ref: string }

export type WarehouseControllerResyncPath = { readonly ref: string }

export type WarehouseControllerSetupPath = { readonly ref: string }

export type WarehouseControllerGetSetupStatusPath = { readonly ref: string }

export type WarehouseControllerGetTablesPath = { readonly ref: string }

export type WarehouseControllerDetachTablePath = {
  readonly name: string
  readonly ref: string
  readonly schema: string
}

export type WorkflowRunControllerListWorkflowRunsQuery = {
  readonly branch_id?: string
  readonly limit?: number
  readonly offset?: number
  readonly project_ref?: string
}

export type WorkflowRunControllerListWorkflowRuns200ApplicationJson =
  globalThis.ReadonlyArray<WorkflowRunResponse>

export type WorkflowRunControllerGetWorkflowRunLogsPath = { readonly workflow_run_id: string }

export type WorkflowRunControllerGetWorkflowRunLogs200TextPlain = string

export interface paths {
  '/platform/auth/{ref}/config': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['GoTrueConfigController_getGoTrueConfig']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['GoTrueConfigController_updateGoTrueConfig']
    trace?: never
  }
  '/platform/auth/{ref}/config/hooks': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['GoTrueConfigController_updateGoTrueConfigHooks']
    trace?: never
  }
  '/platform/auth/{ref}/invite': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['AuthInviteController_sendInvite']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/auth/{ref}/magiclink': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['MagicLinkController_sendMagicLink']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/auth/{ref}/otp': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OtpController_sendOtp']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/auth/{ref}/recover': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['RecoverController_sendRecover']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/auth/{ref}/templates/{template}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['TemplateController_getTemplate']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/auth/{ref}/templates/{template}/reset': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['TemplateController_resetTemplate']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/auth/{ref}/users': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['UsersController_createUser']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/auth/{ref}/users/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['UsersController_deleteUserById']
    options?: never
    head?: never
    patch: operations['UsersController_updateUserById']
    trace?: never
  }
  '/platform/auth/{ref}/users/{id}/factors': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['FactorsController_deleteFactors']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/auth/{ref}/validate/spam': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ValidateController_validateSpam']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/cli/login': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['CliLoginController_createCliLoginSession']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/cli/login/{session_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['CliLoginController_getCliLoginSession']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/cloud-marketplace/buyers/{buyer_id}/contract-linking-eligibility': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ClazarController_checkContractLinkingEligibility']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/cloud-marketplace/buyers/{buyer_id}/onboarding-info': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ClazarController_getCloudMarketplaceOnboardingInfo']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/backups': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['BackupsController_getBackups']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/backups/download': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['BackupsController_downloadBackup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/backups/downloadable-backups': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['BackupsController_getDownloadableBackups']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/backups/enable-physical-backups': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['BackupsController_enablePhysicalBackup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/backups/pitr': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['BackupsController_restorePointInTimeBackup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/backups/restore': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['BackupsController_restoreBackup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/backups/restore-physical': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['BackupsController_restorePhysicalBackup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/clone': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['CloneController_getValidBackups']
    put?: never
    post: operations['CloneController_cloneCurrentProject']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/clone/status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['CloneController_cloneProjectStatus']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/db-integrity/operations/{op}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['DatabaseDbIntegrityController_status']
    put?: never
    post: operations['DatabaseDbIntegrityController_submit']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/database/{ref}/hook-enable': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['HooksController_enableHooks']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/feedback/conversations/escalation': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ConversationSyncController_escalateConversation']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/feedback/conversations/messages': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ConversationSyncController_syncConversationMessages']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/feedback/conversations/resolve': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ConversationSyncController_resolveConversation']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/feedback/conversations/{conversation_id}/custom-fields': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['LinkConversationController_updateConversationCustomFields']
    trace?: never
  }
  '/platform/feedback/downgrade': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['SendFeedbackController_sendExitSurvey']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/feedback/send': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['SendFeedbackController_sendFeedback']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/feedback/upgrade': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['SendFeedbackController_sendUpgradeSurvey']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/hipaa/agreements/{id}/accept': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['DelegatedHipaaAgreementController_acceptAgreement']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/hipaa/agreements/{id}/preview': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['DelegatedHipaaAgreementController_previewAgreement']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['IntegrationsController_getUserInstallations']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/github/authorization': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['GitHubAuthorizationsController_getGitHubAuthorization']
    put?: never
    post: operations['GitHubAuthorizationsController_createGitHubAuthorization']
    delete: operations['GitHubAuthorizationsController_removeGitHubAuthorization']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/github/connections': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['GitHubConnectionsController_listOrganizationGitHubConnections']
    put?: never
    post: operations['GitHubConnectionsController_createGitHubConnection']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/github/connections/{connection_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['GitHubConnectionsController_deleteGitHubConnection']
    options?: never
    head?: never
    patch: operations['GitHubConnectionsController_updateGitHubConnection']
    trace?: never
  }
  '/platform/integrations/github/connections/{connection_id}/config': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['GitHubConnectionsController_getGitHubConnectionConfig']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/github/repositories': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['GitHubRepositoriesController_listRepositories']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/github/repositories/{repository_id}/branches': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['GitHubRepositoriesController_listRepositoryBranches']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/github/repositories/{repository_id}/branches/{branch_name}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** @deprecated */
    get: operations['GitHubRepositoriesController_getRepository']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/partners/{ref}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PartnerIntegrationsController_listIntegrations']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/partners/{ref}/{listing_slug}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PartnerIntegrationsController_getIntegration']
    put?: never
    post: operations['PartnerIntegrationsController_createIntegration']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/private-link/{slug}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PrivateLinkController_getPrivateLinkConfig']
    put: operations['PrivateLinkController_updatePrivateLinkConfig']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/vercel': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['VercelIntegrationController_createVercelIntegration']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/vercel/connections': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['VercelConnectionsController_createVercelConnection']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/vercel/connections/project/{ref}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['VercelConnectionsController_getProjectVercelConnections']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/vercel/connections/{connection_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['VercelConnectionsController_deleteVercelConnection']
    options?: never
    head?: never
    patch: operations['VercelConnectionsController_updateVercelConnection']
    trace?: never
  }
  '/platform/integrations/vercel/connections/{connection_id}/enable-jit-access': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['VercelConnectionsController_enableVercelConnectionJitAccess']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/vercel/connections/{connection_id}/sync-envs': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['VercelConnectionsController_syncVercelConnectionEnvironments']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/vercel/projects/{organization_integration_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['VercelProjectController_getVercelProjects']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/integrations/{slug}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['IntegrationsController_getUserInstallationForOrg']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/mcp-tools-permissions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['get-mcp-tools-permissions']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/notifications': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['NotificationsController_getNotifications']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['NotificationsController_updateNotificationsV2']
    trace?: never
  }
  '/platform/notifications/archive-all': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['NotificationsController_archiveAllNotifications']
    trace?: never
  }
  '/platform/notifications/summary': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['NotificationsController_getNotificationsSummary']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/oauth/apps/register': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['PlatformOAuthAppsController_dynamicRegister']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/oauth/authorizations/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OAuthAuthorizationsController_getAuthorizationRequest']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrganizationsController_getOrganizations']
    put?: never
    post: operations['OrganizationsController_createOrganizationWithTier']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/cloud-marketplace': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OrganizationsController_createAwsBilledOrganization']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/confirm-subscription': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OrganizationsController_confirmSubscription']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/onboarding-survey': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OrganizationsController_handleOnboardingSurvey']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/preview-creation': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OrganizationsController_previewOrganizationCreation']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrganizationSlugController_getOrganization']
    put?: never
    post?: never
    delete: operations['OrganizationSlugController_deleteOrganization']
    options?: never
    head?: never
    patch: operations['OrganizationSlugController_updateOrganization']
    trace?: never
  }
  '/platform/organizations/{slug}/analytics/audit-log-drains': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['AuditLogDrainController_listAuditLogDrains']
    put?: never
    post: operations['AuditLogDrainController_createAuditLogDrain']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/analytics/audit-log-drains/{token}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['AuditLogDrainController_updateAuditLogDrain']
    post?: never
    delete: operations['AuditLogDrainController_deleteAuditLogDrain']
    options?: never
    head?: never
    patch: operations['AuditLogDrainController_patchAuditLogDrain']
    trace?: never
  }
  '/platform/organizations/{slug}/analytics/audit-log-drains/{token}/test': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['AuditLogDrainController_testAuditLogDrain']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/apps': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PlatformAppsController_listPlatformApps']
    put?: never
    post: operations['PlatformAppsController_createPlatformApp']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/apps/installations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PlatformAppInstallationsController_listPlatformAppInstallations']
    put?: never
    post: operations['PlatformAppInstallationsController_installPlatformApp']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/apps/installations/{installation_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PlatformAppInstallationsController_getPlatformAppInstallation']
    put?: never
    post?: never
    delete: operations['PlatformAppInstallationsController_uninstallPlatformInstallation']
    options?: never
    head?: never
    patch: operations['PlatformAppInstallationsController_updatePlatformAppInstallation']
    trace?: never
  }
  '/platform/organizations/{slug}/apps/{app_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PlatformAppsController_getPlatformApp']
    put?: never
    post?: never
    delete: operations['PlatformAppsController_deletePlatformApp']
    options?: never
    head?: never
    patch: operations['PlatformAppsController_updatePlatformApp']
    trace?: never
  }
  '/platform/organizations/{slug}/apps/{app_id}/signing-keys': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PlatformAppSigningKeysController_listPlatformAppSigningKeys']
    put?: never
    post: operations['PlatformAppSigningKeysController_createPlatformAppSigningKey']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/apps/{app_id}/signing-keys/{key_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['PlatformAppSigningKeysController_deletePlatformAppSigningKey']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/audit': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgAuditLogsController_getAuditLogs']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/available-versions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OrganizationSlugController_getAvailableImageVersions']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/credits/balance': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgCreditsController_getBalance']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/credits/burndown': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgCreditsController_getBurndown']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/credits/preview': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OrgCreditsController_previewTopUp']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/credits/redeem': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OrgCreditsController_redeemCode']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/credits/top-up': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OrgCreditsController_createTopUp']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/invoices': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgInvoicesController_getInvoices']
    put?: never
    post?: never
    delete?: never
    options?: never
    head: operations['OrgInvoicesController_countInvoices']
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/invoices/upcoming': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgInvoicesController_getUpcomingInvoice']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/invoices/{invoice_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgInvoicesController_getInvoice']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/invoices/{invoice_id}/payment-link': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgInvoicesController_getInvoicePaymentLink']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/invoices/{invoice_id}/receipt': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgInvoicesController_getInvoiceReceipt']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/plans': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgPlansController_getAvailablePlans']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/subscription': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['SubscriptionController_getSubscription']
    put: operations['SubscriptionController_updateSubscription']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/subscription/confirm': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['SubscriptionController_confirmSubscriptionChange']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/subscription/preview': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['SubscriptionController_previewSubscriptionChange']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/billing/upgrade-request': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['UpgradeRequestController_requestUpgrade']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/cloud-marketplace/link': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['ClazarController_link']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/cloud-marketplace/redirect': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ClazarController_getRedirectUrl']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/customer': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['CustomerController_getCustomer']
    put: operations['CustomerController_updateCustomer']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/documents/iso27001-certificate': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgDocumentsController_getIso27001CertificateUrl']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/documents/soc2-type-2-report': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgDocumentsController_getSoc2Type2ReportUrl']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/documents/standard-security-questionnaire': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgDocumentsController_getStandardSecurityQuestionnaireUrl']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/entitlements': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrganizationEntitlementsController_getEntitlements']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/hipaa': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['HipaaController_getStatus']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/hipaa/agreements/accept': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['HipaaController_acceptAgreement']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/hipaa/agreements/delegate': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['HipaaController_delegateAgreement']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/hipaa/agreements/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['HipaaController_updateAgreement']
    trace?: never
  }
  '/platform/organizations/{slug}/hipaa/agreements/{id}/cancel': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['HipaaController_cancelAgreement']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/hipaa/agreements/{id}/resend': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['HipaaController_resendAgreement']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/hipaa/disable': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['HipaaController_disable']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/hipaa/projects': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['HipaaController_getProjects']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/members': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['MembersController_getMembers']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/members/invitations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['InvitationsController_getAllInvitations']
    put?: never
    post: operations['InvitationsController_createInvitation']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/members/invitations/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['InvitationsController_deleteInvitation']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/members/invitations/{token}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['InvitationsController_getInvitationByToken']
    put?: never
    post: operations['InvitationsController_acceptInvitationByToken']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/members/mfa/enforcement': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['MfaController_getMFAState']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['MfaController_updateMFAState']
    trace?: never
  }
  '/platform/organizations/{slug}/members/reached-free-project-limit': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ReachedFreeProjectLimitController_getMembersWhoReachedFreeProjectLimit']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/members/{gotrue_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['MembersController_deleteMember']
    options?: never
    head?: never
    patch: operations['MembersController_assignMemberRoleV2_2']
    trace?: never
  }
  '/platform/organizations/{slug}/members/{gotrue_id}/roles/{role_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['MembersController_UpdateMemberRole']
    post?: never
    delete: operations['MembersController_deleteMemberRole']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/approvals': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OAuthApprovalsController_listApprovals']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/approvals/{app_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['OAuthApprovalsController_revokeOAuthAppApproval']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/approvals/{app_id}/grants': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OAuthApprovalsController_listGrants']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/apps': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OAuthAppsController_listOAuthApps']
    put?: never
    post: operations['OAuthAppsController_createOAuthApp']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/apps/{app_id}/client-secrets': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OAuthAppClientSecretsController_listClientSecrets']
    put?: never
    post: operations['OAuthAppClientSecretsController_createClientSecret']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/apps/{app_id}/client-secrets/{secret_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['OAuthAppClientSecretsController_removeClientSecret']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/apps/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['OAuthAppsController_updateOAuthApp']
    post?: never
    delete: operations['OAuthAppsController_removeOAuthApp']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/apps/{id}/revoke': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OAuthAppsController_revokeAuthorizedOAuthApp']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/authorizations/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['OrganizationOAuthAuthorizationsController_approveAuthorizationRequest']
    delete: operations['OrganizationOAuthAuthorizationsController_declineAuthorizationRequest']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/authorizations/{id}/preflight': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrganizationOAuthAuthorizationsController_preflightAuthorizationRequest']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/oauth/authorizations/{id}/projects/{ref}/database-access': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrganizationOAuthAuthorizationsController_getAuthorizationDatabaseAccess']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/payments': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PaymentsController_getPaymentMethods']
    put?: never
    post?: never
    delete: operations['PaymentsController_detachPaymentMethod']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/payments/default': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['PaymentsController_markPaymentMethodAsDefault']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/payments/setup-intent': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['SetupIntentOrgController_setUpPaymentMethod']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/projects': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrganizationProjectsController_getOrganizationProjects']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/roles': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrganizationRolesController_getAllRoles']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/sso': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['SSOProvidersController_getSSOProvider']
    put: operations['SSOProvidersController_updateSSOProvider']
    post: operations['SSOProvidersController_createSSOProvider']
    delete: operations['SSOProvidersController_deleteSSOProvider']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/tax-ids': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['TaxIdsController_getTaxId']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/usage': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgUsageController_getOrgUsage']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/organizations/{slug}/usage/daily': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OrgUsageController_getDailyOrgUsage']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/column-privileges': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ColumnPrivilegesController_getColumnPrivileges']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/extensions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ExtensionsController_getExtensions']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/foreign-tables': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ForeignTablesController_getForeignTables']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/materialized-views': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['MaterializedViewsController_getMaterializedViews']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/policies': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PoliciesController_getPolicies']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/publications': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PublicationsController_getPublications']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/query': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['QueryController_runQuery']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/tables': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['TablesController_getTables']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/triggers': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['TriggersController_getTriggers']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/types': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['TypesController_getTypes']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/pg-meta/{ref}/views': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ViewsController_getViews']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/plans/features': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PlanFeaturesController_getPlanFeatures']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/profile': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProfileController_getProfile']
    put?: never
    post: operations['ProfileController_createProfile']
    delete?: never
    options?: never
    head?: never
    patch: operations['ProfileController_updateProfile']
    trace?: never
  }
  '/platform/profile/access-tokens': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['AccessTokensController_getAccessTokens']
    put?: never
    post: operations['AccessTokensController_createAccessToken']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/profile/access-tokens/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['AccessTokensController_getAccessToken']
    put?: never
    post?: never
    delete: operations['AccessTokensController_deleteAccessToken']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/profile/audit': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['UserAuditLogsController_getAuditLogs']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/profile/audit-login': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ProfileController_auditAccountLogin']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/profile/oauth/grants': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['OAuthGrantsController_listGrants']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/profile/oauth/grants/{grant_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['OAuthGrantsController_revokeOAuthGrant']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/profile/permissions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PermissionsController_getPermissions']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/profile/permissions/v2': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['getPermissionsV2']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/profile/scoped-access-tokens': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ScopedAccessTokensController_getAccessTokens']
    put?: never
    post: operations['ScopedAccessTokensController_createAccessToken']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/profile/scoped-access-tokens/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ScopedAccessTokensController_getAccessToken']
    put?: never
    post?: never
    delete: operations['ScopedAccessTokensController_deleteAccessToken']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectsController_getProjects']
    put?: never
    post: operations['ProjectsController_createProject']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects-resource-warnings': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectsResourceWarningsController_getProjectsResourceWarnings']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/available-regions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectsController_getRegions']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectsRefController_getProject']
    put?: never
    post?: never
    delete: operations['ProjectsRefController_deleteProject']
    options?: never
    head?: never
    patch: operations['ProjectsRefController_updateProject']
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/api_keys.last_used.otel': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ApiKeysLastUsedController_getApiKeysLastUsed']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/auth.metrics': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['AuthMetricsController_getAuthMetrics']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/functions.combined-stats': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['FunctionsLogsController_getCombinedStats']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/functions.req-stats': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['FunctionsLogsController_getRequestStats']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/functions.resource-usage': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['FunctionsLogsController_getResourceUsage']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/logs': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['LogsController_getProjectLogsViaGetNew']
    put?: never
    post: operations['LogsController_getProjectLogsViaPostNew']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/logs.all': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** @deprecated */
    get: operations['LogsController_getProjectLogsViaGet']
    put?: never
    /** @deprecated */
    post: operations['LogsController_getProjectLogsViaPost']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/logs.all.otel': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** @deprecated */
    get: operations['LogsController_getProjectLogsOtelViaGet']
    put?: never
    /** @deprecated */
    post: operations['LogsController_getProjectLogsOtelViaPost']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/project.metrics': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectMetricsController_getProjectMetrics']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/project.metrics.otel': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectMetricsOtelController_getProjectMetricsOtel']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/service-health': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['UsageApiController_getProjectServiceHealth']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/usage.api-counts': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['UsageApiController_getApiCounts']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/endpoints/usage.api-requests-count': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['UsageApiController_getApiRequestsCount']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/log-drains': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['LogDrainController_listLogDrains']
    put?: never
    post: operations['LogDrainController_createLogDrain']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/log-drains/{token}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['LogDrainController_updateLogDrain']
    post?: never
    delete: operations['LogDrainController_deleteLogDrain']
    options?: never
    head?: never
    patch: operations['LogDrainController_patchLogDrain']
    trace?: never
  }
  '/platform/projects/{ref}/analytics/log-drains/{token}/test': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['LogDrainController_testLogDrain']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/analytics/log-settings': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['LogSettingsController_getLogSettings']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['LogSettingsController_updateLogSettings']
    trace?: never
  }
  '/platform/projects/{ref}/analytics/metrics': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['scrape-project-metrics']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/api-keys/temporary': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ApiKeysController_createTemporaryApiKey']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/api/graphql': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ProjectsApiController_projectGraphql']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/api/rest': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectsApiController_projectOpenApi']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/billing/addons': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectAddonController_getProjectAddons']
    put?: never
    post: operations['ProjectAddonController_updateAddon']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/billing/addons/{addon_variant}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['ProjectAddonController_removeAddon']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/config/pgbouncer': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PgbouncerConfigController_getPgbouncerConfig']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['PgbouncerConfigController_updatePgbouncerConfig']
    trace?: never
  }
  '/platform/projects/{ref}/config/pgbouncer/status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PgbouncerConfigController_getPgbouncerStatus']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/config/postgrest': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PostgrestConfigController_getPostgRESTConfig']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['PostgrestConfigController_updatePostgRESTConfig']
    trace?: never
  }
  '/platform/projects/{ref}/config/realtime': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['RealtimeConfigController_getConfig']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['RealtimeConfigController_updateConfig']
    trace?: never
  }
  '/platform/projects/{ref}/config/realtime/shutdown': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['RealtimeConfigController_shutdown']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/config/secrets': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['SecretsConfigController_updateConfig']
    trace?: never
  }
  '/platform/projects/{ref}/config/secrets/update-status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['SecretsConfigController_getJwtSecretUpdateStatus']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/config/storage': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageConfigController_getConfig']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['StorageConfigController_updateConfig']
    trace?: never
  }
  '/platform/projects/{ref}/config/supavisor': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['SupavisorConfigController_getSupavisorConfig']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/content': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ContentController_getContent']
    put: operations['ContentController_updateWholeContent']
    post?: never
    delete: operations['ContentController_deleteContents']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/content/count': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ContentController_getContentCountV2']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/content/folders': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ContentFoldersController_getRootFolder']
    put?: never
    post: operations['ContentFoldersController_createFolder']
    delete: operations['ContentFoldersController_deleteFolder']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/content/folders/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ContentFoldersController_getFolder']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['ContentFoldersController_updateFolder']
    trace?: never
  }
  '/platform/projects/{ref}/content/item/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ContentController_getContentById']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/daily-stats': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['DailyStatsController_getDailyStats']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/databases': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['DatabasesController_getDatabases']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/databases-statuses': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['DatabasesStatusesController_getStatus']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/db-password': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['DbPasswordController_updatePassword']
    trace?: never
  }
  '/platform/projects/{ref}/disk': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['DiskController_getDisk']
    put?: never
    post: operations['DiskController_modifyDisk']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/disk/custom-config': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['DiskController_getDiskAutoscaleConfig']
    put?: never
    post: operations['DiskController_updateDiskAutoscaleConfig']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/disk/util': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['DiskController_getDiskUtilization']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/infra-monitoring': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['InfraMonitoringController_getUsageMetrics']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/load-balancers': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['LoadBalancersController_getLoadBalancers']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/members': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectMembersController_getProjecMembers']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/notifications/advisor/exceptions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectAdvisorNotificationsController_listNotificationExceptions']
    put?: never
    post: operations['ProjectAdvisorNotificationsController_createNotificationExceptions']
    delete: operations['ProjectAdvisorNotificationsController_deleteNotificationExceptions']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/notifications/advisor/exceptions/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['ProjectAdvisorNotificationsController_updateNotificationExceptions']
    trace?: never
  }
  '/platform/projects/{ref}/pause': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['PauseController_pauseProject']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/pause/status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PauseController_getProject']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/privatelink/associations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectPrivateLinkController_getPrivateLink']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/privatelink/associations/aws-account': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ProjectPrivateLinkController_addAwsAccountToPrivateLink']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/privatelink/associations/aws-account/{aws_account_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['ProjectPrivateLinkController_removeAwsAccountFromPrivateLink']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/privatelink/associations/aws-account/{aws_account_id}/database/{database_identifier}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['ProjectPrivateLinkController_removeAwsAccountFromPrivateLinkForDatabase']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/read-replicas/promote': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v0-promote-a-read-replica']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/resize': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ResizeController_resizeDatabase']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/restart': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['RestartController_restartProject']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/restart-services': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['RestartServicesController_restartServices']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/restore': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['UnpauseController_unpauseProject']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/restore/versions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['UnpauseController_getAvailableImageVersions']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/run-lints': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectRunLintsController_runProjectLints']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/service-versions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectServiceVersionsController_getServiceVersions']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/settings': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['SettingsController_getProjectSettings']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/settings/sensitivity': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['SensitivityController_updateProjectSensitivity']
    trace?: never
  }
  '/platform/projects/{ref}/status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['ProjectStatusController_getStatus']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/transfer': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ProjectTransferController_transferProject']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/transfer/preview': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ProjectTransferController_previewTransfer']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/projects/{ref}/wake': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ProjectWakeController_wakeUpProject']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/regions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PipelineRegionsController_getRegions']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/v2/{ref}/sources/{source_id}/publications': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['V2SourcesController_getPublications']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/v2/{ref}/sources/{source_id}/publications/{publication_name}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['V2SourcesController_getPublication']
    put: operations['V2SourcesController_putPublication']
    post?: never
    delete: operations['V2SourcesController_deletePublication']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/v2/{ref}/sources/{source_id}/tables': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['V2SourcesController_getTables']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/v2/{ref}/sources/{source_id}/tables/{table_id}/columns': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['V2SourcesController_getTableColumns']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/destinations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['DestinationsController_getDestinations']
    put?: never
    post: operations['DestinationsController_createDestination']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/destinations-pipelines': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['DestinationsPipelinesController_createDestinationPipeline']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/destinations-pipelines/{destination_id}/{pipeline_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['DestinationsPipelinesController_updateDestinationPipeline']
    delete: operations['DestinationsPipelinesController_deleteDestinationPipeline']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/destinations/validate': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['DestinationsController_validateDestination']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/destinations/{destination_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['DestinationsController_getDestination']
    put?: never
    post: operations['DestinationsController_updateDestination']
    delete: operations['DestinationsController_deleteDestination']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/pipelines': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PipelinesController_getPipelines']
    put?: never
    post: operations['PipelinesController_createPipeline']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/pipelines/validate': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['PipelinesController_validatePipeline']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/pipelines/{pipeline_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PipelinesController_getPipeline']
    put?: never
    post: operations['PipelinesController_updatePipeline']
    delete: operations['PipelinesController_deletePipeline']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/pipelines/{pipeline_id}/replication-status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PipelinesController_getPipelineReplicationStatus']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/pipelines/{pipeline_id}/restart': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['PipelinesController_restartPipeline']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/pipelines/{pipeline_id}/rollback-tables': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['PipelinesController_rollbackTables']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/pipelines/{pipeline_id}/start': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['PipelinesController_startPipeline']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/pipelines/{pipeline_id}/status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PipelinesController_getPipelineStatus']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/pipelines/{pipeline_id}/stop': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['PipelinesController_stopPipeline']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/pipelines/{pipeline_id}/version': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['PipelinesController_getPipelineVersion']
    put?: never
    post: operations['PipelinesController_updatePipelineVersion']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/sources': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['SourcesController_getSources']
    put?: never
    post: operations['SourcesController_createSource']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/sources/{source_id}/publications': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['SourcesController_getPublications']
    put?: never
    post: operations['SourcesController_createPublication']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/sources/{source_id}/publications/{publication_name}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['SourcesController_updatePublication']
    delete: operations['SourcesController_deletePublication']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/sources/{source_id}/publications/{publication_name}/cost-estimate': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['SourcesController_getCostEstimate']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/sources/{source_id}/tables': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['SourcesController_getTables']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/tenants': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['TenantsController_deleteTenant']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/replication/{ref}/tenants-sources': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['TenantsSourcesController_createTenantSource']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/reset-password': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['ResetPasswordController_resetPassword']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/signup': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['SignUpController_signUp']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/analytics-buckets': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageAnalyticsBucketsController_getBuckets']
    put?: never
    post: operations['StorageAnalyticsBucketsController_createBucket']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/analytics-buckets/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['StorageAnalyticsBucketIdController_deleteBucket']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/analytics-buckets/{id}/namespaces': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageAnalyticsBucketNamespacesController_getNamespaces']
    put?: never
    post: operations['StorageAnalyticsBucketNamespacesController_createNamespace']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/analytics-buckets/{id}/namespaces/{namespace}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['StorageAnalyticsBucketNamespaceController_deleteNamespace']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/analytics-buckets/{id}/namespaces/{namespace}/tables': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageAnalyticsBucketNamespaceTablesController_getTables']
    put?: never
    post: operations['StorageAnalyticsBucketNamespaceTablesController_createTable']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/analytics-buckets/{id}/namespaces/{namespace}/tables/{table}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['StorageAnalyticsBucketNamespaceTableController_dropTable']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/archive': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageArchiveController_getArchive']
    put?: never
    post: operations['StorageArchiveController_createArchive']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageBucketsController_getBuckets']
    put?: never
    post: operations['StorageBucketsController_createBucket']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageBucketIdController_getBucket']
    put?: never
    post?: never
    delete: operations['StorageBucketIdController_deleteBucket']
    options?: never
    head?: never
    patch: operations['StorageBucketIdController_updateBucket']
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}/empty': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageBucketIdController_emptyBucket']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}/lifecycle': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageBucketLifecycleController_getBucketLifecycle']
    put: operations['StorageBucketLifecycleController_updateBucketLifecycle']
    post?: never
    delete: operations['StorageBucketLifecycleController_deleteBucketLifecycle']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}/objects': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['StorageObjectsController_deleteObjects']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}/objects/copy': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageObjectsController_copyObject']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}/objects/list': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageObjectsController_getObjects']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}/objects/list-v2': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageObjectsController_getObjectsV2']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}/objects/move': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageObjectsController_moveObject']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}/objects/public-url': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageObjectsController_createPublicUrl']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}/objects/sign': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageObjectsController_createSignedUrl']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/buckets/{id}/objects/sign-multi': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageObjectsController_createSignedUrls']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/cdn/purge-bucket': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageCdnController_purgeBucketCache']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/cdn/purge-object': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageCdnController_purgeObjectCache']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/credentials': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageS3CredentialsController_getAllCredentials']
    put?: never
    post: operations['StorageS3CredentialsController_createCredential']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/credentials/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['StorageS3CredentialsController_deleteCredential']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/jwks': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageJwksController_listJwks']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/jwks/url-signing/standby': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageJwksController_createStandbyJwk']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/jwks/url-signing/standby/{kid}/swap': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StorageJwksController_swapStandbyJwk']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/jwks/{kid}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['StorageJwksController_toggleJwk']
    post?: never
    delete: operations['StorageJwksController_deleteJwk']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/vector-buckets': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageVectorBucketsController_getBuckets']
    put?: never
    post: operations['StorageVectorBucketsController_createBucket']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/vector-buckets/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageVectorBucketIdController_getBucket']
    put?: never
    post?: never
    delete: operations['StorageVectorBucketIdController_deleteBucket']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/vector-buckets/{id}/indexes': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['StorageVectorBucketIdIndexesController_getBucketIndexes']
    put?: never
    post: operations['StorageVectorBucketIdIndexesController_createBucketIndex']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/storage/{ref}/vector-buckets/{id}/indexes/{indexName}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['StorageVectorBucketIdIndexesController_deleteBucketIndex']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/stripe/atlas/application': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StripeAtlasPerkApplicationController_fetchAtlasApplication']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/stripe/atlas/application/complete': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['StripeAtlasPerkApplicationController_completeStripeAtlasFlow']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/stripe/invoices/overdue': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['InvoicesController_getOverdueInvoices']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/stripe/projects/provisioning/account_requests/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['AccountRequestsController_getAccountRequest']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/stripe/projects/provisioning/account_requests/{id}/confirm': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['AccountRequestsController_confirmAccountRequest']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/stripe/setup-intent': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['SetupIntentController_setUpPaymentMethod']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/support/csat': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['CsatController_submit']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/support/verify-email': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['VerifyEmailController_verifyEmail']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/telemetry/event': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['TelemetryEventController_sendServerEventV2']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/telemetry/feature-flags': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['TelemetryFeatureFlagsController_callFeatureFlag']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/telemetry/feature-flags/track': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['TelemetryFeatureFlagsController_trackFeatureFlag']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/telemetry/groups/identify': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['TelemetryGroupsController_groupIdentify']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/telemetry/groups/reset': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['TelemetryGroupsController_groupReset']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/telemetry/identify': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['TelemetryIdentifyController_identifyV2']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/telemetry/reset': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['TelemetryResetController_reset']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/telemetry/stream': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['TelemetryStreamController_streamEvents']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/update-email': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['UpdateEmailController_updateEmail']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/vercel/redirect/{installation_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['VercelRedirectController_getRedirectUrl']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/warehouse/{ref}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['WarehouseController_deleteWarehouse']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/warehouse/{ref}/catalog': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['WarehouseController_getCatalog']
    put?: never
    post: operations['WarehouseController_updateCatalog']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/warehouse/{ref}/metrics': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['WarehouseMetricsController_getMetrics']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/warehouse/{ref}/resync': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['WarehouseController_resync']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/warehouse/{ref}/setup': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['WarehouseController_setup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/warehouse/{ref}/setup-status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['WarehouseController_getSetupStatus']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/warehouse/{ref}/tables': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['WarehouseController_getTables']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/warehouse/{ref}/tables/{schema}/{name}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['WarehouseController_detachTable']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/workflow-runs': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['WorkflowRunController_listWorkflowRuns']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/platform/workflow-runs/{workflow_run_id}/logs': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['WorkflowRunController_getWorkflowRunLogs']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
}

export type webhooks = Record<string, never>

export interface components {
  schemas: {
    AcceptDelegatedHipaaAgreementBody: AcceptDelegatedHipaaAgreementBody
    AcceptHipaaAgreementBody: AcceptHipaaAgreementBody
    AcceptHipaaAgreementResponse_Output: AcceptHipaaAgreementResponse_Output
    AccessControlPermission: AccessControlPermission
    AccessToken_Output: AccessToken_Output
    AccountRequestDetailsDto_Output: AccountRequestDetailsDto_Output
    AddAwsAccountToPrivateLinkBody: AddAwsAccountToPrivateLinkBody
    AnalyticsResponse_Output: AnalyticsResponse_Output
    ApproveAuthorizationBody: ApproveAuthorizationBody
    ApproveAuthorizationResponse_Output: ApproveAuthorizationResponse_Output
    AssignMemberRoleBodyV2: AssignMemberRoleBodyV2
    AuditLogsResponse_Output: AuditLogsResponse_Output
    AuthorizationDatabaseAccessResponse_Output: AuthorizationDatabaseAccessResponse_Output
    AuthorizationPreflightResponse_Output: AuthorizationPreflightResponse_Output
    BackendConnectionTest_Output: BackendConnectionTest_Output
    BackupsResponse_Output: BackupsResponse_Output
    BillingCustomerUpdateBody: BillingCustomerUpdateBody
    BucketLifecycleResponse_Output: BucketLifecycleResponse_Output
    Buffer: Buffer
    BulkDeleteUserContentResponse_Output: BulkDeleteUserContentResponse_Output
    ChangeMFAEnforcementStateRequest: ChangeMFAEnforcementStateRequest
    CloneBackupsResponse_Output: CloneBackupsResponse_Output
    CloneProject: CloneProject
    CloudMarketplaceContractLinkingEligibilityResponse_Output: CloudMarketplaceContractLinkingEligibilityResponse_Output
    CloudMarketplaceOnboardingInfoResponse_Output: CloudMarketplaceOnboardingInfoResponse_Output
    ConfirmCreateSubscriptionChangeBody: ConfirmCreateSubscriptionChangeBody
    ConfirmResponseDto_Output: ConfirmResponseDto_Output
    ConfirmSubscriptionChangeBody: ConfirmSubscriptionChangeBody
    CopyObjectBody: CopyObjectBody
    CopyObjectResponse_Output: CopyObjectResponse_Output
    CostEstimateResponse_Output: CostEstimateResponse_Output
    CreateAccessTokenBody: CreateAccessTokenBody
    CreateAccessTokenResponse_Output: CreateAccessTokenResponse_Output
    CreateAwsBilledOrganizationBody: CreateAwsBilledOrganizationBody
    CreateBackendParamsOpenapi: CreateBackendParamsOpenapi
    CreateBucketIndexBody: CreateBucketIndexBody
    CreateCliLoginSessionBody: CreateCliLoginSessionBody
    CreateContentFolderBody: CreateContentFolderBody
    CreateDestinationBody: CreateDestinationBody
    CreateDestinationPipelineResponse_Output: CreateDestinationPipelineResponse_Output
    CreateDestinationResponse_Output: CreateDestinationResponse_Output
    CreateGitHubAuthorizationBody: CreateGitHubAuthorizationBody
    CreateGitHubConnectionBody: CreateGitHubConnectionBody
    CreateGitHubConnectionResponse_Output: CreateGitHubConnectionResponse_Output
    CreateInvitationBody: CreateInvitationBody
    CreateNamespaceBody: CreateNamespaceBody
    CreateNamespaceTableBody: CreateNamespaceTableBody
    CreateNotificationExceptionsBody: CreateNotificationExceptionsBody
    CreateNotificationExceptionsResponse_Output: CreateNotificationExceptionsResponse_Output
    CreateOAuthAppBody: CreateOAuthAppBody
    CreateOAuthAppClientSecretResponse_Output: CreateOAuthAppClientSecretResponse_Output
    CreateOAuthAppResponse_Output: CreateOAuthAppResponse_Output
    CreateOrganizationBody: CreateOrganizationBody
    CreatePipelineBody: CreatePipelineBody
    CreatePipelineResponse_Output: CreatePipelineResponse_Output
    CreatePlatformAppBody: CreatePlatformAppBody
    CreatePlatformAppResponse_Output: CreatePlatformAppResponse_Output
    CreatePlatformAppSigningKeyResponse_Output: CreatePlatformAppSigningKeyResponse_Output
    CreateProjectBody: CreateProjectBody
    CreateProjectResponse_Output: CreateProjectResponse_Output
    CreatePublicationBody: CreatePublicationBody
    CreateReplicationDestinationPipelineBody: CreateReplicationDestinationPipelineBody
    CreateScopedAccessTokenBody: CreateScopedAccessTokenBody
    CreateScopedAccessTokenResponse_Output: CreateScopedAccessTokenResponse_Output
    CreateSourceResponse_Output: CreateSourceResponse_Output
    CreateStandbyJwkBody: CreateStandbyJwkBody
    CreateStandbyJwkResponse_Output: CreateStandbyJwkResponse_Output
    CreateStorageAnalyticsBucketBody: CreateStorageAnalyticsBucketBody
    CreateStorageBucketBody: CreateStorageBucketBody
    CreateStorageCredentialBody: CreateStorageCredentialBody
    CreateStorageCredentialResponse_Output: CreateStorageCredentialResponse_Output
    CreateStorageVectorBucketBody: CreateStorageVectorBucketBody
    CreateTenantSourceResponse_Output: CreateTenantSourceResponse_Output
    CreateUserBody: CreateUserBody
    CreateUserContentFolderResponse_Output: CreateUserContentFolderResponse_Output
    CreateUserResponse_Output: CreateUserResponse_Output
    CreateVercelConnectionResponse_Output: CreateVercelConnectionResponse_Output
    CreateVercelConnectionsBody: CreateVercelConnectionsBody
    CreateVercelIntegrationBody: CreateVercelIntegrationBody
    CreditBalanceResponse_Output: CreditBalanceResponse_Output
    CreditRedemptionRequest: CreditRedemptionRequest
    CreditRedemptionResponse_Output: CreditRedemptionResponse_Output
    CreditsTopUpRequest: CreditsTopUpRequest
    CreditsTopUpResponse_Output: CreditsTopUpResponse_Output
    CsatBody: CsatBody
    CsatResponse_Output: CsatResponse_Output
    CustomerResponse_Output: CustomerResponse_Output
    DatabaseDetailResponse_Output: DatabaseDetailResponse_Output
    DatabaseStatusResponse_Output: DatabaseStatusResponse_Output
    DbIntegritySubmitBody: DbIntegritySubmitBody
    DbIntegrityTaskResponse_Output: DbIntegrityTaskResponse_Output
    DeclineAuthorizationResponse_Output: DeclineAuthorizationResponse_Output
    DelegateHipaaAgreementBody: DelegateHipaaAgreementBody
    DelegateHipaaAgreementResponse_Output: DelegateHipaaAgreementResponse_Output
    DeleteDestinationPipelineResponse_Output: DeleteDestinationPipelineResponse_Output
    DeleteOAuthAppResponse_Output: DeleteOAuthAppResponse_Output
    DeleteObjectsBody: DeleteObjectsBody
    DeleteVercelConnectionResponse_Output: DeleteVercelConnectionResponse_Output
    DestinationResponse_Output: DestinationResponse_Output
    DestinationsResponse_Output: DestinationsResponse_Output
    DetachPaymentMethodBody: DetachPaymentMethodBody
    DiskAutoscaleConfig_Output: DiskAutoscaleConfig_Output
    DiskRequestBody: DiskRequestBody
    DiskResponse_Output: DiskResponse_Output
    DiskUtilMetricsResponse_Output: DiskUtilMetricsResponse_Output
    DownloadBackupBody: DownloadBackupBody
    DownloadBackupResponse_Output: DownloadBackupResponse_Output
    DownloadableBackupsResponse_Output: DownloadableBackupsResponse_Output
    DynamicRegisterOAuthAppBody: DynamicRegisterOAuthAppBody
    EscalateConversationBody: EscalateConversationBody
    GetArchiveResponse_Output: GetArchiveResponse_Output
    GetCloudMarketplaceRedirectUrlResponse_Output: GetCloudMarketplaceRedirectUrlResponse_Output
    GetContentCountV2Response_Output: GetContentCountV2Response_Output
    GetCreditBurndownResponse_Output: GetCreditBurndownResponse_Output
    GetGitHubConnectionConfigResponse_Output: GetGitHubConnectionConfigResponse_Output
    GetHipaaProjectsResponse_Output: GetHipaaProjectsResponse_Output
    GetHipaaStatusResponse_Output: GetHipaaStatusResponse_Output
    GetJwtSecretUpdateStatus_Output: GetJwtSecretUpdateStatus_Output
    GetOAuthAuthorizationResponse_Output: GetOAuthAuthorizationResponse_Output
    GetObjectsBody: GetObjectsBody
    GetObjectsV2Body: GetObjectsV2Body
    GetOrganizationIntegrationResponse: GetOrganizationIntegrationResponse
    GetPlatformAppInstallationResponse_Output: GetPlatformAppInstallationResponse_Output
    GetPlatformAppResponse_Output: GetPlatformAppResponse_Output
    GetPostgrestConfigResponse_Output: GetPostgrestConfigResponse_Output
    GetPrivateLinkResponse_Output: GetPrivateLinkResponse_Output
    GetProjectLintsResponse_Output: GetProjectLintsResponse_Output
    GetProjectLogsBody: GetProjectLogsBody
    GetProjectVercelConnectionsResponse_Output: GetProjectVercelConnectionsResponse_Output
    GetPublicUrlBody: GetPublicUrlBody
    GetScopedAccessTokenResponse_Output: GetScopedAccessTokenResponse_Output
    GetScopedAccessTokensResponse_Output: GetScopedAccessTokensResponse_Output
    GetSignedUrlBody: GetSignedUrlBody
    GetSignedUrlsBody: GetSignedUrlsBody
    GetStorageCredentialsResponse_Output: GetStorageCredentialsResponse_Output
    GetSubscriptionResponse: GetSubscriptionResponse
    GetUserContentByIdResponse_Output: GetUserContentByIdResponse_Output
    GetUserContentFolderResponse_Output: GetUserContentFolderResponse_Output
    GetUserContentResponse_Output: GetUserContentResponse_Output
    GetUserOrganizationIntegrationResponse: GetUserOrganizationIntegrationResponse
    GetVercelProjectsResponse_Output: GetVercelProjectsResponse_Output
    GitHubAuthorizationResponse_Output: GitHubAuthorizationResponse_Output
    GitHubBranchResponse_Output: GitHubBranchResponse_Output
    GoTrueConfigResponse: GoTrueConfigResponse
    InstallPlatformAppBody: InstallPlatformAppBody
    InstallPlatformAppResponse_Output: InstallPlatformAppResponse_Output
    InvitationByTokenResponse_Output: InvitationByTokenResponse_Output
    InvitationResponse_Output: InvitationResponse_Output
    InvoicePaymentLinkResponse_Output: InvoicePaymentLinkResponse_Output
    InvoiceReceiptResponse_Output: InvoiceReceiptResponse_Output
    Invoice_Output: Invoice_Output
    JsonValue: JsonValue
    JsonValue_Output: JsonValue_Output
    LFAuditBackend_Output: LFAuditBackend_Output
    LFBackend_Output: LFBackend_Output
    LinkClazarBuyerBody: LinkClazarBuyerBody
    ListEntitlementsResponse_Output: ListEntitlementsResponse_Output
    ListGitHubConnectionsResponse_Output: ListGitHubConnectionsResponse_Output
    ListGitHubRepositoriesResponse_Output: ListGitHubRepositoriesResponse_Output
    ListJwksResponse_Output: ListJwksResponse_Output
    ListNotificationExceptionsResponse_Output: ListNotificationExceptionsResponse_Output
    ListOAuthAppClientSecretsResponse_Output: ListOAuthAppClientSecretsResponse_Output
    ListOAuthApprovalsResponse_Output: ListOAuthApprovalsResponse_Output
    ListOAuthGrantsResponse_Output: ListOAuthGrantsResponse_Output
    ListPlatformAppInstallationsResponse_Output: ListPlatformAppInstallationsResponse_Output
    ListPlatformAppSigningKeysResponse_Output: ListPlatformAppSigningKeysResponse_Output
    ListPlatformAppsResponse_Output: ListPlatformAppsResponse_Output
    ListProjectsPaginatedResponse_Output: ListProjectsPaginatedResponse_Output
    ListRepositoryBranchesResponse_Output: ListRepositoryBranchesResponse_Output
    ListUserOAuthGrantsResponse_Output: ListUserOAuthGrantsResponse_Output
    LoadBalancerDetailResponse_Output: LoadBalancerDetailResponse_Output
    MarkDefaultPaymentMethodBody: MarkDefaultPaymentMethodBody
    MarkSensitiveBody: MarkSensitiveBody
    MemberWithFreeProjectLimit_Output: MemberWithFreeProjectLimit_Output
    Member_Output: Member_Output
    MfaStatusResponse_Output: MfaStatusResponse_Output
    MoveObjectBody: MoveObjectBody
    NamespaceTableResponse_Output: NamespaceTableResponse_Output
    NamespacesResponse_Output: NamespacesResponse_Output
    NotificationResponse_Output: NotificationResponse_Output
    NotificationsSummary_Output: NotificationsSummary_Output
    OAuthAppResponse_Output: OAuthAppResponse_Output
    OAuthRoleValidationFailureResponse: OAuthRoleValidationFailureResponse
    OnboardingSurveyBody: OnboardingSurveyBody
    OrgDailyUsageResponse_Output: OrgDailyUsageResponse_Output
    OrgDocumentUrlResponse_Output: OrgDocumentUrlResponse_Output
    OrgUsageResponse_Output: OrgUsageResponse_Output
    OrganizationProjectsResponse_Output: OrganizationProjectsResponse_Output
    OrganizationResponse_Output: OrganizationResponse_Output
    OrganizationRoleResponse_Output: OrganizationRoleResponse_Output
    OrganizationSlugAvailableVersionsBody: OrganizationSlugAvailableVersionsBody
    OrganizationSlugAvailableVersionsResponse_Output: OrganizationSlugAvailableVersionsResponse_Output
    OrganizationSlugResponse_Output: OrganizationSlugResponse_Output
    OverdueInvoiceCount_Output: OverdueInvoiceCount_Output
    PartnerIntegrationListResponse_Output: PartnerIntegrationListResponse_Output
    PartnerIntegrationStatusResponse_Output: PartnerIntegrationStatusResponse_Output
    PartnerIntegrationsResponse_Output: PartnerIntegrationsResponse_Output
    PauseStatusResponse_Output: PauseStatusResponse_Output
    PaymentsResponse_Output: PaymentsResponse_Output
    PendingConfirmationResponse: PendingConfirmationResponse
    PerkApplicationDataResponse_Output: PerkApplicationDataResponse_Output
    PerkApplicationLookupBody: PerkApplicationLookupBody
    PgbouncerConfigResponse_Output: PgbouncerConfigResponse_Output
    PgbouncerStatusResponse_Output: PgbouncerStatusResponse_Output
    PipelineRegionsResponse_Output: PipelineRegionsResponse_Output
    PipelineReplicationStatusResponse_Output: PipelineReplicationStatusResponse_Output
    PipelineResponse_Output: PipelineResponse_Output
    PipelineStatusResponse_Output: PipelineStatusResponse_Output
    PipelineVersionResponse_Output: PipelineVersionResponse_Output
    PipelinesResponse_Output: PipelinesResponse_Output
    PlanFeaturesResponse_Output: PlanFeaturesResponse_Output
    PlanGateErrorBody: PlanGateErrorBody
    PlansResponse_Output: PlansResponse_Output
    PointInTimeRestoreBody: PointInTimeRestoreBody
    PostgresColumnPrivileges: PostgresColumnPrivileges
    PostgresExtension_Output: PostgresExtension_Output
    PostgresForeignTable: PostgresForeignTable
    PostgresMaterializedView: PostgresMaterializedView
    PostgresPolicy: PostgresPolicy
    PostgresPublication: PostgresPublication
    PostgresTable: PostgresTable
    PostgresTrigger: PostgresTrigger
    PostgresType: PostgresType
    PostgresView: PostgresView
    PreviewCreditTopUpRequest: PreviewCreditTopUpRequest
    PreviewCreditTopUpResponse_Output: PreviewCreditTopUpResponse_Output
    PreviewDelegatedHipaaAgreementBody: PreviewDelegatedHipaaAgreementBody
    PreviewDelegatedHipaaAgreementResponse_Output: PreviewDelegatedHipaaAgreementResponse_Output
    PreviewOrganizationCreationBody: PreviewOrganizationCreationBody
    PreviewOrganizationCreationResponse_Output: PreviewOrganizationCreationResponse_Output
    PreviewProjectTransferResponse_Output: PreviewProjectTransferResponse_Output
    PreviewSubscriptionChangeResponse_Output: PreviewSubscriptionChangeResponse_Output
    PrivateLinkResponse_Output: PrivateLinkResponse_Output
    ProfileResponse_Output: ProfileResponse_Output
    ProjectAddonsResponse_Output: ProjectAddonsResponse_Output
    ProjectClonedResponse_Output: ProjectClonedResponse_Output
    ProjectClonedStatusResponse_Output: ProjectClonedStatusResponse_Output
    ProjectDetailResponse_Output: ProjectDetailResponse_Output
    ProjectLogSettingsResponse_Output: ProjectLogSettingsResponse_Output
    ProjectMembersResponse_Output: ProjectMembersResponse_Output
    ProjectRefResponse_Output: ProjectRefResponse_Output
    ProjectResourceWarningsResponse_Output: ProjectResourceWarningsResponse_Output
    ProjectSensitivityResponse_Output: ProjectSensitivityResponse_Output
    ProjectSettingsResponse_Output: ProjectSettingsResponse_Output
    ProjectWakeResponse_Output: ProjectWakeResponse_Output
    PromoteReadReplicaBody: PromoteReadReplicaBody
    PublicUrlResponse_Output: PublicUrlResponse_Output
    PublicationDetailsResponse_Output: PublicationDetailsResponse_Output
    PublicationsResponse_Output: PublicationsResponse_Output
    PurgeBucketCacheBody: PurgeBucketCacheBody
    PurgeObjectCacheBody: PurgeObjectCacheBody
    PutOAuthAppResponse_Output: PutOAuthAppResponse_Output
    PutPublicationBody: PutPublicationBody
    ReadColumnsResponse_Output: ReadColumnsResponse_Output
    ReadPublicationsResponse_Output: ReadPublicationsResponse_Output
    ReadTablesResponse_Output: ReadTablesResponse_Output
    RealtimeConfigResponse_Output: RealtimeConfigResponse_Output
    RegionsInfoPlatform_Output: RegionsInfoPlatform_Output
    RemoveProjectResponse_Output: RemoveProjectResponse_Output
    RequestUpgradeBody: RequestUpgradeBody
    RequestUpgradeResponse_Output: RequestUpgradeResponse_Output
    ResetPasswordBody: ResetPasswordBody
    ResizeBody: ResizeBody
    ResolveConversationBody: ResolveConversationBody
    RestartProjectBody: RestartProjectBody
    RestartServicesBody: RestartServicesBody
    RestoreLogicalBackupBody: RestoreLogicalBackupBody
    RestorePhysicalBackupBody: RestorePhysicalBackupBody
    RevokeAuthorizedOAuthAppResponse_Output: RevokeAuthorizedOAuthAppResponse_Output
    RollbackTablesBody: RollbackTablesBody
    RollbackTablesResponse_Output: RollbackTablesResponse_Output
    RunQueryBody: RunQueryBody
    SendExitSurveyBody: SendExitSurveyBody
    SendFeedbackBody: SendFeedbackBody
    SendFeedbackResponse_Output: SendFeedbackResponse_Output
    SendUpgradeSurveyBody: SendUpgradeSurveyBody
    ServiceVersions_Output: ServiceVersions_Output
    SetupIntentRequest: SetupIntentRequest
    SetupIntentResponse_Output: SetupIntentResponse_Output
    SignUpBody: SignUpBody
    SignedUrlResponse_Output: SignedUrlResponse_Output
    SignedUrlsResponse_Output: SignedUrlsResponse_Output
    SourcesResponse_Output: SourcesResponse_Output
    StorageAnalyticsBucketDeleteResponse_Output: StorageAnalyticsBucketDeleteResponse_Output
    StorageAnalyticsBucketNamespaceTablesResponse_Output: StorageAnalyticsBucketNamespaceTablesResponse_Output
    StorageAnalyticsBucketResponse_Output: StorageAnalyticsBucketResponse_Output
    StorageAnalyticsBucketsResponse_Output: StorageAnalyticsBucketsResponse_Output
    StorageBucketResponse_Output: StorageBucketResponse_Output
    StorageConfigResponse_Output: StorageConfigResponse_Output
    StorageListResponseV2_Output: StorageListResponseV2_Output
    StorageObject_Output: StorageObject_Output
    StorageVectorBucketListIndexesResponse_Output: StorageVectorBucketListIndexesResponse_Output
    StorageVectorBucketResponse_Output: StorageVectorBucketResponse_Output
    StorageVectorBucketsResponse_Output: StorageVectorBucketsResponse_Output
    StripeAtlasCompleteApplicationRequestBody: StripeAtlasCompleteApplicationRequestBody
    SupavisorConfigResponse_Output: SupavisorConfigResponse_Output
    SyncConversationMessagesBody: SyncConversationMessagesBody
    SyncConversationMessagesResponse_Output: SyncConversationMessagesResponse_Output
    TablesResponse_Output: TablesResponse_Output
    TaxIdResponse_Output: TaxIdResponse_Output
    TelemetryCallFeatureFlagsResponse_Output: TelemetryCallFeatureFlagsResponse_Output
    TelemetryEventBodyV2: TelemetryEventBodyV2
    TelemetryFeatureFlagBody: TelemetryFeatureFlagBody
    TelemetryGroupsIdentityBody: TelemetryGroupsIdentityBody
    TelemetryGroupsResetBody: TelemetryGroupsResetBody
    TelemetryIdentifyBodyV2: TelemetryIdentifyBodyV2
    TemporaryApiKeyResponse_Output: TemporaryApiKeyResponse_Output
    ToggleJwkBody: ToggleJwkBody
    ToggleJwkResponse_Output: ToggleJwkResponse_Output
    TransferProjectBody: TransferProjectBody
    UnpauseProjectAvailableVersionsResponse_Output: UnpauseProjectAvailableVersionsResponse_Output
    UnpauseProjectBody: UnpauseProjectBody
    UnpauseProjectResponse_Output: UnpauseProjectResponse_Output
    UpcomingInvoice_Output: UpcomingInvoice_Output
    UpdateAddonBody: UpdateAddonBody
    UpdateBackendParamsOpenapi: UpdateBackendParamsOpenapi
    UpdateBucketLifecycleBody: UpdateBucketLifecycleBody
    UpdateContentFolderBody: UpdateContentFolderBody
    UpdateConversationCustomFieldsBody: UpdateConversationCustomFieldsBody
    UpdateConversationCustomFieldsResponse_Output: UpdateConversationCustomFieldsResponse_Output
    UpdateConversationLifecycleResponse_Output: UpdateConversationLifecycleResponse_Output
    UpdateDelegatedHipaaAgreementBody: UpdateDelegatedHipaaAgreementBody
    UpdateDestinationBody: UpdateDestinationBody
    UpdateDiskAutoscaleConfig: UpdateDiskAutoscaleConfig
    UpdateEmailBody: UpdateEmailBody
    UpdateGitHubConnectionBody: UpdateGitHubConnectionBody
    UpdateGoTrueConfigBody: UpdateGoTrueConfigBody
    UpdateGoTrueConfigHooksBody: UpdateGoTrueConfigHooksBody
    UpdateMemberBody: UpdateMemberBody
    UpdateMemberRoleBody: UpdateMemberRoleBody
    UpdateNotificationBody: UpdateNotificationBody
    UpdateNotificationExceptionBody: UpdateNotificationExceptionBody
    UpdateOrganizationBody: UpdateOrganizationBody
    UpdateOrganizationResponse_Output: UpdateOrganizationResponse_Output
    UpdatePasswordBody: UpdatePasswordBody
    UpdatePasswordResponse_Output: UpdatePasswordResponse_Output
    UpdatePgbouncerConfigBody: UpdatePgbouncerConfigBody
    UpdatePipelineBody: UpdatePipelineBody
    UpdatePipelineVersionBody: UpdatePipelineVersionBody
    UpdatePlatformAppBody: UpdatePlatformAppBody
    UpdatePlatformAppInstallationResponse_Output: UpdatePlatformAppInstallationResponse_Output
    UpdatePoolingConfigResponse_Output: UpdatePoolingConfigResponse_Output
    UpdatePostgrestConfigBody: UpdatePostgrestConfigBody
    UpdatePostgrestConfigResponse_Output: UpdatePostgrestConfigResponse_Output
    UpdatePrivateLinkBody: UpdatePrivateLinkBody
    UpdateProfileBody: UpdateProfileBody
    UpdateProjectBody: UpdateProjectBody
    UpdateProjectLogSettingsBody: UpdateProjectLogSettingsBody
    UpdatePublicationBody: UpdatePublicationBody
    UpdateRealtimeConfigBody: UpdateRealtimeConfigBody
    UpdateReplicationDestinationPipelineBody: UpdateReplicationDestinationPipelineBody
    UpdateSecretsConfigBody: UpdateSecretsConfigBody
    UpdateSecretsResponse_Output: UpdateSecretsResponse_Output
    UpdateStorageBucketBody: UpdateStorageBucketBody
    UpdateStorageConfigBody: UpdateStorageConfigBody
    UpdateSubscriptionBody: UpdateSubscriptionBody
    UpdateSubscriptionResponse_Output: UpdateSubscriptionResponse_Output
    UpdateUserBody: UpdateUserBody
    UpdateUserResponse_Output: UpdateUserResponse_Output
    UpdateVercelConnectionsBody: UpdateVercelConnectionsBody
    UpdateWarehouseCatalogBody: UpdateWarehouseCatalogBody
    UpsertContentBody: UpsertContentBody
    UserAuditLogsResponse_Output: UserAuditLogsResponse_Output
    UserBody: UserBody
    UserPermissionsResponse_Output: UserPermissionsResponse_Output
    ValidateDestinationBody: ValidateDestinationBody
    ValidateDestinationResponse_Output: ValidateDestinationResponse_Output
    ValidatePipelineBody: ValidatePipelineBody
    ValidatePipelineResponse_Output: ValidatePipelineResponse_Output
    ValidateSpamBody: ValidateSpamBody
    ValidateSpamResponse_Output: ValidateSpamResponse_Output
    VercelRedirectResponse_Output: VercelRedirectResponse_Output
    VerifyEmailBody: VerifyEmailBody
    VerifyEmailResponse_Output: VerifyEmailResponse_Output
    WarehouseCatalogResponse_Output: WarehouseCatalogResponse_Output
    WarehouseDeleteResponse_Output: WarehouseDeleteResponse_Output
    WarehouseMetricsResponse_Output: WarehouseMetricsResponse_Output
    WarehouseRepairResponse_Output: WarehouseRepairResponse_Output
    WarehouseSetupBody: WarehouseSetupBody
    WarehouseSetupResponse_Output: WarehouseSetupResponse_Output
    WarehouseSetupStatusResponse_Output: WarehouseSetupStatusResponse_Output
    WarehouseTablesResponse_Output: WarehouseTablesResponse_Output
    WorkflowRunResponse: WorkflowRunResponse
  }
  responses: never
  parameters: never
  requestBodies: never
  headers: never
  pathItems: never
}

export type $defs = Record<string, never>

export interface operations {
  GoTrueConfigController_getGoTrueConfig: {
    parameters: {
      query?: never
      header?: never
      path: GoTrueConfigControllerGetGoTrueConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GoTrueConfigResponse
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GoTrueConfigController_updateGoTrueConfig: {
    parameters: {
      query?: never
      header?: never
      path: GoTrueConfigControllerUpdateGoTrueConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateGoTrueConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GoTrueConfigResponse
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GoTrueConfigController_updateGoTrueConfigHooks: {
    parameters: {
      query?: never
      header?: never
      path: GoTrueConfigControllerUpdateGoTrueConfigHooksPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateGoTrueConfigHooksBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GoTrueConfigResponse
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AuthInviteController_sendInvite: {
    parameters: {
      query?: never
      header?: never
      path: AuthInviteControllerSendInvitePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UserBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  MagicLinkController_sendMagicLink: {
    parameters: {
      query?: never
      header?: never
      path: MagicLinkControllerSendMagicLinkPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UserBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OtpController_sendOtp: {
    parameters: {
      query?: never
      header?: never
      path: OtpControllerSendOtpPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UserBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  RecoverController_sendRecover: {
    parameters: {
      query?: never
      header?: never
      path: RecoverControllerSendRecoverPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UserBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TemplateController_getTemplate: {
    parameters: {
      query?: never
      header?: never
      path: TemplateControllerGetTemplatePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TemplateController_resetTemplate: {
    parameters: {
      query?: never
      header?: never
      path: TemplateControllerResetTemplatePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GoTrueConfigResponse
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UsersController_createUser: {
    parameters: {
      query?: never
      header?: never
      path: UsersControllerCreateUserPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateUserBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateUserResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UsersController_deleteUserById: {
    parameters: {
      query?: UsersControllerDeleteUserByIdQuery
      header?: never
      path: UsersControllerDeleteUserByIdPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UsersController_updateUserById: {
    parameters: {
      query?: never
      header?: never
      path: UsersControllerUpdateUserByIdPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateUserBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateUserResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  FactorsController_deleteFactors: {
    parameters: {
      query?: never
      header?: never
      path: FactorsControllerDeleteFactorsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ValidateController_validateSpam: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ValidateSpamBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ValidateSpamResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  CliLoginController_createCliLoginSession: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateCliLoginSessionBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  CliLoginController_getCliLoginSession: {
    parameters: {
      query?: CliLoginControllerGetCliLoginSessionQuery
      header?: never
      path: CliLoginControllerGetCliLoginSessionPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ClazarController_checkContractLinkingEligibility: {
    parameters: {
      query?: never
      header?: never
      path: ClazarControllerCheckContractLinkingEligibilityPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CloudMarketplaceContractLinkingEligibilityResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ClazarController_getCloudMarketplaceOnboardingInfo: {
    parameters: {
      query?: never
      header?: never
      path: ClazarControllerGetCloudMarketplaceOnboardingInfoPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CloudMarketplaceOnboardingInfoResponse_Output
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  BackupsController_getBackups: {
    parameters: {
      query?: never
      header?: never
      path: BackupsControllerGetBackupsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BackupsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  BackupsController_downloadBackup: {
    parameters: {
      query?: never
      header?: never
      path: BackupsControllerDownloadBackupPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': DownloadBackupBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DownloadBackupResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  BackupsController_getDownloadableBackups: {
    parameters: {
      query?: never
      header?: never
      path: BackupsControllerGetDownloadableBackupsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DownloadableBackupsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  BackupsController_enablePhysicalBackup: {
    parameters: {
      query?: never
      header?: never
      path: BackupsControllerEnablePhysicalBackupPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  BackupsController_restorePointInTimeBackup: {
    parameters: {
      query?: never
      header?: never
      path: BackupsControllerRestorePointInTimeBackupPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': PointInTimeRestoreBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  BackupsController_restoreBackup: {
    parameters: {
      query?: never
      header?: never
      path: BackupsControllerRestoreBackupPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': RestoreLogicalBackupBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  BackupsController_restorePhysicalBackup: {
    parameters: {
      query?: never
      header?: never
      path: BackupsControllerRestorePhysicalBackupPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': RestorePhysicalBackupBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  CloneController_getValidBackups: {
    parameters: {
      query?: never
      header?: never
      path: CloneControllerGetValidBackupsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CloneBackupsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  CloneController_cloneCurrentProject: {
    parameters: {
      query?: never
      header?: never
      path: CloneControllerCloneCurrentProjectPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CloneProject
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectClonedResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  CloneController_cloneProjectStatus: {
    parameters: {
      query?: never
      header?: never
      path: CloneControllerCloneProjectStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectClonedStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DatabaseDbIntegrityController_status: {
    parameters: {
      query?: never
      header?: never
      path: DatabaseDbIntegrityControllerStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DbIntegrityTaskResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DatabaseDbIntegrityController_submit: {
    parameters: {
      query?: never
      header?: never
      path: DatabaseDbIntegrityControllerSubmitPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': DbIntegritySubmitBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DbIntegrityTaskResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  HooksController_enableHooks: {
    parameters: {
      query?: never
      header?: never
      path: HooksControllerEnableHooksPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ConversationSyncController_escalateConversation: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': EscalateConversationBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateConversationLifecycleResponse_Output
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ConversationSyncController_syncConversationMessages: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': SyncConversationMessagesBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SyncConversationMessagesResponse_Output
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ConversationSyncController_resolveConversation: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ResolveConversationBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateConversationLifecycleResponse_Output
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LinkConversationController_updateConversationCustomFields: {
    parameters: {
      query?: never
      header?: never
      path: LinkConversationControllerUpdateConversationCustomFieldsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateConversationCustomFieldsBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateConversationCustomFieldsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SendFeedbackController_sendExitSurvey: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': SendExitSurveyBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SendFeedbackResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SendFeedbackController_sendFeedback: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': SendFeedbackBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SendFeedbackResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SendFeedbackController_sendUpgradeSurvey: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': SendUpgradeSurveyBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SendFeedbackResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DelegatedHipaaAgreementController_acceptAgreement: {
    parameters: {
      query?: never
      header?: never
      path: DelegatedHipaaAgreementControllerAcceptAgreementPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': AcceptDelegatedHipaaAgreementBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AcceptHipaaAgreementResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DelegatedHipaaAgreementController_previewAgreement: {
    parameters: {
      query?: never
      header?: never
      path: DelegatedHipaaAgreementControllerPreviewAgreementPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': PreviewDelegatedHipaaAgreementBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PreviewDelegatedHipaaAgreementResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  IntegrationsController_getUserInstallations: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': IntegrationsControllerGetUserInstallations200ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GitHubAuthorizationsController_getGitHubAuthorization: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GitHubAuthorizationResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GitHubAuthorizationsController_createGitHubAuthorization: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateGitHubAuthorizationBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GitHubAuthorizationsController_removeGitHubAuthorization: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GitHubConnectionsController_listOrganizationGitHubConnections: {
    parameters: {
      query: GitHubConnectionsControllerListOrganizationGitHubConnectionsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListGitHubConnectionsResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GitHubConnectionsController_createGitHubConnection: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateGitHubConnectionBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateGitHubConnectionResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GitHubConnectionsController_deleteGitHubConnection: {
    parameters: {
      query?: never
      header?: never
      path: GitHubConnectionsControllerDeleteGitHubConnectionPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GitHubConnectionsController_updateGitHubConnection: {
    parameters: {
      query?: never
      header?: never
      path: GitHubConnectionsControllerUpdateGitHubConnectionPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateGitHubConnectionBody
      }
    }
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GitHubConnectionsController_getGitHubConnectionConfig: {
    parameters: {
      query?: GitHubConnectionsControllerGetGitHubConnectionConfigQuery
      header?: never
      path: GitHubConnectionsControllerGetGitHubConnectionConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetGitHubConnectionConfigResponse_Output
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      422: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GitHubRepositoriesController_listRepositories: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListGitHubRepositoriesResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  GitHubRepositoriesController_listRepositoryBranches: {
    parameters: {
      query?: never
      header?: never
      path: GitHubRepositoriesControllerListRepositoryBranchesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListRepositoryBranchesResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  /** @deprecated */
  GitHubRepositoriesController_getRepository: {
    parameters: {
      query?: never
      header?: never
      path: GitHubRepositoriesControllerGetRepositoryPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GitHubBranchResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PartnerIntegrationsController_listIntegrations: {
    parameters: {
      query?: never
      header?: never
      path: PartnerIntegrationsControllerListIntegrationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PartnerIntegrationListResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PartnerIntegrationsController_getIntegration: {
    parameters: {
      query?: never
      header?: never
      path: PartnerIntegrationsControllerGetIntegrationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PartnerIntegrationStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PartnerIntegrationsController_createIntegration: {
    parameters: {
      query?: never
      header?: never
      path: PartnerIntegrationsControllerCreateIntegrationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PartnerIntegrationsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PrivateLinkController_getPrivateLinkConfig: {
    parameters: {
      query?: never
      header?: never
      path: PrivateLinkControllerGetPrivateLinkConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PrivateLinkResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PrivateLinkController_updatePrivateLinkConfig: {
    parameters: {
      query?: never
      header?: never
      path: PrivateLinkControllerUpdatePrivateLinkConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePrivateLinkBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PrivateLinkResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  VercelIntegrationController_createVercelIntegration: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateVercelIntegrationBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  VercelConnectionsController_createVercelConnection: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateVercelConnectionsBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateVercelConnectionResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  VercelConnectionsController_getProjectVercelConnections: {
    parameters: {
      query?: never
      header?: never
      path: VercelConnectionsControllerGetProjectVercelConnectionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetProjectVercelConnectionsResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  VercelConnectionsController_deleteVercelConnection: {
    parameters: {
      query?: never
      header?: never
      path: VercelConnectionsControllerDeleteVercelConnectionPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DeleteVercelConnectionResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  VercelConnectionsController_updateVercelConnection: {
    parameters: {
      query?: never
      header?: never
      path: VercelConnectionsControllerUpdateVercelConnectionPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateVercelConnectionsBody
      }
    }
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  VercelConnectionsController_enableVercelConnectionJitAccess: {
    parameters: {
      query?: never
      header?: never
      path: VercelConnectionsControllerEnableVercelConnectionJitAccessPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  VercelConnectionsController_syncVercelConnectionEnvironments: {
    parameters: {
      query?: never
      header?: never
      path: VercelConnectionsControllerSyncVercelConnectionEnvironmentsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  VercelProjectController_getVercelProjects: {
    parameters: {
      query?: VercelProjectControllerGetVercelProjectsQuery
      header?: never
      path: VercelProjectControllerGetVercelProjectsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetVercelProjectsResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  IntegrationsController_getUserInstallationForOrg: {
    parameters: {
      query?: never
      header?: never
      path: IntegrationsControllerGetUserInstallationForOrgPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': IntegrationsControllerGetUserInstallationForOrg200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'get-mcp-tools-permissions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetMcpToolsPermissions200ApplicationJson
        }
      }
    }
  }
  NotificationsController_getNotifications: {
    parameters: {
      query?: NotificationsControllerGetNotificationsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NotificationsControllerGetNotifications200ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  NotificationsController_updateNotificationsV2: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateNotificationBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NotificationsControllerUpdateNotificationsV2200ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  NotificationsController_archiveAllNotifications: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  NotificationsController_getNotificationsSummary: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NotificationsSummary_Output
        }
      }
    }
  }
  PlatformOAuthAppsController_dynamicRegister: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': DynamicRegisterOAuthAppBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateOAuthAppResponse_Output
        }
      }
    }
  }
  OAuthAuthorizationsController_getAuthorizationRequest: {
    parameters: {
      query?: never
      header?: never
      path: OAuthAuthorizationsControllerGetAuthorizationRequestPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetOAuthAuthorizationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationsController_getOrganizations: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationsControllerGetOrganizations200ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationsController_createOrganizationWithTier: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateOrganizationBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationsControllerCreateOrganizationWithTier201ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationsController_createAwsBilledOrganization: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateAwsBilledOrganizationBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationsController_confirmSubscription: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ConfirmCreateSubscriptionChangeBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationsControllerConfirmSubscription201ApplicationJson
        }
      }
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PendingConfirmationResponse
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationsController_handleOnboardingSurvey: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': OnboardingSurveyBody
      }
    }
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationsController_previewOrganizationCreation: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': PreviewOrganizationCreationBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PreviewOrganizationCreationResponse_Output
        }
      }
    }
  }
  OrganizationSlugController_getOrganization: {
    parameters: {
      query?: never
      header?: never
      path: OrganizationSlugControllerGetOrganizationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationSlugResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationSlugController_deleteOrganization: {
    parameters: {
      query?: never
      header?: never
      path: OrganizationSlugControllerDeleteOrganizationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationSlugController_updateOrganization: {
    parameters: {
      query?: never
      header?: never
      path: OrganizationSlugControllerUpdateOrganizationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateOrganizationBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateOrganizationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AuditLogDrainController_listAuditLogDrains: {
    parameters: {
      query?: never
      header?: never
      path: AuditLogDrainControllerListAuditLogDrainsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AuditLogDrainControllerListAuditLogDrains200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AuditLogDrainController_createAuditLogDrain: {
    parameters: {
      query?: never
      header?: never
      path: AuditLogDrainControllerCreateAuditLogDrainPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateBackendParamsOpenapi
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LFAuditBackend_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AuditLogDrainController_updateAuditLogDrain: {
    parameters: {
      query?: never
      header?: never
      path: AuditLogDrainControllerUpdateAuditLogDrainPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateBackendParamsOpenapi
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LFAuditBackend_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AuditLogDrainController_deleteAuditLogDrain: {
    parameters: {
      query?: never
      header?: never
      path: AuditLogDrainControllerDeleteAuditLogDrainPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AuditLogDrainController_patchAuditLogDrain: {
    parameters: {
      query?: never
      header?: never
      path: AuditLogDrainControllerPatchAuditLogDrainPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateBackendParamsOpenapi
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LFAuditBackend_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AuditLogDrainController_testAuditLogDrain: {
    parameters: {
      query?: never
      header?: never
      path: AuditLogDrainControllerTestAuditLogDrainPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BackendConnectionTest_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppsController_listPlatformApps: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppsControllerListPlatformAppsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListPlatformAppsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppsController_createPlatformApp: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppsControllerCreatePlatformAppPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreatePlatformAppBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreatePlatformAppResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppInstallationsController_listPlatformAppInstallations: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppInstallationsControllerListPlatformAppInstallationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListPlatformAppInstallationsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppInstallationsController_installPlatformApp: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppInstallationsControllerInstallPlatformAppPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': InstallPlatformAppBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': InstallPlatformAppResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppInstallationsController_getPlatformAppInstallation: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppInstallationsControllerGetPlatformAppInstallationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetPlatformAppInstallationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppInstallationsController_uninstallPlatformInstallation: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppInstallationsControllerUninstallPlatformInstallationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppInstallationsController_updatePlatformAppInstallation: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppInstallationsControllerUpdatePlatformAppInstallationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdatePlatformAppInstallationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppsController_getPlatformApp: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppsControllerGetPlatformAppPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetPlatformAppResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppsController_deletePlatformApp: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppsControllerDeletePlatformAppPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppsController_updatePlatformApp: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppsControllerUpdatePlatformAppPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePlatformAppBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetPlatformAppResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppSigningKeysController_listPlatformAppSigningKeys: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppSigningKeysControllerListPlatformAppSigningKeysPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListPlatformAppSigningKeysResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppSigningKeysController_createPlatformAppSigningKey: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppSigningKeysControllerCreatePlatformAppSigningKeyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreatePlatformAppSigningKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlatformAppSigningKeysController_deletePlatformAppSigningKey: {
    parameters: {
      query?: never
      header?: never
      path: PlatformAppSigningKeysControllerDeletePlatformAppSigningKeyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgAuditLogsController_getAuditLogs: {
    parameters: {
      query: OrgAuditLogsControllerGetAuditLogsQuery
      header?: never
      path: OrgAuditLogsControllerGetAuditLogsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AuditLogsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationSlugController_getAvailableImageVersions: {
    parameters: {
      query?: never
      header?: never
      path: OrganizationSlugControllerGetAvailableImageVersionsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': OrganizationSlugAvailableVersionsBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationSlugAvailableVersionsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgCreditsController_getBalance: {
    parameters: {
      query?: never
      header?: never
      path: OrgCreditsControllerGetBalancePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreditBalanceResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgCreditsController_getBurndown: {
    parameters: {
      query?: OrgCreditsControllerGetBurndownQuery
      header?: never
      path: OrgCreditsControllerGetBurndownPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetCreditBurndownResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgCreditsController_previewTopUp: {
    parameters: {
      query?: never
      header?: never
      path: OrgCreditsControllerPreviewTopUpPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': PreviewCreditTopUpRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PreviewCreditTopUpResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgCreditsController_redeemCode: {
    parameters: {
      query?: never
      header?: never
      path: OrgCreditsControllerRedeemCodePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreditRedemptionRequest
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreditRedemptionResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgCreditsController_createTopUp: {
    parameters: {
      query?: never
      header?: never
      path: OrgCreditsControllerCreateTopUpPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreditsTopUpRequest
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreditsTopUpResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgInvoicesController_getInvoices: {
    parameters: {
      query?: OrgInvoicesControllerGetInvoicesQuery
      header?: never
      path: OrgInvoicesControllerGetInvoicesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrgInvoicesControllerGetInvoices200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgInvoicesController_countInvoices: {
    parameters: {
      query?: never
      header?: never
      path: OrgInvoicesControllerCountInvoicesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          'X-Total-Count'?: number
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgInvoicesController_getUpcomingInvoice: {
    parameters: {
      query?: OrgInvoicesControllerGetUpcomingInvoiceQuery
      header?: never
      path: OrgInvoicesControllerGetUpcomingInvoicePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpcomingInvoice_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgInvoicesController_getInvoice: {
    parameters: {
      query?: never
      header?: never
      path: OrgInvoicesControllerGetInvoicePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': Invoice_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgInvoicesController_getInvoicePaymentLink: {
    parameters: {
      query?: never
      header?: never
      path: OrgInvoicesControllerGetInvoicePaymentLinkPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': InvoicePaymentLinkResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgInvoicesController_getInvoiceReceipt: {
    parameters: {
      query?: never
      header?: never
      path: OrgInvoicesControllerGetInvoiceReceiptPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': InvoiceReceiptResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgPlansController_getAvailablePlans: {
    parameters: {
      query?: never
      header?: never
      path: OrgPlansControllerGetAvailablePlansPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlansResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SubscriptionController_getSubscription: {
    parameters: {
      query?: never
      header?: never
      path: SubscriptionControllerGetSubscriptionPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetSubscriptionResponse
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SubscriptionController_updateSubscription: {
    parameters: {
      query?: never
      header?: never
      path: SubscriptionControllerUpdateSubscriptionPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateSubscriptionBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateSubscriptionResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SubscriptionController_confirmSubscriptionChange: {
    parameters: {
      query?: never
      header?: never
      path: SubscriptionControllerConfirmSubscriptionChangePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ConfirmSubscriptionChangeBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PendingConfirmationResponse
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SubscriptionController_previewSubscriptionChange: {
    parameters: {
      query?: never
      header?: never
      path: SubscriptionControllerPreviewSubscriptionChangePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateSubscriptionBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PreviewSubscriptionChangeResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UpgradeRequestController_requestUpgrade: {
    parameters: {
      query?: never
      header?: never
      path: UpgradeRequestControllerRequestUpgradePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': RequestUpgradeBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': RequestUpgradeResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ClazarController_link: {
    parameters: {
      query?: never
      header?: never
      path: ClazarControllerLinkPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': LinkClazarBuyerBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ClazarController_getRedirectUrl: {
    parameters: {
      query?: never
      header?: never
      path: ClazarControllerGetRedirectUrlPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetCloudMarketplaceRedirectUrlResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  CustomerController_getCustomer: {
    parameters: {
      query?: never
      header?: never
      path: CustomerControllerGetCustomerPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CustomerResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  CustomerController_updateCustomer: {
    parameters: {
      query?: never
      header?: never
      path: CustomerControllerUpdateCustomerPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': BillingCustomerUpdateBody
      }
    }
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgDocumentsController_getIso27001CertificateUrl: {
    parameters: {
      query?: never
      header?: never
      path: OrgDocumentsControllerGetIso27001CertificateUrlPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrgDocumentUrlResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgDocumentsController_getSoc2Type2ReportUrl: {
    parameters: {
      query?: never
      header?: never
      path: OrgDocumentsControllerGetSoc2Type2ReportUrlPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrgDocumentUrlResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgDocumentsController_getStandardSecurityQuestionnaireUrl: {
    parameters: {
      query?: never
      header?: never
      path: OrgDocumentsControllerGetStandardSecurityQuestionnaireUrlPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrgDocumentUrlResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationEntitlementsController_getEntitlements: {
    parameters: {
      query?: never
      header?: never
      path: OrganizationEntitlementsControllerGetEntitlementsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListEntitlementsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  HipaaController_getStatus: {
    parameters: {
      query?: never
      header?: never
      path: HipaaControllerGetStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetHipaaStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  HipaaController_acceptAgreement: {
    parameters: {
      query?: never
      header?: never
      path: HipaaControllerAcceptAgreementPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': AcceptHipaaAgreementBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AcceptHipaaAgreementResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  HipaaController_delegateAgreement: {
    parameters: {
      query?: never
      header?: never
      path: HipaaControllerDelegateAgreementPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': DelegateHipaaAgreementBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DelegateHipaaAgreementResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  HipaaController_updateAgreement: {
    parameters: {
      query?: never
      header?: never
      path: HipaaControllerUpdateAgreementPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateDelegatedHipaaAgreementBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DelegateHipaaAgreementResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  HipaaController_cancelAgreement: {
    parameters: {
      query?: never
      header?: never
      path: HipaaControllerCancelAgreementPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  HipaaController_resendAgreement: {
    parameters: {
      query?: never
      header?: never
      path: HipaaControllerResendAgreementPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DelegateHipaaAgreementResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  HipaaController_disable: {
    parameters: {
      query?: never
      header?: never
      path: HipaaControllerDisablePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetHipaaStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  HipaaController_getProjects: {
    parameters: {
      query?: HipaaControllerGetProjectsQuery
      header?: never
      path: HipaaControllerGetProjectsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetHipaaProjectsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  MembersController_getMembers: {
    parameters: {
      query?: never
      header?: never
      path: MembersControllerGetMembersPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': MembersControllerGetMembers200ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  InvitationsController_getAllInvitations: {
    parameters: {
      query?: never
      header?: never
      path: InvitationsControllerGetAllInvitationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': InvitationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  InvitationsController_createInvitation: {
    parameters: {
      query?: never
      header?: never
      path: InvitationsControllerCreateInvitationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateInvitationBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': InvitationsControllerCreateInvitation201ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  InvitationsController_deleteInvitation: {
    parameters: {
      query?: never
      header?: never
      path: InvitationsControllerDeleteInvitationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  InvitationsController_getInvitationByToken: {
    parameters: {
      query?: never
      header?: never
      path: InvitationsControllerGetInvitationByTokenPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': InvitationByTokenResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  InvitationsController_acceptInvitationByToken: {
    parameters: {
      query?: never
      header?: never
      path: InvitationsControllerAcceptInvitationByTokenPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  MfaController_getMFAState: {
    parameters: {
      query?: never
      header?: never
      path: MfaControllerGetMFAStatePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': MfaStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  MfaController_updateMFAState: {
    parameters: {
      query?: never
      header?: never
      path: MfaControllerUpdateMFAStatePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ChangeMFAEnforcementStateRequest
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': MfaStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ReachedFreeProjectLimitController_getMembersWhoReachedFreeProjectLimit: {
    parameters: {
      query?: never
      header?: never
      path: ReachedFreeProjectLimitControllerGetMembersWhoReachedFreeProjectLimitPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ReachedFreeProjectLimitControllerGetMembersWhoReachedFreeProjectLimit200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  MembersController_deleteMember: {
    parameters: {
      query?: never
      header?: never
      path: MembersControllerDeleteMemberPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  MembersController_assignMemberRoleV2_2: {
    parameters: {
      query?: never
      header?: never
      path: MembersControllerAssignMemberRoleV22Path
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': AssignMemberRoleBodyV2
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  MembersController_UpdateMemberRole: {
    parameters: {
      query?: never
      header?: never
      path: MembersControllerUpdateMemberRolePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateMemberRoleBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  MembersController_deleteMemberRole: {
    parameters: {
      query?: never
      header?: never
      path: MembersControllerDeleteMemberRolePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthApprovalsController_listApprovals: {
    parameters: {
      query?: OAuthApprovalsControllerListApprovalsQuery
      header?: never
      path: OAuthApprovalsControllerListApprovalsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListOAuthApprovalsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthApprovalsController_revokeOAuthAppApproval: {
    parameters: {
      query?: never
      header?: never
      path: OAuthApprovalsControllerRevokeOAuthAppApprovalPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthApprovalsController_listGrants: {
    parameters: {
      query?: OAuthApprovalsControllerListGrantsQuery
      header?: never
      path: OAuthApprovalsControllerListGrantsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListOAuthGrantsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthAppsController_listOAuthApps: {
    parameters: {
      query: OAuthAppsControllerListOAuthAppsQuery
      header?: never
      path: OAuthAppsControllerListOAuthAppsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OAuthAppsControllerListOAuthApps200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthAppsController_createOAuthApp: {
    parameters: {
      query?: never
      header?: never
      path: OAuthAppsControllerCreateOAuthAppPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateOAuthAppBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateOAuthAppResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthAppClientSecretsController_listClientSecrets: {
    parameters: {
      query?: never
      header?: never
      path: OAuthAppClientSecretsControllerListClientSecretsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListOAuthAppClientSecretsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthAppClientSecretsController_createClientSecret: {
    parameters: {
      query?: never
      header?: never
      path: OAuthAppClientSecretsControllerCreateClientSecretPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateOAuthAppClientSecretResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthAppClientSecretsController_removeClientSecret: {
    parameters: {
      query?: never
      header?: never
      path: OAuthAppClientSecretsControllerRemoveClientSecretPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthAppsController_updateOAuthApp: {
    parameters: {
      query?: never
      header?: never
      path: OAuthAppsControllerUpdateOAuthAppPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateOAuthAppBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PutOAuthAppResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthAppsController_removeOAuthApp: {
    parameters: {
      query?: never
      header?: never
      path: OAuthAppsControllerRemoveOAuthAppPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DeleteOAuthAppResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthAppsController_revokeAuthorizedOAuthApp: {
    parameters: {
      query?: never
      header?: never
      path: OAuthAppsControllerRevokeAuthorizedOAuthAppPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': RevokeAuthorizedOAuthAppResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationOAuthAuthorizationsController_approveAuthorizationRequest: {
    parameters: {
      query?: never
      header?: never
      path: OrganizationOAuthAuthorizationsControllerApproveAuthorizationRequestPath
      cookie?: never
    }
    requestBody?: {
      content: {
        'application/json': ApproveAuthorizationBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ApproveAuthorizationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OAuthRoleValidationFailureResponse
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationOAuthAuthorizationsController_declineAuthorizationRequest: {
    parameters: {
      query?: never
      header?: never
      path: OrganizationOAuthAuthorizationsControllerDeclineAuthorizationRequestPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DeclineAuthorizationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OAuthRoleValidationFailureResponse
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationOAuthAuthorizationsController_preflightAuthorizationRequest: {
    parameters: {
      query?: never
      header?: never
      path: OrganizationOAuthAuthorizationsControllerPreflightAuthorizationRequestPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AuthorizationPreflightResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OAuthRoleValidationFailureResponse
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationOAuthAuthorizationsController_getAuthorizationDatabaseAccess: {
    parameters: {
      query?: never
      header?: never
      path: OrganizationOAuthAuthorizationsControllerGetAuthorizationDatabaseAccessPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AuthorizationDatabaseAccessResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OAuthRoleValidationFailureResponse
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PaymentsController_getPaymentMethods: {
    parameters: {
      query?: never
      header?: never
      path: PaymentsControllerGetPaymentMethodsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PaymentsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PaymentsController_detachPaymentMethod: {
    parameters: {
      query?: never
      header?: never
      path: PaymentsControllerDetachPaymentMethodPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': DetachPaymentMethodBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PaymentsController_markPaymentMethodAsDefault: {
    parameters: {
      query?: never
      header?: never
      path: PaymentsControllerMarkPaymentMethodAsDefaultPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': MarkDefaultPaymentMethodBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SetupIntentOrgController_setUpPaymentMethod: {
    parameters: {
      query?: never
      header?: never
      path: SetupIntentOrgControllerSetUpPaymentMethodPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SetupIntentResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationProjectsController_getOrganizationProjects: {
    parameters: {
      query?: OrganizationProjectsControllerGetOrganizationProjectsQuery
      header?: never
      path: OrganizationProjectsControllerGetOrganizationProjectsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationProjectsResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrganizationRolesController_getAllRoles: {
    parameters: {
      query?: never
      header?: never
      path: OrganizationRolesControllerGetAllRolesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationRoleResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SSOProvidersController_getSSOProvider: {
    parameters: {
      query?: never
      header?: never
      path: SSOProvidersControllerGetSSOProviderPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SSOProvidersControllerGetSSOProvider200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SSOProvidersController_updateSSOProvider: {
    parameters: {
      query?: never
      header?: never
      path: SSOProvidersControllerUpdateSSOProviderPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': SSOProvidersControllerUpdateSSOProviderRequestApplicationJson
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SSOProvidersControllerUpdateSSOProvider200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SSOProvidersController_createSSOProvider: {
    parameters: {
      query?: never
      header?: never
      path: SSOProvidersControllerCreateSSOProviderPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': SSOProvidersControllerCreateSSOProviderRequestApplicationJson
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SSOProvidersControllerCreateSSOProvider201ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SSOProvidersController_deleteSSOProvider: {
    parameters: {
      query?: never
      header?: never
      path: SSOProvidersControllerDeleteSSOProviderPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TaxIdsController_getTaxId: {
    parameters: {
      query?: never
      header?: never
      path: TaxIdsControllerGetTaxIdPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': TaxIdResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgUsageController_getOrgUsage: {
    parameters: {
      query?: OrgUsageControllerGetOrgUsageQuery
      header?: never
      path: OrgUsageControllerGetOrgUsagePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrgUsageResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OrgUsageController_getDailyOrgUsage: {
    parameters: {
      query?: OrgUsageControllerGetDailyOrgUsageQuery
      header?: never
      path: OrgUsageControllerGetDailyOrgUsagePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrgDailyUsageResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ColumnPrivilegesController_getColumnPrivileges: {
    parameters: {
      query?: never
      header: ColumnPrivilegesControllerGetColumnPrivilegesHeader
      path: ColumnPrivilegesControllerGetColumnPrivilegesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ColumnPrivilegesControllerGetColumnPrivileges200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ExtensionsController_getExtensions: {
    parameters: {
      query?: never
      header: ExtensionsControllerGetExtensionsHeader
      path: ExtensionsControllerGetExtensionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ExtensionsControllerGetExtensions200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ForeignTablesController_getForeignTables: {
    parameters: {
      query?: ForeignTablesControllerGetForeignTablesQuery
      header: ForeignTablesControllerGetForeignTablesHeader
      path: ForeignTablesControllerGetForeignTablesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ForeignTablesControllerGetForeignTables200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  MaterializedViewsController_getMaterializedViews: {
    parameters: {
      query?: MaterializedViewsControllerGetMaterializedViewsQuery
      header: MaterializedViewsControllerGetMaterializedViewsHeader
      path: MaterializedViewsControllerGetMaterializedViewsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': MaterializedViewsControllerGetMaterializedViews200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PoliciesController_getPolicies: {
    parameters: {
      query?: PoliciesControllerGetPoliciesQuery
      header: PoliciesControllerGetPoliciesHeader
      path: PoliciesControllerGetPoliciesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PoliciesControllerGetPolicies200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PublicationsController_getPublications: {
    parameters: {
      query?: never
      header: PublicationsControllerGetPublicationsHeader
      path: PublicationsControllerGetPublicationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PublicationsControllerGetPublications200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  QueryController_runQuery: {
    parameters: {
      query?: never
      header: QueryControllerRunQueryHeader
      path: QueryControllerRunQueryPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': RunQueryBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TablesController_getTables: {
    parameters: {
      query?: TablesControllerGetTablesQuery
      header: TablesControllerGetTablesHeader
      path: TablesControllerGetTablesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': TablesControllerGetTables200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TriggersController_getTriggers: {
    parameters: {
      query?: TriggersControllerGetTriggersQuery
      header: TriggersControllerGetTriggersHeader
      path: TriggersControllerGetTriggersPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': TriggersControllerGetTriggers200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TypesController_getTypes: {
    parameters: {
      query?: TypesControllerGetTypesQuery
      header: TypesControllerGetTypesHeader
      path: TypesControllerGetTypesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': TypesControllerGetTypes200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ViewsController_getViews: {
    parameters: {
      query?: ViewsControllerGetViewsQuery
      header: ViewsControllerGetViewsHeader
      path: ViewsControllerGetViewsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ViewsControllerGetViews200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PlanFeaturesController_getPlanFeatures: {
    parameters: {
      query?: PlanFeaturesControllerGetPlanFeaturesQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanFeaturesResponse_Output
        }
      }
    }
  }
  ProfileController_getProfile: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProfileResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProfileController_createProfile: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProfileResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProfileController_updateProfile: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateProfileBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProfileResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AccessTokensController_getAccessTokens: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AccessTokensControllerGetAccessTokens200ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AccessTokensController_createAccessToken: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateAccessTokenBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateAccessTokenResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AccessTokensController_getAccessToken: {
    parameters: {
      query?: never
      header?: never
      path: AccessTokensControllerGetAccessTokenPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AccessToken_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AccessTokensController_deleteAccessToken: {
    parameters: {
      query?: never
      header?: never
      path: AccessTokensControllerDeleteAccessTokenPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AccessToken_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UserAuditLogsController_getAuditLogs: {
    parameters: {
      query: UserAuditLogsControllerGetAuditLogsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UserAuditLogsResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProfileController_auditAccountLogin: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthGrantsController_listGrants: {
    parameters: {
      query?: OAuthGrantsControllerListGrantsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListUserOAuthGrantsResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  OAuthGrantsController_revokeOAuthGrant: {
    parameters: {
      query?: never
      header?: never
      path: OAuthGrantsControllerRevokeOAuthGrantPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PermissionsController_getPermissions: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PermissionsControllerGetPermissions200ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  getPermissionsV2: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UserPermissionsResponse_Output
        }
      }
    }
  }
  ScopedAccessTokensController_getAccessTokens: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetScopedAccessTokensResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ScopedAccessTokensController_createAccessToken: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateScopedAccessTokenBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateScopedAccessTokenResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ScopedAccessTokensController_getAccessToken: {
    parameters: {
      query?: never
      header?: never
      path: ScopedAccessTokensControllerGetAccessTokenPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetScopedAccessTokenResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ScopedAccessTokensController_deleteAccessToken: {
    parameters: {
      query?: never
      header?: never
      path: ScopedAccessTokensControllerDeleteAccessTokenPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectsController_getProjects: {
    parameters: {
      query?: ProjectsControllerGetProjectsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListProjectsPaginatedResponse_Output
        }
      }
    }
  }
  ProjectsController_createProject: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateProjectBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateProjectResponse_Output
        }
      }
    }
  }
  ProjectsResourceWarningsController_getProjectsResourceWarnings: {
    parameters: {
      query?: ProjectsResourceWarningsControllerGetProjectsResourceWarningsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectsResourceWarningsControllerGetProjectsResourceWarnings200ApplicationJson
        }
      }
    }
  }
  ProjectsController_getRegions: {
    parameters: {
      query: ProjectsControllerGetRegionsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': RegionsInfoPlatform_Output
        }
      }
    }
  }
  ProjectsRefController_getProject: {
    parameters: {
      query?: never
      header?: never
      path: ProjectsRefControllerGetProjectPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectDetailResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectsRefController_deleteProject: {
    parameters: {
      query?: never
      header?: never
      path: ProjectsRefControllerDeleteProjectPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': RemoveProjectResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectsRefController_updateProject: {
    parameters: {
      query?: never
      header?: never
      path: ProjectsRefControllerUpdateProjectPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateProjectBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectRefResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ApiKeysLastUsedController_getApiKeysLastUsed: {
    parameters: {
      query?: ApiKeysLastUsedControllerGetApiKeysLastUsedQuery
      header?: never
      path: ApiKeysLastUsedControllerGetApiKeysLastUsedPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  AuthMetricsController_getAuthMetrics: {
    parameters: {
      query: AuthMetricsControllerGetAuthMetricsQuery
      header?: never
      path: AuthMetricsControllerGetAuthMetricsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  FunctionsLogsController_getCombinedStats: {
    parameters: {
      query: FunctionsLogsControllerGetCombinedStatsQuery
      header?: never
      path: FunctionsLogsControllerGetCombinedStatsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  FunctionsLogsController_getRequestStats: {
    parameters: {
      query: FunctionsLogsControllerGetRequestStatsQuery
      header?: never
      path: FunctionsLogsControllerGetRequestStatsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  FunctionsLogsController_getResourceUsage: {
    parameters: {
      query: FunctionsLogsControllerGetResourceUsageQuery
      header?: never
      path: FunctionsLogsControllerGetResourceUsagePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LogsController_getProjectLogsViaGetNew: {
    parameters: {
      query?: LogsControllerGetProjectLogsViaGetNewQuery
      header?: never
      path: LogsControllerGetProjectLogsViaGetNewPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LogsController_getProjectLogsViaPostNew: {
    parameters: {
      query?: never
      header?: never
      path: LogsControllerGetProjectLogsViaPostNewPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': GetProjectLogsBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  /** @deprecated */
  LogsController_getProjectLogsViaGet: {
    parameters: {
      query?: LogsControllerGetProjectLogsViaGetQuery
      header?: never
      path: LogsControllerGetProjectLogsViaGetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  /** @deprecated */
  LogsController_getProjectLogsViaPost: {
    parameters: {
      query?: never
      header?: never
      path: LogsControllerGetProjectLogsViaPostPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': GetProjectLogsBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  /** @deprecated */
  LogsController_getProjectLogsOtelViaGet: {
    parameters: {
      query?: LogsControllerGetProjectLogsOtelViaGetQuery
      header?: never
      path: LogsControllerGetProjectLogsOtelViaGetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  /** @deprecated */
  LogsController_getProjectLogsOtelViaPost: {
    parameters: {
      query?: never
      header?: never
      path: LogsControllerGetProjectLogsOtelViaPostPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': GetProjectLogsBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectMetricsController_getProjectMetrics: {
    parameters: {
      query: ProjectMetricsControllerGetProjectMetricsQuery
      header?: never
      path: ProjectMetricsControllerGetProjectMetricsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectMetricsOtelController_getProjectMetricsOtel: {
    parameters: {
      query: ProjectMetricsOtelControllerGetProjectMetricsOtelQuery
      header?: never
      path: ProjectMetricsOtelControllerGetProjectMetricsOtelPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UsageApiController_getProjectServiceHealth: {
    parameters: {
      query: UsageApiControllerGetProjectServiceHealthQuery
      header?: never
      path: UsageApiControllerGetProjectServiceHealthPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UsageApiController_getApiCounts: {
    parameters: {
      query?: UsageApiControllerGetApiCountsQuery
      header?: never
      path: UsageApiControllerGetApiCountsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UsageApiController_getApiRequestsCount: {
    parameters: {
      query?: never
      header?: never
      path: UsageApiControllerGetApiRequestsCountPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LogDrainController_listLogDrains: {
    parameters: {
      query?: never
      header?: never
      path: LogDrainControllerListLogDrainsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LogDrainControllerListLogDrains200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LogDrainController_createLogDrain: {
    parameters: {
      query?: never
      header?: never
      path: LogDrainControllerCreateLogDrainPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateBackendParamsOpenapi
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LFBackend_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LogDrainController_updateLogDrain: {
    parameters: {
      query?: never
      header?: never
      path: LogDrainControllerUpdateLogDrainPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateBackendParamsOpenapi
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LFBackend_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LogDrainController_deleteLogDrain: {
    parameters: {
      query?: never
      header?: never
      path: LogDrainControllerDeleteLogDrainPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LogDrainController_patchLogDrain: {
    parameters: {
      query?: never
      header?: never
      path: LogDrainControllerPatchLogDrainPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateBackendParamsOpenapi
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LFBackend_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LogDrainController_testLogDrain: {
    parameters: {
      query?: never
      header?: never
      path: LogDrainControllerTestLogDrainPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BackendConnectionTest_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LogSettingsController_getLogSettings: {
    parameters: {
      query?: never
      header?: never
      path: LogSettingsControllerGetLogSettingsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectLogSettingsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LogSettingsController_updateLogSettings: {
    parameters: {
      query?: never
      header?: never
      path: LogSettingsControllerUpdateLogSettingsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateProjectLogSettingsBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectLogSettingsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'scrape-project-metrics': {
    parameters: {
      query?: ScrapeProjectMetricsQuery
      header?: never
      path: ScrapeProjectMetricsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/openmetrics-text': ScrapeProjectMetrics200ApplicationOpenmetricsText
          'text/plain': ScrapeProjectMetrics200TextPlain
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ApiKeysController_createTemporaryApiKey: {
    parameters: {
      query: ApiKeysControllerCreateTemporaryApiKeyQuery
      header?: never
      path: ApiKeysControllerCreateTemporaryApiKeyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': TemporaryApiKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectsApiController_projectGraphql: {
    parameters: {
      query?: never
      header: ProjectsApiControllerProjectGraphqlHeader
      path: ProjectsApiControllerProjectGraphqlPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': Buffer
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectsApiController_projectOpenApi: {
    parameters: {
      query?: never
      header?: never
      path: ProjectsApiControllerProjectOpenApiPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectAddonController_getProjectAddons: {
    parameters: {
      query?: never
      header?: never
      path: ProjectAddonControllerGetProjectAddonsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectAddonsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectAddonController_updateAddon: {
    parameters: {
      query?: never
      header?: never
      path: ProjectAddonControllerUpdateAddonPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateAddonBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectAddonController_removeAddon: {
    parameters: {
      query?: never
      header?: never
      path: ProjectAddonControllerRemoveAddonPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PgbouncerConfigController_getPgbouncerConfig: {
    parameters: {
      query?: never
      header?: never
      path: PgbouncerConfigControllerGetPgbouncerConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PgbouncerConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PgbouncerConfigController_updatePgbouncerConfig: {
    parameters: {
      query?: never
      header?: never
      path: PgbouncerConfigControllerUpdatePgbouncerConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePgbouncerConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdatePoolingConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PgbouncerConfigController_getPgbouncerStatus: {
    parameters: {
      query?: never
      header?: never
      path: PgbouncerConfigControllerGetPgbouncerStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PgbouncerStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PostgrestConfigController_getPostgRESTConfig: {
    parameters: {
      query?: never
      header?: never
      path: PostgrestConfigControllerGetPostgRESTConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetPostgrestConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PostgrestConfigController_updatePostgRESTConfig: {
    parameters: {
      query?: never
      header?: never
      path: PostgrestConfigControllerUpdatePostgRESTConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePostgrestConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdatePostgrestConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  RealtimeConfigController_getConfig: {
    parameters: {
      query?: never
      header?: never
      path: RealtimeConfigControllerGetConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': RealtimeConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  RealtimeConfigController_updateConfig: {
    parameters: {
      query?: never
      header?: never
      path: RealtimeConfigControllerUpdateConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateRealtimeConfigBody
      }
    }
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  RealtimeConfigController_shutdown: {
    parameters: {
      query?: never
      header?: never
      path: RealtimeConfigControllerShutdownPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SecretsConfigController_updateConfig: {
    parameters: {
      query?: never
      header?: never
      path: SecretsConfigControllerUpdateConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateSecretsConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateSecretsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SecretsConfigController_getJwtSecretUpdateStatus: {
    parameters: {
      query?: never
      header?: never
      path: SecretsConfigControllerGetJwtSecretUpdateStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetJwtSecretUpdateStatus_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageConfigController_getConfig: {
    parameters: {
      query?: never
      header?: never
      path: StorageConfigControllerGetConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageConfigController_updateConfig: {
    parameters: {
      query?: never
      header?: never
      path: StorageConfigControllerUpdateConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateStorageConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SupavisorConfigController_getSupavisorConfig: {
    parameters: {
      query?: never
      header?: never
      path: SupavisorConfigControllerGetSupavisorConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SupavisorConfigControllerGetSupavisorConfig200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ContentController_getContent: {
    parameters: {
      query?: ContentControllerGetContentQuery
      header?: never
      path: ContentControllerGetContentPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetUserContentResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ContentController_updateWholeContent: {
    parameters: {
      query?: never
      header?: never
      path: ContentControllerUpdateWholeContentPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpsertContentBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ContentController_deleteContents: {
    parameters: {
      query: ContentControllerDeleteContentsQuery
      header?: never
      path: ContentControllerDeleteContentsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ContentControllerDeleteContents200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ContentController_getContentCountV2: {
    parameters: {
      query?: ContentControllerGetContentCountV2Query
      header?: never
      path: ContentControllerGetContentCountV2Path
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetContentCountV2Response_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ContentFoldersController_getRootFolder: {
    parameters: {
      query?: ContentFoldersControllerGetRootFolderQuery
      header?: never
      path: ContentFoldersControllerGetRootFolderPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetUserContentFolderResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ContentFoldersController_createFolder: {
    parameters: {
      query?: never
      header?: never
      path: ContentFoldersControllerCreateFolderPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateContentFolderBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateUserContentFolderResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ContentFoldersController_deleteFolder: {
    parameters: {
      query: ContentFoldersControllerDeleteFolderQuery
      header?: never
      path: ContentFoldersControllerDeleteFolderPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ContentFoldersController_getFolder: {
    parameters: {
      query?: ContentFoldersControllerGetFolderQuery
      header?: never
      path: ContentFoldersControllerGetFolderPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetUserContentFolderResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ContentFoldersController_updateFolder: {
    parameters: {
      query?: never
      header?: never
      path: ContentFoldersControllerUpdateFolderPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateContentFolderBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ContentController_getContentById: {
    parameters: {
      query?: never
      header?: never
      path: ContentControllerGetContentByIdPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetUserContentByIdResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DailyStatsController_getDailyStats: {
    parameters: {
      query: DailyStatsControllerGetDailyStatsQuery
      header?: never
      path: DailyStatsControllerGetDailyStatsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DatabasesController_getDatabases: {
    parameters: {
      query?: never
      header?: never
      path: DatabasesControllerGetDatabasesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DatabasesControllerGetDatabases200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DatabasesStatusesController_getStatus: {
    parameters: {
      query?: never
      header?: never
      path: DatabasesStatusesControllerGetStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DatabasesStatusesControllerGetStatus200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DbPasswordController_updatePassword: {
    parameters: {
      query?: never
      header?: never
      path: DbPasswordControllerUpdatePasswordPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePasswordBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdatePasswordResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DiskController_getDisk: {
    parameters: {
      query?: never
      header?: never
      path: DiskControllerGetDiskPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DiskResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DiskController_modifyDisk: {
    parameters: {
      query?: never
      header?: never
      path: DiskControllerModifyDiskPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': DiskRequestBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DiskController_getDiskAutoscaleConfig: {
    parameters: {
      query?: never
      header?: never
      path: DiskControllerGetDiskAutoscaleConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DiskAutoscaleConfig_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DiskController_updateDiskAutoscaleConfig: {
    parameters: {
      query?: never
      header?: never
      path: DiskControllerUpdateDiskAutoscaleConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateDiskAutoscaleConfig
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DiskAutoscaleConfig_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DiskController_getDiskUtilization: {
    parameters: {
      query?: never
      header?: never
      path: DiskControllerGetDiskUtilizationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DiskUtilMetricsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  InfraMonitoringController_getUsageMetrics: {
    parameters: {
      query: InfraMonitoringControllerGetUsageMetricsQuery
      header?: never
      path: InfraMonitoringControllerGetUsageMetricsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  LoadBalancersController_getLoadBalancers: {
    parameters: {
      query?: never
      header?: never
      path: LoadBalancersControllerGetLoadBalancersPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LoadBalancersControllerGetLoadBalancers200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectMembersController_getProjecMembers: {
    parameters: {
      query?: never
      header?: never
      path: ProjectMembersControllerGetProjecMembersPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectMembersResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectAdvisorNotificationsController_listNotificationExceptions: {
    parameters: {
      query?: never
      header?: never
      path: ProjectAdvisorNotificationsControllerListNotificationExceptionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListNotificationExceptionsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectAdvisorNotificationsController_createNotificationExceptions: {
    parameters: {
      query?: never
      header?: never
      path: ProjectAdvisorNotificationsControllerCreateNotificationExceptionsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateNotificationExceptionsBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateNotificationExceptionsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectAdvisorNotificationsController_deleteNotificationExceptions: {
    parameters: {
      query: ProjectAdvisorNotificationsControllerDeleteNotificationExceptionsQuery
      header?: never
      path: ProjectAdvisorNotificationsControllerDeleteNotificationExceptionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectAdvisorNotificationsController_updateNotificationExceptions: {
    parameters: {
      query?: never
      header?: never
      path: ProjectAdvisorNotificationsControllerUpdateNotificationExceptionsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateNotificationExceptionBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PauseController_pauseProject: {
    parameters: {
      query?: never
      header?: never
      path: PauseControllerPauseProjectPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PauseController_getProject: {
    parameters: {
      query?: never
      header?: never
      path: PauseControllerGetProjectPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PauseStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectPrivateLinkController_getPrivateLink: {
    parameters: {
      query?: never
      header?: never
      path: ProjectPrivateLinkControllerGetPrivateLinkPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetPrivateLinkResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectPrivateLinkController_addAwsAccountToPrivateLink: {
    parameters: {
      query?: never
      header?: never
      path: ProjectPrivateLinkControllerAddAwsAccountToPrivateLinkPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': AddAwsAccountToPrivateLinkBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectPrivateLinkController_removeAwsAccountFromPrivateLink: {
    parameters: {
      query?: never
      header?: never
      path: ProjectPrivateLinkControllerRemoveAwsAccountFromPrivateLinkPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectPrivateLinkController_removeAwsAccountFromPrivateLinkForDatabase: {
    parameters: {
      query?: never
      header?: never
      path: ProjectPrivateLinkControllerRemoveAwsAccountFromPrivateLinkForDatabasePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v0-promote-a-read-replica': {
    parameters: {
      query?: never
      header?: never
      path: V0PromoteAReadReplicaPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': PromoteReadReplicaBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ResizeController_resizeDatabase: {
    parameters: {
      query?: never
      header?: never
      path: ResizeControllerResizeDatabasePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ResizeBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  RestartController_restartProject: {
    parameters: {
      query?: never
      header?: never
      path: RestartControllerRestartProjectPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': RestartProjectBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  RestartServicesController_restartServices: {
    parameters: {
      query?: never
      header?: never
      path: RestartServicesControllerRestartServicesPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': RestartServicesBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UnpauseController_unpauseProject: {
    parameters: {
      query?: never
      header?: never
      path: UnpauseControllerUnpauseProjectPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UnpauseProjectBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UnpauseProjectResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UnpauseController_getAvailableImageVersions: {
    parameters: {
      query?: never
      header?: never
      path: UnpauseControllerGetAvailableImageVersionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UnpauseProjectAvailableVersionsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectRunLintsController_runProjectLints: {
    parameters: {
      query?: never
      header?: never
      path: ProjectRunLintsControllerRunProjectLintsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetProjectLintsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectServiceVersionsController_getServiceVersions: {
    parameters: {
      query?: never
      header?: never
      path: ProjectServiceVersionsControllerGetServiceVersionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ServiceVersions_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SettingsController_getProjectSettings: {
    parameters: {
      query?: never
      header?: never
      path: SettingsControllerGetProjectSettingsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectSettingsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SensitivityController_updateProjectSensitivity: {
    parameters: {
      query?: never
      header?: never
      path: SensitivityControllerUpdateProjectSensitivityPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': MarkSensitiveBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectSensitivityResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectStatusController_getStatus: {
    parameters: {
      query?: never
      header?: never
      path: ProjectStatusControllerGetStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectTransferController_transferProject: {
    parameters: {
      query?: never
      header?: never
      path: ProjectTransferControllerTransferProjectPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': TransferProjectBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectTransferController_previewTransfer: {
    parameters: {
      query?: never
      header?: never
      path: ProjectTransferControllerPreviewTransferPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': TransferProjectBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PreviewProjectTransferResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ProjectWakeController_wakeUpProject: {
    parameters: {
      query?: never
      header?: never
      path: ProjectWakeControllerWakeUpProjectPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectWakeResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelineRegionsController_getRegions: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PipelineRegionsResponse_Output
        }
      }
    }
  }
  V2SourcesController_getPublications: {
    parameters: {
      query?: V2SourcesControllerGetPublicationsQuery
      header?: never
      path: V2SourcesControllerGetPublicationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ReadPublicationsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  V2SourcesController_getPublication: {
    parameters: {
      query?: V2SourcesControllerGetPublicationQuery
      header?: never
      path: V2SourcesControllerGetPublicationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PublicationDetailsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  V2SourcesController_putPublication: {
    parameters: {
      query?: V2SourcesControllerPutPublicationQuery
      header?: never
      path: V2SourcesControllerPutPublicationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': PutPublicationBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PublicationDetailsResponse_Output
        }
      }
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PublicationDetailsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  V2SourcesController_deletePublication: {
    parameters: {
      query?: V2SourcesControllerDeletePublicationQuery
      header?: never
      path: V2SourcesControllerDeletePublicationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  V2SourcesController_getTables: {
    parameters: {
      query?: V2SourcesControllerGetTablesQuery
      header?: never
      path: V2SourcesControllerGetTablesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ReadTablesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  V2SourcesController_getTableColumns: {
    parameters: {
      query?: V2SourcesControllerGetTableColumnsQuery
      header?: never
      path: V2SourcesControllerGetTableColumnsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ReadColumnsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DestinationsController_getDestinations: {
    parameters: {
      query?: DestinationsControllerGetDestinationsQuery
      header?: never
      path: DestinationsControllerGetDestinationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DestinationsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DestinationsController_createDestination: {
    parameters: {
      query?: DestinationsControllerCreateDestinationQuery
      header?: never
      path: DestinationsControllerCreateDestinationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateDestinationBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateDestinationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DestinationsPipelinesController_createDestinationPipeline: {
    parameters: {
      query?: DestinationsPipelinesControllerCreateDestinationPipelineQuery
      header?: never
      path: DestinationsPipelinesControllerCreateDestinationPipelinePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateReplicationDestinationPipelineBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateDestinationPipelineResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DestinationsPipelinesController_updateDestinationPipeline: {
    parameters: {
      query?: DestinationsPipelinesControllerUpdateDestinationPipelineQuery
      header?: never
      path: DestinationsPipelinesControllerUpdateDestinationPipelinePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateReplicationDestinationPipelineBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DestinationsPipelinesController_deleteDestinationPipeline: {
    parameters: {
      query?: DestinationsPipelinesControllerDeleteDestinationPipelineQuery
      header?: never
      path: DestinationsPipelinesControllerDeleteDestinationPipelinePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DeleteDestinationPipelineResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      423: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DestinationsController_validateDestination: {
    parameters: {
      query?: DestinationsControllerValidateDestinationQuery
      header?: never
      path: DestinationsControllerValidateDestinationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ValidateDestinationBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ValidateDestinationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DestinationsController_getDestination: {
    parameters: {
      query?: DestinationsControllerGetDestinationQuery
      header?: never
      path: DestinationsControllerGetDestinationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DestinationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DestinationsController_updateDestination: {
    parameters: {
      query?: DestinationsControllerUpdateDestinationQuery
      header?: never
      path: DestinationsControllerUpdateDestinationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateDestinationBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  DestinationsController_deleteDestination: {
    parameters: {
      query?: DestinationsControllerDeleteDestinationQuery
      header?: never
      path: DestinationsControllerDeleteDestinationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_getPipelines: {
    parameters: {
      query?: PipelinesControllerGetPipelinesQuery
      header?: never
      path: PipelinesControllerGetPipelinesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PipelinesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_createPipeline: {
    parameters: {
      query?: PipelinesControllerCreatePipelineQuery
      header?: never
      path: PipelinesControllerCreatePipelinePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreatePipelineBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreatePipelineResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_validatePipeline: {
    parameters: {
      query?: PipelinesControllerValidatePipelineQuery
      header?: never
      path: PipelinesControllerValidatePipelinePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ValidatePipelineBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ValidatePipelineResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_getPipeline: {
    parameters: {
      query?: PipelinesControllerGetPipelineQuery
      header?: never
      path: PipelinesControllerGetPipelinePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PipelineResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_updatePipeline: {
    parameters: {
      query?: PipelinesControllerUpdatePipelineQuery
      header?: never
      path: PipelinesControllerUpdatePipelinePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePipelineBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_deletePipeline: {
    parameters: {
      query?: PipelinesControllerDeletePipelineQuery
      header?: never
      path: PipelinesControllerDeletePipelinePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      423: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_getPipelineReplicationStatus: {
    parameters: {
      query?: PipelinesControllerGetPipelineReplicationStatusQuery
      header?: never
      path: PipelinesControllerGetPipelineReplicationStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PipelineReplicationStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_restartPipeline: {
    parameters: {
      query?: PipelinesControllerRestartPipelineQuery
      header?: never
      path: PipelinesControllerRestartPipelinePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_rollbackTables: {
    parameters: {
      query?: PipelinesControllerRollbackTablesQuery
      header?: never
      path: PipelinesControllerRollbackTablesPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': RollbackTablesBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': RollbackTablesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_startPipeline: {
    parameters: {
      query?: PipelinesControllerStartPipelineQuery
      header?: never
      path: PipelinesControllerStartPipelinePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_getPipelineStatus: {
    parameters: {
      query?: PipelinesControllerGetPipelineStatusQuery
      header?: never
      path: PipelinesControllerGetPipelineStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PipelineStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_stopPipeline: {
    parameters: {
      query?: PipelinesControllerStopPipelineQuery
      header?: never
      path: PipelinesControllerStopPipelinePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_getPipelineVersion: {
    parameters: {
      query?: PipelinesControllerGetPipelineVersionQuery
      header?: never
      path: PipelinesControllerGetPipelineVersionPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PipelineVersionResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  PipelinesController_updatePipelineVersion: {
    parameters: {
      query?: PipelinesControllerUpdatePipelineVersionQuery
      header?: never
      path: PipelinesControllerUpdatePipelineVersionPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePipelineVersionBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SourcesController_getSources: {
    parameters: {
      query?: SourcesControllerGetSourcesQuery
      header?: never
      path: SourcesControllerGetSourcesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SourcesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SourcesController_createSource: {
    parameters: {
      query?: SourcesControllerCreateSourceQuery
      header?: never
      path: SourcesControllerCreateSourcePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateSourceResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SourcesController_getPublications: {
    parameters: {
      query?: SourcesControllerGetPublicationsQuery
      header?: never
      path: SourcesControllerGetPublicationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PublicationsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SourcesController_createPublication: {
    parameters: {
      query?: SourcesControllerCreatePublicationQuery
      header?: never
      path: SourcesControllerCreatePublicationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreatePublicationBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SourcesController_updatePublication: {
    parameters: {
      query?: never
      header?: never
      path: SourcesControllerUpdatePublicationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePublicationBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SourcesController_deletePublication: {
    parameters: {
      query?: SourcesControllerDeletePublicationQuery
      header?: never
      path: SourcesControllerDeletePublicationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SourcesController_getCostEstimate: {
    parameters: {
      query?: never
      header?: never
      path: SourcesControllerGetCostEstimatePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CostEstimateResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SourcesController_getTables: {
    parameters: {
      query?: SourcesControllerGetTablesQuery
      header?: never
      path: SourcesControllerGetTablesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': TablesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TenantsController_deleteTenant: {
    parameters: {
      query?: TenantsControllerDeleteTenantQuery
      header?: never
      path: TenantsControllerDeleteTenantPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      423: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TenantsSourcesController_createTenantSource: {
    parameters: {
      query?: TenantsSourcesControllerCreateTenantSourceQuery
      header?: never
      path: TenantsSourcesControllerCreateTenantSourcePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateTenantSourceResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  ResetPasswordController_resetPassword: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ResetPasswordBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  SignUpController_signUp: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': SignUpBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageAnalyticsBucketsController_getBuckets: {
    parameters: {
      query?: StorageAnalyticsBucketsControllerGetBucketsQuery
      header?: never
      path: StorageAnalyticsBucketsControllerGetBucketsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageAnalyticsBucketsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageAnalyticsBucketsController_createBucket: {
    parameters: {
      query?: never
      header?: never
      path: StorageAnalyticsBucketsControllerCreateBucketPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateStorageAnalyticsBucketBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageAnalyticsBucketResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageAnalyticsBucketIdController_deleteBucket: {
    parameters: {
      query?: never
      header?: never
      path: StorageAnalyticsBucketIdControllerDeleteBucketPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageAnalyticsBucketDeleteResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageAnalyticsBucketNamespacesController_getNamespaces: {
    parameters: {
      query?: never
      header?: never
      path: StorageAnalyticsBucketNamespacesControllerGetNamespacesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NamespacesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageAnalyticsBucketNamespacesController_createNamespace: {
    parameters: {
      query?: never
      header?: never
      path: StorageAnalyticsBucketNamespacesControllerCreateNamespacePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateNamespaceBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageAnalyticsBucketNamespaceController_deleteNamespace: {
    parameters: {
      query?: never
      header?: never
      path: StorageAnalyticsBucketNamespaceControllerDeleteNamespacePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageAnalyticsBucketNamespaceTablesController_getTables: {
    parameters: {
      query?: never
      header?: never
      path: StorageAnalyticsBucketNamespaceTablesControllerGetTablesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageAnalyticsBucketNamespaceTablesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageAnalyticsBucketNamespaceTablesController_createTable: {
    parameters: {
      query?: never
      header?: never
      path: StorageAnalyticsBucketNamespaceTablesControllerCreateTablePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateNamespaceTableBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NamespaceTableResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageAnalyticsBucketNamespaceTableController_dropTable: {
    parameters: {
      query?: StorageAnalyticsBucketNamespaceTableControllerDropTableQuery
      header?: never
      path: StorageAnalyticsBucketNamespaceTableControllerDropTablePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageArchiveController_getArchive: {
    parameters: {
      query?: never
      header?: never
      path: StorageArchiveControllerGetArchivePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetArchiveResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageArchiveController_createArchive: {
    parameters: {
      query?: never
      header?: never
      path: StorageArchiveControllerCreateArchivePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageBucketsController_getBuckets: {
    parameters: {
      query?: StorageBucketsControllerGetBucketsQuery
      header?: never
      path: StorageBucketsControllerGetBucketsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageBucketsControllerGetBuckets200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageBucketsController_createBucket: {
    parameters: {
      query?: never
      header?: never
      path: StorageBucketsControllerCreateBucketPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateStorageBucketBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageBucketIdController_getBucket: {
    parameters: {
      query?: never
      header?: never
      path: StorageBucketIdControllerGetBucketPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageBucketResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageBucketIdController_deleteBucket: {
    parameters: {
      query?: never
      header?: never
      path: StorageBucketIdControllerDeleteBucketPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageBucketIdController_updateBucket: {
    parameters: {
      query?: never
      header?: never
      path: StorageBucketIdControllerUpdateBucketPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateStorageBucketBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageBucketIdController_emptyBucket: {
    parameters: {
      query?: never
      header?: never
      path: StorageBucketIdControllerEmptyBucketPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageBucketLifecycleController_getBucketLifecycle: {
    parameters: {
      query?: never
      header?: never
      path: StorageBucketLifecycleControllerGetBucketLifecyclePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BucketLifecycleResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageBucketLifecycleController_updateBucketLifecycle: {
    parameters: {
      query?: never
      header?: never
      path: StorageBucketLifecycleControllerUpdateBucketLifecyclePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateBucketLifecycleBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BucketLifecycleResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageBucketLifecycleController_deleteBucketLifecycle: {
    parameters: {
      query?: never
      header?: never
      path: StorageBucketLifecycleControllerDeleteBucketLifecyclePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageObjectsController_deleteObjects: {
    parameters: {
      query?: never
      header?: never
      path: StorageObjectsControllerDeleteObjectsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': DeleteObjectsBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageObjectsController_copyObject: {
    parameters: {
      query?: never
      header?: never
      path: StorageObjectsControllerCopyObjectPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CopyObjectBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CopyObjectResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageObjectsController_getObjects: {
    parameters: {
      query?: never
      header?: never
      path: StorageObjectsControllerGetObjectsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': GetObjectsBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageObjectsControllerGetObjects201ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageObjectsController_getObjectsV2: {
    parameters: {
      query?: never
      header?: never
      path: StorageObjectsControllerGetObjectsV2Path
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': GetObjectsV2Body
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageListResponseV2_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageObjectsController_moveObject: {
    parameters: {
      query?: never
      header?: never
      path: StorageObjectsControllerMoveObjectPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': MoveObjectBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageObjectsController_createPublicUrl: {
    parameters: {
      query?: never
      header?: never
      path: StorageObjectsControllerCreatePublicUrlPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': GetPublicUrlBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PublicUrlResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageObjectsController_createSignedUrl: {
    parameters: {
      query?: never
      header?: never
      path: StorageObjectsControllerCreateSignedUrlPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': GetSignedUrlBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SignedUrlResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageObjectsController_createSignedUrls: {
    parameters: {
      query?: never
      header?: never
      path: StorageObjectsControllerCreateSignedUrlsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': GetSignedUrlsBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageObjectsControllerCreateSignedUrls201ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageCdnController_purgeBucketCache: {
    parameters: {
      query?: never
      header?: never
      path: StorageCdnControllerPurgeBucketCachePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': PurgeBucketCacheBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageCdnController_purgeObjectCache: {
    parameters: {
      query?: never
      header?: never
      path: StorageCdnControllerPurgeObjectCachePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': PurgeObjectCacheBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageS3CredentialsController_getAllCredentials: {
    parameters: {
      query?: never
      header?: never
      path: StorageS3CredentialsControllerGetAllCredentialsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetStorageCredentialsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageS3CredentialsController_createCredential: {
    parameters: {
      query?: never
      header?: never
      path: StorageS3CredentialsControllerCreateCredentialPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateStorageCredentialBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateStorageCredentialResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageS3CredentialsController_deleteCredential: {
    parameters: {
      query?: never
      header?: never
      path: StorageS3CredentialsControllerDeleteCredentialPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageJwksController_listJwks: {
    parameters: {
      query?: never
      header?: never
      path: StorageJwksControllerListJwksPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListJwksResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageJwksController_createStandbyJwk: {
    parameters: {
      query?: never
      header?: never
      path: StorageJwksControllerCreateStandbyJwkPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateStandbyJwkBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateStandbyJwkResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageJwksController_swapStandbyJwk: {
    parameters: {
      query?: never
      header?: never
      path: StorageJwksControllerSwapStandbyJwkPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageJwksController_toggleJwk: {
    parameters: {
      query?: never
      header?: never
      path: StorageJwksControllerToggleJwkPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ToggleJwkBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ToggleJwkResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageJwksController_deleteJwk: {
    parameters: {
      query?: never
      header?: never
      path: StorageJwksControllerDeleteJwkPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageVectorBucketsController_getBuckets: {
    parameters: {
      query?: StorageVectorBucketsControllerGetBucketsQuery
      header?: never
      path: StorageVectorBucketsControllerGetBucketsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageVectorBucketsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageVectorBucketsController_createBucket: {
    parameters: {
      query?: never
      header?: never
      path: StorageVectorBucketsControllerCreateBucketPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateStorageVectorBucketBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageVectorBucketIdController_getBucket: {
    parameters: {
      query?: never
      header?: never
      path: StorageVectorBucketIdControllerGetBucketPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageVectorBucketResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageVectorBucketIdController_deleteBucket: {
    parameters: {
      query?: never
      header?: never
      path: StorageVectorBucketIdControllerDeleteBucketPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageVectorBucketIdIndexesController_getBucketIndexes: {
    parameters: {
      query?: never
      header?: never
      path: StorageVectorBucketIdIndexesControllerGetBucketIndexesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageVectorBucketListIndexesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageVectorBucketIdIndexesController_createBucketIndex: {
    parameters: {
      query?: never
      header?: never
      path: StorageVectorBucketIdIndexesControllerCreateBucketIndexPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateBucketIndexBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StorageVectorBucketIdIndexesController_deleteBucketIndex: {
    parameters: {
      query?: never
      header?: never
      path: StorageVectorBucketIdIndexesControllerDeleteBucketIndexPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StripeAtlasPerkApplicationController_fetchAtlasApplication: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': PerkApplicationLookupBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PerkApplicationDataResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  StripeAtlasPerkApplicationController_completeStripeAtlasFlow: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': StripeAtlasCompleteApplicationRequestBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  InvoicesController_getOverdueInvoices: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': InvoicesControllerGetOverdueInvoices200ApplicationJson
        }
      }
    }
  }
  AccountRequestsController_getAccountRequest: {
    parameters: {
      query?: never
      header?: never
      path: AccountRequestsControllerGetAccountRequestPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AccountRequestDetailsDto_Output
        }
      }
    }
  }
  AccountRequestsController_confirmAccountRequest: {
    parameters: {
      query?: never
      header?: never
      path: AccountRequestsControllerConfirmAccountRequestPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ConfirmResponseDto_Output
        }
      }
    }
  }
  SetupIntentController_setUpPaymentMethod: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': SetupIntentRequest
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SetupIntentResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  CsatController_submit: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CsatBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CsatResponse_Output
        }
      }
    }
  }
  VerifyEmailController_verifyEmail: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': VerifyEmailBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': VerifyEmailResponse_Output
        }
      }
    }
  }
  TelemetryEventController_sendServerEventV2: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': TelemetryEventBodyV2
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TelemetryFeatureFlagsController_callFeatureFlag: {
    parameters: {
      query?: TelemetryFeatureFlagsControllerCallFeatureFlagQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': TelemetryCallFeatureFlagsResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TelemetryFeatureFlagsController_trackFeatureFlag: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': TelemetryFeatureFlagBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TelemetryGroupsController_groupIdentify: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': TelemetryGroupsIdentityBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TelemetryGroupsController_groupReset: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': TelemetryGroupsResetBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TelemetryIdentifyController_identifyV2: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': TelemetryIdentifyBodyV2
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TelemetryResetController_reset: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  TelemetryStreamController_streamEvents: {
    parameters: {
      query?: TelemetryStreamControllerStreamEventsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  UpdateEmailController_updateEmail: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateEmailBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  VercelRedirectController_getRedirectUrl: {
    parameters: {
      query?: never
      header?: never
      path: VercelRedirectControllerGetRedirectUrlPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': VercelRedirectResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WarehouseController_deleteWarehouse: {
    parameters: {
      query?: WarehouseControllerDeleteWarehouseQuery
      header?: never
      path: WarehouseControllerDeleteWarehousePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': WarehouseDeleteResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      423: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WarehouseController_getCatalog: {
    parameters: {
      query?: never
      header?: never
      path: WarehouseControllerGetCatalogPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': WarehouseCatalogResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WarehouseController_updateCatalog: {
    parameters: {
      query?: never
      header?: never
      path: WarehouseControllerUpdateCatalogPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateWarehouseCatalogBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': WarehouseCatalogResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WarehouseMetricsController_getMetrics: {
    parameters: {
      query: WarehouseMetricsControllerGetMetricsQuery
      header?: never
      path: WarehouseMetricsControllerGetMetricsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': WarehouseMetricsResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WarehouseController_resync: {
    parameters: {
      query?: never
      header?: never
      path: WarehouseControllerResyncPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': WarehouseRepairResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WarehouseController_setup: {
    parameters: {
      query?: never
      header?: never
      path: WarehouseControllerSetupPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': WarehouseSetupBody
      }
    }
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': WarehouseSetupResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WarehouseController_getSetupStatus: {
    parameters: {
      query?: never
      header?: never
      path: WarehouseControllerGetSetupStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': WarehouseSetupStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WarehouseController_getTables: {
    parameters: {
      query?: never
      header?: never
      path: WarehouseControllerGetTablesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': WarehouseTablesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WarehouseController_detachTable: {
    parameters: {
      query?: never
      header?: never
      path: WarehouseControllerDetachTablePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WorkflowRunController_listWorkflowRuns: {
    parameters: {
      query?: WorkflowRunControllerListWorkflowRunsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': WorkflowRunControllerListWorkflowRuns200ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  WorkflowRunController_getWorkflowRunLogs: {
    parameters: {
      query?: never
      header?: never
      path: WorkflowRunControllerGetWorkflowRunLogsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'text/plain': WorkflowRunControllerGetWorkflowRunLogs200TextPlain
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
}
