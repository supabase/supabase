import { Link } from '@tanstack/react-router'
import { ExternalLinkIcon, LoaderIcon, MonitorIcon, ServerIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Badge, Button } from 'ui'

import { getInfrastructurePath } from '@/components/interfaces/Settings/Infrastructure/Infrastructure.utils'
import ShimmerLine from '@/components/ui/ShimmerLine'
import {
  useInvalidateProjectDetailsQuery,
  useSetProjectPostgrestStatus,
  type Project,
} from '@/data/projects/project-detail-query'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { DOCS_URL } from '@/lib/constants'
import pingPostgrest from '@/lib/pingPostgrest'

export interface ConnectingStateProps {
  project: Project
}

const ConnectingState = ({ project }: ConnectingStateProps) => {
  const ref = useProjectRef()
  const checkProjectConnectionIntervalRef = useRef<number>(null)

  const { setProjectPostgrestStatus } = useSetProjectPostgrestStatus()
  const { invalidateProjectDetailsQuery } = useInvalidateProjectDetailsQuery()

  useEffect(() => {
    if (!project.restUrl) return

    // Check project connection status every 4 seconds
    // pingPostgrest timeouts in 2s, wait for another 2s before checking again
    checkProjectConnectionIntervalRef.current = window.setInterval(testProjectConnection, 4000)
    return () => {
      if (checkProjectConnectionIntervalRef.current) {
        clearInterval(checkProjectConnectionIntervalRef.current)
      }
    }
  }, [project])

  const testProjectConnection = async () => {
    const result = await pingPostgrest(project.ref)
    if (result) {
      if (checkProjectConnectionIntervalRef.current) {
        clearInterval(checkProjectConnectionIntervalRef.current)
      }
      setProjectPostgrestStatus(project.ref, 'ONLINE')
      await invalidateProjectDetailsQuery(project.ref)
    }
  }

  return (
    <>
      <div className="mx-auto my-16 w-full max-w-7xl space-y-16">
        <div className="mx-6 space-y-16">
          <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:space-y-0 lg:space-x-6">
            <h1 className="text-3xl">{project.name}</h1>
            <div>
              <Badge variant="success">
                <div className="flex items-center gap-2">
                  <LoaderIcon className="animate-spin" size={12} />
                  <span>Connecting to project</span>
                </div>
              </Badge>
            </div>
          </div>
          <div className="flex h-[500px] items-center justify-center rounded-sm border border-overlay bg-surface-100 p-8">
            <div className="w-[440px] space-y-4">
              <div className="mx-auto flex max-w-[300px] items-center justify-center">
                <div>
                  <div className="flex items-center justify-center w-12 h-12 rounded-md border">
                    <MonitorIcon className="text-foreground-light" size={30} strokeWidth={1.5} />
                  </div>
                </div>
                <ShimmerLine active />
                <div>
                  <div className="flex items-center justify-center w-12 h-12 rounded-md border">
                    <ServerIcon className="text-foreground-light" size={30} strokeWidth={1.5} />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-center">Connecting to {project.name}</p>
                <p className="text-center text-sm text-foreground-light">
                  If you are unable to connect after a few minutes, check your project's health to
                  verify if it's running into any resource constraints.
                </p>
              </div>

              <div className="flex items-center justify-center space-x-2">
                <Button asChild>
                  <Link to={getInfrastructurePath(ref)}>Check database health</Link>
                </Button>
                <Button asChild icon={<ExternalLinkIcon strokeWidth={1.5} />}>
                  <a
                    href={`${DOCS_URL}/guides/troubleshooting?products=platform#unable-to-connect-to-your-supabase-project`}
                    className="translate-y-px"
                  >
                    Troubleshooting
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default ConnectingState
