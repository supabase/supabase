import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  DialogSectionSeparator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import {
  DialogDisclosure,
  DialogDisclosureContent,
  DialogDisclosureTrigger,
} from 'ui-patterns/DialogDisclosure'

import type { JitUserRule } from './JitDbAccess.types'

interface JitDbAccessToggleDialogProps {
  nextEnabled: boolean | null
  users: JitUserRule[]
  isSubmitting: boolean
  error: string | null
  onClose: () => void
  onConfirm: () => Promise<void>
}

export function JitDbAccessToggleDialog({
  nextEnabled,
  users,
  isSubmitting,
  error,
  onClose,
  onConfirm,
}: JitDbAccessToggleDialogProps) {
  const isEnabling = nextEnabled === true
  const memberCount = users.length
  const members = `${memberCount} ${memberCount === 1 ? 'member' : 'members'}`
  const enableDescription =
    memberCount > 0
      ? `This lets ${members} open new database connections using their existing rules.`
      : 'Allow database connections using access tokens. No members currently have active access rules.'
  const disableDescription =
    memberCount > 0
      ? `This blocks new database connections using access tokens for ${members} with active access rules. Existing connections stay open.`
      : 'Block new database connections using access tokens. Existing connections stay open.'

  return (
    <AlertDialog open={nextEnabled !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent size="small">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isEnabling ? 'Enable token access' : 'Disable token access'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isEnabling ? enableDescription : disableDescription}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {isEnabling && memberCount > 0 && (
          <>
            <DialogSectionSeparator />
            <DialogDisclosure>
              <DialogDisclosureTrigger className="px-5 py-4">
                Who will regain access?
              </DialogDisclosureTrigger>
              <DialogDisclosureContent>
                <div className="mb-2 max-h-64 overflow-y-auto px-5 pt-1">
                  <Table>
                    <TableHeader className="[&>tr]:bg-transparent">
                      <TableRow>
                        <TableHead className="pl-0">Member</TableHead>
                        <TableHead className="pr-0">Access</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody className="[:where(&)>tr]:hover:bg-transparent">
                      {users.map((member) => (
                        <TableRow key={member.id}>
                          <TableCell className="pl-0 whitespace-normal break-all">
                            {member.name}
                            <p className="text-foreground-lighter">{member.email}</p>
                          </TableCell>
                          <TableCell className="pr-0">Member rule</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </DialogDisclosureContent>
            </DialogDisclosure>
          </>
        )}
        {error && (
          <AlertDialogBody>
            <Admonition
              type="destructive"
              title={`Unable to ${isEnabling ? 'enable' : 'disable'} database token access`}
              description={error}
            />
          </AlertDialogBody>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={isEnabling ? 'primary' : 'danger'}
            loading={isSubmitting}
            onClick={onConfirm}
          >
            {isEnabling ? 'Enable' : 'Disable'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
