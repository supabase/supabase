export type Commit = { sha: string; title: string }

export type Attribution =
  | { kind: 'introduced'; commit: Commit }
  | { kind: 'unconfirmed'; commits: Commit[]; total: number; reason: string }
  | { kind: 'none'; reason: string }
  | { kind: 'preexisting' }

export type Failure = { key: string; page?: string }

export type OpenFailure = Failure & { firstSeen: string; attribution: Attribution }

export type RunRef = {
  id: number
  attempt: number
  runNumber: number
  headSha: string
  startedAt: string
}

export type FailureState = { version: 1; lastRun: RunRef; open: OpenFailure[] }

export type RunFailures = {
  failures: Failure[]
  // pages or tests that timed out or never loaded, so this run can't say whether they still fail
  unchecked: string[]
}

export type CommitStatus = { state: string; description: string | null; createdAt: string }

export type HistoryCommit = Commit & { status: CommitStatus | null }

const MAX_LISTED_COMMITS = 10

export function compareFailures(
  previous: OpenFailure[],
  current: RunFailures
): { added: Failure[]; stillOpen: OpenFailure[]; fixed: OpenFailure[] } {
  const currentKeys = new Set(current.failures.map((failure) => failure.key))
  const unchecked = new Set(current.unchecked)
  const previousKeys = new Set(previous.map((failure) => failure.key))

  const stillOpen: OpenFailure[] = []
  const fixed: OpenFailure[] = []
  for (const failure of previous) {
    const carried = unchecked.has(failure.page ?? failure.key)
    if (currentKeys.has(failure.key) || carried) stillOpen.push(failure)
    else fixed.push(failure)
  }

  const added = current.failures.filter((failure) => !previousKeys.has(failure.key))
  return { added, stillOpen, fixed }
}

export function attribute(range: Commit[], matching: Commit[] | null): Attribution {
  if (range.length === 0) {
    return { kind: 'none', reason: 'no new commits since the last run without this failure' }
  }
  if (matching === null) {
    if (range.length === 1) return { kind: 'introduced', commit: range[0] }
    return unconfirmed(range, 'more than one commit since the last run without this failure')
  }
  if (matching.length === 1) return { kind: 'introduced', commit: matching[0] }
  if (matching.length > 1) return unconfirmed(matching, 'more than one commit touched this page')
  return unconfirmed(range, 'no commit touched this page')
}

function unconfirmed(commits: Commit[], reason: string): Attribution {
  return {
    kind: 'unconfirmed',
    commits: commits.slice(-MAX_LISTED_COMMITS),
    total: commits.length,
    reason,
  }
}

function isSkipped(status: CommitStatus | null): boolean {
  return !!status?.description?.startsWith('Skipped')
}

function readyBy(status: CommitStatus | null, at: string): boolean {
  return status?.state === 'SUCCESS' && status.createdAt <= at
}

// history is newest first, like `git log`. A skipped build leaves the docs unchanged, so a run of
// skipped commits right after a finished build counts as deployed too.
export function pickDeployedHead(history: HistoryCommit[], at: string): string | null {
  let head: string | null = null
  let extendable = false
  for (const commit of [...history].reverse()) {
    if (readyBy(commit.status, at) && !isSkipped(commit.status)) {
      head = commit.sha
      extendable = true
    } else if (extendable && readyBy(commit.status, at) && isSkipped(commit.status)) {
      head = commit.sha
    } else {
      extendable = false
    }
  }
  return head
}

// The commits that reached production between two times, leaving out builds Vercel skipped.
// Returns null when the earlier deploy is outside the history.
export function deployedCommitsBetween(
  history: HistoryCommit[],
  from: string,
  to: string
): Commit[] | null {
  const base = pickDeployedHead(history, from)
  const head = pickDeployedHead(history, to)
  if (!base || !head) return null

  const oldestFirst = [...history].reverse()
  const baseIndex = oldestFirst.findIndex((commit) => commit.sha === base)
  const headIndex = oldestFirst.findIndex((commit) => commit.sha === head)
  return oldestFirst
    .slice(baseIndex + 1, headIndex + 1)
    .filter((commit) => !isSkipped(commit.status))
    .map(({ sha, title }) => ({ sha, title }))
}

type ActionsJob = {
  name: string
  conclusion: string | null
  steps?: { name: string; conclusion: string | null }[]
}

