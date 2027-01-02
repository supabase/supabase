interface CreationStatusInput {
  isSourceAvailabilityPending: boolean
  hasDatabaseRegionLookupFailed: boolean
  isDatabaseRegionBlocked: boolean
  isPreparingRegion: boolean
  hasRegionPreparationFailed: boolean
  canPrepareRegion: boolean
}

/** Screen-reader status for the creation sheet's setup steps, in order of precedence. */
export const getCreationStatusText = ({
  isSourceAvailabilityPending,
  hasDatabaseRegionLookupFailed,
  isDatabaseRegionBlocked,
  isPreparingRegion,
  hasRegionPreparationFailed,
  canPrepareRegion,
}: CreationStatusInput) => {
  if (isSourceAvailabilityPending) return 'Checking pipeline sources'
  if (hasDatabaseRegionLookupFailed) return 'Couldn’t load your database region.'
  if (isDatabaseRegionBlocked) return 'Loading the database region'
  if (isPreparingRegion) return 'Preparing pipeline region'
  if (hasRegionPreparationFailed) return 'Failed to prepare pipeline region.'
  if (canPrepareRegion) return 'Pipeline region is ready'
  return ''
}
