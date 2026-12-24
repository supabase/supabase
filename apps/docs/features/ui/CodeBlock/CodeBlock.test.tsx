import { load } from 'cheerio'
import { PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } from 'next/constants'
import { type ComponentProps, type PropsWithChildren } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { highlightCode } from 'ui-patterns/CodeBlock/CodeBlock.highlight'
import { type CodeToken } from 'ui-patterns/CodeBlock/CodeBlockFrame'

import { CodeBlock } from './CodeBlock'

const { twoslasher, createTwoslasherAsync, loadTwoslash } = vi.hoisted(() => {
  const twoslasher = Object.assign(vi.fn(), { close: vi.fn(async () => {}) })
  const createTwoslasherAsync = vi.fn(() => twoslasher)
  return {
    twoslasher,
    createTwoslasherAsync,
    loadTwoslash: vi.fn(),
  }
})

vi.mock('ui-patterns/CodeBlock/CodeBlock.highlight', () => ({ highlightCode: vi.fn() }))
vi.mock('twoslash', () => {
  loadTwoslash()
  return { createTwoslasherAsync }
})
vi.mock('./types/lib.deno.d.ts.include', () => ({ default: '' }))

// Keep the real token renderer while isolating unrelated UI imports and tooltip portals.
vi.mock('ui', async () => {
  const { createElement } = await import('react')
  return {
    cn: (...classes: Array<unknown>) => classes.filter(Boolean).join(' '),
    Tooltip: ({ children }: PropsWithChildren) => children,
    TooltipTrigger: ({ children }: PropsWithChildren) => children,
    TooltipContent: () => null,
    Button: ({ variant, ...props }: ComponentProps<'button'> & { variant?: string }) =>
      createElement('button', props),
    copyToClipboard: vi.fn(),
  }
})
vi.mock('ui/src/components/shadcn/ui/tooltip', () => ({
  Tooltip: ({ children }: PropsWithChildren) => children,
  TooltipTrigger: ({ children }: PropsWithChildren) => children,
  TooltipContent: () => null,
}))

function getLines(block: Awaited<ReturnType<typeof CodeBlock>>): Array<Array<CodeToken>> {
  return block.props.children.props.lines
}

async function mockHighlight(code: string) {
  return {
    tokens: code
      .split('\n')
      .map((content) => (content ? [{ content, offset: 0, color: 'var(--code-foreground)' }] : [])),
  }
}

// vitest.setup.ts replaces process.env, so vi.stubEnv(name, undefined) and
// vi.unstubAllEnvs() do not delete NEXT_PHASE once set.
function readNextPhase() {
  // oxlint-disable-next-line turbo/no-undeclared-env-vars -- Next sets NEXT_PHASE inside the build.
  return process.env.NEXT_PHASE
}

function setNextPhase(phase: string | undefined) {
  if (phase === undefined) {
    // oxlint-disable-next-line turbo/no-undeclared-env-vars -- Next sets NEXT_PHASE inside the build.
    delete process.env.NEXT_PHASE
  } else {
    // oxlint-disable-next-line turbo/no-undeclared-env-vars -- Next sets NEXT_PHASE inside the build.
    process.env.NEXT_PHASE = phase
  }
}

