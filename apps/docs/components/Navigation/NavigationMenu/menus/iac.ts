import type { NavMenuConstant } from '@/components/Navigation/Navigation.types'

export const iac: NavMenuConstant = {
  title: 'Infrastructure as code',
  icon: 'deployment',
  url: '/guides/iac',
  items: [
    { name: 'Overview', url: '/guides/iac' },
    {
      name: 'Terraform',
      items: [
        { name: 'Terraform overview', url: '/guides/iac/terraform' },
        {
          name: 'Reference docs',
          url: 'https://registry.terraform.io/providers/supabase/supabase/latest/docs',
        },
      ],
    },
  ],
}
