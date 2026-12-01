#!/usr/bin/env node
// Keeps the open-failures list for a docs workflow run on master and posts to Slack when it
// changes. Run by .github/workflows/docs-master-alert.yml.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  attribute,
  compareFailures,
  deployedCommitsBetween,
  failuresFromJobs,
  failuresFromVitest,
  formatAlert,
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

// Workflows that test production and write their failures to a results file
const RESULTS_WORKFLOWS: Record<string, { file: string; narrowToPage: boolean }> = {
  '.github/workflows/docs-a11y-scan.yml': { file: 'a11y-failures.json', narrowToPage: true },
  '.github/workflows/docs-tests-smoke.yml': { file: 'smoke-results.json', narrowToPage: false },
}

const VERCEL_STATUS_CONTEXT = 'Vercel – docs'
const HISTORY_PADDING_MS = 3 * 24 * 60 * 60 * 1000

type WorkflowRun = {
  id: number
  run_attempt: number
  run_number: number
  name: string
  path: string
  event: string
  head_sha: string
  conclusion: string | null
  run_started_at: string
  html_url: string
  workflow_id: number
  head_commit?: { id: string; message: string } | null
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

function titleOf(message: string): string {
  return message.split('\n')[0]
}

function readJson<T>(path: string | undefined): T | null {
  if (!path || !existsSync(path)) return null
  return JSON.parse(readFileSync(path, 'utf8')) as T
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

async function currentFailures(run: WorkflowRun, resultsDir: string): Promise<RunFailures | null> {
  const results = RESULTS_WORKFLOWS[run.path]
  if (results) {
    const report = readJson<unknown>(join(resultsDir, results.file))
    if (!report) return run.conclusion === 'success' ? { failures: [], unchecked: [] } : null
    return run.path.endsWith('smoke.yml')
      ? failuresFromVitest(report as Parameters<typeof failuresFromVitest>[0])
      : (report as RunFailures)
  }

  if (run.conclusion === 'success') return { failures: [], unchecked: [] }
  const { jobs } = await github<{ jobs: Parameters<typeof failuresFromJobs>[0] }>(
    `/repos/${repo}/actions/runs/${run.id}/attempts/${run.run_attempt}/jobs?per_page=100`
  )
  const fromJobs = failuresFromJobs(jobs)
  return fromJobs.failures.length > 0 ? fromJobs : { failures: [{ key: 'run' }], unchecked: [] }
}

// With no saved list, a previous run that passed still says nothing was open
async function baselineFromApi(run: WorkflowRun): Promise<FailureState | null> {
  const { workflow_runs: runs } = await github<{ workflow_runs: WorkflowRun[] }>(
    `/repos/${repo}/actions/workflows/${run.workflow_id}/runs?branch=master&status=completed&per_page=20`
  )
  const previous = runs.find(
    (candidate) =>
      candidate.run_number < run.run_number &&
      (candidate.conclusion === 'success' || candidate.conclusion === 'failure')
  )
  if (previous?.conclusion !== 'success') return null
  return { version: 1, lastRun: toRunRef(previous), open: [] }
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

async function commitsTouching(files: string[], head: string, since: string): Promise<Set<string>> {
  const shas = new Set<string>()
  for (const file of files) {
    const commits = await github<{ sha: string }[]>(
      `/repos/${repo}/commits?sha=${head}&path=${encodeURIComponent(file)}&since=${since}&per_page=100`
    )
    for (const commit of commits) shas.add(commit.sha)
  }
  return shas
}

async function pushRange(run: WorkflowRun, baseline: RunRef): Promise<Commit[]> {
  const { workflow_runs: runs } = await github<{ workflow_runs: WorkflowRun[] }>(
    `/repos/${repo}/actions/workflows/${run.workflow_id}/runs?branch=master&event=push&created=>=${baseline.startedAt.slice(0, 10)}&per_page=100`
  )
  // runs the alert skipped because they were cancelled or skipped may hold the commit instead
  const between = runs.filter(
    (candidate) =>
      candidate.run_number > baseline.runNumber &&
      candidate.run_number < run.run_number &&
      candidate.conclusion !== 'success' &&
      candidate.conclusion !== 'failure'
  )
  return [...between.reverse(), run].map((candidate) => ({
    sha: candidate.head_sha,
    title: titleOf(candidate.head_commit?.message ?? ''),
  }))
}

async function compareRange(base: string, head: string): Promise<Commit[]> {
  if (base === head) return []
  const { commits } = await github<{ commits: { sha: string; commit: { message: string } }[] }>(
    `/repos/${repo}/compare/${base}...${head}?per_page=250`
  )
  return commits.map((commit) => ({ sha: commit.sha, title: titleOf(commit.commit.message) }))
}

async function attributeNew(
  run: WorkflowRun,
  baseline: RunRef,
  added: Failure[]
): Promise<Map<string, Attribution>> {
  const attributions = new Map<string, Attribution>()
  const results = RESULTS_WORKFLOWS[run.path]

  if (!results) {
    const range =
      run.event === 'push'
        ? await pushRange(run, baseline)
        : await compareRange(baseline.headSha, run.head_sha)
    for (const failure of added) attributions.set(failure.key, attribute(range, null))
    return attributions
  }

  const since = new Date(Date.parse(baseline.startedAt) - HISTORY_PADDING_MS).toISOString()
  const history = await deployHistory(since)
  const range = deployedCommitsBetween(history, baseline.startedAt, run.run_started_at)
  if (range === null) {
    for (const failure of added) {
      attributions.set(failure.key, {
        kind: 'none',
        reason: `couldn't tell which commit production was running`,
      })
    }
    return attributions
  }

  const touchedByFile = new Map<string, Set<string>>()
  for (const failure of added) {
    if (!results.narrowToPage || !failure.page || range.length === 0) {
      attributions.set(failure.key, attribute(range, null))
      continue
    }
    const files = await pageSourceFiles(REPO_ROOT, failure.page)
    const touched = new Set<string>()
    for (const file of files) {
      if (!touchedByFile.has(file)) {
        touchedByFile.set(file, await commitsTouching([file], run.head_sha, since))
      }
      for (const sha of touchedByFile.get(file)!) touched.add(sha)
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
  const run = (readJson<{ workflow_run: WorkflowRun }>(env('GITHUB_EVENT_PATH')) ?? undefined)
    ?.workflow_run
  if (!run) throw new Error('No workflow_run in the event payload.')
  if (run.conclusion !== 'success' && run.conclusion !== 'failure') return

  const stateOut = env('STATE_OUT')
  const saved = readJson<FailureState>(process.env.STATE_IN)
  if (saved && isOlderRun(run, saved.lastRun)) {
    writeFileSync(stateOut, JSON.stringify(saved, null, 2))
    return
  }

  const context = {
    workflowName: run.name,
    runUrl: run.html_url,
    runLabel: runLabel(run.event),
    repoUrl,
  }

  const current = await currentFailures(run, env('RESULTS_DIR'))
  if (current === null) {
    // the run failed before it wrote results, so there's no list to compare
    if (saved) writeFileSync(stateOut, JSON.stringify(saved, null, 2))
    await postToSlack({
      text: `:rotating_light: ${run.name} failed before it reported any results`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `:rotating_light: *${run.name}* failed before it reported any results. <${run.html_url}|View the run> (${context.runLabel})`,
          },
        },
      ],
    })
    return
  }

  const baseline = saved ?? (await baselineFromApi(run))
  const { added, stillOpen, fixed } = compareFailures(baseline?.open ?? [], current)

  const attributions = baseline
    ? await attributeNew(run, baseline.lastRun, added)
    : new Map<string, Attribution>()

  const open: OpenFailure[] = [
    ...stillOpen,
    ...added.map((failure) => ({
      ...failure,
      firstSeen: run.run_started_at,
      attribution: attributions.get(failure.key) ?? { kind: 'preexisting' as const },
    })),
  ]

  const state: FailureState = { version: 1, lastRun: toRunRef(run), open }
  writeFileSync(stateOut, JSON.stringify(state, null, 2))

  if (added.length === 0 && fixed.length === 0) return
  const addedKeys = new Set(added.map((failure) => failure.key))
  await postToSlack(formatAlert(context, open, addedKeys, fixed))
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