describe('code block serialization and rendering', () => {
  const highlight = vi.mocked(highlightCode, { partial: true })
  const initialNextPhase = readNextPhase()

  beforeEach(() => {
    highlight.mockReset().mockImplementation(mockHighlight)
    loadTwoslash.mockClear()
    createTwoslasherAsync.mockClear()
    twoslasher.close.mockClear()
    twoslasher.mockReset().mockImplementation(async (code: string) => ({ code, nodes: [] }))
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    setNextPhase(initialNextPhase)
    vi.useRealTimers()
  })

  it.each([
    { name: 'production server', phase: PHASE_PRODUCTION_SERVER },
    { name: 'production without a phase', phase: undefined },
  ])('skips Twoslash on $name and hides setup from rendering and copying', async ({ phase }) => {
    vi.stubEnv('NODE_ENV', 'production')
    setNextPhase(phase)
    vi.resetModules()
    vi.doMock('twoslash', () => {
      loadTwoslash()
      return { createTwoslasherAsync }
    })
    const { highlightCode: freshHighlight } =
      await import('ui-patterns/CodeBlock/CodeBlock.highlight')
    vi.mocked(freshHighlight, { partial: true }).mockImplementation(mockHighlight)
    const { CodeBlock: FreshCodeBlock } = await import('./CodeBlock')

    const contents = 'const hidden = 0\n// ---cut---\n\nconst count = 42'
    const block = await FreshCodeBlock({ contents, lang: 'js' })

    expect(loadTwoslash).not.toHaveBeenCalled()
    expect(createTwoslasherAsync).not.toHaveBeenCalled()
    expect(twoslasher).not.toHaveBeenCalled()
    const $ = load(renderToStaticMarkup(block.props.children))
    expect($('.code-line-content').text()).toBe('const count = 42')
    expect(block.props.controls.props.content).toBe('const count = 42')
  })

  it.each([
    { env: 'production', phase: PHASE_PRODUCTION_BUILD },
    { env: 'development', phase: undefined },
    { env: 'test', phase: undefined },
  ])('runs Twoslash in $env with phase $phase', async ({ env, phase }) => {
    vi.stubEnv('NODE_ENV', env)
    setNextPhase(phase)
    const contents = 'const count = 42'
    await CodeBlock({ contents, lang: 'ts' })
    expect(twoslasher).toHaveBeenCalledWith(contents)
  })

  it('hides setup from rendering and copying when Twoslash fails', async () => {
    twoslasher.mockRejectedValueOnce(new Error('Compilation failed'))
    const contents = 'const hidden = 0\n  // ---cut---\n// @noImplicitAny: false\nconst count = 42'
    const block = await CodeBlock({ contents, lang: 'typescript' })

    expect(twoslasher).toHaveBeenCalledWith(contents)
    const $ = load(renderToStaticMarkup(block.props.children))
    expect($('.code-line-content').text()).toBe('const count = 42')
    expect(block.props.controls.props.content).toBe('const count = 42')
  })

  it('falls back to raw code when Twoslash notations are malformed', async () => {
    twoslasher.mockRejectedValueOnce(new Error('Compilation failed'))
    highlight.mockResolvedValueOnce({
      tokens: [
        [{ content: 'const a = 1', offset: 0, type: 0 }],
        [{ content: '// ---cut-start---', offset: 12, type: 1 }],
        [{ content: 'const b = 2', offset: 31, type: 0 }],
      ],
    })
    const contents = 'const a = 1\n// ---cut-start---\nconst b = 2'
    const block = await CodeBlock({ contents, lang: 'ts' })

    expect(highlight).toHaveBeenCalledWith(contents, 'ts')
    const $ = load(renderToStaticMarkup(block.props.children))
    expect(
      $('.code-line-content')
        .toArray()
        .map((element) => $(element).text())
    ).toEqual(['const a = 1', '// ---cut-start---', 'const b = 2'])
    expect(block.props.controls.props.content).toBe('const a = 1\nconst b = 2')
  })

  it('handles a rejected idle close and runs Twoslash again', async () => {
    vi.useFakeTimers()
    twoslasher.close.mockRejectedValueOnce(new Error('Close failed'))
    const props = { contents: 'const count = 42', lang: 'ts' }
    await CodeBlock(props)
    await vi.advanceTimersByTimeAsync(1000)
    expect(twoslasher.close).toHaveBeenCalledOnce()

    await CodeBlock(props)
    expect(twoslasher).toHaveBeenCalledTimes(2)
  })

  it('serializes compact classes and renders numbered, escaped source without inline styles', async () => {
    const code = "const text = '<hello> & world'\n// note"
    highlight.mockResolvedValueOnce({
      tokens: [
        [
          { content: 'const ', offset: 0, color: 'var(--code-token-keyword)' },
          { content: "text = '<hello> & world'", offset: 6, color: 'var(--code-token-string)' },
        ],
        [{ content: '// note', offset: 31, color: 'var(--code-token-comment)', fontStyle: 1 }],
      ],
    })
    const block = await CodeBlock({
      contents: code,
      lang: 'javascript',
      skipTypeGeneration: true,
      hideControls: true,
    })

    expect(twoslasher).not.toHaveBeenCalled()
    expect(getLines(block)).toEqual([
      [
        ['const ', 's-k'],
        ["text = '<hello> & world'", 's-s'],
      ],
      [['// note', 's-c s-i']],
    ])
    const $ = load(renderToStaticMarkup(block))
    expect(
      $('.code-line-number')
        .toArray()
        .map((element) => $(element).text())
    ).toEqual(['1', '2'])
    expect(
      $('.code-line-content')
        .toArray()
        .map((element) => $(element).text())
    ).toEqual(code.split('\n'))
    expect($('.code-content .s-k').text()).toBe('const ')
    expect($('.code-content .s-c.s-i').text()).toBe('// note')
    expect($('.code-content [style]')).toHaveLength(0)
  })

  it.each([
    { name: 'plain text', lang: undefined, code: 'plain <text> & punctuation', expectedLang: null },
    {
      name: 'unsupported language',
      lang: 'not-a-language',
      code: 'plain text',
      expectedLang: null,
    },
    { name: 'empty code', lang: 'typescript', code: '', expectedLang: 'typescript' },
    { name: 'language alias', lang: 'ts', code: 'const count = 42', expectedLang: 'ts' },
  ])('handles $name', async ({ lang, code, expectedLang }) => {
    const block = await CodeBlock({
      contents: code,
      lang,
      skipTypeGeneration: true,
      hideControls: true,
    })
    expect(highlight).toHaveBeenCalledWith(code, expectedLang)
    const $ = load(renderToStaticMarkup(block))
    expect($('.code-line-content').text()).toBe(code)
  })

  it('highlights edited Twoslash source and attaches hovers at the correct token offsets', async () => {
    const source = 'const hidden = 0\n// ---cut---\nconst count = 42\ncount'
    const edited = 'const count = 42\ncount'
    const annotation = { text: 'const count: 42', docs: 'The current count.', tags: undefined }
    twoslasher.mockResolvedValueOnce({
      code: edited,
      nodes: [
        { type: 'hover', line: 0, character: 6, ...annotation },
        { type: 'hover', line: 1, character: 0, ...annotation },
      ],
    })
    highlight.mockResolvedValueOnce({
      tokens: [
        [
          { content: 'const ', offset: 0, color: 'var(--code-token-keyword)' },
          { content: 'count', offset: 6, color: 'var(--code-token-variable)' },
          { content: ' = 42', offset: 11 },
        ],
        [{ content: 'count', offset: 17, color: 'var(--code-token-variable)' }],
      ],
    })
    const block = await CodeBlock({ contents: source, lang: 'typescript', hideControls: true })

    expect(twoslasher).toHaveBeenCalledWith(source)
    expect(highlight).toHaveBeenCalledWith(edited, 'typescript')
    expect(getLines(block)).toEqual([
      [
        ['const ', 's-k'],
        ['count', 's-v', [annotation]],
        [' = 42', undefined],
      ],
      [['count', 's-v', [annotation]]],
    ])
    const $ = load(renderToStaticMarkup(block))
    expect(
      $('.code-content button')
        .toArray()
        .map((element) => $(element).text())
    ).toEqual(['count', 'count'])
    expect($('.code-content button[tabindex="0"]')).toHaveLength(2)
  })

  it('copies the code without comments', async () => {
    highlight.mockResolvedValueOnce({
      tokens: [
        [
          { content: 'const a = 1', offset: 0, type: 0 },
          { content: ' // note', offset: 11, type: 1 },
        ],
      ],
    })
    const block = await CodeBlock({ contents: 'const a = 1 // note', lang: 'ts' })

    expect(block.props.controls.props.content).toBe('const a = 1')
  })

  it('retains unnumbered layout, source text, hidden controls, and the accessible label', async () => {
    const code = 'echo "hello"\necho "reader"'
    const block = await CodeBlock({
      contents: code,
      lang: 'shell',
      lineNumbers: false,
      hideControls: true,
    })
    const $ = load(renderToStaticMarkup(block))
    expect($('.code-line-number')).toHaveLength(0)
    expect(
      $('.code-content > span')
        .toArray()
        .map((element) => $(element).text())
        .join('\n')
    ).toBe(code)
    expect($('button')).toHaveLength(0)
    expect($('.code-scroll').attr('aria-label')).toBe('Shell, 2 lines')
    expect($('.code-scroll').attr('tabindex')).toBe('0')
    expect($('pre > code').hasClass('grid')).toBe(false)
  })
})
