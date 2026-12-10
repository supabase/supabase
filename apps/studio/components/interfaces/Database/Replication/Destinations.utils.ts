type RegionRef = { clusterId?: string | null; regionName?: string | null }

const DEFAULT_REGION_LABEL = 'the default region'

const joinWithAnd = (items: string[]) =>
  items.length > 1
    ? `${items.slice(0, -1).join(', ')}${items.length > 2 ? ',' : ''} and ${items.at(-1)}`
    : (items[0] ?? '')

export const getWarningMessage = ({
  isRegionsError,
  sourceErrorRegions,
  failedRegions,
  hasVisibleOtherRegions,
}: {
  isRegionsError: boolean
  /** Regions whose sources request failed */
  sourceErrorRegions: RegionRef[]
  /** Regions whose destinations or pipelines request failed */
  failedRegions: RegionRef[]
  hasVisibleOtherRegions: boolean
}) => {
  const hasSourceErrors = sourceErrorRegions.length > 0
  const hasClusterErrors = failedRegions.length > 0
  const hasGeneralErrors = isRegionsError || hasSourceErrors
  const hasSingleFailedRegion = failedRegions.length === 1
  const failedRegionName = failedRegions[0]?.regionName ?? DEFAULT_REGION_LABEL
  const otherRegionsDescription = hasVisibleOtherRegions
    ? ' Pipelines from other regions are still shown.'
    : ''

  if (!hasGeneralErrors) {
    return {
      title: hasSingleFailedRegion
        ? `Could not load results from ${failedRegionName}`
        : 'Could not load results from some regions',
      description: hasSingleFailedRegion
        ? `Any pipelines in this region are missing from this view.${otherRegionsDescription}`
        : 'Any pipelines in the following regions are missing from this view:',
    }
  }

  const unavailableInformation = [
    isRegionsError && 'the region list',
    hasSourceErrors &&
      (sourceErrorRegions.every(({ clusterId }) => clusterId === undefined)
        ? 'setup details'
        : `setup details for ${sourceErrorRegions.map(({ regionName }) => regionName ?? DEFAULT_REGION_LABEL).join(', ')}`),
    hasClusterErrors && `results from ${hasSingleFailedRegion ? failedRegionName : 'some regions'}`,
  ].filter((item): item is string => Boolean(item))

  const information = joinWithAnd(unavailableInformation) || 'Pipeline information'
  const verb = unavailableInformation.length === 1 && isRegionsError ? 'is' : 'are'

  return {
    title: 'Could not load pipeline information',
    description: `${information.charAt(0).toUpperCase()}${information.slice(1)} ${verb} unavailable.${failedRegions.length > 1 ? '' : otherRegionsDescription}`,
  }
}
