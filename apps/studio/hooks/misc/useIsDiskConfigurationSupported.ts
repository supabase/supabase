import { useFlag } from 'common'

import {
  useIsAwsCloudProvider,
  useIsAwsK8sCloudProvider,
  useIsAwsNimbusCloudProvider,
  useIsHighAvailability,
} from './useSelectedProject'

/**
 * AWS (Revamped) and AWS (Nimbus) projects can change disk size, IOPS and throughput only while
 * `enableV3DiskModification` is on for them. The API rejects those changes otherwise, and always
 * for High Availability projects.
 */
export function useIsV3DiskModificationEnabled() {
  const isAwsK8s = useIsAwsK8sCloudProvider()
  const isAwsNimbus = useIsAwsNimbusCloudProvider()
  const isHighAvailability = useIsHighAvailability()
  const isFlagEnabled = useFlag('enableV3DiskModification')

  return (isAwsK8s || isAwsNimbus) && !isHighAvailability && isFlagEnabled === true
}

export function useIsDiskConfigurationSupported() {
  const isAws = useIsAwsCloudProvider()
  const isV3DiskModificationEnabled = useIsV3DiskModificationEnabled()

  return isAws || isV3DiskModificationEnabled
}
