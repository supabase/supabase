#!/usr/bin/env node
// Keeps the open-failures list for a docs workflow run on master and posts to Slack when it
// changes. Run by .github/workflows/docs-master-alert.yml.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  attribute,
  baselineFor,
  compareFailures,
  deployedCommitsBetween,
  failuresFromJobs,
  failuresFromVitest,
  formatAlert,
  formatCrashAlert,
  nextLastChecked,
  parseFailureState,
  parseRunFailures,
  pushCandidates,
  stateFromPassingRun,
  titleOf,
  type ActionsJob,
  type ActionsRun,
  type Attribution,
  type Commit,
  type Failure,
  type FailureState,
  type HistoryCommit,
  type OpenFailure,
  type RunFailures,
  type RunRef,
} from '../utils/open-failures.ts'
import { pageSourceFiles } from '../utils/resolve-docs-scope.ts'

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..')

// Workflows that test production and upload their results as the `docs-failures-<attempt>`
// artifact (see the upload steps in docs-a11y-scan.yml and docs-tests-smoke.yml)
const RESULTS_WORKFLOWS: Record<
  string,
  { file: string; narrowToPage: boolean; parse: (report: unknown) => RunFailures | null }
> = {
  '.github/workflows/docs-a11y-scan.yml': {
    file: 'a11y-failures.json',
    narrowToPage: true,
    parse: parseRunFailures,
  },
  '.github/workflows/docs-tests-smoke.yml': {
    file: 'smoke-results.json',
    narrowToPage: false,
    parse: failuresFromVitest,
  },
}

const VERCEL_STATUS_CONTEXT = 'Vercel – docs'
const HISTORY_PADDING_MS = 3 * 24 * 60 * 60 * 1000
const NEVER_CHECKED: Attribution = {
  kind: 'none',
  reason: 'no earlier run checked this since tracking started',
}

type WorkflowRun = ActionsRun & {
  id: number
  run_attempt: number
  name: string
  path: string
  event: string
  run_started_at: string
  updated_at: string
  html_url: string
  workflow_id: number
}

const env = (name: string, fallback?: string): string => {
  const value = process.env[name] ?? fallback
  if (value === undefined) throw new Error(`${name} is not set.`)
  return value
}

const repo = env('GITHUB_REPOSITORY')
const token = env('GITHUB_TOKEN')
const apiUrl = env('GITHUB_API_URL', 'https://api.github.com')
const repoUrl = `${env('GITHUB_SERVER_URL', 'https://github.com')}/${repo}`

// Response shapes follow GitHub's documented REST and GraphQL schemas
async function github<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...init?.headers,
    },
  })
  if (!response.ok) {
    throw new Error(`GitHub API ${path} returned ${response.status}: ${await response.text()}`)
  }
  return (await response.json()) as T
}

function readJson(path: string | undefined): unknown {
  if (!path || !existsSync(path)) return null
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return null
  }
}

function toRunRef(run: WorkflowRun): RunRef {
  return {
    id: run.id,
    attempt: run.run_attempt,
    runNumber: run.run_number,
    headSha: run.head_sha,
    startedAt: run.run_started_at,
  }
}

function runLabel(event: string): string {
  if (event === 'push') return 'push to master'
  if (event === 'schedule') return 'scheduled run'
  if (event === 'workflow_dispatch') return 'manual run'
  return `${event} run`
}

async function jobFailures(run: WorkflowRun): Promise<RunFailures> {
  const { jobs } = await github<{ jobs: ActionsJob[] }>(
    `/repos/${repo}/actions/runs/${run.id}/attempts/${run.run_attempt}/jobs?per_page=100`
  )
  return failuresFromJobs(jobs)
}

// null when the run's results are missing or unreadable, so this run can't change the list
async function currentFailures(run: WorkflowRun, resultsDir: string): Promise<RunFailures | null> {
  const results = RESULTS_WORKFLOWS[run.path]
  if (results) return results.parse(readJson(join(resultsDir, results.file)))

  // Read jobs on a passing run too, so a step its condition skipped keeps its earlier result
  const fromJobs = await jobFailures(run)
  if (run.conclusion === 'success' || fromJobs.failures.length > 0) return fromJobs
  return { failures: [{ key: 'run' }], unchecked: fromJobs.unchecked }
}

// With no saved list, a previous run that passed still says nothing was open
async function baselineFromApi(run: WorkflowRun): Promise<FailureState | null> {
  const { workflow_runs: runs } = await github<{ workflow_runs: WorkflowRun[] }>(
    `/repos/${repo}/actions/workflows/${run.workflow_id}/runs?branch=master&status=completed&per_page=20`
  )
  const previous = runs.find(
    (candidate) =>
      candidate.event !== 'pull_request' &&
      candidate.run_number < run.run_number &&
      (candidate.conclusion === 'success' || candidate.conclusion === 'failure')
  )
  if (previous?.conclusion !== 'success') return null
  // A results workflow's earlier artifact isn't read here, so its skipped pages count as checked
  const skipped = RESULTS_WORKFLOWS[run.path] ? [] : (await jobFailures(previous)).unchecked
  return stateFromPassingRun(toRunRef(previous), skipped)
}

