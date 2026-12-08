import { ProjectLayoutWithAuth } from '@/components/layouts/ProjectLayout'
import { ScaleUpgradeState } from '@/components/layouts/ProjectLayout/ScaleUpgradeState'

/** The compute upgrade's own page, at /project/:ref/upgrade */
export const ScaleUpgradePage = () => (
  <ProjectLayoutWithAuth product="Upgrade" browserTitle={{ section: 'Upgrade' }}>
    <ScaleUpgradeState />
  </ProjectLayoutWithAuth>
)
