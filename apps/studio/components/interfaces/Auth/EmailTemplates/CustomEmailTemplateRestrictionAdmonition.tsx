import { Link } from '@tanstack/react-router'
import { ChevronDownIcon } from 'lucide-react'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  SplitButtonGroup,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { useProjectRef } from '@/hooks/misc/routeParams'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

export const CustomEmailTemplateRestrictionAdmonition = () => {
  const projectRef = useProjectRef()
  const { data: selectedOrganization } = useSelectedOrganizationQuery()
  const organizationSlug = selectedOrganization?.slug ?? '_'

  return (
    <Admonition
      type="default"
      layout="responsive"
      title="Set up custom SMTP to edit templates"
      description="Emails will be sent using the default templates. Set up custom SMTP to edit their subject and body."
      actions={
        <SplitButtonGroup className="w-full @lg:w-auto">
          <Button asChild className="flex-1 px-3 @lg:flex-none">
            <Link to="/project/$ref/auth/smtp" params={{ ref: projectRef }}>
              Set up SMTP
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label="More email template editing options"
                className="shrink-0 px-1 py-1.25"
                icon={<ChevronDownIcon />}
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem asChild>
                <Link
                  to="/org/$slug/billing"
                  params={{ slug: organizationSlug }}
                  search={{ panel: 'subscriptionPlan', source: 'authEmailTemplates' }}
                >
                  <div className="flex flex-col gap-y-0.5">
                    <p className="block text-foreground">Upgrade to Pro</p>
                    <p className="block text-foreground-lighter text-balance">
                      Customize templates while using Supabase’s email service
                    </p>
                  </div>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  to="/project/$ref/auth/hooks"
                  params={{ ref: projectRef }}
                  search={{ hook: 'send-email' }}
                >
                  <div className="flex flex-col gap-y-0.5">
                    <p className="block text-foreground">Configure Send Email hook</p>
                    <p className="block text-foreground-lighter text-balance">
                      Send auth emails through your own workflow
                    </p>
                  </div>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SplitButtonGroup>
      }
    />
  )
}
