import { z } from 'zod'

const contentListingIconKindSchema = z.enum([
  'braces',
  'otlp',
  'datadog',
  'grafana',
  'cloud',
  'sentry',
  'axiom',
  'last9',
  'bronto',
  'server',
])

const contentListingIconChipSchema = z.object({
  kind: contentListingIconKindSchema,
  color: z.string().min(1),
  bg: z.string().min(1),
})

export const contentListingIconSchema = z.union([z.string().min(1), contentListingIconChipSchema])

export const contentListingItemSchema = z.object({
  title: z.string().min(1),
  href: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  /** Shown under the title on grid cards, before the description. */
  subtitle: z.string().min(1).optional(),
  icon: contentListingIconSchema.optional(),
  hasLightIcon: z.boolean().optional(),
  badge: z.string().min(1).optional(),
  /** Grid cards only. Defaults to inline (next to the title), matching existing usage. */
  badgePosition: z.enum(['inline', 'below']).optional(),
  /**
   * When set, the item is omitted unless `isFeatureEnabled(feature)` is true.
   * Use for SDK- or product-gated links (e.g. `sdk:dart`) inside a shared listing.
   */
  feature: z.string().min(1).optional(),
})

export const contentListingGroupTypeSchema = z.enum(['list', 'grid', 'progression'])

export const contentListingGridColumnsSchema = z.union([z.literal(2), z.literal(3), z.literal(4)])

export const contentListingHeadingLevelSchema = z.enum(['h2', 'h3', 'h4'])

export const contentListingGroupSchema = z.object({
  id: z.string().min(1),
  heading: z.string().min(1).optional(),
  headingAnchor: z.string().min(1).optional(),
  /** Id of an existing heading that names this group. Used as aria-labelledby. */
  labelledBy: z.string().min(1).optional(),
  headingLevel: contentListingHeadingLevelSchema.optional(),
  description: z.string().optional(),
  type: contentListingGroupTypeSchema.optional(),
  columns: contentListingGridColumnsSchema.optional(),
  items: z.array(contentListingItemSchema).min(1),
})