async function deployHistory(since: string): Promise<HistoryCommit[]> {
  const [owner, name] = repo.split('/')
  const query = `query($owner: String!, $name: String!, $since: GitTimestamp!, $cursor: String) {
    repository(owner: $owner, name: $name) {
      ref(qualifiedName: "refs/heads/master") {
        target {
          ... on Commit {
            history(first: 100, since: $since, after: $cursor) {
              pageInfo { hasNextPage endCursor }
              nodes {
                oid
                messageHeadline
                status { context(name: "${VERCEL_STATUS_CONTEXT}") { state description createdAt } }
              }
            }
          }
        }
      }
    }
  }`

  type Page = {
    data: {
      repository: {
        ref: {
          target: {
            history: {
              pageInfo: { hasNextPage: boolean; endCursor: string }
              nodes: {
                oid: string
                messageHeadline: string
                status: { context: HistoryCommit['status'] } | null
              }[]
            }
          }
        }
      }
    }
  }

  const commits: HistoryCommit[] = []
  let cursor: string | null = null
  for (let page = 0; page < 5; page++) {
    const result: Page = await github<Page>('/graphql', {
      method: 'POST',
      body: JSON.stringify({ query, variables: { owner, name, since, cursor } }),
    })
    const history = result.data.repository.ref.target.history
    for (const node of history.nodes) {
      commits.push({
        sha: node.oid,
        title: node.messageHeadline,
        status: node.status?.context ?? null,
      })
    }
    if (!history.pageInfo.hasNextPage) break
    cursor = history.pageInfo.endCursor
  }
  return commits
}

async function pushRange(run: WorkflowRun, baseline: RunRef): Promise<Commit[]> {
  const runs: WorkflowRun[] = []
  for (let page = 1; ; page++) {
    const { workflow_runs: batch } = await github<{ workflow_runs: WorkflowRun[] }>(
      `/repos/${repo}/actions/workflows/${run.workflow_id}/runs?branch=master&event=push&created=>=${baseline.startedAt.slice(0, 10)}&per_page=100&page=${page}`
    )
    runs.push(...batch)
    // Runs come newest first, so stop once a page reaches back to the baseline
    if (batch.length < 100 || batch.some((item) => item.run_number <= baseline.runNumber)) break
  }
  return pushCandidates(runs, baseline.runNumber, run)
}

type CommitRange = { commits: Commit[]; total: number }

type Comparison = {
  total_commits: number
  commits: { sha: string; commit: { message: string } }[]
}

// The compare API lists the oldest commits first and returns at most 250, so a longer range
// fetches its last two pages of 100 to list the newest commits
async function compareRange(base: string, head: string): Promise<CommitRange> {
  if (base === head) return { commits: [], total: 0 }
  const path = `/repos/${repo}/compare/${base}...${head}`
  const first = await github<Comparison>(`${path}?per_page=250`)
  let commits = first.commits
  if (first.total_commits > commits.length) {
    const lastPage = Math.ceil(first.total_commits / 100)
    const pages = await Promise.all(
      [lastPage - 1, lastPage].map((page) =>
        github<Comparison>(`${path}?per_page=100&page=${page}`)
      )
    )
    commits = pages.flatMap((page) => page.commits)
  }
  return {
    commits: commits.map((commit) => ({
      sha: commit.sha,
      title: titleOf(commit.commit.message),
    })),
    total: first.total_commits,
  }
}

