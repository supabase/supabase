import { readdir, readFile } from 'node:fs/promises'
import { basename, join, relative } from 'node:path'

import { normalizeRepoPath } from '../../shared/paths.ts'

export const FEDERATED_SECTIONS = [
  'graphql',
  'database/extensions/wrappers',
  'ai/python',
  'deployment/terraform',
  'deployment/ci',
] as const

const GUIDES_PREFIX = 'apps/docs/content/guides/'
const PARTIALS_PREFIX = 'apps/docs/content/_partials/'
export const DOCS_GUIDES_URL_PREFIX = '/docs/guides/'
const FEDERATED_CONTENT_SOURCES_DIR = 'apps/docs/scripts/federated-content/sources'
const STATIC_REDIRECTS_FILE = 'apps/docs/lib/redirects/static-redirects.json'
export const GUIDE_LIST_COMPONENT =
  'apps/docs/components/Navigation/NavigationMenu/NavigationMenuGuideListItems.tsx'

export const GUIDE_LIST_COMPONENT_PAGES = [
  '/docs/guides/getting-started/api-keys',
  '/docs/guides/getting-started/quickstarts/nextjs',
  '/docs/guides/integrations/build-a-supabase-oauth-integration/oauth-scopes',
]

// the nav disables these guides, so the docs app returns 404 for their html page
const NAV_DISABLED_PAGES = new Set(['/docs/guides/ai-tools/agent-feedback'])

// guides with no docs article to test: nav-disabled guides, and guides that redirect elsewhere
async function loadUntestablePages(repoRoot: string): Promise<Set<string>> {
  const redirects: unknown = JSON.parse(
    await readFile(join(repoRoot, STATIC_REDIRECTS_FILE), 'utf8')
  )
  if (!Array.isArray(redirects)) {
    throw new Error(`${STATIC_REDIRECTS_FILE} should be an array of redirects.`)
  }
  const redirectedPages = redirects.flatMap((redirect) =>
    typeof redirect?.source === 'string' ? [redirect.source] : []
  )
  return new Set([...NAV_DISABLED_PAGES, ...redirectedPages])
}

const PARTIAL_PATH_RE = /<\$Partial\b[\s\S]*?\bpath\s*=\s*"([^"]+)"[\s\S]*?\/?>/g
const SOURCE_SECTION_RE = /\bsection:\s*'([^']+)'/g

async function assertFederatedSectionsInSync(repoRoot: string): Promise<void> {
  const sourcesDir = join(repoRoot, FEDERATED_CONTENT_SOURCES_DIR)
  const sourceFiles = (await readdir(sourcesDir)).filter((file) => file.endsWith('.ts'))

  const actualSections = new Set<string>()
  for (const file of sourceFiles) {
    const source = await readFile(join(sourcesDir, file), 'utf8')
    const matches = [...source.matchAll(SOURCE_SECTION_RE)].map((match) => match[1])
    const distinctMatches = new Set(matches)

    if (distinctMatches.size > 1) {
      throw new Error(
        `${FEDERATED_CONTENT_SOURCES_DIR}/${file} declares multiple distinct 'section:' ` +
          `values (${[...distinctMatches].join(', ')}); expected exactly one per source file.`
      )
    }
    if (distinctMatches.size === 1) actualSections.add(matches[0])
  }

  const expectedSections = new Set<string>(FEDERATED_SECTIONS)
  const missing = [...actualSections].filter((section) => !expectedSections.has(section))
  const stale = [...expectedSections].filter((section) => !actualSections.has(section))

  if (missing.length > 0 || stale.length > 0) {
    const details = [
      missing.length > 0 ? `missing from FEDERATED_SECTIONS: ${missing.join(', ')}` : null,
      stale.length > 0 ? `no longer a federated-content source: ${stale.join(', ')}` : null,
    ]
      .filter(Boolean)
      .join('; ')
    throw new Error(
      `FEDERATED_SECTIONS in e2e/docs/utils/resolve-docs-scope.ts is out of sync with ` +
        `${FEDERATED_CONTENT_SOURCES_DIR}/*.ts (${details}). Update FEDERATED_SECTIONS to match.`
    )
  }
}

