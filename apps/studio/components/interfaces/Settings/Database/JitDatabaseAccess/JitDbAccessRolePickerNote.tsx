import { Admonition } from 'ui-patterns/Admonition'

import { InlineLink } from '@/components/ui/InlineLink'

const MAX_LISTED_ROLES = 3

interface JitDbAccessRolePickerNoteProps {
  projectRef?: string
  /** Custom roles that are left out of the list because they cannot log in */
  rolesWithoutLogin: string[]
  hasAssignableRoles: boolean
}

export function JitDbAccessRolePickerNote({
  projectRef,
  rolesWithoutLogin,
  hasAssignableRoles,
}: JitDbAccessRolePickerNoteProps) {
  if (hasAssignableRoles && rolesWithoutLogin.length === 0) return null

  const rolesLink = (
    <InlineLink href={`/project/${projectRef}/database/roles`}>Database roles</InlineLink>
  )
  const listedRoles = rolesWithoutLogin.slice(0, MAX_LISTED_ROLES)
  const hiddenCount = rolesWithoutLogin.length - listedRoles.length

  return (
    <Admonition
      type="note"
      className="bg-background"
      description={
        rolesWithoutLogin.length > 0 ? (
          <>
            Only roles that can log in are listed. Not listed:{' '}
            {listedRoles.map((name, index) => (
              <span key={name}>
                {index > 0 && ', '}
                <code>{name}</code>
              </span>
            ))}
            {hiddenCount > 0 && ` and ${hiddenCount} more`}. Allow login in {rolesLink} to assign{' '}
            {rolesWithoutLogin.length === 1 ? 'it' : 'them'}.
          </>
        ) : (
          <>
            No roles can be assigned yet. Only roles that can log in are listed. Create one in{' '}
            {rolesLink}.
          </>
        )
      }
    />
  )
}
