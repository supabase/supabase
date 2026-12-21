import { Admonition } from 'ui-patterns/Admonition'

import { InlineLink } from '@/components/ui/InlineLink'

const MAX_LISTED_ROLES = 3

interface JitDbAccessRolePickerNoteProps {
  projectRef?: string
  /** Custom roles that are left out of the list because they cannot log in */
  rolesWithoutLogin: string[]
}

export function JitDbAccessRolePickerNote({
  projectRef,
  rolesWithoutLogin,
}: JitDbAccessRolePickerNoteProps) {
  if (rolesWithoutLogin.length === 0) return null

  const listedRoles = rolesWithoutLogin.slice(0, MAX_LISTED_ROLES)
  const hiddenCount = rolesWithoutLogin.length - listedRoles.length
  const isSingle = rolesWithoutLogin.length === 1

  return (
    <Admonition
      type="note"
      layout="vertical"
      className="bg-background"
      // Alert defaults to role="alert", which announces assertively. This note is informational.
      role="status"
      title="Only roles that can log in appear here"
      description={
        <>
          {listedRoles.map((name, index) => (
            <span key={name}>
              {index > 0 && <span>, </span>}
              <code>{name}</code>
            </span>
          ))}
          {hiddenCount > 0 && <span> and {hiddenCount} more</span>}{' '}
          <span>
            {isSingle
              ? "is hidden because it can't log in."
              : "are hidden because they can't log in."}
          </span>{' '}
          <span>Enable the "User can login" privilege in</span>{' '}
          <InlineLink href={`/project/${projectRef}/database/roles`}>Database Roles</InlineLink>{' '}
          <span>to use a role in an access rule.</span>
        </>
      }
    />
  )
}
