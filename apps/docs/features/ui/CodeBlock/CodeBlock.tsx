import { PHASE_PRODUCTION_BUILD } from 'next/constants'
import { type PropsWithChildren } from 'react'
import { bundledLanguages, type BundledLanguage } from 'shiki'
import type { ExtraFiles, NodeHover, TwoslashAsyncInstance } from 'twoslash'
import { removeTwoslashNotations } from 'twoslash/fallback'
import { highlightCode } from 'ui-patterns/CodeBlock/CodeBlock.highlight'
import { getCopyText, getTokenClassName } from 'ui-patterns/CodeBlock/CodeBlock.tokens'
import {
  CodeBlockFrame,
  CodeBlockTokens,
  type CodeToken,
} from 'ui-patterns/CodeBlock/CodeBlockFrame'
import { TrackedCodeBlockControls } from './CodeBlockControls.client'
import denoTypes from './types/lib.deno.d.ts.include'

const extraFiles: ExtraFiles = { 'deno.d.ts': denoTypes }

// TypeScript 7's Twoslash session holds a background `tsc --lsp` process open.
// Reuse it across bursts of code blocks, then close once idle so build workers
// exit cleanly and dev/server processes don't keep an idle LSP alive.
const TWOSLASH_IDLE_TIMEOUT_MS = 1_000
let twoslasher: TwoslashAsyncInstance | undefined
let activeTwoslashCalls = 0
let idleCloseTimer: ReturnType<typeof setTimeout> | undefined
let pendingClose: Promise<void> | undefined

async function runTwoslash(code: string) {
  if (!twoslasher) {
    const { createTwoslasherAsync } = await import('twoslash')
    twoslasher ??= createTwoslasherAsync({ extraFiles })
  }
  while (pendingClose) {
    await pendingClose
  }
  if (idleCloseTimer) {
    clearTimeout(idleCloseTimer)
    idleCloseTimer = undefined
  }
  activeTwoslashCalls += 1
  try {
    return await twoslasher(code)
  } finally {
    activeTwoslashCalls -= 1
    if (activeTwoslashCalls === 0) scheduleClose(twoslasher)
  }
}

function scheduleClose(instance: TwoslashAsyncInstance) {
  idleCloseTimer = setTimeout(() => {
    idleCloseTimer = undefined
    pendingClose = instance
      .close()
      .catch(() => {})
      .finally(() => {
        pendingClose = undefined
      })
  }, TWOSLASH_IDLE_TIMEOUT_MS)
  idleCloseTimer.unref()
}

const TWOSLASHABLE_LANGS: ReadonlyArray<string> = ['js', 'ts', 'javascript', 'typescript']

const BUNDLED_LANGUAGES = Object.keys(bundledLanguages)

export async function CodeBlock({
  className,
  lang: langSetting,
  lineNumbers = true,
  contents,
  children,
  skipTypeGeneration,
  hideControls = false,
  compact = false,
  copyId,
}: PropsWithChildren<{
  className?: string
  lang?: string
  lineNumbers?: boolean
  contents?: string
  skipTypeGeneration?: boolean
  hideControls?: boolean
  compact?: boolean
  copyId?: string
}>) {
  let code = (contents || extractCode(children)).trim()
  const lang = tryToBundledLanguage(langSetting || '') || extractLang(children)

  let twoslashed = null as null | Map<number, Map<number, Array<NodeHover>>>
  if (!skipTypeGeneration && lang && TWOSLASHABLE_LANGS.includes(lang)) {
    // Serverless functions may lack the native TypeScript language server.
    // oxlint-disable-next-line turbo/no-undeclared-env-vars -- Next sets NEXT_PHASE inside the build.
    const isBuild = process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD
    const isProductionRuntime = process.env.NODE_ENV === 'production' && !isBuild
    const result = isProductionRuntime ? null : await runTwoslash(code).catch(() => null)
    if (result) {
      twoslashed = annotationsByLine(result.nodes.filter((node) => node.type === 'hover'))
      code = result.code
    } else {
      code = stripTwoslashNotations(code).trim()
    }
  }

  const { tokens } = await highlightCode(code, lang)

  return (
    <CodeBlockFrame
      className={className}
      lang={lang}
      lineCount={tokens.length}
      compact={compact}
      controls={
        hideControls ? null : (
          <TrackedCodeBlockControls
            content={getCopyText({ code: code.trim(), lang, tokens })}
            lang={lang ?? undefined}
            copyId={copyId}
          />
        )
      }
    >
      <CodeBlockTokens
        lineNumbers={lineNumbers}
        lines={tokens.map((line, lineIndex) => {
          let offset = 0
          return line.map(({ content, color, fontStyle }): CodeToken => {
            const annotations = twoslashed
              ?.get(lineIndex)
              ?.get(offset)
              ?.map(({ text, docs, tags }) => ({ text, docs, tags }))
            offset += content.length
            const className = getTokenClassName(color, fontStyle)

            return annotations ? [content, className, annotations] : [content, className]
          })
        })}
      />
    </CodeBlockFrame>
  )
}

function extractCode(children: React.ReactNode): string {
  if (typeof children === 'string') return children
  const child = Array.isArray(children) ? children[0] : children
  if (!!child && typeof child === 'object' && 'props' in child) {
    const props = child.props
    if (!!props && typeof props === 'object' && 'children' in props) {
      const code = props.children
      if (typeof code === 'string') return code
    }
  }
  return ''
}

function extractLang(children: React.ReactNode): BundledLanguage | null {
  if (typeof children === 'string') return null
  const child = Array.isArray(children) ? children[0] : children
  if (!!child && typeof child === 'object' && 'props' in child) {
    const props = child.props
    if (!!props && typeof props === 'object' && 'className' in props) {
      const className = props.className
      if (typeof className === 'string') {
        const lang = className.split(' ').find((className) => className.startsWith('language-'))
        return lang ? tryToBundledLanguage(lang.replace('language-', '')) : null
      }
    }
  }
  return null
}

function annotationsByLine(nodes: Array<NodeHover>): Map<number, Map<number, Array<NodeHover>>> {
  const result = new Map()
  nodes.forEach((node) => {
    const line = node.line
    const char = node.character
    if (!result.has(line)) {
      result.set(line, new Map())
    }
    if (!result.get(line).has(char)) {
      result.get(line).set(char, [])
    }
    result.get(line).get(char).push(node)
  })
  return result
}

function stripTwoslashNotations(code: string): string {
  try {
    return removeTwoslashNotations(code)
  } catch {
    // Unmatched cut markers cause twoslash/fallback to throw; render raw code instead.
    return code
  }
}

function tryToBundledLanguage(lang: string): BundledLanguage | null {
  if (BUNDLED_LANGUAGES.includes(lang)) {
    return lang as BundledLanguage
  }
  return null
}