export function failuresFromJobs(jobs: ActionsJob[]): RunFailures {
  const failures: Failure[] = []
  for (const job of jobs) {
    if (job.conclusion !== 'failure') continue
    const steps = (job.steps ?? []).filter((step) => step.conclusion === 'failure')
    if (steps.length === 0) failures.push({ key: job.name })
    for (const step of steps) failures.push({ key: `${job.name} › ${step.name}` })
  }
  return { failures, unchecked: [] }
}

type VitestJson = {
  testResults?: {
    assertionResults?: { fullName: string; status: string; failureMessages?: string[] }[]
  }[]
}

export function failuresFromVitest(report: VitestJson): RunFailures {
  const failures: Failure[] = []
  const unchecked: string[] = []
  for (const file of report.testResults ?? []) {
    for (const test of file.assertionResults ?? []) {
      if (test.status !== 'failed') continue
      const timedOut = (test.failureMessages ?? []).some((message) => /timed out/i.test(message))
      if (timedOut) unchecked.push(test.fullName)
      else failures.push({ key: test.fullName })
    }
  }
  return { failures, unchecked }
}

export function shortSha(sha: string): string {
  return sha.slice(0, 7)
}

export type AlertContext = {
  workflowName: string
  runUrl: string
  runLabel: string
  repoUrl: string
}

const MAX_LINES = 40
const MAX_SECTION_CHARS = 2900

function escapeMrkdwn(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function commitLink(repoUrl: string, commit: Commit): string {
  const title = commit.title.length > 72 ? `${commit.title.slice(0, 71)}…` : commit.title
  return `<${repoUrl}/commit/${commit.sha}|\`${shortSha(commit.sha)}\`> ${escapeMrkdwn(title)}`
}

function describeAttribution(repoUrl: string, attribution: Attribution): string {
  switch (attribution.kind) {
    case 'introduced':
      return `introduced by ${commitLink(repoUrl, attribution.commit)}`
    case 'unconfirmed': {
      const links = attribution.commits.map(
        (commit) => `<${repoUrl}/commit/${commit.sha}|\`${shortSha(commit.sha)}\`>`
      )
      const more = attribution.total - attribution.commits.length
      return `unconfirmed, ${attribution.reason}: ${links.join(', ')}${more > 0 ? ` and ${more} more` : ''}`
    }
    case 'none':
      return `no commit to point to, ${attribution.reason}`
    case 'preexisting':
      return 'already failing when tracking started'
  }
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatAlert(
  context: AlertContext,
  open: OpenFailure[],
  addedKeys: Set<string>,
  fixed: OpenFailure[]
) {
  const lines: string[] = []
  const ordered = [
    ...open.filter((failure) => addedKeys.has(failure.key)),
    ...open.filter((failure) => !addedKeys.has(failure.key)),
  ]
  for (const failure of ordered) {
    const isNew = addedKeys.has(failure.key)
    const seen = isNew ? '' : `, first seen ${formatDay(failure.firstSeen)}`
    lines.push(
      `${isNew ? ':new: ' : '• '}\`${escapeMrkdwn(failure.key)}\`: ${describeAttribution(context.repoUrl, failure.attribution)}${seen}`
    )
  }
  for (const failure of fixed) {
    lines.push(`:white_check_mark: fixed: \`${escapeMrkdwn(failure.key)}\``)
  }

  const shown = lines.slice(0, MAX_LINES)
  if (lines.length > shown.length) {
    shown.push(`…and ${lines.length - shown.length} more. See the run for the full list.`)
  }

  const sections: string[] = []
  for (const line of shown) {
    const last = sections.at(-1)
    if (last !== undefined && last.length + line.length + 1 <= MAX_SECTION_CHARS) {
      sections[sections.length - 1] = `${last}\n${line}`
    } else {
      sections.push(line.slice(0, MAX_SECTION_CHARS))
    }
  }

  const title =
    open.length === 0
      ? `:white_check_mark: ${context.workflowName}: no open failures`
      : `:rotating_light: ${context.workflowName}: ${open.length} open failure${open.length === 1 ? '' : 's'}`

  return {
    text: title,
    blocks: [
      { type: 'header', text: { type: 'plain_text', text: title.slice(0, 150) } },
      ...sections.map((text) => ({ type: 'section', text: { type: 'mrkdwn', text } })),
      {
        type: 'context',
        elements: [
          { type: 'mrkdwn', text: `<${context.runUrl}|View the run> (${context.runLabel})` },
        ],
      },
    ],
  }
}
