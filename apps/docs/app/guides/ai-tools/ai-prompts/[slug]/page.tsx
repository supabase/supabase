import {
  generateAiPromptMetadata,
  generateAiPromptsStaticParams,
  generateCursorPromptDeepLink,
  getAiPrompt,
  wrapInMarkdownCodeBlock,
} from '~/app/guides/getting-started/ai-prompts/[slug]/AiPrompts.utils'
import { GuideTemplate, newEditLink } from '~/features/docs/GuidesMdx.template'
import { source } from 'common-tags'
import { notFound } from 'next/navigation'

export const dynamicParams = false

export default async function AiPromptsPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params

  const { slug } = params

  const prompt = await getAiPrompt(slug)
  if (!prompt) {
    notFound()
  }

  let { heading, content } = prompt
  const { url: cursorUrl } = generateCursorPromptDeepLink(content)

  content = source`
    ## How to use

    Paste the prompt into your agent's chat, or save it to your project's instructions file (such as \`AGENTS.md\`) so your agent follows it every time.

    ${
      cursorUrl
        ? source`
            You can also load the prompt directly into your IDE via the following links:
              - [Open in Cursor](${cursorUrl})
          `
        : ''
    }

    ## Prompt

    ${wrapInMarkdownCodeBlock(content)}
  `

  return (
    <GuideTemplate
      meta={{ title: `AI Prompt: ${heading}` }}
      content={content}
      editLink={newEditLink(`supabase/supabase/blob/master/examples/prompts/${slug}.md`)}
      pathname={`/guides/ai-tools/ai-prompts/${slug}`}
    />
  )
}

export const generateMetadata = generateAiPromptMetadata
export const generateStaticParams = generateAiPromptsStaticParams
