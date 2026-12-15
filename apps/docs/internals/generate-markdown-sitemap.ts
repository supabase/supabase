import fs from 'node:fs/promises'
import path from 'node:path'

import { REFERENCES } from '../content/navigation.references'
import { buildDocsIndex, buildLlmsIndexes } from './files/llms-indexes'
import { getSitemapPages } from './files/sitemap-pages'
import { getInternalLinkBaseUrl, withDocsBasePath } from './internal-links'
import { listMarkdownFiles, MANIFEST_FILE, MARKDOWN_DIR, SITEMAP_FILE } from './markdown-files'

const INDEX_DIR = 'public/llms'

async function generate() {
  const baseUrl = getInternalLinkBaseUrl()
  const [pages, manifest, markdownFiles] = await Promise.all([
    getSitemapPages(),
    fs.readFile(`${MARKDOWN_DIR}/${MANIFEST_FILE}`, 'utf8'),
    listMarkdownFiles(),
  ])

  const areaTitles = {
    ...Object.fromEntries(
      Object.values(REFERENCES).map((reference) => [
        `reference/${reference.libPath}`,
        reference.name,
      ])
    ),
    // REFERENCES names it "API", which reads like the Data REST API.
    'reference/api': 'Management API',
  }
  const indexes = buildLlmsIndexes(pages, {
    baseUrl,
    areaTitles,
    markdownGuides: new Set(JSON.parse(manifest) as string[]),
  })

  await fs.rm(INDEX_DIR, { recursive: true, force: true })
  await Promise.all(
    indexes.map(async (index) => {
      const filePath = path.join(INDEX_DIR, `${index.path}.txt`)
      await fs.mkdir(path.dirname(filePath), { recursive: true })
      await fs.writeFile(filePath, index.content)
    })
  )

  const referenceFiles = await Promise.all(
    markdownFiles
      .filter((file) => /^reference\/[^/]+\.md$/.test(file))
      .map(async (file) => {
        const content = await fs.readFile(`${MARKDOWN_DIR}/${file}`, 'utf8')
        return {
          title: content.match(/^# (.+)$/m)?.[1] ?? file,
          url: `${baseUrl}${withDocsBasePath(`/markdown/${file}`)}`,
        }
      })
  )

  await fs.writeFile(
    `${MARKDOWN_DIR}/${SITEMAP_FILE}`,
    buildDocsIndex(indexes, referenceFiles, baseUrl)
  )
  console.log(
    `Created ${MARKDOWN_DIR}/${SITEMAP_FILE} and ${indexes.length} indexes in ${INDEX_DIR} covering ${pages.length} pages`
  )
}

generate()