async function attributeNew(
  run: WorkflowRun,
  state: FailureState,
  added: Failure[]
): Promise<Map<string, Attribution>> {
  const attributions = new Map<string, Attribution>()
  const results = RESULTS_WORKFLOWS[run.path]

  if (!results) {
    const ranges = new Map<number, CommitRange>()
    for (const failure of added) {
      const baseline = baselineFor(failure, state)
      if (baseline === null) {
        attributions.set(failure.key, NEVER_CHECKED)
        continue
      }
      let range = ranges.get(baseline.id)
      if (!range) {
        if (run.event === 'push') {
          const commits = await pushRange(run, baseline)
          range = { commits, total: commits.length }
        } else {
          range = await compareRange(baseline.headSha, run.head_sha)
        }
        ranges.set(baseline.id, range)
      }
      attributions.set(failure.key, attribute(range.commits, null, range.total))
    }
    return attributions
  }

  const baselines = added.map((failure) => baselineFor(failure, state))
  const known = baselines.filter((baseline) => baseline !== null)
  if (known.length === 0) {
    for (const failure of added) attributions.set(failure.key, NEVER_CHECKED)
    return attributions
  }
  const earliest = Math.min(...known.map((baseline) => Date.parse(baseline.startedAt)))
  const since = new Date(earliest - HISTORY_PADDING_MS).toISOString()
  const history = await deployHistory(since)

  const touchedByFile = new Map<string, Set<string>>()
  const commitsTouching = async (file: string): Promise<Set<string>> => {
    const cached = touchedByFile.get(file)
    if (cached) return cached
    const commits = await github<{ sha: string }[]>(
      `/repos/${repo}/commits?sha=${run.head_sha}&path=${encodeURIComponent(file)}&since=${since}&per_page=100`
    )
    const shas = new Set(commits.map((commit) => commit.sha))
    touchedByFile.set(file, shas)
    return shas
  }

  for (const [index, failure] of added.entries()) {
    const baseline = baselines[index]
    if (baseline === null) {
      attributions.set(failure.key, NEVER_CHECKED)
      continue
    }
    // The run's end, since a commit that deploys mid-scan reaches the pages scanned after it
    const range = deployedCommitsBetween(history, baseline.startedAt, run.updated_at)
    if (range === null) {
      attributions.set(failure.key, {
        kind: 'none',
        reason: `couldn't tell which commit production was running`,
      })
      continue
    }
    if (!results.narrowToPage || !failure.page || range.length === 0) {
      attributions.set(failure.key, attribute(range, null))
      continue
    }
    const touched = new Set<string>()
    for (const file of await pageSourceFiles(REPO_ROOT, failure.page)) {
      for (const sha of await commitsTouching(file)) touched.add(sha)
    }
    const matching = range.filter((commit) => touched.has(commit.sha))
    attributions.set(failure.key, attribute(range, matching))
  }
  return attributions
}

async function postToSlack(payload: unknown): Promise<void> {
  if (process.env.DRY_RUN) {
    console.log(JSON.stringify(payload, null, 2))
    return
  }
  const response = await fetch(env('SLACK_WEBHOOK_URL'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error(`Slack returned ${response.status}: ${await response.text()}`)
}

function isOlderRun(run: WorkflowRun, lastRun: RunRef): boolean {
  if (run.run_number !== lastRun.runNumber) return run.run_number < lastRun.runNumber
  return run.run_attempt < lastRun.attempt
}

async function main(): Promise<void> {
  const event = readJson(env('GITHUB_EVENT_PATH')) as { workflow_run?: WorkflowRun } | null
  const run = event?.workflow_run
  if (!run) throw new Error('No workflow_run in the event payload.')
  if (run.conclusion !== 'success' && run.conclusion !== 'failure') return

  const stateOut = env('STATE_OUT')
  const saved = parseFailureState(readJson(process.env.STATE_IN))
  const keepSaved = () => {
    if (saved) writeFileSync(stateOut, JSON.stringify(saved, null, 2))
  }
  if (saved && isOlderRun(run, saved.lastRun)) return keepSaved()

  const context = {
    workflowName: run.name,
    runUrl: run.html_url,
    runLabel: runLabel(run.event),
    repoUrl,
  }

  const current = await currentFailures(run, env('RESULTS_DIR'))
  if (current === null) {
    keepSaved()
    if (run.conclusion === 'failure') await postToSlack(formatCrashAlert(context))
    return
  }

  const baseline = saved ?? (await baselineFromApi(run))
  const { added, stillOpen, fixed } = compareFailures(baseline?.open ?? [], current)

  let attributions = new Map<string, Attribution>()
  if (baseline && added.length > 0) {
    try {
      attributions = await attributeNew(run, baseline, added)
    } catch (error) {
      console.error(error instanceof Error ? error.message : error)
      for (const failure of added) {
        attributions.set(failure.key, { kind: 'none', reason: `couldn't read the commit history` })
      }
    }
  }

  const open: OpenFailure[] = [
    ...stillOpen,
    ...added.map((failure) => ({
      ...failure,
      firstSeen: run.run_started_at,
      attribution: attributions.get(failure.key) ?? { kind: 'preexisting' as const },
    })),
  ]

  const state: FailureState = {
    version: 1,
    lastRun: toRunRef(run),
    open,
    lastChecked: nextLastChecked(
      baseline?.lastChecked ?? {},
      current.unchecked,
      baseline?.lastRun ?? null
    ),
  }
  writeFileSync(stateOut, JSON.stringify(state, null, 2))

  if (added.length === 0 && fixed.length === 0) return
  const addedKeys = new Set(added.map((failure) => failure.key))
  await postToSlack(formatAlert(context, open, addedKeys, fixed))
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
