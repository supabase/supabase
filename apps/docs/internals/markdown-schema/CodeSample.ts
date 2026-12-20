import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  codeSampleExternalSchema,
  codeSampleInternalSchema,
  matchLang,
  redactLines,
} from '~/features/directives/CodeSample'
import { EXAMPLES_DIRECTORY } from '~/lib/docs'
import { toMarkdown } from 'mdast-util-to-markdown'

export const CodeSample = ({ props }: { props: Record<string, unknown> }): string => {
  // an external sample lives in another repo. handlers are sync, so the markdown links to it
  if (props.external === 'true') {
    const { org, repo, commit, path, meta } = codeSampleExternalSchema.parse(props)
    return `[\`${meta ?? path}\`](https://github.com/${org}/${repo}/blob/${commit}${path})`
  }

  const { path, lines, meta, hideElidedLines, convertToJs } = codeSampleInternalSchema.parse(props)
  // oxfmt formats only async, so a sync handler cannot convert the sample
  if (convertToJs) throw new Error(`$CodeSample convertToJs has no markdown output: ${path}`)

  const filePath = join(EXAMPLES_DIRECTORY, path)
  if (!filePath.startsWith(EXAMPLES_DIRECTORY)) {
    throw new Error(`Invalid $CodeSample path: must be inside ${EXAMPLES_DIRECTORY}`)
  }
  const lang = matchLang(path.split('.').pop() ?? '')
  const value = redactLines(readFileSync(filePath, 'utf8'), lines, lang, hideElidedLines)
  return toMarkdown({ type: 'code', lang, meta, value }, { fences: true }).trimEnd()
}
