import { toast } from 'sonner'
import { copyToClipboard } from 'ui'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  detectBrowser,
  detectOS,
  extractUrls,
  formatBytes,
  formatCurrency,
  formatRestoreWindow,
  getBasePathURL,
  getDatabaseMajorVersion,
  getDistanceLatLonKM,
  getSemanticVersion,
  getURL,
  isValidHttpUrl,
  makeRandomString,
  minifyJSON,
  pluckObjectFields,
  pluralize,
  prettifyJSON,
  removeCommentsFromSql,
  removeJSONTrailingComma,
  snakeToCamel,
  stripMarkdownCodeBlocks,
  tablesToSQL,
  timeout,
  tryParseJson,
} from './helpers'

vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}))

describe('tryParseJson', () => {
  it('should return the parsed JSON', () => {
    const result = tryParseJson('{"test": "test"}')

    expect(result).toEqual({ test: 'test' })
  })
})

describe('minifyJSON', () => {
  it('should return the minified JSON', () => {
    const result = minifyJSON('{"test": "test"}')

    expect(result).toEqual(`{"test":"test"}`)
  })
})

describe('prettifyJSON', () => {
  it('should return the prettified JSON', () => {
    const result = prettifyJSON('{"test": "test"}')

    expect(result).toEqual(`{
  "test": "test"
}`)
  })
})

describe('removeJSONTrailingComma', () => {
  it('should return the JSON without a trailing comma', () => {
    const result = removeJSONTrailingComma('{"test":"test",}')

    expect(result).toEqual('{"test":"test"}')
  })
})

describe('timeout', () => {
  it('resolves after given ms', async () => {
    vi.useFakeTimers()
    const spy = vi.fn()

    timeout(1000).then(spy)

    expect(spy).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1000)
    await vi.runAllTimersAsync()

    expect(spy).toHaveBeenCalled()
    vi.useRealTimers()
  })
})

describe('getURL', () => {
  it('should return prod url by default', () => {
    const result = getURL()

    expect(result).toEqual('https://supabase.com/dashboard')
  })
})

describe('getBasePathURL', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('appends the base path to the site URL', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://supabase.com')
    expect(getBasePathURL('/dashboard')).toEqual('https://supabase.com/dashboard')
  })

  it('does not double the base path on the fallback URL', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '')
    vi.stubEnv('NEXT_PUBLIC_VERCEL_BRANCH_URL', '')
    expect(getBasePathURL('/dashboard')).toEqual('https://supabase.com/dashboard')
  })

  it('strips a trailing slash before appending the base path', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://supabase.com/')
    expect(getBasePathURL('/dashboard')).toEqual('https://supabase.com/dashboard')
  })

  it('returns the site URL when there is no base path', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'http://localhost:8082')
    expect(getBasePathURL('')).toEqual('http://localhost:8082')
  })
})

describe('makeRandomString', () => {
  it('should return a random string of the given length', () => {
    const result = makeRandomString(10)

    expect(result).toHaveLength(10)
  })
})

describe('pluckObjectFields', () => {
  it('should return a new object with the specified fields', () => {
    const result = pluckObjectFields({ a: 1, b: 2, c: 3 }, ['a', 'c'])

    expect(result).toEqual({ a: 1, c: 3 })
  })
})

describe('formatBytes', () => {
  it('should return the formatted bytes', () => {
    const result = formatBytes(1024)

    expect(result).toEqual('1 KB')
  })

  it('should return the formatted bytes in MB', () => {
    const result = formatBytes(1024 * 1024)

    expect(result).toEqual('1 MB')
  })
})

describe('snakeToCamel', () => {
  it('should convert snake_case to camelCase', () => {
    const result = snakeToCamel('snake_case')

    expect(result).toEqual('snakeCase')
  })
})

