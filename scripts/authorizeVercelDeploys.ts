/**
 * Script to authorize Vercel deployments from PR information.
 *
 * Gets the current SHA from environment variable, fetches GitHub statuses,
 * finds authorization-required statuses, and authorizes them via Vercel API.
 * Each Vercel job is tied to that one commit, so a later commit needs a new approval.
 */

import { z } from 'zod'

export interface GitHubStatus {
  url: string
  avatar_url: string
  id: number
  node_id: string
  state: 'success' | 'pending' | 'failure' | 'error'
  description: string
  target_url: string
  context: string
  created_at: string
  updated_at: string
}

const AUTHORIZATION_REQUIRED = 'Authorization required to deploy.'
// Vercel writes status contexts with an en dash (U+2013), not a hyphen.
const SKIPPED_CONTEXTS = new Set(['Vercel – studio'])

const jobInfoSchema = z.object({
  job: z.object({
    headInfo: z.object({
      sha: z.string().min(1, 'SHA is required'),
    }),
    id: z.string().min(1, 'ID is required'),
    org: z.literal('supabase'),
    prId: z.number().int().positive('PR ID must be a positive integer'),
    repo: z.literal('supabase'),
  }),
})

export type JobInfo = z.infer<typeof jobInfoSchema>

export interface AuthorizationRequest {
  jobInfo: JobInfo
  teamId: string | null
}

async function fetchGitHubStatuses(sha: string): Promise<GitHubStatus[]> {
  // Every status update is a new entry, so a commit with many Vercel projects
  // can pass the default page size of 30.
  const url = `https://api.github.com/repos/supabase/supabase/statuses/${sha}?per_page=100`
  console.log(`Fetching GitHub statuses for SHA: ${sha}`)

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to fetch GitHub statuses: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

/**
 * GitHub returns statuses newest first. Keeps the latest status per context, so a
 * deployment that someone already authorized isn't authorized again.
 */
export function latestStatusPerContext(statuses: GitHubStatus[]): GitHubStatus[] {
  const latest = new Map<string, GitHubStatus>()
  for (const status of statuses) {
    if (!latest.has(status.context)) latest.set(status.context, status)
  }
  return [...latest.values()]
}

export function pendingDeploymentStatuses(statuses: GitHubStatus[]): GitHubStatus[] {
  return latestStatusPerContext(statuses).filter(
    (status) =>
      status.description === AUTHORIZATION_REQUIRED && !SKIPPED_CONTEXTS.has(status.context)
  )
}

export function extractAuthorizationRequest(targetUrl: string): AuthorizationRequest {
  const url = new URL(targetUrl)
  const jobParam = url.searchParams.get('job')

  if (!jobParam) {
    throw new Error('No job parameter found in target URL')
  }

  try {
    const jobData = JSON.parse(jobParam)
    const jobInfo = jobInfoSchema.parse({ job: jobData })
    return { jobInfo, teamId: url.searchParams.get('teamId') }
  } catch (e) {
    if (e instanceof z.ZodError) {
      throw new Error(
        `Invalid job info structure: ${e.errors.map((err) => `${err.path.join('.')}: ${err.message}`).join(', ')}`
      )
    }
    throw new Error(`Failed to parse job parameter as JSON: ${e}`)
  }
}

export function authorizeJobUrl(teamId: string | null): string {
  const url = new URL('https://vercel.com/api/v1/integrations/authorize-job')
  // A full-account token reaches a team's resources only when the request names the team.
  if (teamId) url.searchParams.set('teamId', teamId)
  return url.toString()
}

async function authorizeVercelJob(
  { jobInfo, teamId }: AuthorizationRequest,
  vercelToken: string,
  fetchImpl: typeof fetch
): Promise<void> {
  const response = await fetchImpl(authorizeJobUrl(teamId), {
    method: 'POST',
    headers: {
      Accept: '*/*',
      'Content-Type': 'application/json; charset=utf-8',
      Authorization: `Bearer ${vercelToken}`,
    },
    body: JSON.stringify(jobInfo),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(
      `Failed to authorize Vercel job: ${response.status} ${response.statusText}\n${errorText}`
    )
  }

  console.log('✓ Vercel job authorized successfully!')
}

/** Approves the Vercel job behind each status and returns the contexts that failed. */
export async function approveDeployments(
  statuses: GitHubStatus[],
  vercelToken: string,
  fetchImpl: typeof fetch = fetch
): Promise<string[]> {
  const failed: string[] = []

  for (const status of statuses) {
    try {
      console.log(`\nProcessing status: ${status.context}`)

      const request = extractAuthorizationRequest(status.target_url)
      await authorizeVercelJob(request, vercelToken, fetchImpl)
    } catch (error) {
      console.error(`Failed to process status ${status.context}:`, error)
      // Continue with other statuses even if one fails
      failed.push(status.context)
    }
  }

  return failed
}

async function main() {
  const sha = process.env.HEAD_COMMIT_SHA
  if (!sha) {
    throw new Error('HEAD_COMMIT_SHA environment variable is required')
  }

  const vercelToken = process.env.VERCEL_TOKEN
  if (!vercelToken) {
    throw new Error('VERCEL_TOKEN environment variable is required')
  }

  console.log(`Starting authorization process for SHA: ${sha}`)

  const statuses = await fetchGitHubStatuses(sha)
  console.log(`Found ${statuses.length} statuses`)

  const pendingStatuses = pendingDeploymentStatuses(statuses)
  if (pendingStatuses.length === 0) {
    console.log('No authorization-required statuses found. Nothing to authorize.')
    return
  }

  console.log(`Found ${pendingStatuses.length} authorization-required status(es)`)

  const failed = await approveDeployments(pendingStatuses, vercelToken)
  if (failed.length > 0) {
    // Fail the run so a broken token or API change shows up as a red check.
    throw new Error(`Failed to authorize ${failed.length} status(es): ${failed.join(', ')}`)
  }

  console.log('\n✓ Authorization process completed!')
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Fatal error:', error)
    process.exit(1)
  })
}
