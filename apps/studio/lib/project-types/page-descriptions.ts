/**
 * What each project page is for, in a few words, keyed by the path after `/project/:ref/`. The
 * longest matching prefix wins, so `database/backups/pitr` can differ from `database/backups`.
 *
 * PROTOTYPE: covers the pages Serverless can't use, where navigation describes a page before
 * anyone opens it. Extend it before using it for every page.
 */
const PAGE_DESCRIPTIONS: Record<string, string> = {
  functions: 'Run server-side logic close to your users',
  compute: 'Run managed compute in isolation next to your database',
  realtime: 'Send messages, presence and database changes to clients',
  observability: 'Reports on usage and query performance',
  'query-performance': 'Find and speed up slow queries',
  advisors: 'Security and performance checks for your project',
  issues: 'Security and performance checks for your project',
  integrations: 'Connect your project to other tools and services',
  'integrations/cron': 'Run SQL or functions on a schedule',
  'integrations/queues': 'Durable message queues in Postgres',
  'integrations/vault': 'Store secrets encrypted in your database',
  branches: 'Try changes on a copy of your project before they go live',
  merge: 'Review and merge a branch into your project',

  'database/functions': 'Postgres functions you can call from SQL or the Data API',
  'database/triggers': 'Run a function whenever rows change',
  'database/indexes': 'Speed up queries on large tables',
  'database/extensions': 'Add features to Postgres, like vectors and scheduled jobs',
  'database/policies': 'Row Level Security rules for who can read and write rows',
  'database/roles': 'Postgres roles and what they can access',
  'database/types': 'Enumerated types for your columns',
  'database/publications': 'Choose which tables stream their changes',
  'database/migrations': 'Schema changes applied to your database',
  'database/column-privileges': 'Control who can read and write each column',
  'database/settings': 'Connection pooling, SSL and network settings for Postgres',
  'database/pipelines': 'Copy your data to other databases and warehouses',
  'database/backups': 'Restore your database from daily backups',
  'database/backups/pitr': 'Restore your database to any point in time',
  'database/backups/restore-to-new-project': 'Copy a backup into a new project',

  'auth/overview': 'Sign-ups, sign-ins and active users at a glance',
  'auth/audit-logs': 'A record of sign-ins and account changes',
  'auth/hooks': 'Customize Auth with your own functions or HTTP endpoints',
  'auth/oauth-apps': 'Apps that sign users in through your project',
  'auth/oauth-server': 'Make your project an OAuth provider for other apps',
  'auth/passkeys': 'Let users sign in with their device instead of a password',
  'auth/performance': "Tune your Auth server's connections",
  'auth/protection': 'CAPTCHA and other defenses against abuse',
  'auth/rate-limits': 'Limit how often Auth endpoints can be called',
  'auth/sessions': 'Control how long users stay signed in',
  'auth/third-party': 'Accept sign-ins from another auth provider',

  'storage/analytics': 'Store data in Iceberg tables for analytics',
  'storage/vectors': 'Store and search vector embeddings',
  'storage/s3': 'Connect to Storage with S3 clients',
  'storage/signing-keys': 'Keys that sign URLs for private files',

  'settings/api': 'Schemas and limits for the Data API',
  'settings/addons': 'Extras like an IPv4 address and a custom domain',
  'settings/log-drains': 'Send logs to your own logging service',
  'settings/code-configuration': 'Compare the live configuration with your config.toml',
  'settings/dashboard': 'Query preferences for the dashboard',
  'settings/webhooks': 'Get notified about events in your project',
}

/** What the page at `url` is for, or undefined when it has no description yet */
export function getPageDescription(url: string): string | undefined {
  const match = url.split(/[?#]/)[0].match(/^\/project\/[^/]+\/(.+?)\/?$/)
  if (!match) return undefined
  const segments = match[1].split('/')
  for (let length = segments.length; length > 0; length--) {
    const description = PAGE_DESCRIPTIONS[segments.slice(0, length).join('/')]
    if (description !== undefined) return description
  }
  return undefined
}
