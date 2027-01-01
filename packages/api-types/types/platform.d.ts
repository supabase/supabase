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
  readonly tax_ids: globalThis.ReadonlyArray<{
    readonly country: string
    readonly type: string
    readonly value: string
  }>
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
  readonly tax_ids?: globalThis.ReadonlyArray<{
    readonly type: string
    readonly value: string
    readonly country: string
  }>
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
  readonly tax_ids: globalThis.ReadonlyArray<{
    readonly country: string
    readonly type: string
    readonly value: string
  }>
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
  readonly tax_ids?: globalThis.ReadonlyArray<{
    readonly type: string
    readonly value: string
    readonly country: string
  }>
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
  readonly tax_ids?: globalThis.ReadonlyArray<{
    readonly type: string
    readonly value: string
    readonly country: string
  }>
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
  readonly tax_ids?: globalThis.ReadonlyArray<{
    readonly type: string
    readonly value: string
    readonly country: string
  }>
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
  readonly address?: {
    readonly city?: string | null
    readonly country: string
    readonly line1: string
    readonly line2?: string | null
    readonly postal_code?: string | null
    readonly state?: string | null
  }
  readonly tax_id?: { readonly type: string; readonly value: string; readonly country: string }
  readonly tax_ids?: globalThis.ReadonlyArray<{
    readonly type: string
    readonly value: string
    readonly country: string
  }>
  readonly payment_method_id: string
  readonly hcaptcha_token?: string
  readonly billing_name?: string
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
  readonly tax_ids?: globalThis.ReadonlyArray<{
    readonly type: string
    readonly value: string
    readonly country: string
  }>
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

export type CreateProvisioningRequestBody = {
  readonly operation: 'create_project' | 'resize_compute' | 'resize_disk'
  readonly reason: string
}

