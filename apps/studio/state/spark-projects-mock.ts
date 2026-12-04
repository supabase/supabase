import { LOCAL_STORAGE_KEYS, safeLocalStorage } from 'common'
import { proxy, subscribe, useSnapshot } from 'valtio'

/**
 * PROTOTYPE ONLY. The platform API doesn't know about Spark projects yet, so this store tags real
 * project refs as Spark in local storage. Creating a Spark project creates a normal project and
 * tags it; graduating removes the tag after a short fake upgrade.
 */

/** Long enough to move around the project while its steps go by */
export const GRADUATION_DURATION_MS = 60000

interface SparkProjectsMockState {
  sparkRefs: string[]
  /** Refs mid-upgrade, with the time the upgrade started */
  graduating: Record<string, number>
  /** Refs that finished upgrading, so the rail can point out what's new */
  graduated: string[]
  /** Refs that finished upgrading but still show the upgrade's done page */
  upgradeComplete: string[]
  /** Ref whose upgrade dialog is open */
  upgradeDialogRef: string | null
  /** Ref reviewing what the upgrade does, between the dialog and starting it */
  upgradeReviewRef: string | null
}

const EMPTY_STATE: SparkProjectsMockState = {
  sparkRefs: [],
  graduating: {},
  graduated: [],
  upgradeComplete: [],
  upgradeDialogRef: null,
  upgradeReviewRef: null,
}

function readStoredState(): SparkProjectsMockState {
  try {
    const stored = safeLocalStorage.getItem(LOCAL_STORAGE_KEYS.SPARK_PROJECTS_MOCK)
    if (!stored) return EMPTY_STATE
    // Neither the dialog nor the review survives a reload
    return { ...EMPTY_STATE, ...JSON.parse(stored), upgradeDialogRef: null, upgradeReviewRef: null }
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
  dismissUpgradeComplete(ref)
}

export function unmarkAsSpark(ref: string) {
  sparkProjectsMock.sparkRefs = sparkProjectsMock.sparkRefs.filter((x) => x !== ref)
}

function finishGraduation(ref: string) {
  if (sparkProjectsMock.graduating[ref] === undefined) return
  delete sparkProjectsMock.graduating[ref]
  unmarkAsSpark(ref)
  if (!sparkProjectsMock.graduated.includes(ref)) sparkProjectsMock.graduated.push(ref)
  if (!sparkProjectsMock.upgradeComplete.includes(ref)) sparkProjectsMock.upgradeComplete.push(ref)
}

export function startGraduation(ref: string) {
  sparkProjectsMock.upgradeReviewRef = null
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

/** Leaves the upgrade's done page for the project itself */
export function dismissUpgradeComplete(ref: string) {
  sparkProjectsMock.upgradeComplete = sparkProjectsMock.upgradeComplete.filter((x) => x !== ref)
}

export function dismissGraduated(ref: string) {
  sparkProjectsMock.graduated = sparkProjectsMock.graduated.filter((x) => x !== ref)
}

export function openUpgradeDialog(ref: string) {
  sparkProjectsMock.upgradeDialogRef = ref
}

export function closeUpgradeDialog() {
  sparkProjectsMock.upgradeDialogRef = null
}

/** Moves from the upgrade dialog to the full-page review of what the upgrade does */
export function openUpgradeReview(ref: string) {
  sparkProjectsMock.upgradeDialogRef = null
  sparkProjectsMock.upgradeReviewRef = ref
}

export function closeUpgradeReview() {
  sparkProjectsMock.upgradeReviewRef = null
}

export function useSparkProjectsMock() {
  const snap = useSnapshot(sparkProjectsMock)
  return {
    sparkRefs: snap.sparkRefs,
    graduating: snap.graduating,
    graduated: snap.graduated,
    upgradeComplete: snap.upgradeComplete,
    upgradeDialogRef: snap.upgradeDialogRef,
    upgradeReviewRef: snap.upgradeReviewRef,
  }
}
