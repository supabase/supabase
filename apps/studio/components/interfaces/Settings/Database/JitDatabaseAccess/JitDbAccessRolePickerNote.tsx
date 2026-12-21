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

  const rolesHref = `/project/${projectRef}/database/roles`
  // Open in a new tab so following the link doesn't discard a rule that is being edited
  const rolesLinkProps = { href: rolesHref, target: '_blank', rel: 'noopener noreferrer' }

  const listedRoles = rolesWithoutLogin.slice(0, MAX_LISTED_ROLES)
  const hiddenCount = rolesWithoutLogin.length - listedRoles.length
  const isSingle = rolesWithoutLogin.length === 1
  const explanation = `${isSingle ? "is hidden because it can't" : "are hidden because they can't"} log in. Turn on "User can login" for ${isSingle ? 'the role' : 'a role'} to grant it.`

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
          {hiddenCount > 0 && <span> and {hiddenCount} more</span>} <span>{explanation}</span>{' '}
          <InlineLink {...rolesLinkProps}>Open Database roles</InlineLink>
        </>
      }
    />
  )
}
