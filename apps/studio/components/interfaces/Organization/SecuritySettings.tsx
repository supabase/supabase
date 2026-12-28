import { PageContainer } from 'ui-patterns/PageContainer'

import { OrganizationContactsForm } from './OrganizationContactsForm'
import { OrganizationMfaSettings } from './OrganizationMfaSettings'

export const SecuritySettings = () => {
  return (
    <PageContainer size="small">
      <OrganizationMfaSettings />
      <OrganizationContactsForm />
    </PageContainer>
  )
}
