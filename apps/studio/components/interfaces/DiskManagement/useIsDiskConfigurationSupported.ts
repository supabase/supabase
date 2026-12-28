import { useFlag } from 'common'

import {
  useIsAwsCloudProvider,
  useIsAwsK8sCloudProvider,
  useIsAwsNimbusCloudProvider,
  useIsHighAvailability,
} from '@/hooks/misc/useSelectedProject'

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

/**
 * Whether disk configuration is available for the project: all AWS projects, plus AWS (Revamped)
 * and AWS (Nimbus) projects with V3 disk modification enabled.
 *
 * Use this to gate disk configuration UI. `useIsV3DiskModificationEnabled` is narrower (it is
 * `false` for plain AWS projects), so only use it for behaviour specific to the V3 flow.
 */
export function useIsDiskConfigurationSupported() {
  const isAws = useIsAwsCloudProvider()
  const isV3DiskModificationEnabled = useIsV3DiskModificationEnabled()

  return isAws || isV3DiskModificationEnabled
}
