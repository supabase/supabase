/**
 * Build the proxy's reference section allowlist from generated reference content.
 *
 * Reads the flat section lists produced by `codegen:references:legacy`
 * (`features/docs/generated/*.flat.json`) and `codegen:references:new`
 * (`content/reference/<sdk>/<version>/flat.json`) and writes one JSON map from
 * `<sdkId>-<version>`, `cli`, and each self-hosting service to its valid section
 * slugs. `proxy.ts` checks requested sections against this list before rewriting
 * so unknown sections fall through to the catch-all route and 404.
 *
 * Usage: pnpm tsx scripts/build-reference-sections.ts
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { clientSdkIds, REFERENCES, selfHostingServices } from '~/content/navigation.references'
import { SUPPORTS_NEW_REFERENCE_PROCESS } from '~/features/docs/Reference.constants'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DOCS_DIR = join(__dirname, '..')
const LEGACY_DIR = join(DOCS_DIR, 'features', 'docs', 'generated')
const NEW_DIR = join(DOCS_DIR, 'content', 'reference')
export const REFERENCE_SECTIONS_PATH = join(DOCS_DIR, 'public', 'reference-sections.json')

type FlatSection = { slug?: string; type?: string }

export async function readSectionSlugs(filePath: string): Promise<Array<string>> {
  const sections = JSON.parse(await readFile(filePath, 'utf-8')) as Array<FlatSection>
  return Array.from(
    new Set(
      sections
        .filter((section) => section.type !== 'category' && !!section.slug)
        .map((section) => section.slug as string)
    )
  ).sort()
}

function sdkFlatPath(sdkId: string, version: string, legacyDir: string, newDir: string) {
  return SUPPORTS_NEW_REFERENCE_PROCESS.has(`${sdkId}-${version}`)
    ? join(newDir, sdkId, version, 'flat.json')
    : join(legacyDir, `${sdkId}.${version}.flat.json`)
}

export async function collectReferenceSections({
  legacyDir = LEGACY_DIR,
  newDir = NEW_DIR,
}: {
  legacyDir?: string
  newDir?: string
} = {}): Promise<Record<string, Array<string>>> {
  const result: Record<string, Array<string>> = {}

  for (const sdkId of clientSdkIds) {
    for (const version of REFERENCES[sdkId].versions) {
      result[`${sdkId}-${version}`] = await readSectionSlugs(
        sdkFlatPath(sdkId, version, legacyDir, newDir)
      )
    }
  }

  result.cli = await readSectionSlugs(join(legacyDir, 'cli.latest.flat.json'))

  for (const service of selfHostingServices) {
    const libPath = REFERENCES[service].libPath
    result[libPath] = await readSectionSlugs(join(legacyDir, `${libPath}.latest.flat.json`))
  }

  return Object.fromEntries(Object.entries(result).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
}

export async function buildReferenceSections({
  legacyDir = LEGACY_DIR,
  newDir = NEW_DIR,
  outputPath = REFERENCE_SECTIONS_PATH,
}: {
  legacyDir?: string
  newDir?: string
  outputPath?: string
} = {}): Promise<Record<string, Array<string>>> {
  const sections = await collectReferenceSections({ legacyDir, newDir })
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, `${JSON.stringify(sections)}\n`)

  const total = Object.values(sections).reduce((sum, slugs) => sum + slugs.length, 0)
  console.log(
    `Generated ${outputPath} with ${total} section slugs across ${Object.keys(sections).length} reference sections`
  )
  return sections
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  buildReferenceSections().catch((error) => {
    console.error(error)
    process.exit(1)
  })
}
