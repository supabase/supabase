import {
  createSerializer,
  parseAsArrayOf,
  parseAsBoolean,
  parseAsString,
  parseAsStringLiteral,
} from 'nuqs'

import { USAGE_GROUP_BYS, USAGE_INTERVALS, type UsageMeterParams } from './UsageMeter.utils'

export const usageMeterParsers = {
  sku: parseAsArrayOf(parseAsString).withDefault([]),
  bk: parseAsArrayOf(parseAsString).withDefault([]),
  project: parseAsArrayOf(parseAsString).withDefault([]),
  from: parseAsString,
  to: parseAsString,
  interval: parseAsStringLiteral(USAGE_INTERVALS),
  group: parseAsStringLiteral(USAGE_GROUP_BYS),
  cum: parseAsBoolean.withDefault(false),
}

const serializeUsageMeterParams = createSerializer(usageMeterParsers)

/** The meter page's URL, e.g. for deep links from the usage overview or an invoice. */
export const getUsageMeterUrl = (
  slug: string,
  meter: string,
  params: Partial<UsageMeterParams> = {}
) => serializeUsageMeterParams(`/org/${slug}/usage/${encodeURIComponent(meter)}`, params)