export type CreateProvisioningRequestResponse_Output = {
  readonly id: string
  readonly created_at: string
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

export type ProvisioningRequestsControllerCreateRequestPath = { readonly slug: string }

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
  readonly '/platform/auth/{ref}/config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['GoTrueConfigController_getGoTrueConfig']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['GoTrueConfigController_updateGoTrueConfig']
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/config/hooks': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['GoTrueConfigController_updateGoTrueConfigHooks']
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/invite': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['AuthInviteController_sendInvite']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/magiclink': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['MagicLinkController_sendMagicLink']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/otp': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OtpController_sendOtp']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/recover': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['RecoverController_sendRecover']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/templates/{template}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['TemplateController_getTemplate']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/templates/{template}/reset': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['TemplateController_resetTemplate']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/users': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['UsersController_createUser']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/users/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['UsersController_deleteUserById']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['UsersController_updateUserById']
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/users/{id}/factors': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['FactorsController_deleteFactors']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/auth/{ref}/validate/spam': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ValidateController_validateSpam']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/cli/login': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['CliLoginController_createCliLoginSession']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/cli/login/{session_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['CliLoginController_getCliLoginSession']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/cloud-marketplace/buyers/{buyer_id}/contract-linking-eligibility': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ClazarController_checkContractLinkingEligibility']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/cloud-marketplace/buyers/{buyer_id}/onboarding-info': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ClazarController_getCloudMarketplaceOnboardingInfo']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/backups': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['BackupsController_getBackups']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/backups/download': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['BackupsController_downloadBackup']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/backups/downloadable-backups': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['BackupsController_getDownloadableBackups']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/backups/enable-physical-backups': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['BackupsController_enablePhysicalBackup']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/backups/pitr': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['BackupsController_restorePointInTimeBackup']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/backups/restore': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['BackupsController_restoreBackup']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/backups/restore-physical': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['BackupsController_restorePhysicalBackup']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/clone': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['CloneController_getValidBackups']
    readonly put?: never
    readonly post: operations['CloneController_cloneCurrentProject']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/clone/status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['CloneController_cloneProjectStatus']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/db-integrity/operations/{op}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['DatabaseDbIntegrityController_status']
    readonly put?: never
    readonly post: operations['DatabaseDbIntegrityController_submit']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/database/{ref}/hook-enable': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['HooksController_enableHooks']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/feedback/conversations/escalation': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ConversationSyncController_escalateConversation']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/feedback/conversations/messages': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ConversationSyncController_syncConversationMessages']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/feedback/conversations/resolve': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ConversationSyncController_resolveConversation']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/feedback/conversations/{conversation_id}/custom-fields': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['LinkConversationController_updateConversationCustomFields']
    readonly trace?: never
  }
  readonly '/platform/feedback/downgrade': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['SendFeedbackController_sendExitSurvey']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/feedback/send': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['SendFeedbackController_sendFeedback']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/feedback/upgrade': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['SendFeedbackController_sendUpgradeSurvey']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/hipaa/agreements/{id}/accept': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['DelegatedHipaaAgreementController_acceptAgreement']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/hipaa/agreements/{id}/preview': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['DelegatedHipaaAgreementController_previewAgreement']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['IntegrationsController_getUserInstallations']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/github/authorization': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['GitHubAuthorizationsController_getGitHubAuthorization']
    readonly put?: never
    readonly post: operations['GitHubAuthorizationsController_createGitHubAuthorization']
    readonly delete: operations['GitHubAuthorizationsController_removeGitHubAuthorization']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/github/connections': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['GitHubConnectionsController_listOrganizationGitHubConnections']
    readonly put?: never
    readonly post: operations['GitHubConnectionsController_createGitHubConnection']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/github/connections/{connection_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['GitHubConnectionsController_deleteGitHubConnection']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['GitHubConnectionsController_updateGitHubConnection']
    readonly trace?: never
  }
  readonly '/platform/integrations/github/connections/{connection_id}/config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['GitHubConnectionsController_getGitHubConnectionConfig']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/github/repositories': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['GitHubRepositoriesController_listRepositories']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/github/repositories/{repository_id}/branches': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['GitHubRepositoriesController_listRepositoryBranches']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/github/repositories/{repository_id}/branches/{branch_name}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    /** @deprecated */
    readonly get: operations['GitHubRepositoriesController_getRepository']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/partners/{ref}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PartnerIntegrationsController_listIntegrations']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/partners/{ref}/{listing_slug}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PartnerIntegrationsController_getIntegration']
    readonly put?: never
    readonly post: operations['PartnerIntegrationsController_createIntegration']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/private-link/{slug}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PrivateLinkController_getPrivateLinkConfig']
    readonly put: operations['PrivateLinkController_updatePrivateLinkConfig']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/vercel': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['VercelIntegrationController_createVercelIntegration']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/vercel/connections': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['VercelConnectionsController_createVercelConnection']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/vercel/connections/project/{ref}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['VercelConnectionsController_getProjectVercelConnections']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/vercel/connections/{connection_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['VercelConnectionsController_deleteVercelConnection']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['VercelConnectionsController_updateVercelConnection']
    readonly trace?: never
  }
  readonly '/platform/integrations/vercel/connections/{connection_id}/enable-jit-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['VercelConnectionsController_enableVercelConnectionJitAccess']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/vercel/connections/{connection_id}/sync-envs': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['VercelConnectionsController_syncVercelConnectionEnvironments']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/vercel/projects/{organization_integration_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['VercelProjectController_getVercelProjects']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/integrations/{slug}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['IntegrationsController_getUserInstallationForOrg']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/mcp-tools-permissions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['get-mcp-tools-permissions']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/notifications': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['NotificationsController_getNotifications']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['NotificationsController_updateNotificationsV2']
    readonly trace?: never
  }
  readonly '/platform/notifications/archive-all': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['NotificationsController_archiveAllNotifications']
    readonly trace?: never
  }
  readonly '/platform/notifications/summary': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['NotificationsController_getNotificationsSummary']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/oauth/apps/register': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['PlatformOAuthAppsController_dynamicRegister']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/oauth/authorizations/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OAuthAuthorizationsController_getAuthorizationRequest']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrganizationsController_getOrganizations']
    readonly put?: never
    readonly post: operations['OrganizationsController_createOrganizationWithTier']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/cloud-marketplace': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OrganizationsController_createAwsBilledOrganization']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/confirm-subscription': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OrganizationsController_confirmSubscription']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/onboarding-survey': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OrganizationsController_handleOnboardingSurvey']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/preview-creation': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OrganizationsController_previewOrganizationCreation']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrganizationSlugController_getOrganization']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['OrganizationSlugController_deleteOrganization']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['OrganizationSlugController_updateOrganization']
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/analytics/audit-log-drains': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['AuditLogDrainController_listAuditLogDrains']
    readonly put?: never
    readonly post: operations['AuditLogDrainController_createAuditLogDrain']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/analytics/audit-log-drains/{token}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['AuditLogDrainController_updateAuditLogDrain']
    readonly post?: never
    readonly delete: operations['AuditLogDrainController_deleteAuditLogDrain']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['AuditLogDrainController_patchAuditLogDrain']
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/analytics/audit-log-drains/{token}/test': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['AuditLogDrainController_testAuditLogDrain']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/apps': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PlatformAppsController_listPlatformApps']
    readonly put?: never
    readonly post: operations['PlatformAppsController_createPlatformApp']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/apps/installations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PlatformAppInstallationsController_listPlatformAppInstallations']
    readonly put?: never
    readonly post: operations['PlatformAppInstallationsController_installPlatformApp']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/apps/installations/{installation_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PlatformAppInstallationsController_getPlatformAppInstallation']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['PlatformAppInstallationsController_uninstallPlatformInstallation']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['PlatformAppInstallationsController_updatePlatformAppInstallation']
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/apps/{app_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PlatformAppsController_getPlatformApp']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['PlatformAppsController_deletePlatformApp']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['PlatformAppsController_updatePlatformApp']
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/apps/{app_id}/signing-keys': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PlatformAppSigningKeysController_listPlatformAppSigningKeys']
    readonly put?: never
    readonly post: operations['PlatformAppSigningKeysController_createPlatformAppSigningKey']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/apps/{app_id}/signing-keys/{key_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['PlatformAppSigningKeysController_deletePlatformAppSigningKey']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/audit': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgAuditLogsController_getAuditLogs']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/available-versions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OrganizationSlugController_getAvailableImageVersions']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/credits/balance': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgCreditsController_getBalance']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/credits/burndown': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgCreditsController_getBurndown']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/credits/preview': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OrgCreditsController_previewTopUp']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/credits/redeem': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OrgCreditsController_redeemCode']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/credits/top-up': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OrgCreditsController_createTopUp']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/invoices': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgInvoicesController_getInvoices']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head: operations['OrgInvoicesController_countInvoices']
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/invoices/upcoming': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgInvoicesController_getUpcomingInvoice']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/invoices/{invoice_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgInvoicesController_getInvoice']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/invoices/{invoice_id}/payment-link': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgInvoicesController_getInvoicePaymentLink']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/invoices/{invoice_id}/receipt': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgInvoicesController_getInvoiceReceipt']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/plans': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgPlansController_getAvailablePlans']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/subscription': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['SubscriptionController_getSubscription']
    readonly put: operations['SubscriptionController_updateSubscription']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/subscription/confirm': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['SubscriptionController_confirmSubscriptionChange']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/subscription/preview': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['SubscriptionController_previewSubscriptionChange']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/billing/upgrade-request': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['UpgradeRequestController_requestUpgrade']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/cloud-marketplace/link': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['ClazarController_link']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/cloud-marketplace/redirect': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ClazarController_getRedirectUrl']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/customer': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['CustomerController_getCustomer']
    readonly put: operations['CustomerController_updateCustomer']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/documents/iso27001-certificate': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgDocumentsController_getIso27001CertificateUrl']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/documents/soc2-type-2-report': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgDocumentsController_getSoc2Type2ReportUrl']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/documents/standard-security-questionnaire': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgDocumentsController_getStandardSecurityQuestionnaireUrl']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/entitlements': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrganizationEntitlementsController_getEntitlements']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/hipaa': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['HipaaController_getStatus']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/hipaa/agreements/accept': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['HipaaController_acceptAgreement']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/hipaa/agreements/delegate': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['HipaaController_delegateAgreement']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/hipaa/agreements/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['HipaaController_updateAgreement']
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/hipaa/agreements/{id}/cancel': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['HipaaController_cancelAgreement']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/hipaa/agreements/{id}/resend': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['HipaaController_resendAgreement']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/hipaa/disable': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['HipaaController_disable']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/hipaa/projects': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['HipaaController_getProjects']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/members': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['MembersController_getMembers']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/members/invitations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['InvitationsController_getAllInvitations']
    readonly put?: never
    readonly post: operations['InvitationsController_createInvitation']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/members/invitations/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['InvitationsController_deleteInvitation']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/members/invitations/{token}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['InvitationsController_getInvitationByToken']
    readonly put?: never
    readonly post: operations['InvitationsController_acceptInvitationByToken']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/members/mfa/enforcement': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['MfaController_getMFAState']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['MfaController_updateMFAState']
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/members/reached-free-project-limit': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ReachedFreeProjectLimitController_getMembersWhoReachedFreeProjectLimit']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/members/{gotrue_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['MembersController_deleteMember']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['MembersController_assignMemberRoleV2_2']
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/members/{gotrue_id}/roles/{role_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['MembersController_UpdateMemberRole']
    readonly post?: never
    readonly delete: operations['MembersController_deleteMemberRole']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/approvals': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OAuthApprovalsController_listApprovals']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/approvals/{app_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['OAuthApprovalsController_revokeOAuthAppApproval']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/approvals/{app_id}/grants': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OAuthApprovalsController_listGrants']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/apps': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OAuthAppsController_listOAuthApps']
    readonly put?: never
    readonly post: operations['OAuthAppsController_createOAuthApp']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/apps/{app_id}/client-secrets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OAuthAppClientSecretsController_listClientSecrets']
    readonly put?: never
    readonly post: operations['OAuthAppClientSecretsController_createClientSecret']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/apps/{app_id}/client-secrets/{secret_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['OAuthAppClientSecretsController_removeClientSecret']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/apps/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['OAuthAppsController_updateOAuthApp']
    readonly post?: never
    readonly delete: operations['OAuthAppsController_removeOAuthApp']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/apps/{id}/revoke': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OAuthAppsController_revokeAuthorizedOAuthApp']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/authorizations/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['OrganizationOAuthAuthorizationsController_approveAuthorizationRequest']
    readonly delete: operations['OrganizationOAuthAuthorizationsController_declineAuthorizationRequest']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/authorizations/{id}/preflight': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrganizationOAuthAuthorizationsController_preflightAuthorizationRequest']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/oauth/authorizations/{id}/projects/{ref}/database-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrganizationOAuthAuthorizationsController_getAuthorizationDatabaseAccess']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/payments': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PaymentsController_getPaymentMethods']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['PaymentsController_detachPaymentMethod']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/payments/default': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['PaymentsController_markPaymentMethodAsDefault']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/payments/setup-intent': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['SetupIntentOrgController_setUpPaymentMethod']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/projects': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrganizationProjectsController_getOrganizationProjects']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/provisioning-limits/requests': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ProvisioningRequestsController_createRequest']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/roles': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrganizationRolesController_getAllRoles']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/sso': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['SSOProvidersController_getSSOProvider']
    readonly put: operations['SSOProvidersController_updateSSOProvider']
    readonly post: operations['SSOProvidersController_createSSOProvider']
    readonly delete: operations['SSOProvidersController_deleteSSOProvider']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/tax-ids': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['TaxIdsController_getTaxId']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/usage': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgUsageController_getOrgUsage']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/organizations/{slug}/usage/daily': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OrgUsageController_getDailyOrgUsage']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/column-privileges': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ColumnPrivilegesController_getColumnPrivileges']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/extensions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ExtensionsController_getExtensions']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/foreign-tables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ForeignTablesController_getForeignTables']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/materialized-views': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['MaterializedViewsController_getMaterializedViews']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/policies': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PoliciesController_getPolicies']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/publications': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PublicationsController_getPublications']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/query': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['QueryController_runQuery']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/tables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['TablesController_getTables']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/triggers': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['TriggersController_getTriggers']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/types': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['TypesController_getTypes']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/pg-meta/{ref}/views': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ViewsController_getViews']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/plans/features': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PlanFeaturesController_getPlanFeatures']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/profile': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProfileController_getProfile']
    readonly put?: never
    readonly post: operations['ProfileController_createProfile']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['ProfileController_updateProfile']
    readonly trace?: never
  }
  readonly '/platform/profile/access-tokens': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['AccessTokensController_getAccessTokens']
    readonly put?: never
    readonly post: operations['AccessTokensController_createAccessToken']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/profile/access-tokens/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['AccessTokensController_getAccessToken']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['AccessTokensController_deleteAccessToken']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/profile/audit': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['UserAuditLogsController_getAuditLogs']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/profile/audit-login': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ProfileController_auditAccountLogin']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/profile/oauth/grants': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['OAuthGrantsController_listGrants']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/profile/oauth/grants/{grant_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['OAuthGrantsController_revokeOAuthGrant']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/profile/permissions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PermissionsController_getPermissions']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/profile/permissions/v2': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['getPermissionsV2']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/profile/scoped-access-tokens': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ScopedAccessTokensController_getAccessTokens']
    readonly put?: never
    readonly post: operations['ScopedAccessTokensController_createAccessToken']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/profile/scoped-access-tokens/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ScopedAccessTokensController_getAccessToken']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['ScopedAccessTokensController_deleteAccessToken']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectsController_getProjects']
    readonly put?: never
    readonly post: operations['ProjectsController_createProject']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects-resource-warnings': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectsResourceWarningsController_getProjectsResourceWarnings']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/available-regions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectsController_getRegions']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectsRefController_getProject']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['ProjectsRefController_deleteProject']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['ProjectsRefController_updateProject']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/api_keys.last_used.otel': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ApiKeysLastUsedController_getApiKeysLastUsed']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/auth.metrics': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['AuthMetricsController_getAuthMetrics']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/functions.combined-stats': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['FunctionsLogsController_getCombinedStats']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/functions.req-stats': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['FunctionsLogsController_getRequestStats']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/functions.resource-usage': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['FunctionsLogsController_getResourceUsage']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/logs': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['LogsController_getProjectLogsViaGetNew']
    readonly put?: never
    readonly post: operations['LogsController_getProjectLogsViaPostNew']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/logs.all': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    /** @deprecated */
    readonly get: operations['LogsController_getProjectLogsViaGet']
    readonly put?: never
    /** @deprecated */
    readonly post: operations['LogsController_getProjectLogsViaPost']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/logs.all.otel': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    /** @deprecated */
    readonly get: operations['LogsController_getProjectLogsOtelViaGet']
    readonly put?: never
    /** @deprecated */
    readonly post: operations['LogsController_getProjectLogsOtelViaPost']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/project.metrics': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectMetricsController_getProjectMetrics']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/project.metrics.otel': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectMetricsOtelController_getProjectMetricsOtel']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/service-health': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['UsageApiController_getProjectServiceHealth']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/usage.api-counts': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['UsageApiController_getApiCounts']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/endpoints/usage.api-requests-count': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['UsageApiController_getApiRequestsCount']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/log-drains': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['LogDrainController_listLogDrains']
    readonly put?: never
    readonly post: operations['LogDrainController_createLogDrain']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/log-drains/{token}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['LogDrainController_updateLogDrain']
    readonly post?: never
    readonly delete: operations['LogDrainController_deleteLogDrain']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['LogDrainController_patchLogDrain']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/log-drains/{token}/test': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['LogDrainController_testLogDrain']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/log-settings': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['LogSettingsController_getLogSettings']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['LogSettingsController_updateLogSettings']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/analytics/metrics': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['scrape-project-metrics']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/api-keys/temporary': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ApiKeysController_createTemporaryApiKey']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/api/graphql': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ProjectsApiController_projectGraphql']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/api/rest': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectsApiController_projectOpenApi']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/billing/addons': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectAddonController_getProjectAddons']
    readonly put?: never
    readonly post: operations['ProjectAddonController_updateAddon']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/billing/addons/{addon_variant}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['ProjectAddonController_removeAddon']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/config/pgbouncer': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PgbouncerConfigController_getPgbouncerConfig']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['PgbouncerConfigController_updatePgbouncerConfig']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/config/pgbouncer/status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PgbouncerConfigController_getPgbouncerStatus']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/config/postgrest': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PostgrestConfigController_getPostgRESTConfig']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['PostgrestConfigController_updatePostgRESTConfig']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/config/realtime': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['RealtimeConfigController_getConfig']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['RealtimeConfigController_updateConfig']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/config/realtime/shutdown': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['RealtimeConfigController_shutdown']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/config/secrets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['SecretsConfigController_updateConfig']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/config/secrets/update-status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['SecretsConfigController_getJwtSecretUpdateStatus']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/config/storage': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageConfigController_getConfig']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['StorageConfigController_updateConfig']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/config/supavisor': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['SupavisorConfigController_getSupavisorConfig']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/content': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ContentController_getContent']
    readonly put: operations['ContentController_updateWholeContent']
    readonly post?: never
    readonly delete: operations['ContentController_deleteContents']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/content/count': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ContentController_getContentCountV2']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/content/folders': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ContentFoldersController_getRootFolder']
    readonly put?: never
    readonly post: operations['ContentFoldersController_createFolder']
    readonly delete: operations['ContentFoldersController_deleteFolder']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/content/folders/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ContentFoldersController_getFolder']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['ContentFoldersController_updateFolder']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/content/item/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ContentController_getContentById']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/daily-stats': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['DailyStatsController_getDailyStats']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/databases': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['DatabasesController_getDatabases']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/databases-statuses': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['DatabasesStatusesController_getStatus']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/db-password': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['DbPasswordController_updatePassword']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/disk': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['DiskController_getDisk']
    readonly put?: never
    readonly post: operations['DiskController_modifyDisk']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/disk/custom-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['DiskController_getDiskAutoscaleConfig']
    readonly put?: never
    readonly post: operations['DiskController_updateDiskAutoscaleConfig']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/disk/util': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['DiskController_getDiskUtilization']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/infra-monitoring': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['InfraMonitoringController_getUsageMetrics']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/load-balancers': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['LoadBalancersController_getLoadBalancers']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/members': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectMembersController_getProjecMembers']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/notifications/advisor/exceptions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectAdvisorNotificationsController_listNotificationExceptions']
    readonly put?: never
    readonly post: operations['ProjectAdvisorNotificationsController_createNotificationExceptions']
    readonly delete: operations['ProjectAdvisorNotificationsController_deleteNotificationExceptions']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/notifications/advisor/exceptions/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['ProjectAdvisorNotificationsController_updateNotificationExceptions']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/pause': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['PauseController_pauseProject']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/pause/status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PauseController_getProject']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/privatelink/associations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectPrivateLinkController_getPrivateLink']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/privatelink/associations/aws-account': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ProjectPrivateLinkController_addAwsAccountToPrivateLink']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/privatelink/associations/aws-account/{aws_account_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['ProjectPrivateLinkController_removeAwsAccountFromPrivateLink']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/privatelink/associations/aws-account/{aws_account_id}/database/{database_identifier}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['ProjectPrivateLinkController_removeAwsAccountFromPrivateLinkForDatabase']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/read-replicas/promote': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v0-promote-a-read-replica']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/resize': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ResizeController_resizeDatabase']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/restart': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['RestartController_restartProject']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/restart-services': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['RestartServicesController_restartServices']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/restore': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['UnpauseController_unpauseProject']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/restore/versions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['UnpauseController_getAvailableImageVersions']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/run-lints': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectRunLintsController_runProjectLints']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/service-versions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectServiceVersionsController_getServiceVersions']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/settings': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['SettingsController_getProjectSettings']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/settings/sensitivity': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['SensitivityController_updateProjectSensitivity']
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['ProjectStatusController_getStatus']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/transfer': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ProjectTransferController_transferProject']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/transfer/preview': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ProjectTransferController_previewTransfer']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/projects/{ref}/wake': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ProjectWakeController_wakeUpProject']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/regions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PipelineRegionsController_getRegions']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/v2/{ref}/sources/{source_id}/publications': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['V2SourcesController_getPublications']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/v2/{ref}/sources/{source_id}/publications/{publication_name}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['V2SourcesController_getPublication']
    readonly put: operations['V2SourcesController_putPublication']
    readonly post?: never
    readonly delete: operations['V2SourcesController_deletePublication']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/v2/{ref}/sources/{source_id}/tables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['V2SourcesController_getTables']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/v2/{ref}/sources/{source_id}/tables/{table_id}/columns': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['V2SourcesController_getTableColumns']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/destinations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['DestinationsController_getDestinations']
    readonly put?: never
    readonly post: operations['DestinationsController_createDestination']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/destinations-pipelines': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['DestinationsPipelinesController_createDestinationPipeline']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/destinations-pipelines/{destination_id}/{pipeline_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['DestinationsPipelinesController_updateDestinationPipeline']
    readonly delete: operations['DestinationsPipelinesController_deleteDestinationPipeline']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/destinations/validate': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['DestinationsController_validateDestination']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/destinations/{destination_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['DestinationsController_getDestination']
    readonly put?: never
    readonly post: operations['DestinationsController_updateDestination']
    readonly delete: operations['DestinationsController_deleteDestination']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/pipelines': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PipelinesController_getPipelines']
    readonly put?: never
    readonly post: operations['PipelinesController_createPipeline']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/pipelines/validate': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['PipelinesController_validatePipeline']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/pipelines/{pipeline_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PipelinesController_getPipeline']
    readonly put?: never
    readonly post: operations['PipelinesController_updatePipeline']
    readonly delete: operations['PipelinesController_deletePipeline']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/pipelines/{pipeline_id}/replication-status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PipelinesController_getPipelineReplicationStatus']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/pipelines/{pipeline_id}/restart': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['PipelinesController_restartPipeline']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/pipelines/{pipeline_id}/rollback-tables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['PipelinesController_rollbackTables']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/pipelines/{pipeline_id}/start': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['PipelinesController_startPipeline']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/pipelines/{pipeline_id}/status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PipelinesController_getPipelineStatus']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/pipelines/{pipeline_id}/stop': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['PipelinesController_stopPipeline']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/pipelines/{pipeline_id}/version': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['PipelinesController_getPipelineVersion']
    readonly put?: never
    readonly post: operations['PipelinesController_updatePipelineVersion']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/sources': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['SourcesController_getSources']
    readonly put?: never
    readonly post: operations['SourcesController_createSource']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/sources/{source_id}/publications': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['SourcesController_getPublications']
    readonly put?: never
    readonly post: operations['SourcesController_createPublication']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/sources/{source_id}/publications/{publication_name}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['SourcesController_updatePublication']
    readonly delete: operations['SourcesController_deletePublication']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/sources/{source_id}/publications/{publication_name}/cost-estimate': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['SourcesController_getCostEstimate']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/sources/{source_id}/tables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['SourcesController_getTables']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/tenants': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['TenantsController_deleteTenant']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/replication/{ref}/tenants-sources': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['TenantsSourcesController_createTenantSource']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/reset-password': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['ResetPasswordController_resetPassword']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/signup': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['SignUpController_signUp']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/analytics-buckets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageAnalyticsBucketsController_getBuckets']
    readonly put?: never
    readonly post: operations['StorageAnalyticsBucketsController_createBucket']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/analytics-buckets/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['StorageAnalyticsBucketIdController_deleteBucket']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/analytics-buckets/{id}/namespaces': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageAnalyticsBucketNamespacesController_getNamespaces']
    readonly put?: never
    readonly post: operations['StorageAnalyticsBucketNamespacesController_createNamespace']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/analytics-buckets/{id}/namespaces/{namespace}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['StorageAnalyticsBucketNamespaceController_deleteNamespace']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/analytics-buckets/{id}/namespaces/{namespace}/tables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageAnalyticsBucketNamespaceTablesController_getTables']
    readonly put?: never
    readonly post: operations['StorageAnalyticsBucketNamespaceTablesController_createTable']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/analytics-buckets/{id}/namespaces/{namespace}/tables/{table}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['StorageAnalyticsBucketNamespaceTableController_dropTable']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/archive': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageArchiveController_getArchive']
    readonly put?: never
    readonly post: operations['StorageArchiveController_createArchive']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageBucketsController_getBuckets']
    readonly put?: never
    readonly post: operations['StorageBucketsController_createBucket']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageBucketIdController_getBucket']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['StorageBucketIdController_deleteBucket']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['StorageBucketIdController_updateBucket']
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}/empty': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageBucketIdController_emptyBucket']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}/lifecycle': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageBucketLifecycleController_getBucketLifecycle']
    readonly put: operations['StorageBucketLifecycleController_updateBucketLifecycle']
    readonly post?: never
    readonly delete: operations['StorageBucketLifecycleController_deleteBucketLifecycle']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}/objects': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['StorageObjectsController_deleteObjects']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}/objects/copy': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageObjectsController_copyObject']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}/objects/list': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageObjectsController_getObjects']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}/objects/list-v2': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageObjectsController_getObjectsV2']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}/objects/move': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageObjectsController_moveObject']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}/objects/public-url': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageObjectsController_createPublicUrl']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}/objects/sign': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageObjectsController_createSignedUrl']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/buckets/{id}/objects/sign-multi': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageObjectsController_createSignedUrls']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/cdn/purge-bucket': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageCdnController_purgeBucketCache']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/cdn/purge-object': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageCdnController_purgeObjectCache']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/credentials': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageS3CredentialsController_getAllCredentials']
    readonly put?: never
    readonly post: operations['StorageS3CredentialsController_createCredential']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/credentials/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['StorageS3CredentialsController_deleteCredential']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/jwks': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageJwksController_listJwks']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/jwks/url-signing/standby': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageJwksController_createStandbyJwk']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/jwks/url-signing/standby/{kid}/swap': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StorageJwksController_swapStandbyJwk']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/jwks/{kid}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['StorageJwksController_toggleJwk']
    readonly post?: never
    readonly delete: operations['StorageJwksController_deleteJwk']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/vector-buckets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageVectorBucketsController_getBuckets']
    readonly put?: never
    readonly post: operations['StorageVectorBucketsController_createBucket']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/vector-buckets/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageVectorBucketIdController_getBucket']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['StorageVectorBucketIdController_deleteBucket']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/vector-buckets/{id}/indexes': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['StorageVectorBucketIdIndexesController_getBucketIndexes']
    readonly put?: never
    readonly post: operations['StorageVectorBucketIdIndexesController_createBucketIndex']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/storage/{ref}/vector-buckets/{id}/indexes/{indexName}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['StorageVectorBucketIdIndexesController_deleteBucketIndex']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/stripe/atlas/application': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StripeAtlasPerkApplicationController_fetchAtlasApplication']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/stripe/atlas/application/complete': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['StripeAtlasPerkApplicationController_completeStripeAtlasFlow']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/stripe/invoices/overdue': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['InvoicesController_getOverdueInvoices']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/stripe/projects/provisioning/account_requests/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['AccountRequestsController_getAccountRequest']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/stripe/projects/provisioning/account_requests/{id}/confirm': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['AccountRequestsController_confirmAccountRequest']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/stripe/setup-intent': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['SetupIntentController_setUpPaymentMethod']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/support/csat': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['CsatController_submit']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/support/verify-email': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['VerifyEmailController_verifyEmail']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/telemetry/event': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['TelemetryEventController_sendServerEventV2']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/telemetry/feature-flags': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['TelemetryFeatureFlagsController_callFeatureFlag']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/telemetry/feature-flags/track': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['TelemetryFeatureFlagsController_trackFeatureFlag']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/telemetry/groups/identify': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['TelemetryGroupsController_groupIdentify']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/telemetry/groups/reset': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['TelemetryGroupsController_groupReset']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/telemetry/identify': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['TelemetryIdentifyController_identifyV2']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/telemetry/reset': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['TelemetryResetController_reset']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/telemetry/stream': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['TelemetryStreamController_streamEvents']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/update-email': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['UpdateEmailController_updateEmail']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/vercel/redirect/{installation_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['VercelRedirectController_getRedirectUrl']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/warehouse/{ref}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['WarehouseController_deleteWarehouse']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/warehouse/{ref}/catalog': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['WarehouseController_getCatalog']
    readonly put?: never
    readonly post: operations['WarehouseController_updateCatalog']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/warehouse/{ref}/metrics': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['WarehouseMetricsController_getMetrics']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/warehouse/{ref}/resync': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['WarehouseController_resync']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/warehouse/{ref}/setup': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['WarehouseController_setup']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/warehouse/{ref}/setup-status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['WarehouseController_getSetupStatus']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/warehouse/{ref}/tables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['WarehouseController_getTables']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/warehouse/{ref}/tables/{schema}/{name}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['WarehouseController_detachTable']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/workflow-runs': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['WorkflowRunController_listWorkflowRuns']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/platform/workflow-runs/{workflow_run_id}/logs': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['WorkflowRunController_getWorkflowRunLogs']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
}

