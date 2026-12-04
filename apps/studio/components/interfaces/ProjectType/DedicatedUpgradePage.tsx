import { ProjectLayoutWithAuth } from '@/components/layouts/ProjectLayout'
import { DedicatedUpgradeState } from '@/components/layouts/ProjectLayout/DedicatedUpgradeState'

/** The upgrade to Dedicated's own page, at /project/:ref/upgrade */
export const DedicatedUpgradePage = () => (
  <ProjectLayoutWithAuth product="Upgrade" browserTitle={{ section: 'Upgrade' }}>
    <DedicatedUpgradeState />
  </ProjectLayoutWithAuth>
)
