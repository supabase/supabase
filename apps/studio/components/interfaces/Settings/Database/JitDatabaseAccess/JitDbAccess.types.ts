export type JitExpiryMode = '1h' | '1d' | '7d' | '30d' | 'custom' | 'never'

export type JitStatus = {
  active: number
  expired: number
  activeIp: number
  expiredIp: number
}

export type JitMemberOption = {
  id: string
  email: string
  name?: string
}

export type JitRoleOption = {
  id: string
  label: string
}

export type JitIpRangeDraft = {
  value: string
}

export type JitRoleGrantDraft = {
  roleId: string
  enabled: boolean
  branchesOnly: boolean
  expiryMode: JitExpiryMode
  hasExpiry: boolean
  expiry: string
  ipRanges: JitIpRangeDraft[]
}

export type JitUserRuleDraft = {
  memberId: string
  grants: JitRoleGrantDraft[]
}

export type JitUserRule = {
  id: string
  memberId: string
  email: string
  name?: string
  grants: JitRoleGrantDraft[]
  status: JitStatus
  /** The rule's owner is in neither the project's nor the organization's member list. */
  isFormerMember: boolean
}

export type SheetMode = 'add' | 'edit'