export type webhooks = Record<string, never>

export interface components {
  readonly schemas: {
    readonly AcceptDelegatedHipaaAgreementBody: AcceptDelegatedHipaaAgreementBody
    readonly AcceptHipaaAgreementBody: AcceptHipaaAgreementBody
    readonly AcceptHipaaAgreementResponse_Output: AcceptHipaaAgreementResponse_Output
    readonly AccessControlPermission: AccessControlPermission
    readonly AccessToken_Output: AccessToken_Output
    readonly AccountRequestDetailsDto_Output: AccountRequestDetailsDto_Output
    readonly AddAwsAccountToPrivateLinkBody: AddAwsAccountToPrivateLinkBody
    readonly AnalyticsResponse_Output: AnalyticsResponse_Output
    readonly ApproveAuthorizationBody: ApproveAuthorizationBody
    readonly ApproveAuthorizationResponse_Output: ApproveAuthorizationResponse_Output
    readonly AssignMemberRoleBodyV2: AssignMemberRoleBodyV2
    readonly AuditLogsResponse_Output: AuditLogsResponse_Output
    readonly AuthorizationDatabaseAccessResponse_Output: AuthorizationDatabaseAccessResponse_Output
    readonly AuthorizationPreflightResponse_Output: AuthorizationPreflightResponse_Output
    readonly BackendConnectionTest_Output: BackendConnectionTest_Output
    readonly BackupsResponse_Output: BackupsResponse_Output
    readonly BillingCustomerUpdateBody: BillingCustomerUpdateBody
    readonly BucketLifecycleResponse_Output: BucketLifecycleResponse_Output
    readonly Buffer: Buffer
    readonly BulkDeleteUserContentResponse_Output: BulkDeleteUserContentResponse_Output
    readonly ChangeMFAEnforcementStateRequest: ChangeMFAEnforcementStateRequest
    readonly CloneBackupsResponse_Output: CloneBackupsResponse_Output
    readonly CloneProject: CloneProject
    readonly CloudMarketplaceContractLinkingEligibilityResponse_Output: CloudMarketplaceContractLinkingEligibilityResponse_Output
    readonly CloudMarketplaceOnboardingInfoResponse_Output: CloudMarketplaceOnboardingInfoResponse_Output
    readonly ConfirmCreateSubscriptionChangeBody: ConfirmCreateSubscriptionChangeBody
    readonly ConfirmResponseDto_Output: ConfirmResponseDto_Output
    readonly ConfirmSubscriptionChangeBody: ConfirmSubscriptionChangeBody
    readonly CopyObjectBody: CopyObjectBody
    readonly CopyObjectResponse_Output: CopyObjectResponse_Output
    readonly CostEstimateResponse_Output: CostEstimateResponse_Output
    readonly CreateAccessTokenBody: CreateAccessTokenBody
    readonly CreateAccessTokenResponse_Output: CreateAccessTokenResponse_Output
    readonly CreateAwsBilledOrganizationBody: CreateAwsBilledOrganizationBody
    readonly CreateBackendParamsOpenapi: CreateBackendParamsOpenapi
    readonly CreateBucketIndexBody: CreateBucketIndexBody
    readonly CreateCliLoginSessionBody: CreateCliLoginSessionBody
    readonly CreateContentFolderBody: CreateContentFolderBody
    readonly CreateDestinationBody: CreateDestinationBody
    readonly CreateDestinationPipelineResponse_Output: CreateDestinationPipelineResponse_Output
    readonly CreateDestinationResponse_Output: CreateDestinationResponse_Output
    readonly CreateGitHubAuthorizationBody: CreateGitHubAuthorizationBody
    readonly CreateGitHubConnectionBody: CreateGitHubConnectionBody
    readonly CreateGitHubConnectionResponse_Output: CreateGitHubConnectionResponse_Output
    readonly CreateInvitationBody: CreateInvitationBody
    readonly CreateNamespaceBody: CreateNamespaceBody
    readonly CreateNamespaceTableBody: CreateNamespaceTableBody
    readonly CreateNotificationExceptionsBody: CreateNotificationExceptionsBody
    readonly CreateNotificationExceptionsResponse_Output: CreateNotificationExceptionsResponse_Output
    readonly CreateOAuthAppBody: CreateOAuthAppBody
    readonly CreateOAuthAppClientSecretResponse_Output: CreateOAuthAppClientSecretResponse_Output
    readonly CreateOAuthAppResponse_Output: CreateOAuthAppResponse_Output
    readonly CreateOrganizationBody: CreateOrganizationBody
    readonly CreatePipelineBody: CreatePipelineBody
    readonly CreatePipelineResponse_Output: CreatePipelineResponse_Output
    readonly CreatePlatformAppBody: CreatePlatformAppBody
    readonly CreatePlatformAppResponse_Output: CreatePlatformAppResponse_Output
    readonly CreatePlatformAppSigningKeyResponse_Output: CreatePlatformAppSigningKeyResponse_Output
    readonly CreateProjectBody: CreateProjectBody
    readonly CreateProjectResponse_Output: CreateProjectResponse_Output
    readonly CreateProvisioningRequestBody: CreateProvisioningRequestBody
    readonly CreateProvisioningRequestResponse_Output: CreateProvisioningRequestResponse_Output
    readonly CreatePublicationBody: CreatePublicationBody
    readonly CreateReplicationDestinationPipelineBody: CreateReplicationDestinationPipelineBody
    readonly CreateScopedAccessTokenBody: CreateScopedAccessTokenBody
    readonly CreateScopedAccessTokenResponse_Output: CreateScopedAccessTokenResponse_Output
    readonly CreateSourceResponse_Output: CreateSourceResponse_Output
    readonly CreateStandbyJwkBody: CreateStandbyJwkBody
    readonly CreateStandbyJwkResponse_Output: CreateStandbyJwkResponse_Output
    readonly CreateStorageAnalyticsBucketBody: CreateStorageAnalyticsBucketBody
    readonly CreateStorageBucketBody: CreateStorageBucketBody
    readonly CreateStorageCredentialBody: CreateStorageCredentialBody
    readonly CreateStorageCredentialResponse_Output: CreateStorageCredentialResponse_Output
    readonly CreateStorageVectorBucketBody: CreateStorageVectorBucketBody
    readonly CreateTenantSourceResponse_Output: CreateTenantSourceResponse_Output
    readonly CreateUserBody: CreateUserBody
    readonly CreateUserContentFolderResponse_Output: CreateUserContentFolderResponse_Output
    readonly CreateUserResponse_Output: CreateUserResponse_Output
    readonly CreateVercelConnectionResponse_Output: CreateVercelConnectionResponse_Output
    readonly CreateVercelConnectionsBody: CreateVercelConnectionsBody
    readonly CreateVercelIntegrationBody: CreateVercelIntegrationBody
    readonly CreditBalanceResponse_Output: CreditBalanceResponse_Output
    readonly CreditRedemptionRequest: CreditRedemptionRequest
    readonly CreditRedemptionResponse_Output: CreditRedemptionResponse_Output
    readonly CreditsTopUpRequest: CreditsTopUpRequest
    readonly CreditsTopUpResponse_Output: CreditsTopUpResponse_Output
    readonly CsatBody: CsatBody
    readonly CsatResponse_Output: CsatResponse_Output
    readonly CustomerResponse_Output: CustomerResponse_Output
    readonly DatabaseDetailResponse_Output: DatabaseDetailResponse_Output
    readonly DatabaseStatusResponse_Output: DatabaseStatusResponse_Output
    readonly DbIntegritySubmitBody: DbIntegritySubmitBody
    readonly DbIntegrityTaskResponse_Output: DbIntegrityTaskResponse_Output
    readonly DeclineAuthorizationResponse_Output: DeclineAuthorizationResponse_Output
    readonly DelegateHipaaAgreementBody: DelegateHipaaAgreementBody
    readonly DelegateHipaaAgreementResponse_Output: DelegateHipaaAgreementResponse_Output
    readonly DeleteDestinationPipelineResponse_Output: DeleteDestinationPipelineResponse_Output
    readonly DeleteOAuthAppResponse_Output: DeleteOAuthAppResponse_Output
    readonly DeleteObjectsBody: DeleteObjectsBody
    readonly DeleteVercelConnectionResponse_Output: DeleteVercelConnectionResponse_Output
    readonly DestinationResponse_Output: DestinationResponse_Output
    readonly DestinationsResponse_Output: DestinationsResponse_Output
    readonly DetachPaymentMethodBody: DetachPaymentMethodBody
    readonly DiskAutoscaleConfig_Output: DiskAutoscaleConfig_Output
    readonly DiskRequestBody: DiskRequestBody
    readonly DiskResponse_Output: DiskResponse_Output
    readonly DiskUtilMetricsResponse_Output: DiskUtilMetricsResponse_Output
    readonly DownloadBackupBody: DownloadBackupBody
    readonly DownloadBackupResponse_Output: DownloadBackupResponse_Output
    readonly DownloadableBackupsResponse_Output: DownloadableBackupsResponse_Output
    readonly DynamicRegisterOAuthAppBody: DynamicRegisterOAuthAppBody
    readonly EscalateConversationBody: EscalateConversationBody
    readonly GetArchiveResponse_Output: GetArchiveResponse_Output
    readonly GetCloudMarketplaceRedirectUrlResponse_Output: GetCloudMarketplaceRedirectUrlResponse_Output
    readonly GetContentCountV2Response_Output: GetContentCountV2Response_Output
    readonly GetCreditBurndownResponse_Output: GetCreditBurndownResponse_Output
    readonly GetGitHubConnectionConfigResponse_Output: GetGitHubConnectionConfigResponse_Output
    readonly GetHipaaProjectsResponse_Output: GetHipaaProjectsResponse_Output
    readonly GetHipaaStatusResponse_Output: GetHipaaStatusResponse_Output
    readonly GetJwtSecretUpdateStatus_Output: GetJwtSecretUpdateStatus_Output
    readonly GetOAuthAuthorizationResponse_Output: GetOAuthAuthorizationResponse_Output
    readonly GetObjectsBody: GetObjectsBody
    readonly GetObjectsV2Body: GetObjectsV2Body
    readonly GetOrganizationIntegrationResponse: GetOrganizationIntegrationResponse
    readonly GetPlatformAppInstallationResponse_Output: GetPlatformAppInstallationResponse_Output
    readonly GetPlatformAppResponse_Output: GetPlatformAppResponse_Output
    readonly GetPostgrestConfigResponse_Output: GetPostgrestConfigResponse_Output
    readonly GetPrivateLinkResponse_Output: GetPrivateLinkResponse_Output
    readonly GetProjectLintsResponse_Output: GetProjectLintsResponse_Output
    readonly GetProjectLogsBody: GetProjectLogsBody
    readonly GetProjectVercelConnectionsResponse_Output: GetProjectVercelConnectionsResponse_Output
    readonly GetPublicUrlBody: GetPublicUrlBody
    readonly GetScopedAccessTokenResponse_Output: GetScopedAccessTokenResponse_Output
    readonly GetScopedAccessTokensResponse_Output: GetScopedAccessTokensResponse_Output
    readonly GetSignedUrlBody: GetSignedUrlBody
    readonly GetSignedUrlsBody: GetSignedUrlsBody
    readonly GetStorageCredentialsResponse_Output: GetStorageCredentialsResponse_Output
    readonly GetSubscriptionResponse: GetSubscriptionResponse
    readonly GetUserContentByIdResponse_Output: GetUserContentByIdResponse_Output
    readonly GetUserContentFolderResponse_Output: GetUserContentFolderResponse_Output
    readonly GetUserContentResponse_Output: GetUserContentResponse_Output
    readonly GetUserOrganizationIntegrationResponse: GetUserOrganizationIntegrationResponse
    readonly GetVercelProjectsResponse_Output: GetVercelProjectsResponse_Output
    readonly GitHubAuthorizationResponse_Output: GitHubAuthorizationResponse_Output
    readonly GitHubBranchResponse_Output: GitHubBranchResponse_Output
    readonly GoTrueConfigResponse: GoTrueConfigResponse
    readonly InstallPlatformAppBody: InstallPlatformAppBody
    readonly InstallPlatformAppResponse_Output: InstallPlatformAppResponse_Output
    readonly InvitationByTokenResponse_Output: InvitationByTokenResponse_Output
    readonly InvitationResponse_Output: InvitationResponse_Output
    readonly InvoicePaymentLinkResponse_Output: InvoicePaymentLinkResponse_Output
    readonly InvoiceReceiptResponse_Output: InvoiceReceiptResponse_Output
    readonly Invoice_Output: Invoice_Output
    readonly JsonValue: JsonValue
    readonly JsonValue_Output: JsonValue_Output
    readonly LFAuditBackend_Output: LFAuditBackend_Output
    readonly LFBackend_Output: LFBackend_Output
    readonly LinkClazarBuyerBody: LinkClazarBuyerBody
    readonly ListEntitlementsResponse_Output: ListEntitlementsResponse_Output
    readonly ListGitHubConnectionsResponse_Output: ListGitHubConnectionsResponse_Output
    readonly ListGitHubRepositoriesResponse_Output: ListGitHubRepositoriesResponse_Output
    readonly ListJwksResponse_Output: ListJwksResponse_Output
    readonly ListNotificationExceptionsResponse_Output: ListNotificationExceptionsResponse_Output
    readonly ListOAuthAppClientSecretsResponse_Output: ListOAuthAppClientSecretsResponse_Output
    readonly ListOAuthApprovalsResponse_Output: ListOAuthApprovalsResponse_Output
    readonly ListOAuthGrantsResponse_Output: ListOAuthGrantsResponse_Output
    readonly ListPlatformAppInstallationsResponse_Output: ListPlatformAppInstallationsResponse_Output
    readonly ListPlatformAppSigningKeysResponse_Output: ListPlatformAppSigningKeysResponse_Output
    readonly ListPlatformAppsResponse_Output: ListPlatformAppsResponse_Output
    readonly ListProjectsPaginatedResponse_Output: ListProjectsPaginatedResponse_Output
    readonly ListRepositoryBranchesResponse_Output: ListRepositoryBranchesResponse_Output
    readonly ListUserOAuthGrantsResponse_Output: ListUserOAuthGrantsResponse_Output
    readonly LoadBalancerDetailResponse_Output: LoadBalancerDetailResponse_Output
    readonly MarkDefaultPaymentMethodBody: MarkDefaultPaymentMethodBody
    readonly MarkSensitiveBody: MarkSensitiveBody
    readonly MemberWithFreeProjectLimit_Output: MemberWithFreeProjectLimit_Output
    readonly Member_Output: Member_Output
    readonly MfaStatusResponse_Output: MfaStatusResponse_Output
    readonly MoveObjectBody: MoveObjectBody
    readonly NamespaceTableResponse_Output: NamespaceTableResponse_Output
    readonly NamespacesResponse_Output: NamespacesResponse_Output
    readonly NotificationResponse_Output: NotificationResponse_Output
    readonly NotificationsSummary_Output: NotificationsSummary_Output
    readonly OAuthAppResponse_Output: OAuthAppResponse_Output
    readonly OAuthRoleValidationFailureResponse: OAuthRoleValidationFailureResponse
    readonly OnboardingSurveyBody: OnboardingSurveyBody
    readonly OrgDailyUsageResponse_Output: OrgDailyUsageResponse_Output
    readonly OrgDocumentUrlResponse_Output: OrgDocumentUrlResponse_Output
    readonly OrgUsageResponse_Output: OrgUsageResponse_Output
    readonly OrganizationProjectsResponse_Output: OrganizationProjectsResponse_Output
    readonly OrganizationResponse_Output: OrganizationResponse_Output
    readonly OrganizationRoleResponse_Output: OrganizationRoleResponse_Output
    readonly OrganizationSlugAvailableVersionsBody: OrganizationSlugAvailableVersionsBody
    readonly OrganizationSlugAvailableVersionsResponse_Output: OrganizationSlugAvailableVersionsResponse_Output
    readonly OrganizationSlugResponse_Output: OrganizationSlugResponse_Output
    readonly OverdueInvoiceCount_Output: OverdueInvoiceCount_Output
    readonly PartnerIntegrationListResponse_Output: PartnerIntegrationListResponse_Output
    readonly PartnerIntegrationStatusResponse_Output: PartnerIntegrationStatusResponse_Output
    readonly PartnerIntegrationsResponse_Output: PartnerIntegrationsResponse_Output
    readonly PauseStatusResponse_Output: PauseStatusResponse_Output
    readonly PaymentsResponse_Output: PaymentsResponse_Output
    readonly PendingConfirmationResponse: PendingConfirmationResponse
    readonly PerkApplicationDataResponse_Output: PerkApplicationDataResponse_Output
    readonly PerkApplicationLookupBody: PerkApplicationLookupBody
    readonly PgbouncerConfigResponse_Output: PgbouncerConfigResponse_Output
    readonly PgbouncerStatusResponse_Output: PgbouncerStatusResponse_Output
    readonly PipelineRegionsResponse_Output: PipelineRegionsResponse_Output
    readonly PipelineReplicationStatusResponse_Output: PipelineReplicationStatusResponse_Output
    readonly PipelineResponse_Output: PipelineResponse_Output
    readonly PipelineStatusResponse_Output: PipelineStatusResponse_Output
    readonly PipelineVersionResponse_Output: PipelineVersionResponse_Output
    readonly PipelinesResponse_Output: PipelinesResponse_Output
    readonly PlanFeaturesResponse_Output: PlanFeaturesResponse_Output
    readonly PlanGateErrorBody: PlanGateErrorBody
    readonly PlansResponse_Output: PlansResponse_Output
    readonly PointInTimeRestoreBody: PointInTimeRestoreBody
    readonly PostgresColumnPrivileges: PostgresColumnPrivileges
    readonly PostgresExtension_Output: PostgresExtension_Output
    readonly PostgresForeignTable: PostgresForeignTable
    readonly PostgresMaterializedView: PostgresMaterializedView
    readonly PostgresPolicy: PostgresPolicy
    readonly PostgresPublication: PostgresPublication
    readonly PostgresTable: PostgresTable
    readonly PostgresTrigger: PostgresTrigger
    readonly PostgresType: PostgresType
    readonly PostgresView: PostgresView
    readonly PreviewCreditTopUpRequest: PreviewCreditTopUpRequest
    readonly PreviewCreditTopUpResponse_Output: PreviewCreditTopUpResponse_Output
    readonly PreviewDelegatedHipaaAgreementBody: PreviewDelegatedHipaaAgreementBody
    readonly PreviewDelegatedHipaaAgreementResponse_Output: PreviewDelegatedHipaaAgreementResponse_Output
    readonly PreviewOrganizationCreationBody: PreviewOrganizationCreationBody
    readonly PreviewOrganizationCreationResponse_Output: PreviewOrganizationCreationResponse_Output
    readonly PreviewProjectTransferResponse_Output: PreviewProjectTransferResponse_Output
    readonly PreviewSubscriptionChangeResponse_Output: PreviewSubscriptionChangeResponse_Output
    readonly PrivateLinkResponse_Output: PrivateLinkResponse_Output
    readonly ProfileResponse_Output: ProfileResponse_Output
    readonly ProjectAddonsResponse_Output: ProjectAddonsResponse_Output
    readonly ProjectClonedResponse_Output: ProjectClonedResponse_Output
    readonly ProjectClonedStatusResponse_Output: ProjectClonedStatusResponse_Output
    readonly ProjectDetailResponse_Output: ProjectDetailResponse_Output
    readonly ProjectLogSettingsResponse_Output: ProjectLogSettingsResponse_Output
    readonly ProjectMembersResponse_Output: ProjectMembersResponse_Output
    readonly ProjectRefResponse_Output: ProjectRefResponse_Output
    readonly ProjectResourceWarningsResponse_Output: ProjectResourceWarningsResponse_Output
    readonly ProjectSensitivityResponse_Output: ProjectSensitivityResponse_Output
    readonly ProjectSettingsResponse_Output: ProjectSettingsResponse_Output
    readonly ProjectWakeResponse_Output: ProjectWakeResponse_Output
    readonly PromoteReadReplicaBody: PromoteReadReplicaBody
    readonly PublicUrlResponse_Output: PublicUrlResponse_Output
    readonly PublicationDetailsResponse_Output: PublicationDetailsResponse_Output
    readonly PublicationsResponse_Output: PublicationsResponse_Output
    readonly PurgeBucketCacheBody: PurgeBucketCacheBody
    readonly PurgeObjectCacheBody: PurgeObjectCacheBody
    readonly PutOAuthAppResponse_Output: PutOAuthAppResponse_Output
    readonly PutPublicationBody: PutPublicationBody
    readonly ReadColumnsResponse_Output: ReadColumnsResponse_Output
    readonly ReadPublicationsResponse_Output: ReadPublicationsResponse_Output
    readonly ReadTablesResponse_Output: ReadTablesResponse_Output
    readonly RealtimeConfigResponse_Output: RealtimeConfigResponse_Output
    readonly RegionsInfoPlatform_Output: RegionsInfoPlatform_Output
    readonly RemoveProjectResponse_Output: RemoveProjectResponse_Output
    readonly RequestUpgradeBody: RequestUpgradeBody
    readonly RequestUpgradeResponse_Output: RequestUpgradeResponse_Output
    readonly ResetPasswordBody: ResetPasswordBody
    readonly ResizeBody: ResizeBody
    readonly ResolveConversationBody: ResolveConversationBody
    readonly RestartProjectBody: RestartProjectBody
    readonly RestartServicesBody: RestartServicesBody
    readonly RestoreLogicalBackupBody: RestoreLogicalBackupBody
    readonly RestorePhysicalBackupBody: RestorePhysicalBackupBody
    readonly RevokeAuthorizedOAuthAppResponse_Output: RevokeAuthorizedOAuthAppResponse_Output
    readonly RollbackTablesBody: RollbackTablesBody
    readonly RollbackTablesResponse_Output: RollbackTablesResponse_Output
    readonly RunQueryBody: RunQueryBody
    readonly SendExitSurveyBody: SendExitSurveyBody
    readonly SendFeedbackBody: SendFeedbackBody
    readonly SendFeedbackResponse_Output: SendFeedbackResponse_Output
    readonly SendUpgradeSurveyBody: SendUpgradeSurveyBody
    readonly ServiceVersions_Output: ServiceVersions_Output
    readonly SetupIntentRequest: SetupIntentRequest
    readonly SetupIntentResponse_Output: SetupIntentResponse_Output
    readonly SignUpBody: SignUpBody
    readonly SignedUrlResponse_Output: SignedUrlResponse_Output
    readonly SignedUrlsResponse_Output: SignedUrlsResponse_Output
    readonly SourcesResponse_Output: SourcesResponse_Output
    readonly StorageAnalyticsBucketDeleteResponse_Output: StorageAnalyticsBucketDeleteResponse_Output
    readonly StorageAnalyticsBucketNamespaceTablesResponse_Output: StorageAnalyticsBucketNamespaceTablesResponse_Output
    readonly StorageAnalyticsBucketResponse_Output: StorageAnalyticsBucketResponse_Output
    readonly StorageAnalyticsBucketsResponse_Output: StorageAnalyticsBucketsResponse_Output
    readonly StorageBucketResponse_Output: StorageBucketResponse_Output
    readonly StorageConfigResponse_Output: StorageConfigResponse_Output
    readonly StorageListResponseV2_Output: StorageListResponseV2_Output
    readonly StorageObject_Output: StorageObject_Output
    readonly StorageVectorBucketListIndexesResponse_Output: StorageVectorBucketListIndexesResponse_Output
    readonly StorageVectorBucketResponse_Output: StorageVectorBucketResponse_Output
    readonly StorageVectorBucketsResponse_Output: StorageVectorBucketsResponse_Output
    readonly StripeAtlasCompleteApplicationRequestBody: StripeAtlasCompleteApplicationRequestBody
    readonly SupavisorConfigResponse_Output: SupavisorConfigResponse_Output
    readonly SyncConversationMessagesBody: SyncConversationMessagesBody
    readonly SyncConversationMessagesResponse_Output: SyncConversationMessagesResponse_Output
    readonly TablesResponse_Output: TablesResponse_Output
    readonly TaxIdResponse_Output: TaxIdResponse_Output
    readonly TelemetryCallFeatureFlagsResponse_Output: TelemetryCallFeatureFlagsResponse_Output
    readonly TelemetryEventBodyV2: TelemetryEventBodyV2
    readonly TelemetryFeatureFlagBody: TelemetryFeatureFlagBody
    readonly TelemetryGroupsIdentityBody: TelemetryGroupsIdentityBody
    readonly TelemetryGroupsResetBody: TelemetryGroupsResetBody
    readonly TelemetryIdentifyBodyV2: TelemetryIdentifyBodyV2
    readonly TemporaryApiKeyResponse_Output: TemporaryApiKeyResponse_Output
    readonly ToggleJwkBody: ToggleJwkBody
    readonly ToggleJwkResponse_Output: ToggleJwkResponse_Output
    readonly TransferProjectBody: TransferProjectBody
    readonly UnpauseProjectAvailableVersionsResponse_Output: UnpauseProjectAvailableVersionsResponse_Output
    readonly UnpauseProjectBody: UnpauseProjectBody
    readonly UnpauseProjectResponse_Output: UnpauseProjectResponse_Output
    readonly UpcomingInvoice_Output: UpcomingInvoice_Output
    readonly UpdateAddonBody: UpdateAddonBody
    readonly UpdateBackendParamsOpenapi: UpdateBackendParamsOpenapi
    readonly UpdateBucketLifecycleBody: UpdateBucketLifecycleBody
    readonly UpdateContentFolderBody: UpdateContentFolderBody
    readonly UpdateConversationCustomFieldsBody: UpdateConversationCustomFieldsBody
    readonly UpdateConversationCustomFieldsResponse_Output: UpdateConversationCustomFieldsResponse_Output
    readonly UpdateConversationLifecycleResponse_Output: UpdateConversationLifecycleResponse_Output
    readonly UpdateDelegatedHipaaAgreementBody: UpdateDelegatedHipaaAgreementBody
    readonly UpdateDestinationBody: UpdateDestinationBody
    readonly UpdateDiskAutoscaleConfig: UpdateDiskAutoscaleConfig
    readonly UpdateEmailBody: UpdateEmailBody
    readonly UpdateGitHubConnectionBody: UpdateGitHubConnectionBody
    readonly UpdateGoTrueConfigBody: UpdateGoTrueConfigBody
    readonly UpdateGoTrueConfigHooksBody: UpdateGoTrueConfigHooksBody
    readonly UpdateMemberBody: UpdateMemberBody
    readonly UpdateMemberRoleBody: UpdateMemberRoleBody
    readonly UpdateNotificationBody: UpdateNotificationBody
    readonly UpdateNotificationExceptionBody: UpdateNotificationExceptionBody
    readonly UpdateOrganizationBody: UpdateOrganizationBody
    readonly UpdateOrganizationResponse_Output: UpdateOrganizationResponse_Output
    readonly UpdatePasswordBody: UpdatePasswordBody
    readonly UpdatePasswordResponse_Output: UpdatePasswordResponse_Output
    readonly UpdatePgbouncerConfigBody: UpdatePgbouncerConfigBody
    readonly UpdatePipelineBody: UpdatePipelineBody
    readonly UpdatePipelineVersionBody: UpdatePipelineVersionBody
    readonly UpdatePlatformAppBody: UpdatePlatformAppBody
    readonly UpdatePlatformAppInstallationResponse_Output: UpdatePlatformAppInstallationResponse_Output
    readonly UpdatePoolingConfigResponse_Output: UpdatePoolingConfigResponse_Output
    readonly UpdatePostgrestConfigBody: UpdatePostgrestConfigBody
    readonly UpdatePostgrestConfigResponse_Output: UpdatePostgrestConfigResponse_Output
    readonly UpdatePrivateLinkBody: UpdatePrivateLinkBody
    readonly UpdateProfileBody: UpdateProfileBody
    readonly UpdateProjectBody: UpdateProjectBody
    readonly UpdateProjectLogSettingsBody: UpdateProjectLogSettingsBody
    readonly UpdatePublicationBody: UpdatePublicationBody
    readonly UpdateRealtimeConfigBody: UpdateRealtimeConfigBody
    readonly UpdateReplicationDestinationPipelineBody: UpdateReplicationDestinationPipelineBody
    readonly UpdateSecretsConfigBody: UpdateSecretsConfigBody
    readonly UpdateSecretsResponse_Output: UpdateSecretsResponse_Output
    readonly UpdateStorageBucketBody: UpdateStorageBucketBody
    readonly UpdateStorageConfigBody: UpdateStorageConfigBody
    readonly UpdateSubscriptionBody: UpdateSubscriptionBody
    readonly UpdateSubscriptionResponse_Output: UpdateSubscriptionResponse_Output
    readonly UpdateUserBody: UpdateUserBody
    readonly UpdateUserResponse_Output: UpdateUserResponse_Output
    readonly UpdateVercelConnectionsBody: UpdateVercelConnectionsBody
    readonly UpdateWarehouseCatalogBody: UpdateWarehouseCatalogBody
    readonly UpsertContentBody: UpsertContentBody
    readonly UserAuditLogsResponse_Output: UserAuditLogsResponse_Output
    readonly UserBody: UserBody
    readonly UserPermissionsResponse_Output: UserPermissionsResponse_Output
    readonly ValidateDestinationBody: ValidateDestinationBody
    readonly ValidateDestinationResponse_Output: ValidateDestinationResponse_Output
    readonly ValidatePipelineBody: ValidatePipelineBody
    readonly ValidatePipelineResponse_Output: ValidatePipelineResponse_Output
    readonly ValidateSpamBody: ValidateSpamBody
    readonly ValidateSpamResponse_Output: ValidateSpamResponse_Output
    readonly VercelRedirectResponse_Output: VercelRedirectResponse_Output
    readonly VerifyEmailBody: VerifyEmailBody
    readonly VerifyEmailResponse_Output: VerifyEmailResponse_Output
    readonly WarehouseCatalogResponse_Output: WarehouseCatalogResponse_Output
    readonly WarehouseDeleteResponse_Output: WarehouseDeleteResponse_Output
    readonly WarehouseMetricsResponse_Output: WarehouseMetricsResponse_Output
    readonly WarehouseRepairResponse_Output: WarehouseRepairResponse_Output
    readonly WarehouseSetupBody: WarehouseSetupBody
    readonly WarehouseSetupResponse_Output: WarehouseSetupResponse_Output
    readonly WarehouseSetupStatusResponse_Output: WarehouseSetupStatusResponse_Output
    readonly WarehouseTablesResponse_Output: WarehouseTablesResponse_Output
    readonly WorkflowRunResponse: WorkflowRunResponse
  }
  readonly responses: never
  readonly parameters: never
  readonly requestBodies: never
  readonly headers: never
  readonly pathItems: never
}

