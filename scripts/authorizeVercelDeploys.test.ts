import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  approveDeployments,
  extractAuthorizationRequest,
  pendingDeploymentStatuses,
  type GitHubStatus,
} from './authorizeVercelDeploys'

const SHA = 'ba1e8dda3d284c83dcea026f3002c8f586dca2dd'
const TEAM_ID = 'team_123'

function targetUrl(id: string) {
  const job = { headInfo: { sha: SHA }, id, org: 'supabase', prId: 1, repo: 'supabase' }
  const params = new URLSearchParams({
    team: 'Supabase',
    teamId: TEAM_ID,
    type: 'github',
    job: JSON.stringify(job),
  })
  return `https://vercel.com/git/authorize?${params}`
}

function status(context: string, description: string, id = context): GitHubStatus {
  return {
    url: '',
    avatar_url: '',
    id: 0,
    node_id: '',
    state: description === 'Authorization required to deploy.' ? 'failure' : 'success',
    description,
    target_url: targetUrl(id),
    context,
    created_at: '',
    updated_at: '',
  }
}

test('keeps only the latest status per context', () => {
  // Newest first, as GitHub returns them.
  const statuses = [
    status('Vercel – design-system', 'Deployment has completed'),
    status('Vercel – docs', 'Authorization required to deploy.'),
    status('Vercel – design-system', 'Authorization required to deploy.'),
  ]

  assert.deepEqual(
    pendingDeploymentStatuses(statuses).map((s) => s.context),
    ['Vercel – docs']
  )
})

test('skips the studio deployment', () => {
  const statuses = [
    status('Vercel – studio', 'Authorization required to deploy.'),
    status('Vercel – docs', 'Authorization required to deploy.'),
  ]

  assert.deepEqual(
    pendingDeploymentStatuses(statuses).map((s) => s.context),
    ['Vercel – docs']
  )
})

test('reads the job and the team from the target URL', () => {
  const request = extractAuthorizationRequest(targetUrl('job_1'))

  assert.equal(request.teamId, TEAM_ID)
  assert.equal(request.jobInfo.job.id, 'job_1')
  assert.equal(request.jobInfo.job.headInfo.sha, SHA)
})

test('sends the team ID and the job to Vercel, and reports failed contexts', async () => {
  const calls: { url: string; body: unknown }[] = []
  const fakeFetch = (async (url: string, init: RequestInit) => {
    const body = JSON.parse(init.body as string)
    calls.push({ url, body })
    const ok = body.job.id !== 'job_kb'
    return new Response(ok ? '{}' : 'forbidden', { status: ok ? 200 : 403 })
  }) as typeof fetch

  const failed = await approveDeployments(
    [
      status('Vercel – docs', 'Authorization required to deploy.', 'job_docs'),
      status('Vercel – kb', 'Authorization required to deploy.', 'job_kb'),
    ],
    'token',
    fakeFetch
  )

  assert.deepEqual(failed, ['Vercel – kb'])
  assert.equal(calls.length, 2)
  assert.equal(
    calls[0].url,
    `https://vercel.com/api/v1/integrations/authorize-job?teamId=${TEAM_ID}`
  )
  assert.deepEqual(calls[0].body, {
    job: { headInfo: { sha: SHA }, id: 'job_docs', org: 'supabase', prId: 1, repo: 'supabase' },
  })
})
