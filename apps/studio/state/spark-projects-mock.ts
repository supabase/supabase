import { LOCAL_STORAGE_KEYS, safeLocalStorage } from 'common'
import { proxy, subscribe, useSnapshot } from 'valtio'

/**
 * PROTOTYPE ONLY. The platform API doesn't know about Spark projects yet, so this store tags real
 * project refs as Spark in local storage. Creating a Spark project creates a normal project and
 * tags it; graduating removes the tag after a short fake upgrade.
 */

const GRADUATION_DURATION_MS = 6000

interface SparkProjectsMockState {
  sparkRefs: string[]
  /** Refs mid-upgrade, with the time the upgrade started */
  graduating: Record<string, number>
  /** Refs that finished upgrading, so the rail can point out what's new */
  graduated: string[]
  /** Number of placeholder Spark projects to add to the org list, for testing a long list */
  sampleCount: number
  /** Ref whose upgrade dialog is open */
  upgradeDialogRef: string | null
}

const EMPTY_STATE: SparkProjectsMockState = {
  sparkRefs: [],
  graduating: {},
  graduated: [],
  sampleCount: 0,
  upgradeDialogRef: null,
}

function readStoredState(): SparkProjectsMockState {
  try {
    const stored = safeLocalStorage.getItem(LOCAL_STORAGE_KEYS.SPARK_PROJECTS_MOCK)
    return stored ? { ...EMPTY_STATE, ...JSON.parse(stored), upgradeDialogRef: null } : EMPTY_STATE
  } catch {
    return EMPTY_STATE
  }
}

export const sparkProjectsMock = proxy<SparkProjectsMockState>(readStoredState())

subscribe(sparkProjectsMock, () => {
  safeLocalStorage.setItem(
    LOCAL_STORAGE_KEYS.SPARK_PROJECTS_MOCK,
    JSON.stringify(sparkProjectsMock)
  )
})

export function markAsSpark(ref: string) {
  if (!sparkProjectsMock.sparkRefs.includes(ref)) sparkProjectsMock.sparkRefs.push(ref)
  sparkProjectsMock.graduated = sparkProjectsMock.graduated.filter((x) => x !== ref)
}

export function unmarkAsSpark(ref: string) {
  sparkProjectsMock.sparkRefs = sparkProjectsMock.sparkRefs.filter((x) => x !== ref)
}

function finishGraduation(ref: string) {
  if (sparkProjectsMock.graduating[ref] === undefined) return
  delete sparkProjectsMock.graduating[ref]
  unmarkAsSpark(ref)
  if (!sparkProjectsMock.graduated.includes(ref)) sparkProjectsMock.graduated.push(ref)
}

export function startGraduation(ref: string) {
  sparkProjectsMock.graduating[ref] = Date.now()
  setTimeout(() => finishGraduation(ref), GRADUATION_DURATION_MS)
}

/** Finish upgrades that were in flight when the page was closed */
for (const [ref, startedAt] of Object.entries(sparkProjectsMock.graduating)) {
  setTimeout(
    () => finishGraduation(ref),
    Math.max(0, startedAt + GRADUATION_DURATION_MS - Date.now())
  )
}

export function dismissGraduated(ref: string) {
  sparkProjectsMock.graduated = sparkProjectsMock.graduated.filter((x) => x !== ref)
}

export function setSampleCount(count: number) {
  sparkProjectsMock.sampleCount = count
}

export function openUpgradeDialog(ref: string) {
  sparkProjectsMock.upgradeDialogRef = ref
}

export function closeUpgradeDialog() {
  sparkProjectsMock.upgradeDialogRef = null
}

export function useSparkProjectsMock() {
  const snap = useSnapshot(sparkProjectsMock)
  return {
    sparkRefs: snap.sparkRefs,
    graduating: snap.graduating,
    graduated: snap.graduated,
    sampleCount: snap.sampleCount,
    upgradeDialogRef: snap.upgradeDialogRef,
  }
}