export type $defs = Record<string, never>

export interface operations {
  readonly GoTrueConfigController_getGoTrueConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: GoTrueConfigControllerGetGoTrueConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GoTrueConfigResponse
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GoTrueConfigController_updateGoTrueConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: GoTrueConfigControllerUpdateGoTrueConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateGoTrueConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GoTrueConfigResponse
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GoTrueConfigController_updateGoTrueConfigHooks: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: GoTrueConfigControllerUpdateGoTrueConfigHooksPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateGoTrueConfigHooksBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GoTrueConfigResponse
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AuthInviteController_sendInvite: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AuthInviteControllerSendInvitePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UserBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly MagicLinkController_sendMagicLink: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: MagicLinkControllerSendMagicLinkPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UserBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OtpController_sendOtp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OtpControllerSendOtpPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UserBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly RecoverController_sendRecover: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: RecoverControllerSendRecoverPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UserBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TemplateController_getTemplate: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: TemplateControllerGetTemplatePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TemplateController_resetTemplate: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: TemplateControllerResetTemplatePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GoTrueConfigResponse
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UsersController_createUser: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: UsersControllerCreateUserPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateUserBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateUserResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UsersController_deleteUserById: {
    readonly parameters: {
      readonly query?: UsersControllerDeleteUserByIdQuery
      readonly header?: never
      readonly path: UsersControllerDeleteUserByIdPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UsersController_updateUserById: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: UsersControllerUpdateUserByIdPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateUserBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateUserResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly FactorsController_deleteFactors: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: FactorsControllerDeleteFactorsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ValidateController_validateSpam: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ValidateSpamBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ValidateSpamResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly CliLoginController_createCliLoginSession: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateCliLoginSessionBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly CliLoginController_getCliLoginSession: {
    readonly parameters: {
      readonly query?: CliLoginControllerGetCliLoginSessionQuery
      readonly header?: never
      readonly path: CliLoginControllerGetCliLoginSessionPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ClazarController_checkContractLinkingEligibility: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ClazarControllerCheckContractLinkingEligibilityPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CloudMarketplaceContractLinkingEligibilityResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ClazarController_getCloudMarketplaceOnboardingInfo: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ClazarControllerGetCloudMarketplaceOnboardingInfoPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CloudMarketplaceOnboardingInfoResponse_Output
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly BackupsController_getBackups: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: BackupsControllerGetBackupsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BackupsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly BackupsController_downloadBackup: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: BackupsControllerDownloadBackupPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': DownloadBackupBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DownloadBackupResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly BackupsController_getDownloadableBackups: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: BackupsControllerGetDownloadableBackupsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DownloadableBackupsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly BackupsController_enablePhysicalBackup: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: BackupsControllerEnablePhysicalBackupPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly BackupsController_restorePointInTimeBackup: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: BackupsControllerRestorePointInTimeBackupPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': PointInTimeRestoreBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly BackupsController_restoreBackup: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: BackupsControllerRestoreBackupPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': RestoreLogicalBackupBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly BackupsController_restorePhysicalBackup: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: BackupsControllerRestorePhysicalBackupPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': RestorePhysicalBackupBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly CloneController_getValidBackups: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: CloneControllerGetValidBackupsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CloneBackupsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly CloneController_cloneCurrentProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: CloneControllerCloneCurrentProjectPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CloneProject
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectClonedResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly CloneController_cloneProjectStatus: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: CloneControllerCloneProjectStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectClonedStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DatabaseDbIntegrityController_status: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DatabaseDbIntegrityControllerStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DbIntegrityTaskResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DatabaseDbIntegrityController_submit: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DatabaseDbIntegrityControllerSubmitPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': DbIntegritySubmitBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DbIntegrityTaskResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly HooksController_enableHooks: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: HooksControllerEnableHooksPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ConversationSyncController_escalateConversation: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': EscalateConversationBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateConversationLifecycleResponse_Output
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ConversationSyncController_syncConversationMessages: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': SyncConversationMessagesBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SyncConversationMessagesResponse_Output
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ConversationSyncController_resolveConversation: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ResolveConversationBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateConversationLifecycleResponse_Output
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LinkConversationController_updateConversationCustomFields: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LinkConversationControllerUpdateConversationCustomFieldsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateConversationCustomFieldsBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateConversationCustomFieldsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SendFeedbackController_sendExitSurvey: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': SendExitSurveyBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SendFeedbackResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SendFeedbackController_sendFeedback: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': SendFeedbackBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SendFeedbackResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SendFeedbackController_sendUpgradeSurvey: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': SendUpgradeSurveyBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SendFeedbackResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DelegatedHipaaAgreementController_acceptAgreement: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DelegatedHipaaAgreementControllerAcceptAgreementPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': AcceptDelegatedHipaaAgreementBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AcceptHipaaAgreementResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DelegatedHipaaAgreementController_previewAgreement: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DelegatedHipaaAgreementControllerPreviewAgreementPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': PreviewDelegatedHipaaAgreementBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PreviewDelegatedHipaaAgreementResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly IntegrationsController_getUserInstallations: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': IntegrationsControllerGetUserInstallations200ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GitHubAuthorizationsController_getGitHubAuthorization: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GitHubAuthorizationResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GitHubAuthorizationsController_createGitHubAuthorization: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateGitHubAuthorizationBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GitHubAuthorizationsController_removeGitHubAuthorization: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GitHubConnectionsController_listOrganizationGitHubConnections: {
    readonly parameters: {
      readonly query: GitHubConnectionsControllerListOrganizationGitHubConnectionsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListGitHubConnectionsResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GitHubConnectionsController_createGitHubConnection: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateGitHubConnectionBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateGitHubConnectionResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GitHubConnectionsController_deleteGitHubConnection: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: GitHubConnectionsControllerDeleteGitHubConnectionPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GitHubConnectionsController_updateGitHubConnection: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: GitHubConnectionsControllerUpdateGitHubConnectionPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateGitHubConnectionBody
      }
    }
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GitHubConnectionsController_getGitHubConnectionConfig: {
    readonly parameters: {
      readonly query?: GitHubConnectionsControllerGetGitHubConnectionConfigQuery
      readonly header?: never
      readonly path: GitHubConnectionsControllerGetGitHubConnectionConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetGitHubConnectionConfigResponse_Output
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 422: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GitHubRepositoriesController_listRepositories: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListGitHubRepositoriesResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly GitHubRepositoriesController_listRepositoryBranches: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: GitHubRepositoriesControllerListRepositoryBranchesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListRepositoryBranchesResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  /** @deprecated */
  readonly GitHubRepositoriesController_getRepository: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: GitHubRepositoriesControllerGetRepositoryPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GitHubBranchResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PartnerIntegrationsController_listIntegrations: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PartnerIntegrationsControllerListIntegrationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PartnerIntegrationListResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PartnerIntegrationsController_getIntegration: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PartnerIntegrationsControllerGetIntegrationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PartnerIntegrationStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PartnerIntegrationsController_createIntegration: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PartnerIntegrationsControllerCreateIntegrationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PartnerIntegrationsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PrivateLinkController_getPrivateLinkConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PrivateLinkControllerGetPrivateLinkConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PrivateLinkResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PrivateLinkController_updatePrivateLinkConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PrivateLinkControllerUpdatePrivateLinkConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePrivateLinkBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PrivateLinkResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly VercelIntegrationController_createVercelIntegration: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateVercelIntegrationBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly VercelConnectionsController_createVercelConnection: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateVercelConnectionsBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateVercelConnectionResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly VercelConnectionsController_getProjectVercelConnections: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: VercelConnectionsControllerGetProjectVercelConnectionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetProjectVercelConnectionsResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly VercelConnectionsController_deleteVercelConnection: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: VercelConnectionsControllerDeleteVercelConnectionPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DeleteVercelConnectionResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly VercelConnectionsController_updateVercelConnection: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: VercelConnectionsControllerUpdateVercelConnectionPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateVercelConnectionsBody
      }
    }
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly VercelConnectionsController_enableVercelConnectionJitAccess: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: VercelConnectionsControllerEnableVercelConnectionJitAccessPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly VercelConnectionsController_syncVercelConnectionEnvironments: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: VercelConnectionsControllerSyncVercelConnectionEnvironmentsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly VercelProjectController_getVercelProjects: {
    readonly parameters: {
      readonly query?: VercelProjectControllerGetVercelProjectsQuery
      readonly header?: never
      readonly path: VercelProjectControllerGetVercelProjectsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetVercelProjectsResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly IntegrationsController_getUserInstallationForOrg: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: IntegrationsControllerGetUserInstallationForOrgPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': IntegrationsControllerGetUserInstallationForOrg200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'get-mcp-tools-permissions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetMcpToolsPermissions200ApplicationJson
        }
      }
    }
  }
  readonly NotificationsController_getNotifications: {
    readonly parameters: {
      readonly query?: NotificationsControllerGetNotificationsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NotificationsControllerGetNotifications200ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly NotificationsController_updateNotificationsV2: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateNotificationBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NotificationsControllerUpdateNotificationsV2200ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly NotificationsController_archiveAllNotifications: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly NotificationsController_getNotificationsSummary: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NotificationsSummary_Output
        }
      }
    }
  }
  readonly PlatformOAuthAppsController_dynamicRegister: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': DynamicRegisterOAuthAppBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateOAuthAppResponse_Output
        }
      }
    }
  }
  readonly OAuthAuthorizationsController_getAuthorizationRequest: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OAuthAuthorizationsControllerGetAuthorizationRequestPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetOAuthAuthorizationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationsController_getOrganizations: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationsControllerGetOrganizations200ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationsController_createOrganizationWithTier: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateOrganizationBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationsControllerCreateOrganizationWithTier201ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationsController_createAwsBilledOrganization: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateAwsBilledOrganizationBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationsController_confirmSubscription: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ConfirmCreateSubscriptionChangeBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationsControllerConfirmSubscription201ApplicationJson
        }
      }
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PendingConfirmationResponse
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationsController_handleOnboardingSurvey: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': OnboardingSurveyBody
      }
    }
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationsController_previewOrganizationCreation: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': PreviewOrganizationCreationBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PreviewOrganizationCreationResponse_Output
        }
      }
    }
  }
  readonly OrganizationSlugController_getOrganization: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrganizationSlugControllerGetOrganizationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationSlugResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationSlugController_deleteOrganization: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrganizationSlugControllerDeleteOrganizationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationSlugController_updateOrganization: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrganizationSlugControllerUpdateOrganizationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateOrganizationBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateOrganizationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AuditLogDrainController_listAuditLogDrains: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AuditLogDrainControllerListAuditLogDrainsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AuditLogDrainControllerListAuditLogDrains200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AuditLogDrainController_createAuditLogDrain: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AuditLogDrainControllerCreateAuditLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateBackendParamsOpenapi
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LFAuditBackend_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AuditLogDrainController_updateAuditLogDrain: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AuditLogDrainControllerUpdateAuditLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateBackendParamsOpenapi
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LFAuditBackend_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AuditLogDrainController_deleteAuditLogDrain: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AuditLogDrainControllerDeleteAuditLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AuditLogDrainController_patchAuditLogDrain: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AuditLogDrainControllerPatchAuditLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateBackendParamsOpenapi
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LFAuditBackend_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AuditLogDrainController_testAuditLogDrain: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AuditLogDrainControllerTestAuditLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BackendConnectionTest_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppsController_listPlatformApps: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppsControllerListPlatformAppsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListPlatformAppsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppsController_createPlatformApp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppsControllerCreatePlatformAppPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreatePlatformAppBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreatePlatformAppResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppInstallationsController_listPlatformAppInstallations: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppInstallationsControllerListPlatformAppInstallationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListPlatformAppInstallationsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppInstallationsController_installPlatformApp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppInstallationsControllerInstallPlatformAppPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': InstallPlatformAppBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': InstallPlatformAppResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppInstallationsController_getPlatformAppInstallation: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppInstallationsControllerGetPlatformAppInstallationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetPlatformAppInstallationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppInstallationsController_uninstallPlatformInstallation: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppInstallationsControllerUninstallPlatformInstallationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppInstallationsController_updatePlatformAppInstallation: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppInstallationsControllerUpdatePlatformAppInstallationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdatePlatformAppInstallationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppsController_getPlatformApp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppsControllerGetPlatformAppPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetPlatformAppResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppsController_deletePlatformApp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppsControllerDeletePlatformAppPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppsController_updatePlatformApp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppsControllerUpdatePlatformAppPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePlatformAppBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetPlatformAppResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppSigningKeysController_listPlatformAppSigningKeys: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppSigningKeysControllerListPlatformAppSigningKeysPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListPlatformAppSigningKeysResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppSigningKeysController_createPlatformAppSigningKey: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppSigningKeysControllerCreatePlatformAppSigningKeyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreatePlatformAppSigningKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlatformAppSigningKeysController_deletePlatformAppSigningKey: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PlatformAppSigningKeysControllerDeletePlatformAppSigningKeyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgAuditLogsController_getAuditLogs: {
    readonly parameters: {
      readonly query: OrgAuditLogsControllerGetAuditLogsQuery
      readonly header?: never
      readonly path: OrgAuditLogsControllerGetAuditLogsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AuditLogsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationSlugController_getAvailableImageVersions: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrganizationSlugControllerGetAvailableImageVersionsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': OrganizationSlugAvailableVersionsBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationSlugAvailableVersionsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgCreditsController_getBalance: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgCreditsControllerGetBalancePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreditBalanceResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgCreditsController_getBurndown: {
    readonly parameters: {
      readonly query?: OrgCreditsControllerGetBurndownQuery
      readonly header?: never
      readonly path: OrgCreditsControllerGetBurndownPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetCreditBurndownResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgCreditsController_previewTopUp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgCreditsControllerPreviewTopUpPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': PreviewCreditTopUpRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PreviewCreditTopUpResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgCreditsController_redeemCode: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgCreditsControllerRedeemCodePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreditRedemptionRequest
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreditRedemptionResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgCreditsController_createTopUp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgCreditsControllerCreateTopUpPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreditsTopUpRequest
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreditsTopUpResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgInvoicesController_getInvoices: {
    readonly parameters: {
      readonly query?: OrgInvoicesControllerGetInvoicesQuery
      readonly header?: never
      readonly path: OrgInvoicesControllerGetInvoicesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrgInvoicesControllerGetInvoices200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgInvoicesController_countInvoices: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgInvoicesControllerCountInvoicesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly 'X-Total-Count'?: number
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgInvoicesController_getUpcomingInvoice: {
    readonly parameters: {
      readonly query?: OrgInvoicesControllerGetUpcomingInvoiceQuery
      readonly header?: never
      readonly path: OrgInvoicesControllerGetUpcomingInvoicePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpcomingInvoice_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgInvoicesController_getInvoice: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgInvoicesControllerGetInvoicePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': Invoice_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgInvoicesController_getInvoicePaymentLink: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgInvoicesControllerGetInvoicePaymentLinkPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': InvoicePaymentLinkResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgInvoicesController_getInvoiceReceipt: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgInvoicesControllerGetInvoiceReceiptPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': InvoiceReceiptResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgPlansController_getAvailablePlans: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgPlansControllerGetAvailablePlansPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlansResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SubscriptionController_getSubscription: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SubscriptionControllerGetSubscriptionPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetSubscriptionResponse
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SubscriptionController_updateSubscription: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SubscriptionControllerUpdateSubscriptionPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateSubscriptionBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateSubscriptionResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SubscriptionController_confirmSubscriptionChange: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SubscriptionControllerConfirmSubscriptionChangePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ConfirmSubscriptionChangeBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PendingConfirmationResponse
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SubscriptionController_previewSubscriptionChange: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SubscriptionControllerPreviewSubscriptionChangePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateSubscriptionBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PreviewSubscriptionChangeResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UpgradeRequestController_requestUpgrade: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: UpgradeRequestControllerRequestUpgradePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': RequestUpgradeBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': RequestUpgradeResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ClazarController_link: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ClazarControllerLinkPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': LinkClazarBuyerBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ClazarController_getRedirectUrl: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ClazarControllerGetRedirectUrlPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetCloudMarketplaceRedirectUrlResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly CustomerController_getCustomer: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: CustomerControllerGetCustomerPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CustomerResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly CustomerController_updateCustomer: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: CustomerControllerUpdateCustomerPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': BillingCustomerUpdateBody
      }
    }
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgDocumentsController_getIso27001CertificateUrl: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgDocumentsControllerGetIso27001CertificateUrlPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrgDocumentUrlResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgDocumentsController_getSoc2Type2ReportUrl: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgDocumentsControllerGetSoc2Type2ReportUrlPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrgDocumentUrlResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgDocumentsController_getStandardSecurityQuestionnaireUrl: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrgDocumentsControllerGetStandardSecurityQuestionnaireUrlPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrgDocumentUrlResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationEntitlementsController_getEntitlements: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrganizationEntitlementsControllerGetEntitlementsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListEntitlementsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly HipaaController_getStatus: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: HipaaControllerGetStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetHipaaStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly HipaaController_acceptAgreement: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: HipaaControllerAcceptAgreementPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': AcceptHipaaAgreementBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AcceptHipaaAgreementResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly HipaaController_delegateAgreement: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: HipaaControllerDelegateAgreementPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': DelegateHipaaAgreementBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DelegateHipaaAgreementResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly HipaaController_updateAgreement: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: HipaaControllerUpdateAgreementPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateDelegatedHipaaAgreementBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DelegateHipaaAgreementResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly HipaaController_cancelAgreement: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: HipaaControllerCancelAgreementPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly HipaaController_resendAgreement: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: HipaaControllerResendAgreementPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DelegateHipaaAgreementResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly HipaaController_disable: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: HipaaControllerDisablePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetHipaaStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly HipaaController_getProjects: {
    readonly parameters: {
      readonly query?: HipaaControllerGetProjectsQuery
      readonly header?: never
      readonly path: HipaaControllerGetProjectsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetHipaaProjectsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly MembersController_getMembers: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: MembersControllerGetMembersPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': MembersControllerGetMembers200ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly InvitationsController_getAllInvitations: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: InvitationsControllerGetAllInvitationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': InvitationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly InvitationsController_createInvitation: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: InvitationsControllerCreateInvitationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateInvitationBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': InvitationsControllerCreateInvitation201ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly InvitationsController_deleteInvitation: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: InvitationsControllerDeleteInvitationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly InvitationsController_getInvitationByToken: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: InvitationsControllerGetInvitationByTokenPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': InvitationByTokenResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly InvitationsController_acceptInvitationByToken: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: InvitationsControllerAcceptInvitationByTokenPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly MfaController_getMFAState: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: MfaControllerGetMFAStatePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': MfaStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly MfaController_updateMFAState: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: MfaControllerUpdateMFAStatePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ChangeMFAEnforcementStateRequest
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': MfaStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ReachedFreeProjectLimitController_getMembersWhoReachedFreeProjectLimit: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ReachedFreeProjectLimitControllerGetMembersWhoReachedFreeProjectLimitPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ReachedFreeProjectLimitControllerGetMembersWhoReachedFreeProjectLimit200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly MembersController_deleteMember: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: MembersControllerDeleteMemberPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly MembersController_assignMemberRoleV2_2: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: MembersControllerAssignMemberRoleV22Path
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': AssignMemberRoleBodyV2
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly MembersController_UpdateMemberRole: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: MembersControllerUpdateMemberRolePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateMemberRoleBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly MembersController_deleteMemberRole: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: MembersControllerDeleteMemberRolePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthApprovalsController_listApprovals: {
    readonly parameters: {
      readonly query?: OAuthApprovalsControllerListApprovalsQuery
      readonly header?: never
      readonly path: OAuthApprovalsControllerListApprovalsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListOAuthApprovalsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthApprovalsController_revokeOAuthAppApproval: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OAuthApprovalsControllerRevokeOAuthAppApprovalPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthApprovalsController_listGrants: {
    readonly parameters: {
      readonly query?: OAuthApprovalsControllerListGrantsQuery
      readonly header?: never
      readonly path: OAuthApprovalsControllerListGrantsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListOAuthGrantsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthAppsController_listOAuthApps: {
    readonly parameters: {
      readonly query: OAuthAppsControllerListOAuthAppsQuery
      readonly header?: never
      readonly path: OAuthAppsControllerListOAuthAppsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OAuthAppsControllerListOAuthApps200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthAppsController_createOAuthApp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OAuthAppsControllerCreateOAuthAppPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateOAuthAppBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateOAuthAppResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthAppClientSecretsController_listClientSecrets: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OAuthAppClientSecretsControllerListClientSecretsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListOAuthAppClientSecretsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthAppClientSecretsController_createClientSecret: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OAuthAppClientSecretsControllerCreateClientSecretPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateOAuthAppClientSecretResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthAppClientSecretsController_removeClientSecret: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OAuthAppClientSecretsControllerRemoveClientSecretPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthAppsController_updateOAuthApp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OAuthAppsControllerUpdateOAuthAppPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateOAuthAppBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PutOAuthAppResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthAppsController_removeOAuthApp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OAuthAppsControllerRemoveOAuthAppPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DeleteOAuthAppResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthAppsController_revokeAuthorizedOAuthApp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OAuthAppsControllerRevokeAuthorizedOAuthAppPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': RevokeAuthorizedOAuthAppResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationOAuthAuthorizationsController_approveAuthorizationRequest: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrganizationOAuthAuthorizationsControllerApproveAuthorizationRequestPath
      readonly cookie?: never
    }
    readonly requestBody?: {
      readonly content: {
        readonly 'application/json': ApproveAuthorizationBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ApproveAuthorizationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OAuthRoleValidationFailureResponse
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationOAuthAuthorizationsController_declineAuthorizationRequest: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrganizationOAuthAuthorizationsControllerDeclineAuthorizationRequestPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DeclineAuthorizationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OAuthRoleValidationFailureResponse
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationOAuthAuthorizationsController_preflightAuthorizationRequest: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrganizationOAuthAuthorizationsControllerPreflightAuthorizationRequestPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AuthorizationPreflightResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OAuthRoleValidationFailureResponse
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationOAuthAuthorizationsController_getAuthorizationDatabaseAccess: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrganizationOAuthAuthorizationsControllerGetAuthorizationDatabaseAccessPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AuthorizationDatabaseAccessResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OAuthRoleValidationFailureResponse
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PaymentsController_getPaymentMethods: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PaymentsControllerGetPaymentMethodsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PaymentsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PaymentsController_detachPaymentMethod: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PaymentsControllerDetachPaymentMethodPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': DetachPaymentMethodBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PaymentsController_markPaymentMethodAsDefault: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PaymentsControllerMarkPaymentMethodAsDefaultPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': MarkDefaultPaymentMethodBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SetupIntentOrgController_setUpPaymentMethod: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SetupIntentOrgControllerSetUpPaymentMethodPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SetupIntentResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationProjectsController_getOrganizationProjects: {
    readonly parameters: {
      readonly query?: OrganizationProjectsControllerGetOrganizationProjectsQuery
      readonly header?: never
      readonly path: OrganizationProjectsControllerGetOrganizationProjectsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationProjectsResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProvisioningRequestsController_createRequest: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProvisioningRequestsControllerCreateRequestPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateProvisioningRequestBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateProvisioningRequestResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrganizationRolesController_getAllRoles: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OrganizationRolesControllerGetAllRolesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationRoleResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SSOProvidersController_getSSOProvider: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SSOProvidersControllerGetSSOProviderPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SSOProvidersControllerGetSSOProvider200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SSOProvidersController_updateSSOProvider: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SSOProvidersControllerUpdateSSOProviderPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': SSOProvidersControllerUpdateSSOProviderRequestApplicationJson
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SSOProvidersControllerUpdateSSOProvider200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SSOProvidersController_createSSOProvider: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SSOProvidersControllerCreateSSOProviderPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': SSOProvidersControllerCreateSSOProviderRequestApplicationJson
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SSOProvidersControllerCreateSSOProvider201ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SSOProvidersController_deleteSSOProvider: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SSOProvidersControllerDeleteSSOProviderPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TaxIdsController_getTaxId: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: TaxIdsControllerGetTaxIdPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': TaxIdResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgUsageController_getOrgUsage: {
    readonly parameters: {
      readonly query?: OrgUsageControllerGetOrgUsageQuery
      readonly header?: never
      readonly path: OrgUsageControllerGetOrgUsagePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrgUsageResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OrgUsageController_getDailyOrgUsage: {
    readonly parameters: {
      readonly query?: OrgUsageControllerGetDailyOrgUsageQuery
      readonly header?: never
      readonly path: OrgUsageControllerGetDailyOrgUsagePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrgDailyUsageResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ColumnPrivilegesController_getColumnPrivileges: {
    readonly parameters: {
      readonly query?: never
      readonly header: ColumnPrivilegesControllerGetColumnPrivilegesHeader
      readonly path: ColumnPrivilegesControllerGetColumnPrivilegesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ColumnPrivilegesControllerGetColumnPrivileges200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ExtensionsController_getExtensions: {
    readonly parameters: {
      readonly query?: never
      readonly header: ExtensionsControllerGetExtensionsHeader
      readonly path: ExtensionsControllerGetExtensionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ExtensionsControllerGetExtensions200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ForeignTablesController_getForeignTables: {
    readonly parameters: {
      readonly query?: ForeignTablesControllerGetForeignTablesQuery
      readonly header: ForeignTablesControllerGetForeignTablesHeader
      readonly path: ForeignTablesControllerGetForeignTablesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ForeignTablesControllerGetForeignTables200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly MaterializedViewsController_getMaterializedViews: {
    readonly parameters: {
      readonly query?: MaterializedViewsControllerGetMaterializedViewsQuery
      readonly header: MaterializedViewsControllerGetMaterializedViewsHeader
      readonly path: MaterializedViewsControllerGetMaterializedViewsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': MaterializedViewsControllerGetMaterializedViews200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PoliciesController_getPolicies: {
    readonly parameters: {
      readonly query?: PoliciesControllerGetPoliciesQuery
      readonly header: PoliciesControllerGetPoliciesHeader
      readonly path: PoliciesControllerGetPoliciesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PoliciesControllerGetPolicies200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PublicationsController_getPublications: {
    readonly parameters: {
      readonly query?: never
      readonly header: PublicationsControllerGetPublicationsHeader
      readonly path: PublicationsControllerGetPublicationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PublicationsControllerGetPublications200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly QueryController_runQuery: {
    readonly parameters: {
      readonly query?: never
      readonly header: QueryControllerRunQueryHeader
      readonly path: QueryControllerRunQueryPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': RunQueryBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TablesController_getTables: {
    readonly parameters: {
      readonly query?: TablesControllerGetTablesQuery
      readonly header: TablesControllerGetTablesHeader
      readonly path: TablesControllerGetTablesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': TablesControllerGetTables200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TriggersController_getTriggers: {
    readonly parameters: {
      readonly query?: TriggersControllerGetTriggersQuery
      readonly header: TriggersControllerGetTriggersHeader
      readonly path: TriggersControllerGetTriggersPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': TriggersControllerGetTriggers200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TypesController_getTypes: {
    readonly parameters: {
      readonly query?: TypesControllerGetTypesQuery
      readonly header: TypesControllerGetTypesHeader
      readonly path: TypesControllerGetTypesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': TypesControllerGetTypes200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ViewsController_getViews: {
    readonly parameters: {
      readonly query?: ViewsControllerGetViewsQuery
      readonly header: ViewsControllerGetViewsHeader
      readonly path: ViewsControllerGetViewsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ViewsControllerGetViews200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PlanFeaturesController_getPlanFeatures: {
    readonly parameters: {
      readonly query?: PlanFeaturesControllerGetPlanFeaturesQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanFeaturesResponse_Output
        }
      }
    }
  }
  readonly ProfileController_getProfile: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProfileResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProfileController_createProfile: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProfileResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProfileController_updateProfile: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateProfileBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProfileResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AccessTokensController_getAccessTokens: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AccessTokensControllerGetAccessTokens200ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AccessTokensController_createAccessToken: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateAccessTokenBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateAccessTokenResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AccessTokensController_getAccessToken: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AccessTokensControllerGetAccessTokenPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AccessToken_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AccessTokensController_deleteAccessToken: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AccessTokensControllerDeleteAccessTokenPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AccessToken_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UserAuditLogsController_getAuditLogs: {
    readonly parameters: {
      readonly query: UserAuditLogsControllerGetAuditLogsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UserAuditLogsResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProfileController_auditAccountLogin: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthGrantsController_listGrants: {
    readonly parameters: {
      readonly query?: OAuthGrantsControllerListGrantsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListUserOAuthGrantsResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly OAuthGrantsController_revokeOAuthGrant: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: OAuthGrantsControllerRevokeOAuthGrantPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PermissionsController_getPermissions: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PermissionsControllerGetPermissions200ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly getPermissionsV2: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UserPermissionsResponse_Output
        }
      }
    }
  }
  readonly ScopedAccessTokensController_getAccessTokens: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetScopedAccessTokensResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ScopedAccessTokensController_createAccessToken: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateScopedAccessTokenBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateScopedAccessTokenResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ScopedAccessTokensController_getAccessToken: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ScopedAccessTokensControllerGetAccessTokenPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetScopedAccessTokenResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ScopedAccessTokensController_deleteAccessToken: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ScopedAccessTokensControllerDeleteAccessTokenPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectsController_getProjects: {
    readonly parameters: {
      readonly query?: ProjectsControllerGetProjectsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListProjectsPaginatedResponse_Output
        }
      }
    }
  }
  readonly ProjectsController_createProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateProjectBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateProjectResponse_Output
        }
      }
    }
  }
  readonly ProjectsResourceWarningsController_getProjectsResourceWarnings: {
    readonly parameters: {
      readonly query?: ProjectsResourceWarningsControllerGetProjectsResourceWarningsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectsResourceWarningsControllerGetProjectsResourceWarnings200ApplicationJson
        }
      }
    }
  }
  readonly ProjectsController_getRegions: {
    readonly parameters: {
      readonly query: ProjectsControllerGetRegionsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': RegionsInfoPlatform_Output
        }
      }
    }
  }
  readonly ProjectsRefController_getProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectsRefControllerGetProjectPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectDetailResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectsRefController_deleteProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectsRefControllerDeleteProjectPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': RemoveProjectResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectsRefController_updateProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectsRefControllerUpdateProjectPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateProjectBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectRefResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ApiKeysLastUsedController_getApiKeysLastUsed: {
    readonly parameters: {
      readonly query?: ApiKeysLastUsedControllerGetApiKeysLastUsedQuery
      readonly header?: never
      readonly path: ApiKeysLastUsedControllerGetApiKeysLastUsedPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly AuthMetricsController_getAuthMetrics: {
    readonly parameters: {
      readonly query: AuthMetricsControllerGetAuthMetricsQuery
      readonly header?: never
      readonly path: AuthMetricsControllerGetAuthMetricsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly FunctionsLogsController_getCombinedStats: {
    readonly parameters: {
      readonly query: FunctionsLogsControllerGetCombinedStatsQuery
      readonly header?: never
      readonly path: FunctionsLogsControllerGetCombinedStatsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly FunctionsLogsController_getRequestStats: {
    readonly parameters: {
      readonly query: FunctionsLogsControllerGetRequestStatsQuery
      readonly header?: never
      readonly path: FunctionsLogsControllerGetRequestStatsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly FunctionsLogsController_getResourceUsage: {
    readonly parameters: {
      readonly query: FunctionsLogsControllerGetResourceUsageQuery
      readonly header?: never
      readonly path: FunctionsLogsControllerGetResourceUsagePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LogsController_getProjectLogsViaGetNew: {
    readonly parameters: {
      readonly query?: LogsControllerGetProjectLogsViaGetNewQuery
      readonly header?: never
      readonly path: LogsControllerGetProjectLogsViaGetNewPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LogsController_getProjectLogsViaPostNew: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogsControllerGetProjectLogsViaPostNewPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': GetProjectLogsBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  /** @deprecated */
  readonly LogsController_getProjectLogsViaGet: {
    readonly parameters: {
      readonly query?: LogsControllerGetProjectLogsViaGetQuery
      readonly header?: never
      readonly path: LogsControllerGetProjectLogsViaGetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  /** @deprecated */
  readonly LogsController_getProjectLogsViaPost: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogsControllerGetProjectLogsViaPostPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': GetProjectLogsBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  /** @deprecated */
  readonly LogsController_getProjectLogsOtelViaGet: {
    readonly parameters: {
      readonly query?: LogsControllerGetProjectLogsOtelViaGetQuery
      readonly header?: never
      readonly path: LogsControllerGetProjectLogsOtelViaGetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  /** @deprecated */
  readonly LogsController_getProjectLogsOtelViaPost: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogsControllerGetProjectLogsOtelViaPostPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': GetProjectLogsBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectMetricsController_getProjectMetrics: {
    readonly parameters: {
      readonly query: ProjectMetricsControllerGetProjectMetricsQuery
      readonly header?: never
      readonly path: ProjectMetricsControllerGetProjectMetricsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectMetricsOtelController_getProjectMetricsOtel: {
    readonly parameters: {
      readonly query: ProjectMetricsOtelControllerGetProjectMetricsOtelQuery
      readonly header?: never
      readonly path: ProjectMetricsOtelControllerGetProjectMetricsOtelPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UsageApiController_getProjectServiceHealth: {
    readonly parameters: {
      readonly query: UsageApiControllerGetProjectServiceHealthQuery
      readonly header?: never
      readonly path: UsageApiControllerGetProjectServiceHealthPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UsageApiController_getApiCounts: {
    readonly parameters: {
      readonly query?: UsageApiControllerGetApiCountsQuery
      readonly header?: never
      readonly path: UsageApiControllerGetApiCountsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UsageApiController_getApiRequestsCount: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: UsageApiControllerGetApiRequestsCountPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LogDrainController_listLogDrains: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogDrainControllerListLogDrainsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LogDrainControllerListLogDrains200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LogDrainController_createLogDrain: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogDrainControllerCreateLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateBackendParamsOpenapi
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LFBackend_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LogDrainController_updateLogDrain: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogDrainControllerUpdateLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateBackendParamsOpenapi
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LFBackend_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LogDrainController_deleteLogDrain: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogDrainControllerDeleteLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LogDrainController_patchLogDrain: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogDrainControllerPatchLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateBackendParamsOpenapi
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LFBackend_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LogDrainController_testLogDrain: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogDrainControllerTestLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BackendConnectionTest_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LogSettingsController_getLogSettings: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogSettingsControllerGetLogSettingsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectLogSettingsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LogSettingsController_updateLogSettings: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LogSettingsControllerUpdateLogSettingsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateProjectLogSettingsBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectLogSettingsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'scrape-project-metrics': {
    readonly parameters: {
      readonly query?: ScrapeProjectMetricsQuery
      readonly header?: never
      readonly path: ScrapeProjectMetricsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/openmetrics-text': ScrapeProjectMetrics200ApplicationOpenmetricsText
          readonly 'text/plain': ScrapeProjectMetrics200TextPlain
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ApiKeysController_createTemporaryApiKey: {
    readonly parameters: {
      readonly query: ApiKeysControllerCreateTemporaryApiKeyQuery
      readonly header?: never
      readonly path: ApiKeysControllerCreateTemporaryApiKeyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': TemporaryApiKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectsApiController_projectGraphql: {
    readonly parameters: {
      readonly query?: never
      readonly header: ProjectsApiControllerProjectGraphqlHeader
      readonly path: ProjectsApiControllerProjectGraphqlPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': Buffer
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectsApiController_projectOpenApi: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectsApiControllerProjectOpenApiPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectAddonController_getProjectAddons: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectAddonControllerGetProjectAddonsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectAddonsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectAddonController_updateAddon: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectAddonControllerUpdateAddonPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateAddonBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectAddonController_removeAddon: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectAddonControllerRemoveAddonPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PgbouncerConfigController_getPgbouncerConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PgbouncerConfigControllerGetPgbouncerConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PgbouncerConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PgbouncerConfigController_updatePgbouncerConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PgbouncerConfigControllerUpdatePgbouncerConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePgbouncerConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdatePoolingConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PgbouncerConfigController_getPgbouncerStatus: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PgbouncerConfigControllerGetPgbouncerStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PgbouncerStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PostgrestConfigController_getPostgRESTConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PostgrestConfigControllerGetPostgRESTConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetPostgrestConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PostgrestConfigController_updatePostgRESTConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PostgrestConfigControllerUpdatePostgRESTConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePostgrestConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdatePostgrestConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly RealtimeConfigController_getConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: RealtimeConfigControllerGetConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': RealtimeConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly RealtimeConfigController_updateConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: RealtimeConfigControllerUpdateConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateRealtimeConfigBody
      }
    }
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly RealtimeConfigController_shutdown: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: RealtimeConfigControllerShutdownPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SecretsConfigController_updateConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SecretsConfigControllerUpdateConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateSecretsConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateSecretsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SecretsConfigController_getJwtSecretUpdateStatus: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SecretsConfigControllerGetJwtSecretUpdateStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetJwtSecretUpdateStatus_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageConfigController_getConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageConfigControllerGetConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageConfigController_updateConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageConfigControllerUpdateConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateStorageConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SupavisorConfigController_getSupavisorConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SupavisorConfigControllerGetSupavisorConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SupavisorConfigControllerGetSupavisorConfig200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ContentController_getContent: {
    readonly parameters: {
      readonly query?: ContentControllerGetContentQuery
      readonly header?: never
      readonly path: ContentControllerGetContentPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetUserContentResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ContentController_updateWholeContent: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ContentControllerUpdateWholeContentPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpsertContentBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ContentController_deleteContents: {
    readonly parameters: {
      readonly query: ContentControllerDeleteContentsQuery
      readonly header?: never
      readonly path: ContentControllerDeleteContentsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ContentControllerDeleteContents200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ContentController_getContentCountV2: {
    readonly parameters: {
      readonly query?: ContentControllerGetContentCountV2Query
      readonly header?: never
      readonly path: ContentControllerGetContentCountV2Path
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetContentCountV2Response_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ContentFoldersController_getRootFolder: {
    readonly parameters: {
      readonly query?: ContentFoldersControllerGetRootFolderQuery
      readonly header?: never
      readonly path: ContentFoldersControllerGetRootFolderPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetUserContentFolderResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ContentFoldersController_createFolder: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ContentFoldersControllerCreateFolderPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateContentFolderBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateUserContentFolderResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ContentFoldersController_deleteFolder: {
    readonly parameters: {
      readonly query: ContentFoldersControllerDeleteFolderQuery
      readonly header?: never
      readonly path: ContentFoldersControllerDeleteFolderPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ContentFoldersController_getFolder: {
    readonly parameters: {
      readonly query?: ContentFoldersControllerGetFolderQuery
      readonly header?: never
      readonly path: ContentFoldersControllerGetFolderPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetUserContentFolderResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ContentFoldersController_updateFolder: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ContentFoldersControllerUpdateFolderPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateContentFolderBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ContentController_getContentById: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ContentControllerGetContentByIdPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetUserContentByIdResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DailyStatsController_getDailyStats: {
    readonly parameters: {
      readonly query: DailyStatsControllerGetDailyStatsQuery
      readonly header?: never
      readonly path: DailyStatsControllerGetDailyStatsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DatabasesController_getDatabases: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DatabasesControllerGetDatabasesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DatabasesControllerGetDatabases200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DatabasesStatusesController_getStatus: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DatabasesStatusesControllerGetStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DatabasesStatusesControllerGetStatus200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DbPasswordController_updatePassword: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DbPasswordControllerUpdatePasswordPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePasswordBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdatePasswordResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DiskController_getDisk: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DiskControllerGetDiskPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DiskResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DiskController_modifyDisk: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DiskControllerModifyDiskPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': DiskRequestBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DiskController_getDiskAutoscaleConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DiskControllerGetDiskAutoscaleConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DiskAutoscaleConfig_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DiskController_updateDiskAutoscaleConfig: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DiskControllerUpdateDiskAutoscaleConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateDiskAutoscaleConfig
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DiskAutoscaleConfig_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DiskController_getDiskUtilization: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: DiskControllerGetDiskUtilizationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DiskUtilMetricsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly InfraMonitoringController_getUsageMetrics: {
    readonly parameters: {
      readonly query: InfraMonitoringControllerGetUsageMetricsQuery
      readonly header?: never
      readonly path: InfraMonitoringControllerGetUsageMetricsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly LoadBalancersController_getLoadBalancers: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: LoadBalancersControllerGetLoadBalancersPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LoadBalancersControllerGetLoadBalancers200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectMembersController_getProjecMembers: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectMembersControllerGetProjecMembersPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectMembersResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectAdvisorNotificationsController_listNotificationExceptions: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectAdvisorNotificationsControllerListNotificationExceptionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListNotificationExceptionsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectAdvisorNotificationsController_createNotificationExceptions: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectAdvisorNotificationsControllerCreateNotificationExceptionsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateNotificationExceptionsBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateNotificationExceptionsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectAdvisorNotificationsController_deleteNotificationExceptions: {
    readonly parameters: {
      readonly query: ProjectAdvisorNotificationsControllerDeleteNotificationExceptionsQuery
      readonly header?: never
      readonly path: ProjectAdvisorNotificationsControllerDeleteNotificationExceptionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectAdvisorNotificationsController_updateNotificationExceptions: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectAdvisorNotificationsControllerUpdateNotificationExceptionsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateNotificationExceptionBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PauseController_pauseProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PauseControllerPauseProjectPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PauseController_getProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: PauseControllerGetProjectPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PauseStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectPrivateLinkController_getPrivateLink: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectPrivateLinkControllerGetPrivateLinkPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetPrivateLinkResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectPrivateLinkController_addAwsAccountToPrivateLink: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectPrivateLinkControllerAddAwsAccountToPrivateLinkPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': AddAwsAccountToPrivateLinkBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectPrivateLinkController_removeAwsAccountFromPrivateLink: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectPrivateLinkControllerRemoveAwsAccountFromPrivateLinkPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectPrivateLinkController_removeAwsAccountFromPrivateLinkForDatabase: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectPrivateLinkControllerRemoveAwsAccountFromPrivateLinkForDatabasePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v0-promote-a-read-replica': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V0PromoteAReadReplicaPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': PromoteReadReplicaBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ResizeController_resizeDatabase: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ResizeControllerResizeDatabasePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ResizeBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly RestartController_restartProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: RestartControllerRestartProjectPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': RestartProjectBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly RestartServicesController_restartServices: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: RestartServicesControllerRestartServicesPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': RestartServicesBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UnpauseController_unpauseProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: UnpauseControllerUnpauseProjectPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UnpauseProjectBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UnpauseProjectResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UnpauseController_getAvailableImageVersions: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: UnpauseControllerGetAvailableImageVersionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UnpauseProjectAvailableVersionsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectRunLintsController_runProjectLints: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectRunLintsControllerRunProjectLintsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetProjectLintsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectServiceVersionsController_getServiceVersions: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectServiceVersionsControllerGetServiceVersionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ServiceVersions_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SettingsController_getProjectSettings: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SettingsControllerGetProjectSettingsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectSettingsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SensitivityController_updateProjectSensitivity: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SensitivityControllerUpdateProjectSensitivityPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': MarkSensitiveBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectSensitivityResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectStatusController_getStatus: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectStatusControllerGetStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectTransferController_transferProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectTransferControllerTransferProjectPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': TransferProjectBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectTransferController_previewTransfer: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectTransferControllerPreviewTransferPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': TransferProjectBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PreviewProjectTransferResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ProjectWakeController_wakeUpProject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: ProjectWakeControllerWakeUpProjectPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectWakeResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelineRegionsController_getRegions: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PipelineRegionsResponse_Output
        }
      }
    }
  }
  readonly V2SourcesController_getPublications: {
    readonly parameters: {
      readonly query?: V2SourcesControllerGetPublicationsQuery
      readonly header?: never
      readonly path: V2SourcesControllerGetPublicationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ReadPublicationsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly V2SourcesController_getPublication: {
    readonly parameters: {
      readonly query?: V2SourcesControllerGetPublicationQuery
      readonly header?: never
      readonly path: V2SourcesControllerGetPublicationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PublicationDetailsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly V2SourcesController_putPublication: {
    readonly parameters: {
      readonly query?: V2SourcesControllerPutPublicationQuery
      readonly header?: never
      readonly path: V2SourcesControllerPutPublicationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': PutPublicationBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PublicationDetailsResponse_Output
        }
      }
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PublicationDetailsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly V2SourcesController_deletePublication: {
    readonly parameters: {
      readonly query?: V2SourcesControllerDeletePublicationQuery
      readonly header?: never
      readonly path: V2SourcesControllerDeletePublicationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly V2SourcesController_getTables: {
    readonly parameters: {
      readonly query?: V2SourcesControllerGetTablesQuery
      readonly header?: never
      readonly path: V2SourcesControllerGetTablesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ReadTablesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly V2SourcesController_getTableColumns: {
    readonly parameters: {
      readonly query?: V2SourcesControllerGetTableColumnsQuery
      readonly header?: never
      readonly path: V2SourcesControllerGetTableColumnsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ReadColumnsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DestinationsController_getDestinations: {
    readonly parameters: {
      readonly query?: DestinationsControllerGetDestinationsQuery
      readonly header?: never
      readonly path: DestinationsControllerGetDestinationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DestinationsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DestinationsController_createDestination: {
    readonly parameters: {
      readonly query?: DestinationsControllerCreateDestinationQuery
      readonly header?: never
      readonly path: DestinationsControllerCreateDestinationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateDestinationBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateDestinationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DestinationsPipelinesController_createDestinationPipeline: {
    readonly parameters: {
      readonly query?: DestinationsPipelinesControllerCreateDestinationPipelineQuery
      readonly header?: never
      readonly path: DestinationsPipelinesControllerCreateDestinationPipelinePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateReplicationDestinationPipelineBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateDestinationPipelineResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DestinationsPipelinesController_updateDestinationPipeline: {
    readonly parameters: {
      readonly query?: DestinationsPipelinesControllerUpdateDestinationPipelineQuery
      readonly header?: never
      readonly path: DestinationsPipelinesControllerUpdateDestinationPipelinePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateReplicationDestinationPipelineBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DestinationsPipelinesController_deleteDestinationPipeline: {
    readonly parameters: {
      readonly query?: DestinationsPipelinesControllerDeleteDestinationPipelineQuery
      readonly header?: never
      readonly path: DestinationsPipelinesControllerDeleteDestinationPipelinePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DeleteDestinationPipelineResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 423: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DestinationsController_validateDestination: {
    readonly parameters: {
      readonly query?: DestinationsControllerValidateDestinationQuery
      readonly header?: never
      readonly path: DestinationsControllerValidateDestinationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ValidateDestinationBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ValidateDestinationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DestinationsController_getDestination: {
    readonly parameters: {
      readonly query?: DestinationsControllerGetDestinationQuery
      readonly header?: never
      readonly path: DestinationsControllerGetDestinationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DestinationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DestinationsController_updateDestination: {
    readonly parameters: {
      readonly query?: DestinationsControllerUpdateDestinationQuery
      readonly header?: never
      readonly path: DestinationsControllerUpdateDestinationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateDestinationBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly DestinationsController_deleteDestination: {
    readonly parameters: {
      readonly query?: DestinationsControllerDeleteDestinationQuery
      readonly header?: never
      readonly path: DestinationsControllerDeleteDestinationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_getPipelines: {
    readonly parameters: {
      readonly query?: PipelinesControllerGetPipelinesQuery
      readonly header?: never
      readonly path: PipelinesControllerGetPipelinesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PipelinesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_createPipeline: {
    readonly parameters: {
      readonly query?: PipelinesControllerCreatePipelineQuery
      readonly header?: never
      readonly path: PipelinesControllerCreatePipelinePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreatePipelineBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreatePipelineResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_validatePipeline: {
    readonly parameters: {
      readonly query?: PipelinesControllerValidatePipelineQuery
      readonly header?: never
      readonly path: PipelinesControllerValidatePipelinePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ValidatePipelineBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ValidatePipelineResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_getPipeline: {
    readonly parameters: {
      readonly query?: PipelinesControllerGetPipelineQuery
      readonly header?: never
      readonly path: PipelinesControllerGetPipelinePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PipelineResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_updatePipeline: {
    readonly parameters: {
      readonly query?: PipelinesControllerUpdatePipelineQuery
      readonly header?: never
      readonly path: PipelinesControllerUpdatePipelinePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePipelineBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_deletePipeline: {
    readonly parameters: {
      readonly query?: PipelinesControllerDeletePipelineQuery
      readonly header?: never
      readonly path: PipelinesControllerDeletePipelinePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 423: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_getPipelineReplicationStatus: {
    readonly parameters: {
      readonly query?: PipelinesControllerGetPipelineReplicationStatusQuery
      readonly header?: never
      readonly path: PipelinesControllerGetPipelineReplicationStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PipelineReplicationStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_restartPipeline: {
    readonly parameters: {
      readonly query?: PipelinesControllerRestartPipelineQuery
      readonly header?: never
      readonly path: PipelinesControllerRestartPipelinePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_rollbackTables: {
    readonly parameters: {
      readonly query?: PipelinesControllerRollbackTablesQuery
      readonly header?: never
      readonly path: PipelinesControllerRollbackTablesPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': RollbackTablesBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': RollbackTablesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_startPipeline: {
    readonly parameters: {
      readonly query?: PipelinesControllerStartPipelineQuery
      readonly header?: never
      readonly path: PipelinesControllerStartPipelinePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_getPipelineStatus: {
    readonly parameters: {
      readonly query?: PipelinesControllerGetPipelineStatusQuery
      readonly header?: never
      readonly path: PipelinesControllerGetPipelineStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PipelineStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_stopPipeline: {
    readonly parameters: {
      readonly query?: PipelinesControllerStopPipelineQuery
      readonly header?: never
      readonly path: PipelinesControllerStopPipelinePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_getPipelineVersion: {
    readonly parameters: {
      readonly query?: PipelinesControllerGetPipelineVersionQuery
      readonly header?: never
      readonly path: PipelinesControllerGetPipelineVersionPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PipelineVersionResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly PipelinesController_updatePipelineVersion: {
    readonly parameters: {
      readonly query?: PipelinesControllerUpdatePipelineVersionQuery
      readonly header?: never
      readonly path: PipelinesControllerUpdatePipelineVersionPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePipelineVersionBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SourcesController_getSources: {
    readonly parameters: {
      readonly query?: SourcesControllerGetSourcesQuery
      readonly header?: never
      readonly path: SourcesControllerGetSourcesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SourcesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SourcesController_createSource: {
    readonly parameters: {
      readonly query?: SourcesControllerCreateSourceQuery
      readonly header?: never
      readonly path: SourcesControllerCreateSourcePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateSourceResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SourcesController_getPublications: {
    readonly parameters: {
      readonly query?: SourcesControllerGetPublicationsQuery
      readonly header?: never
      readonly path: SourcesControllerGetPublicationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PublicationsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SourcesController_createPublication: {
    readonly parameters: {
      readonly query?: SourcesControllerCreatePublicationQuery
      readonly header?: never
      readonly path: SourcesControllerCreatePublicationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreatePublicationBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SourcesController_updatePublication: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SourcesControllerUpdatePublicationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePublicationBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SourcesController_deletePublication: {
    readonly parameters: {
      readonly query?: SourcesControllerDeletePublicationQuery
      readonly header?: never
      readonly path: SourcesControllerDeletePublicationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SourcesController_getCostEstimate: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: SourcesControllerGetCostEstimatePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CostEstimateResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SourcesController_getTables: {
    readonly parameters: {
      readonly query?: SourcesControllerGetTablesQuery
      readonly header?: never
      readonly path: SourcesControllerGetTablesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': TablesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TenantsController_deleteTenant: {
    readonly parameters: {
      readonly query?: TenantsControllerDeleteTenantQuery
      readonly header?: never
      readonly path: TenantsControllerDeleteTenantPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 423: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TenantsSourcesController_createTenantSource: {
    readonly parameters: {
      readonly query?: TenantsSourcesControllerCreateTenantSourceQuery
      readonly header?: never
      readonly path: TenantsSourcesControllerCreateTenantSourcePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateTenantSourceResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly ResetPasswordController_resetPassword: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ResetPasswordBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly SignUpController_signUp: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': SignUpBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageAnalyticsBucketsController_getBuckets: {
    readonly parameters: {
      readonly query?: StorageAnalyticsBucketsControllerGetBucketsQuery
      readonly header?: never
      readonly path: StorageAnalyticsBucketsControllerGetBucketsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageAnalyticsBucketsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageAnalyticsBucketsController_createBucket: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageAnalyticsBucketsControllerCreateBucketPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateStorageAnalyticsBucketBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageAnalyticsBucketResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageAnalyticsBucketIdController_deleteBucket: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageAnalyticsBucketIdControllerDeleteBucketPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageAnalyticsBucketDeleteResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageAnalyticsBucketNamespacesController_getNamespaces: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageAnalyticsBucketNamespacesControllerGetNamespacesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NamespacesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageAnalyticsBucketNamespacesController_createNamespace: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageAnalyticsBucketNamespacesControllerCreateNamespacePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateNamespaceBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageAnalyticsBucketNamespaceController_deleteNamespace: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageAnalyticsBucketNamespaceControllerDeleteNamespacePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageAnalyticsBucketNamespaceTablesController_getTables: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageAnalyticsBucketNamespaceTablesControllerGetTablesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageAnalyticsBucketNamespaceTablesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageAnalyticsBucketNamespaceTablesController_createTable: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageAnalyticsBucketNamespaceTablesControllerCreateTablePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateNamespaceTableBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NamespaceTableResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageAnalyticsBucketNamespaceTableController_dropTable: {
    readonly parameters: {
      readonly query?: StorageAnalyticsBucketNamespaceTableControllerDropTableQuery
      readonly header?: never
      readonly path: StorageAnalyticsBucketNamespaceTableControllerDropTablePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageArchiveController_getArchive: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageArchiveControllerGetArchivePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetArchiveResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageArchiveController_createArchive: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageArchiveControllerCreateArchivePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageBucketsController_getBuckets: {
    readonly parameters: {
      readonly query?: StorageBucketsControllerGetBucketsQuery
      readonly header?: never
      readonly path: StorageBucketsControllerGetBucketsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageBucketsControllerGetBuckets200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageBucketsController_createBucket: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageBucketsControllerCreateBucketPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateStorageBucketBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageBucketIdController_getBucket: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageBucketIdControllerGetBucketPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageBucketResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageBucketIdController_deleteBucket: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageBucketIdControllerDeleteBucketPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageBucketIdController_updateBucket: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageBucketIdControllerUpdateBucketPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateStorageBucketBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageBucketIdController_emptyBucket: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageBucketIdControllerEmptyBucketPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageBucketLifecycleController_getBucketLifecycle: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageBucketLifecycleControllerGetBucketLifecyclePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BucketLifecycleResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageBucketLifecycleController_updateBucketLifecycle: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageBucketLifecycleControllerUpdateBucketLifecyclePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateBucketLifecycleBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BucketLifecycleResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageBucketLifecycleController_deleteBucketLifecycle: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageBucketLifecycleControllerDeleteBucketLifecyclePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageObjectsController_deleteObjects: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageObjectsControllerDeleteObjectsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': DeleteObjectsBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageObjectsController_copyObject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageObjectsControllerCopyObjectPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CopyObjectBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CopyObjectResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageObjectsController_getObjects: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageObjectsControllerGetObjectsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': GetObjectsBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageObjectsControllerGetObjects201ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageObjectsController_getObjectsV2: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageObjectsControllerGetObjectsV2Path
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': GetObjectsV2Body
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageListResponseV2_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageObjectsController_moveObject: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageObjectsControllerMoveObjectPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': MoveObjectBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageObjectsController_createPublicUrl: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageObjectsControllerCreatePublicUrlPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': GetPublicUrlBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PublicUrlResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageObjectsController_createSignedUrl: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageObjectsControllerCreateSignedUrlPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': GetSignedUrlBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SignedUrlResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageObjectsController_createSignedUrls: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageObjectsControllerCreateSignedUrlsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': GetSignedUrlsBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageObjectsControllerCreateSignedUrls201ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageCdnController_purgeBucketCache: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageCdnControllerPurgeBucketCachePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': PurgeBucketCacheBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageCdnController_purgeObjectCache: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageCdnControllerPurgeObjectCachePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': PurgeObjectCacheBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageS3CredentialsController_getAllCredentials: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageS3CredentialsControllerGetAllCredentialsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetStorageCredentialsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageS3CredentialsController_createCredential: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageS3CredentialsControllerCreateCredentialPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateStorageCredentialBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateStorageCredentialResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageS3CredentialsController_deleteCredential: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageS3CredentialsControllerDeleteCredentialPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageJwksController_listJwks: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageJwksControllerListJwksPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListJwksResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageJwksController_createStandbyJwk: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageJwksControllerCreateStandbyJwkPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateStandbyJwkBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateStandbyJwkResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageJwksController_swapStandbyJwk: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageJwksControllerSwapStandbyJwkPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageJwksController_toggleJwk: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageJwksControllerToggleJwkPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ToggleJwkBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ToggleJwkResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageJwksController_deleteJwk: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageJwksControllerDeleteJwkPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageVectorBucketsController_getBuckets: {
    readonly parameters: {
      readonly query?: StorageVectorBucketsControllerGetBucketsQuery
      readonly header?: never
      readonly path: StorageVectorBucketsControllerGetBucketsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageVectorBucketsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageVectorBucketsController_createBucket: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageVectorBucketsControllerCreateBucketPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateStorageVectorBucketBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageVectorBucketIdController_getBucket: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageVectorBucketIdControllerGetBucketPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageVectorBucketResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageVectorBucketIdController_deleteBucket: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageVectorBucketIdControllerDeleteBucketPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageVectorBucketIdIndexesController_getBucketIndexes: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageVectorBucketIdIndexesControllerGetBucketIndexesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageVectorBucketListIndexesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageVectorBucketIdIndexesController_createBucketIndex: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageVectorBucketIdIndexesControllerCreateBucketIndexPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateBucketIndexBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StorageVectorBucketIdIndexesController_deleteBucketIndex: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: StorageVectorBucketIdIndexesControllerDeleteBucketIndexPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StripeAtlasPerkApplicationController_fetchAtlasApplication: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': PerkApplicationLookupBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PerkApplicationDataResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly StripeAtlasPerkApplicationController_completeStripeAtlasFlow: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': StripeAtlasCompleteApplicationRequestBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly InvoicesController_getOverdueInvoices: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': InvoicesControllerGetOverdueInvoices200ApplicationJson
        }
      }
    }
  }
  readonly AccountRequestsController_getAccountRequest: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AccountRequestsControllerGetAccountRequestPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AccountRequestDetailsDto_Output
        }
      }
    }
  }
  readonly AccountRequestsController_confirmAccountRequest: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: AccountRequestsControllerConfirmAccountRequestPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ConfirmResponseDto_Output
        }
      }
    }
  }
  readonly SetupIntentController_setUpPaymentMethod: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': SetupIntentRequest
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SetupIntentResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly CsatController_submit: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CsatBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CsatResponse_Output
        }
      }
    }
  }
  readonly VerifyEmailController_verifyEmail: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': VerifyEmailBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': VerifyEmailResponse_Output
        }
      }
    }
  }
  readonly TelemetryEventController_sendServerEventV2: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': TelemetryEventBodyV2
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TelemetryFeatureFlagsController_callFeatureFlag: {
    readonly parameters: {
      readonly query?: TelemetryFeatureFlagsControllerCallFeatureFlagQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': TelemetryCallFeatureFlagsResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TelemetryFeatureFlagsController_trackFeatureFlag: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': TelemetryFeatureFlagBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TelemetryGroupsController_groupIdentify: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': TelemetryGroupsIdentityBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TelemetryGroupsController_groupReset: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': TelemetryGroupsResetBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TelemetryIdentifyController_identifyV2: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': TelemetryIdentifyBodyV2
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TelemetryResetController_reset: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly TelemetryStreamController_streamEvents: {
    readonly parameters: {
      readonly query?: TelemetryStreamControllerStreamEventsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly UpdateEmailController_updateEmail: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateEmailBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly VercelRedirectController_getRedirectUrl: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: VercelRedirectControllerGetRedirectUrlPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': VercelRedirectResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WarehouseController_deleteWarehouse: {
    readonly parameters: {
      readonly query?: WarehouseControllerDeleteWarehouseQuery
      readonly header?: never
      readonly path: WarehouseControllerDeleteWarehousePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': WarehouseDeleteResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 423: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WarehouseController_getCatalog: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: WarehouseControllerGetCatalogPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': WarehouseCatalogResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WarehouseController_updateCatalog: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: WarehouseControllerUpdateCatalogPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateWarehouseCatalogBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': WarehouseCatalogResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WarehouseMetricsController_getMetrics: {
    readonly parameters: {
      readonly query: WarehouseMetricsControllerGetMetricsQuery
      readonly header?: never
      readonly path: WarehouseMetricsControllerGetMetricsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': WarehouseMetricsResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WarehouseController_resync: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: WarehouseControllerResyncPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': WarehouseRepairResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WarehouseController_setup: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: WarehouseControllerSetupPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': WarehouseSetupBody
      }
    }
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': WarehouseSetupResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WarehouseController_getSetupStatus: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: WarehouseControllerGetSetupStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': WarehouseSetupStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WarehouseController_getTables: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: WarehouseControllerGetTablesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': WarehouseTablesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WarehouseController_detachTable: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: WarehouseControllerDetachTablePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WorkflowRunController_listWorkflowRuns: {
    readonly parameters: {
      readonly query?: WorkflowRunControllerListWorkflowRunsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': WorkflowRunControllerListWorkflowRuns200ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly WorkflowRunController_getWorkflowRunLogs: {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: WorkflowRunControllerGetWorkflowRunLogsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'text/plain': WorkflowRunControllerGetWorkflowRunLogs200TextPlain
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
}
