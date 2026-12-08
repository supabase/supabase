import { useParams } from '@tanstack/react-router'
import { useIsLoggedIn } from 'common'

import { useOrganizationsQuery } from '@/data/organizations/organizations-query'
import { useProjectDetailQuery } from '@/data/projects/project-detail-query'

export function useSelectedOrganizationQuery({ enabled = true } = {}) {
  const isLoggedIn = useIsLoggedIn()

  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const slug = useParams({ strict: false, shouldThrow: false, select: (p) => p?.slug })
  const { data: selectedProject } = useProjectDetailQuery({ ref })

  return useOrganizationsQuery({
    enabled: isLoggedIn && enabled,
    select: (data) => {
      return data.find((org) => {
        if (slug !== undefined) return org.slug === slug
        if (selectedProject !== undefined) return org.id === selectedProject.organization_id
        return undefined
      })
    },
  })
}
