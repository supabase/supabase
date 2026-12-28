import { CheckCircle2Icon } from 'lucide-react'
import { Button } from 'ui'

import { ProjectClaimLayout } from './layout'
import { ApiAuthorizationResponse } from '@/data/api-authorization/api-authorization-query'
import { OrganizationProjectClaimResponse } from '@/data/organizations/organization-project-claim-query'

export const ProjectClaimBenefits = ({
  projectClaim,
  requester,
  onContinue,
}: {
  projectClaim: OrganizationProjectClaimResponse
  requester: ApiAuthorizationResponse
  onContinue: () => void
}) => {
  return (
    <ProjectClaimLayout
      title={
        <>
          Claim a project <span className="text-primary">{projectClaim?.project?.name}</span> from{' '}
          <span className="text-primary">{requester?.name}</span>
        </>
      }
    >
      <div className="space-y-8 text-sm flex flex-col items-center">
        <div className="space-y-4 mt-6">
          <h3 className="">Managing this project in Supabase</h3>
          <ul className="space-y-3">
            <li className="flex space-x-2">
              <div>
                <CheckCircle2Icon className="text-primary w-5 h-5" />
              </div>
              <span>
                <span className="text-foreground-light">Ownership</span>
                <span className="block text-foreground-lighter">
                  The project is transferred to the organization you choose. You become responsible
                  for maintaining it.
                </span>
              </span>
            </li>
            <li className="flex space-x-2">
              <CheckCircle2Icon className="text-primary w-5 h-5" />
              <span>
                <span className="text-foreground-light">Direct access to your data</span>
                <span className="block text-foreground-lighter">
                  Browse, query, and export your data in the Supabase dashboard.
                </span>
              </span>
            </li>
            <li className="flex space-x-2">
              <CheckCircle2Icon className="text-primary w-5 h-5" />
              <span>
                <span className="text-foreground-light">Support</span>
                <span className="block text-foreground-lighter">
                  Access to Supabase support, based on your plan.
                </span>
              </span>
            </li>
            <li className="flex space-x-2">
              <CheckCircle2Icon className="text-primary w-5 h-5" />
              <span>
                <span className="text-foreground-light">Usage limits</span>
                <span className="block text-foreground-lighter">
                  Usage limits are set by your Supabase plan. You can review them and change plans
                  at any time.
                </span>
              </span>
            </li>
            <li className="flex space-x-2">
              <CheckCircle2Icon className="text-primary w-5 h-5" />
              <span>
                <span className="text-foreground-light">Logs and reports</span>
                <span className="block text-foreground-lighter">
                  View database logs and usage reports in the Supabase dashboard.
                </span>
              </span>
            </li>
          </ul>
        </div>
        <div className="flex justify-center sticky bottom-0">
          <Button variant="primary" size="medium" onClick={onContinue}>
            Continue connection
          </Button>
        </div>
      </div>
    </ProjectClaimLayout>
  )
}