export type ResolveDocsScopeOptions = {
  changedFiles: string[]
  repoRoot: string
}

export type ResolveDocsScopeResult = {
  pages: string[]
  skip: boolean
}

function isFederatedGuideSlug(slug: string): boolean {
  return FEDERATED_SECTIONS.some((section) => slug === section || slug.startsWith(`${section}/`))
}

function isHiddenMdx(filePath: string): boolean {
  return basename(filePath).startsWith('_')
}

export function changedFileToPagePath(filePath: string): string | null {
  const normalized = normalizeRepoPath(filePath)

  if (normalized.startsWith(GUIDES_PREFIX) && normalized.endsWith('.mdx')) {
    if (isHiddenMdx(normalized)) return null
    const slug = normalized.slice(GUIDES_PREFIX.length, -'.mdx'.length)
    if (!slug || isFederatedGuideSlug(slug)) return null
    return `${DOCS_GUIDES_URL_PREFIX}${slug}`
  }

  return null
}

export function pagePathToGuideFile(pagePath: string): string | null {
  if (!pagePath.startsWith(DOCS_GUIDES_URL_PREFIX)) return null
  return `${GUIDES_PREFIX}${pagePath.slice(DOCS_GUIDES_URL_PREFIX.length)}.mdx`
}

function partialRelPathFromChangedFile(filePath: string): string | null {
  const normalized = normalizeRepoPath(filePath)
  if (!normalized.startsWith(PARTIALS_PREFIX) || !normalized.endsWith('.mdx')) {
    return null
  }
  if (normalized.includes('/_fixtures/')) return null
  const rel = normalized.slice(PARTIALS_PREFIX.length)
  if (!rel || basename(rel).startsWith('_')) return null
  return rel
}

function normalizePartialRef(pathAttr: string): string | null {
  if (!pathAttr || pathAttr.startsWith('/') || pathAttr.startsWith('http')) {
    return null
  }
  if (!pathAttr.endsWith('.md') && !pathAttr.endsWith('.mdx')) {
    return null
  }
  return normalizeRepoPath(pathAttr).replace(/^\.\//, '')
}

function extractPartialRefs(source: string): string[] {
  const refs: string[] = []
  PARTIAL_PATH_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = PARTIAL_PATH_RE.exec(source)) !== null) {
    const normalized = normalizePartialRef(match[1])
    if (normalized) refs.push(normalized)
  }
  return refs
}

async function walkMdxFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []

  for (const entry of entries) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name.startsWith('_')) continue
      files.push(...(await walkMdxFiles(fullPath)))
      continue
    }
    if (!entry.isFile()) continue
    if (!entry.name.endsWith('.mdx')) continue
    if (entry.name.startsWith('_')) continue
    files.push(fullPath)
  }

  return files
}

type PartialIndex = {
  includedByPartials: Map<string, Set<string>>
  pagePartials: Map<string, Set<string>>
}

async function buildPartialIndex(repoRoot: string): Promise<PartialIndex> {
  const includedByPartials = new Map<string, Set<string>>()
  const pagePartials = new Map<string, Set<string>>()

  const partialsDir = join(repoRoot, 'apps/docs/content/_partials')
  const guidesDir = join(repoRoot, 'apps/docs/content/guides')

  const [partialFiles, guideFiles] = await Promise.all([
    walkMdxFiles(partialsDir).catch(() => [] as string[]),
    walkMdxFiles(guidesDir).catch(() => [] as string[]),
  ])

  for (const file of partialFiles) {
    const rel = normalizeRepoPath(relative(partialsDir, file))
    const source = await readFile(file, 'utf8')
    for (const ref of extractPartialRefs(source)) {
      let parents = includedByPartials.get(ref)
      if (!parents) {
        parents = new Set()
        includedByPartials.set(ref, parents)
      }
      parents.add(rel)
    }
  }

  for (const file of guideFiles) {
    const relFromGuides = normalizeRepoPath(relative(guidesDir, file)).replace(/\.mdx$/, '')
    if (isFederatedGuideSlug(relFromGuides)) continue
    const pagePath = `${DOCS_GUIDES_URL_PREFIX}${relFromGuides}`
    const source = await readFile(file, 'utf8')
    const refs = extractPartialRefs(source)
    if (refs.length > 0) pagePartials.set(pagePath, new Set(refs))
  }

  return { includedByPartials, pagePartials }
}

