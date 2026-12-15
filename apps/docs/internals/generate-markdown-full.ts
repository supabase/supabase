import fs from 'node:fs/promises'

import { FULL_FILE, listMarkdownFiles, MARKDOWN_DIR } from './markdown-files'

// Concatenates every generated markdown page into a single markdown file.
async function generate() {
  const files = await listMarkdownFiles()
  const contents = await Promise.all(
    files.map(async (file) => (await fs.readFile(`${MARKDOWN_DIR}/${file}`, 'utf8')).trim())
  )

  const fullContent = [
    '# Supabase Documentation',
    '',
    '> Supabase is a Postgres development platform. This file holds the full Supabase documentation as markdown, one page after another.',
    '',
    'For product overviews and pricing, see the site-wide index at https://supabase.com/llms.txt.',
    '',
    contents.join('\n\n'),
  ].join('\n')

  await fs.writeFile(`${MARKDOWN_DIR}/${FULL_FILE}`, fullContent)
  console.log(`Created ${MARKDOWN_DIR}/${FULL_FILE} from ${files.length} files`)
}

generate()