describe('copyToClipboard', () => {
  let writeMock: any
  let writeTextMock: any
  let hasFocusMock: any

  beforeEach(() => {
    writeMock = vi.fn().mockResolvedValue(undefined)
    writeTextMock = vi.fn().mockResolvedValue(undefined)
    hasFocusMock = vi.fn().mockReturnValue(true)

    vi.stubGlobal('navigator', {
      clipboard: {
        write: writeMock,
        writeText: writeTextMock,
      },
    })

    vi.stubGlobal('window', {
      document: {
        hasFocus: hasFocusMock,
      },
    })

    // CopyToClipboard uses setTimeout to call the callback
    vi.useFakeTimers()

    // If ClipboardItem is used
    vi.stubGlobal('ClipboardItem', function (items: any) {
      return items
    })

    // Prevent toast errors
    vi.stubGlobal('toast', { error: vi.fn() })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('uses clipboard.write if available', async () => {
    const promise = copyToClipboard('hello')
    vi.runAllTimers()
    await promise
    expect(writeMock).toHaveBeenCalled()
  })

  it('falls back to writeText if clipboard.write not available', async () => {
    ;(navigator.clipboard as any).write = undefined
    await copyToClipboard('hello')
    expect(writeTextMock).toHaveBeenCalledWith('hello')
  })

  it('falls back to writeText when clipboard.write is denied', async () => {
    writeMock.mockRejectedValue(
      new DOMException("Failed to execute 'write' on 'Clipboard': Write permission denied.")
    )
    const callback = vi.fn()

    await expect(copyToClipboard('hello', callback)).resolves.toBeUndefined()
    expect(writeTextMock).toHaveBeenCalledWith('hello')
    expect(callback).toHaveBeenCalled()
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('does not retry after a successful rich write when the callback throws', async () => {
    const callback = vi.fn(() => {
      throw new Error('Callback failed')
    })

    await expect(copyToClipboard('hello', callback)).resolves.toBeUndefined()
    expect(writeMock).toHaveBeenCalledOnce()
    expect(writeTextMock).not.toHaveBeenCalled()
    expect(callback).toHaveBeenCalledOnce()
    expect(toast.error).toHaveBeenCalledWith('Unable to copy to clipboard')
  })

  it('reports when both clipboard methods are denied', async () => {
    writeMock.mockRejectedValue(new DOMException('Write permission denied.'))
    writeTextMock.mockRejectedValue(new DOMException('Write permission denied.'))
    const callback = vi.fn()

    await expect(copyToClipboard('hello', callback)).resolves.toBeUndefined()
    expect(callback).not.toHaveBeenCalled()
    expect(toast.error).toHaveBeenCalledWith('Unable to copy to clipboard')
  })

  it('resolves and reports when writeText is denied', async () => {
    writeTextMock.mockRejectedValue(new DOMException('Write permission denied.'))
    vi.stubGlobal('navigator', { clipboard: { writeText: writeTextMock } })
    const callback = vi.fn()

    await expect(copyToClipboard('hello', callback)).resolves.toBeUndefined()
    expect(callback).not.toHaveBeenCalled()
    expect(toast.error).toHaveBeenCalledWith('Unable to copy to clipboard')
  })
})

describe('detectBrowser', () => {
  const setUserAgent = (ua: string) => {
    vi.stubGlobal('navigator', { userAgent: ua })
  }

  afterEach(() => {
    // `global.navigator` can't be assigned directly (jsdom defines it as a getter),
    // so restore it by unstubbing.
    vi.unstubAllGlobals()
  })

  it('detects Chrome', () => {
    setUserAgent('Mozilla/5.0 Chrome/90.0.0.0 Safari/537.36')
    expect(detectBrowser()).toBe('Chrome')
  })

  it('detects Firefox', () => {
    setUserAgent('Mozilla/5.0 Firefox/88.0')
    expect(detectBrowser()).toBe('Firefox')
  })

  it('detects Safari', () => {
    setUserAgent('Mozilla/5.0 Version/14.0 Safari/605.1.15')
    expect(detectBrowser()).toBe('Safari')
  })

  it('returns undefined when navigator is not defined', () => {
    vi.stubGlobal('navigator', undefined)
    expect(detectBrowser()).toBeUndefined()
  })
})

describe('detectOS', () => {
  const mockUserAgent = (ua: string) => {
    vi.stubGlobal('window', {
      navigator: { userAgent: ua },
    })
    vi.stubGlobal('navigator', { userAgent: ua }) // some code may use both
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('detects macOS', () => {
    mockUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')
    expect(detectOS()).toBe('macos')
  })

  it('detects Windows', () => {
    mockUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')
    expect(detectOS()).toBe('windows')
  })

  it('returns undefined for unknown OS', () => {
    mockUserAgent('Mozilla/5.0 (X11; Linux x86_64)')
    expect(detectOS()).toBeUndefined()
  })

  it('returns undefined if window is undefined', () => {
    vi.stubGlobal('window', undefined)
    expect(detectOS()).toBeUndefined()
  })

  it('returns undefined if navigator is undefined', () => {
    vi.stubGlobal('window', {})
    vi.stubGlobal('navigator', undefined)
    expect(detectOS()).toBeUndefined()
  })
})

describe('pluralize', () => {
  it('should return the pluralized word', () => {
    const result = pluralize(2, 'test', 'tests')

    expect(result).toEqual('tests')
  })
})

describe('isValidHttpUrl', () => {
  it('should return true if the URL is valid', () => {
    const result = isValidHttpUrl('https://supabase.com')

    expect(result).toBe(true)
  })

  it('should return false if the URL is not valid', () => {
    const result = isValidHttpUrl('not a url')

    expect(result).toBe(false)
  })
})

describe('extractUrls', () => {
  it.each([
    ['http URLs', 'Visit http://example.com for more info', ['http://example.com']],
    ['URLs with ports', 'Connect to http://localhost:3000', ['http://localhost:3000']],
    [
      'URLs with paths, query params, and fragments',
      'Check https://example.com/api/v1/users?id=123&name=test#details',
      ['https://example.com/api/v1/users?id=123&name=test#details'],
    ],
    [
      'URLs with special and encoded characters',
      'Visit https://example.com/path_with_underscores/file-name.txt?q=hello%20world',
      ['https://example.com/path_with_underscores/file-name.txt?q=hello%20world'],
    ],
    [
      'multiple URLs with subdomains',
      'Visit http://www.example.com and https://api.supabase.com for more info',
      ['http://www.example.com', 'https://api.supabase.com'],
    ],
    ['URLs without trailing punctuation', 'Check https://example.com!!!', ['https://example.com']],
    [
      'URLs with trailing commas and periods',
      'Visit https://example.com, and https://supabase.com.',
      ['https://example.com', 'https://supabase.com'],
    ],
    ['URLs in parentheses', 'Check out (https://example.com) for details', ['https://example.com']],
    [
      'URLs wrapped in markdown bold',
      'Check out **https://example.com/subpath** for details',
      ['https://example.com/subpath'],
    ],
    [
      'URLs with an uppercase protocol',
      'Visit HTTP://EXAMPLE.COM and HTTPS://SUPABASE.COM',
      ['HTTP://EXAMPLE.COM', 'HTTPS://SUPABASE.COM'],
    ],
    ['nothing from plain text', 'This is just plain text with no URLs', []],
    ['nothing from an empty string', '', []],
  ])('should extract %s', (_, text, expected) => {
    expect(extractUrls(text)).toEqual(expected)
  })

  describe('with excludeCodeBlocks option', () => {
    it('should exclude URLs in fenced code blocks', () => {
      const text = 'Visit https://real.com\n```\nhttps://code.com\n```'
      expect(extractUrls(text, { excludeCodeBlocks: true })).toEqual(['https://real.com'])
    })

    it('should exclude URLs in fenced code blocks with language specifier', () => {
      const text = 'Visit https://real.com\n```sql\nSELECT * FROM https://code.com\n```'
      expect(extractUrls(text, { excludeCodeBlocks: true })).toEqual(['https://real.com'])
    })

    it('should exclude URLs in inline code', () => {
      const text = 'Use `https://code.com` for the endpoint, or visit https://real.com'
      expect(extractUrls(text, { excludeCodeBlocks: true })).toEqual(['https://real.com'])
    })

    it('should handle multiple code blocks', () => {
      const text =
        'https://first.com\n```\nhttps://code1.com\n```\nhttps://second.com\n```\nhttps://code2.com\n```'
      expect(extractUrls(text, { excludeCodeBlocks: true })).toEqual([
        'https://first.com',
        'https://second.com',
      ])
    })

    it('should not exclude code blocks by default', () => {
      const text = 'Visit https://real.com\n```\nhttps://code.com\n```'
      expect(extractUrls(text)).toEqual(['https://real.com', 'https://code.com'])
    })
  })

  describe('with excludeTemplates option', () => {
    it('should not extract URLs with angle brackets in subdomain', () => {
      // Angle brackets in subdomain prevent the URL from being extracted at all
      const text = 'Visit https://real.com or https://<project-ref>.supabase.co'
      expect(extractUrls(text, { excludeTemplates: true })).toEqual(['https://real.com'])
    })

    it('should exclude URLs truncated at angle brackets in path', () => {
      // The regex stops at angle brackets - exclude the whole truncated URL
      const text = 'Visit https://real.com or https://example.com/api/<project-id>/data'
      expect(extractUrls(text, { excludeTemplates: true })).toEqual(['https://real.com'])
    })

    it('should keep URLs without angle brackets', () => {
      const text = 'Visit https://example.com/path_with_underscores'
      expect(extractUrls(text, { excludeTemplates: true })).toEqual([
        'https://example.com/path_with_underscores',
      ])
    })
  })

  describe('with both options', () => {
    it('should exclude both code blocks and template URLs', () => {
      const text =
        'Visit https://real.com\n```\nhttps://code.com\n```\nOr https://<project-ref>.supabase.co'
      expect(extractUrls(text, { excludeCodeBlocks: true, excludeTemplates: true })).toEqual([
        'https://real.com',
      ])
    })
  })
})

describe('stripMarkdownCodeBlocks', () => {
  it('should remove fenced code blocks', () => {
    const text = 'Before\n```\ncode here\n```\nAfter'
    expect(stripMarkdownCodeBlocks(text)).toBe('Before\n\nAfter')
  })

  it('should remove fenced code blocks with language specifier', () => {
    const text = 'Before\n```typescript\nconst x = 1;\n```\nAfter'
    expect(stripMarkdownCodeBlocks(text)).toBe('Before\n\nAfter')
  })

  it('should remove inline code', () => {
    const text = 'Use `inline code` here'
    expect(stripMarkdownCodeBlocks(text)).toBe('Use  here')
  })

  it('should handle multiple code blocks', () => {
    const text = '```js\ncode1\n```\ntext\n```ts\ncode2\n```'
    expect(stripMarkdownCodeBlocks(text)).toBe('\ntext\n')
  })

  it('should preserve text without code blocks', () => {
    const text = 'Just regular text here'
    expect(stripMarkdownCodeBlocks(text)).toBe('Just regular text here')
  })
})

describe('removeCommentsFromSql', () => {
  it('should remove comments from SQL', () => {
    const result = removeCommentsFromSql(`-- This is a comment
SELECT * FROM users
        `)

    expect(result).toEqual(`
SELECT * FROM users
        `)
  })

  it('should keep comment markers inside string literals and identifiers', () => {
    expect(removeCommentsFromSql("select '-- not a comment'")).toEqual("select '-- not a comment'")
    expect(removeCommentsFromSql("select '/* not a comment */'")).toEqual(
      "select '/* not a comment */'"
    )
    expect(removeCommentsFromSql('select "--" from t')).toEqual('select "--" from t')
  })

  it('should keep statements that follow a string literal containing a comment marker', () => {
    expect(removeCommentsFromSql("select '--'; drop table users")).toEqual(
      "select '--'; drop table users"
    )
  })

  it('should still remove real comments around string literals', () => {
    expect(removeCommentsFromSql("select '--' -- trailing comment\nfrom t")).toEqual(
      "select '--' \nfrom t"
    )
    expect(removeCommentsFromSql('select 1 /* outer /* inner */ still outer */ from t')).toEqual(
      'select 1   from t'
    )
  })

  it('should keep dollar-quoted strings and E-string escapes intact', () => {
    expect(removeCommentsFromSql("select $$it's$$")).toEqual("select $$it's$$")
    expect(removeCommentsFromSql("select $tag$it's -- still a string$tag$")).toEqual(
      "select $tag$it's -- still a string$tag$"
    )
    expect(removeCommentsFromSql("select E'it\\'s'")).toEqual("select E'it\\'s'")
  })

  it('should end line comments at a carriage return', () => {
    expect(removeCommentsFromSql('select 1 -- comment\rselect 2')).toEqual('select 1 \rselect 2')
  })

  it('keeps tokens separated when a block comment is the only space', () => {
    expect(removeCommentsFromSql('select/* note */1')).toBe('select 1')
  })

  it('distinguishes dollar signs in identifiers from dollar quotes', () => {
    expect(removeCommentsFromSql('select 1 as a$b$; -- $b$\nselect 2')).toBe(
      'select 1 as a$b$; \nselect 2'
    )
  })

  it('preserves non-ASCII dollar tags', () => {
    expect(removeCommentsFromSql("select $é$it's -- text$é$ -- note")).toBe(
      "select $é$it's -- text$é$ "
    )
  })

  it('continues escape strings across newlines and line comments', () => {
    expect(removeCommentsFromSql("select E'a' -- note\n'it\\'s' -- end")).toBe(
      "select E'a' \n'it\\'s' "
    )
  })

  it.each(['a$e', 'ée', 'schema.e'])('treats %s as a name, not an escape prefix', (name) => {
    const literal = 'select ' + name + "'\\'"
    expect(removeCommentsFromSql(literal + ' -- note')).toBe(literal + ' ')
  })
})

describe('getSemanticVersion', () => {
  it('should return the semantic version', () => {
    const result = getSemanticVersion('supabase-postgres-14.1.0.88')

    expect(result).toEqual(141088)
  })

  it.each(['arm', 'arm64', 'x86_64', 'aarch64', 'amd64'])(
    'should handle the %s architecture prefix',
    (arch) => {
      expect(getSemanticVersion(`supabase-postgres-${arch}-17.9.0.019`)).toEqual(1790019)
    }
  )

  it('should handle a release suffix', () => {
    expect(getSemanticVersion('supabase-postgres-14.1.0.99-vault-rc1')).toEqual(141099)
  })

  it.each(['supabase-postgres-custom-123', 'CUSTOM_AMI_SENTINEL'])(
    'should return 0 for the non-version string %s',
    (version) => {
      expect(getSemanticVersion(version)).toEqual(0)
    }
  )
})

describe('getDatabaseMajorVersion', () => {
  it('should return the database major version', () => {
    const result = getDatabaseMajorVersion('supabase-postgres-14.1.0.88')

    expect(result).toEqual(14)
  })

  it.each(['arm', 'arm64', 'x86_64', 'aarch64', 'amd64'])(
    'should handle the %s architecture prefix',
    (arch) => {
      expect(getDatabaseMajorVersion(`supabase-postgres-${arch}-17.9.0.019`)).toEqual(17)
    }
  )

  it.each(['supabase-postgres-custom-123', 'CUSTOM_AMI_SENTINEL'])(
    'should return 0 for the non-version string %s',
    (version) => {
      expect(getDatabaseMajorVersion(version)).toEqual(0)
    }
  )
})

describe('getDistanceLatLonKM', () => {
  it('should return the distance in kilometers', () => {
    const result = getDistanceLatLonKM(37.774929, -122.419418, 37.774929, -122.419418)

    expect(result).toEqual(0)
  })
})

describe('formatCurrency', () => {
  it('should return the formatted currency', () => {
    const result = formatCurrency(1000)

    expect(result).toEqual('$1,000.00')
  })

  it('should return the formatted currency with small values', () => {
    const result = formatCurrency(0.001)

    expect(result).toEqual('$0')
  })

  it('should return null if the value is undefined', () => {
    const result = formatCurrency(undefined)

    expect(result).toEqual(null)
  })
})

describe('tablesToSQL', () => {
  it('should return warning message for empty array', () => {
    const result = tablesToSQL([])

    expect(result).toContain('-- WARNING: This schema is for context only')
  })

  it('should return empty string for non-array input', () => {
    const result = tablesToSQL(null as any)

    expect(result).toBe('')
  })

  it('should generate SQL for a simple table', () => {
    const mockTables = [
      {
        name: 'users',
        schema: 'public',
        columns: [
          {
            name: 'id',
            data_type: 'integer',
            is_nullable: false,
            is_identity: true,
            default_value: null,
            is_unique: false,
            check: null,
          },
          {
            name: 'name',
            data_type: 'text',
            is_nullable: false,
            is_identity: false,
            default_value: null,
            is_unique: false,
            check: null,
          },
        ],
        primary_keys: [{ name: 'id' }],
        relationships: [],
      },
    ] as any

    const result = tablesToSQL(mockTables)

    expect(result).toContain('-- WARNING: This schema is for context only')
    expect(result).toContain('CREATE TABLE public.users (')
    expect(result).toContain('id integer GENERATED ALWAYS AS IDENTITY NOT NULL')
    expect(result).toContain('name text NOT NULL')
    expect(result).toContain('CONSTRAINT users_pkey PRIMARY KEY (id)')
  })

  it('should handle tables with various column properties', () => {
    const mockTables = [
      {
        name: 'products',
        schema: 'public',
        columns: [
          {
            name: 'id',
            data_type: 'uuid',
            is_nullable: false,
            is_identity: false,
            default_value: 'gen_random_uuid()',
            is_unique: true,
            check: null,
          },
          {
            name: 'price',
            data_type: 'numeric',
            is_nullable: true,
            is_identity: false,
            default_value: '0.00',
            is_unique: false,
            check: 'price >= 0',
          },
        ],
        primary_keys: [],
        relationships: [],
      },
    ] as any

    const result = tablesToSQL(mockTables)

    expect(result).toContain('id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE')
    expect(result).toContain('price numeric DEFAULT 0.00 CHECK (price >= 0)')
  })

  it('should handle foreign key relationships', () => {
    const mockTables = [
      {
        name: 'orders',
        schema: 'public',
        columns: [
          {
            name: 'user_id',
            data_type: 'integer',
            is_nullable: false,
            is_identity: false,
            default_value: null,
            is_unique: false,
            check: null,
          },
        ],
        primary_keys: [],
        relationships: [
          {
            constraint_name: 'fk_orders_user_id',
            source_table_name: 'orders',
            source_column_name: 'user_id',
            target_table_schema: 'public',
            target_table_name: 'users',
            target_column_name: 'id',
          },
        ],
      },
    ] as any

    const result = tablesToSQL(mockTables)

    expect(result).toContain(
      'CONSTRAINT fk_orders_user_id FOREIGN KEY (user_id) REFERENCES public.users(id)'
    )
  })

  it('should handle tables with no columns', () => {
    const mockTables = [
      {
        name: 'empty_table',
        schema: 'public',
        columns: null,
        primary_keys: [],
        relationships: [],
      },
    ] as any

    const result = tablesToSQL(mockTables)

    expect(result).toContain('-- WARNING: This schema is for context only')
    expect(result).not.toContain('CREATE TABLE')
  })
})

describe('formatRestoreWindow', () => {
  it('renders windows under a year in days', () => {
    expect(formatRestoreWindow(90)).toBe('90 days')
    expect(formatRestoreWindow(364)).toBe('364 days')
  })

  it('renders windows of a year or more as 1 year', () => {
    expect(formatRestoreWindow(365)).toBe('1 year')
    expect(formatRestoreWindow(400)).toBe('1 year')
  })
})
