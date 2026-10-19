import type { VaultSecret } from '@/types';

/** Vault secret names the PostHog settings are stored under. */
export const SENTRY_SECRET_NAMES = {
  Dsn: 'Sentry_Dsn',
} as const

const SECRET_NAME_SET = new Set<string>(Object.values(SENTRY_SECRET_NAMES))

/** The Vault secrets that belong to PostHog, including a partial set left by a failed save. */
export const getSentrySecrets = <T extends Pick<VaultSecret, 'name'>>(secrets: T[]) =>
  secrets.filter((secret) => SECRET_NAME_SET.has(secret.name))

/** Sentry counts as installed once every one of its settings has been saved to Vault. */
export const isSentryInstalled = (secrets: Pick<VaultSecret, 'name'>[]) =>
  Object.values(SENTRY_SECRET_NAMES).every((name) => secrets.some((secret) => secret.name === name))