function expandPartialClosure(
  seed: string,
  includedByPartials: Map<string, Set<string>>
): Set<string> {
  const result = new Set<string>([seed])
  const queue = [seed]

  while (queue.length > 0) {
    const current = queue.pop()!
    const parents = includedByPartials.get(current)
    if (!parents) continue
    for (const parent of parents) {
      if (result.has(parent)) continue
      result.add(parent)
      queue.push(parent)
    }
  }

  return result
}

function pagesUsingPartials(
  targetPartials: Set<string>,
  pagePartials: Map<string, Set<string>>
): string[] {
  const pages: string[] = []
  for (const [page, refs] of pagePartials) {
    for (const ref of refs) {
      if (targetPartials.has(ref)) {
        pages.push(page)
        break
      }
    }
  }
  return pages
}

export async function resolveDocsScope(
  options: ResolveDocsScopeOptions
): Promise<ResolveDocsScopeResult> {
  await assertFederatedSectionsInSync(options.repoRoot)

  const pages = new Set<string>()
  const requiredPages = new Set<string>()
  const changedPartials: string[] = []

  for (const file of options.changedFiles) {
    if (normalizeRepoPath(file) === GUIDE_LIST_COMPONENT) {
      for (const page of GUIDE_LIST_COMPONENT_PAGES) requiredPages.add(page)
      continue
    }

    const page = changedFileToPagePath(file)
    if (page) {
      pages.add(page)
      continue
    }
    const partial = partialRelPathFromChangedFile(file)
    if (partial) changedPartials.push(partial)
  }

  if (changedPartials.length > 0) {
    const index = await buildPartialIndex(options.repoRoot)
    const targets = new Set<string>()
    for (const partial of changedPartials) {
      for (const expanded of expandPartialClosure(partial, index.includedByPartials)) {
        targets.add(expanded)
      }
    }
    for (const page of pagesUsingPartials(targets, index.pagePartials)) {
      pages.add(page)
    }
  }

  const untestablePages = await loadUntestablePages(options.repoRoot)
  const sorted = [...new Set([...requiredPages, ...pages])]
    .filter((page) => !untestablePages.has(page))
    .sort()

  return {
    pages: sorted,
    skip: sorted.length === 0,
  }
}

// The guide's MDX file and every partial it includes, directly or through other partials
export async function pageSourceFiles(repoRoot: string, pagePath: string): Promise<string[]> {
  const mdx = pagePathToGuideFile(pagePath)
  if (!mdx) return []
  const files = new Set([mdx])
  const queue = [mdx]

  while (queue.length > 0) {
    const file = queue.pop()!
    const source = await readFile(join(repoRoot, file), 'utf8').catch(() => null)
    if (source === null) continue
    for (const ref of extractPartialRefs(source)) {
      const partial = `${PARTIALS_PREFIX}${ref}`
      if (files.has(partial)) continue
      files.add(partial)
      queue.push(partial)
    }
  }

  return [...files]
}

export async function resolveAllDocsPages(repoRoot: string): Promise<string[]> {
  await assertFederatedSectionsInSync(repoRoot)

  const guidesDir = join(repoRoot, 'apps/docs/content/guides')
  const guideFiles = await walkMdxFiles(guidesDir).catch(() => [] as string[])

  const untestablePages = await loadUntestablePages(repoRoot)
  const pages = new Set<string>()

  for (const file of guideFiles) {
    const relFromGuides = normalizeRepoPath(relative(guidesDir, file)).replace(/\.mdx$/, '')
    const page = `${DOCS_GUIDES_URL_PREFIX}${relFromGuides}`
    if (isFederatedGuideSlug(relFromGuides) || untestablePages.has(page)) continue
    pages.add(page)
  }

  return [...pages].sort()
}
