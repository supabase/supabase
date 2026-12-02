import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { healthAdvisors } from '~/data/health-advisors.data'
import { MDXRemoteBase } from '~/features/docs/MdxBase'
import { TabPanel, Tabs } from '~/features/ui/Tabs'
import { GENERATED_DIRECTORY } from '~/lib/docs'
import {
  remarkPrefixHeadingIds,
  repeatedHeadingAnchors,
} from '~/lib/mdx/plugins/remarkPrefixHeadingIds'
import { capitalize } from 'lodash-es'

interface Lint {
  path: string
  content: string
}

export async function DatabaseAdvisorsIndex() {
  let lints: Lint[] = []

  try {
    const raw = await readFile(join(GENERATED_DIRECTORY, 'database-advisors.json'), 'utf-8')
    lints = JSON.parse(raw)
  } catch (error) {
    console.warn(
      '[database-advisors] Failed to read generated advisor docs; rendering without them',
      error
    )
  }

  const advisors = [...healthAdvisors, ...lints]
  const repeated = repeatedHeadingAnchors(advisors.map((lint) => lint.content))

  return (
    <Tabs listClassNames="flex flex-wrap gap-2 [&>button]:m-0!" queryGroup="lint">
      {advisors.map((lint) => (
        <TabPanel key={lint.path} id={lint.path} label={capitalize(lint.path.replace(/_/g, ' '))}>
          <section id={lint.path}>
            <MDXRemoteBase
              source={lint.content}
              options={{
                mdxOptions: {
                  remarkPlugins: [[remarkPrefixHeadingIds, { prefix: lint.path, repeated }]],
                },
              }}
            />
          </section>
        </TabPanel>
      ))}
    </Tabs>
  )
}
