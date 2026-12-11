// Fetches every troubleshooting article from the private supabase/troubleshooting
// repo's `guides` folder into src/content/troubleshooting/ (gitignored,
// regenerated on every build — see content.config.ts's `troubleshooting`
// collection). No content processing: body text is written as fetched.
import '../utils/dotenv.js'

import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Octokit } from '@octokit/core'
import { retry } from '@octokit/plugin-retry'
import { z } from 'astro/zod'
import matter from 'gray-matter'

import { githubAuthOptions } from './github-auth.ts'

const SOURCE = { org: 'supabase', repo: 'troubleshooting', branch: 'main', dir: 'guides' }

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const TROUBLESHOOTING_DIRECTORY = join(SCRIPT_DIR, '../../src/content/troubleshooting')

const RetryOctokit = Octokit.plugin(retry)
let octokitInstance: InstanceType<typeof RetryOctokit>

function octokit() {
  if (!octokitInstance) octokitInstance = new RetryOctokit(githubAuthOptions())
  return octokitInstance
}

async function listMarkdownFiles(path: string): Promise<string[]> {
  const response = await octokit().request('GET /repos/{owner}/{repo}/contents/{path}', {
    owner: SOURCE.org,
    repo: SOURCE.repo,
    path,
    ref: SOURCE.branch,
  })
  if (!Array.isArray(response.data))
    throw new Error(`${path} in ${SOURCE.org}/${SOURCE.repo} is not a directory`)
  return response.data
    .filter((entry) => entry.type === 'file' && /\.mdx?$/.test(entry.name))
    .map((entry) => entry.name)
}

async function getFileContents(path: string): Promise<string> {
  const response = await octokit().request('GET /repos/{owner}/{repo}/contents/{path}', {
    owner: SOURCE.org,
    repo: SOURCE.repo,
    path,
    ref: SOURCE.branch,
  })
  if (
    Array.isArray(response.data) ||
    !('content' in response.data) ||
    response.data.type !== 'file'
  ) {
    throw new Error(`Unexpected response for ${path} in ${SOURCE.org}/${SOURCE.repo}`)
  }
  return Buffer.from(response.data.content, 'base64').toString('utf-8')
}

// Local slug: the filename without its extension. The hash suffix some
// filenames carry (e.g. `foo-bar-94a76b.mdx` -> `foo-bar-94a76b`) is part of
// the slug and is kept, matching what troubleshooting_entries.slug stores.
function slugFromFilename(filename: string): string {
  return filename.replace(/\.mdx?$/, '')
}

// one line per listed error, e.g. "401 PGRST303: JWT issued at future", so search can match the exact text
export const errorLine = (entry: unknown): string => {
  const parsed = z
    .object({
      http_status_code: z.number().optional(),
      // yaml reads an unquoted code such as 42501 as a number
      code: z.union([z.string(), z.number()]).optional(),
      message: z.string().optional(),
    })
    .safeParse(entry)
  if (!parsed.success) return ''
  const { http_status_code, code, message = '' } = parsed.data
  const label = [http_status_code, code].filter((part) => part !== undefined).join(' ')
  return label && message ? `${label}: ${message}` : label || message
}

// Most source files use TOML frontmatter (`title = "..."`), which gray-matter
// can't parse (it assumes YAML) — it either throws or silently returns
// garbage. Detected here by gray-matter failing to produce a `title` string,
// and skipped entirely rather than guessed at.
function parseGuide(
  raw: string
): { title: string; topics: string[]; errors: string[]; body: string } | null {
  let data: Record<string, unknown>
  let body: string
  try {
    ;({ data, content: body } = matter(raw))
  } catch {
    return null
  }
  if (typeof data.title !== 'string') return null
  return {
    title: data.title,
    topics: Array.isArray(data.topics) ? data.topics : [],
    errors: Array.isArray(data.errors) ? data.errors.map(errorLine).filter(Boolean) : [],
    body,
  }
}

async function fetchPage(filename: string): Promise<'fetched' | 'legacy-toml'> {
  const raw = await getFileContents(`${SOURCE.dir}/${filename}`)
  const guide = parseGuide(raw)
  if (!guide) return 'legacy-toml'

  const frontmatter = {
    title: guide.title,
    topics: guide.topics,
    errors: guide.errors,
  }
  const output = matter.stringify(guide.body, frontmatter)
  await writeFile(join(TROUBLESHOOTING_DIRECTORY, `${slugFromFilename(filename)}.mdx`), output)
  return 'fetched'
}

async function fetchFederatedContent() {
  await rm(TROUBLESHOOTING_DIRECTORY, { recursive: true, force: true })
  await mkdir(TROUBLESHOOTING_DIRECTORY, { recursive: true })

  const filenames = await listMarkdownFiles(SOURCE.dir)
  const results = await Promise.all(filenames.map((filename) => fetchPage(filename)))

  const legacyTomlFiles = filenames.filter((_, i) => results[i] === 'legacy-toml')
  if (legacyTomlFiles.length > 0) {
    console.warn(
      `[fetch-federated-content.ts]: ${legacyTomlFiles.length} troubleshooting guide(s) contained TOML frontmatter syntax and were ignored:`
    )
    for (const filename of legacyTomlFiles) console.warn(`  - ${filename}`)
  }

  const fetchedCount = filenames.length - legacyTomlFiles.length
  console.log(
    `Fetched ${fetchedCount}/${filenames.length} troubleshooting page(s) into src/content/troubleshooting/`
  )
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fetchFederatedContent().catch((error) => {
    throw error
  })
}
