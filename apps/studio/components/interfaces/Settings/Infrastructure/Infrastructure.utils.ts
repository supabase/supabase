import type { Database } from '@/data/read-replicas/replicas-query'

export const getInfrastructurePath = (projectRef?: string) =>
  `/project/${projectRef ?? '_'}/settings/infrastructure`

export const getReadReplicaPath = (projectRef: string | undefined, replicaId: string) =>
  `/project/${projectRef ?? '_'}/settings/infrastructure/replica/${replicaId}`

export const getAddReadReplicaPath = (projectRef?: string) =>
  `/project/${projectRef ?? '_'}/settings/infrastructure?addReplica=true`

export const compareDatabases = (projectRef: string | undefined) => (a: Database, b: Database) => {
  if (a.identifier !== b.identifier) {
    if (a.identifier === projectRef) return -1
    if (b.identifier === projectRef) return 1
  }
  return a.inserted_at.localeCompare(b.inserted_at)
}
