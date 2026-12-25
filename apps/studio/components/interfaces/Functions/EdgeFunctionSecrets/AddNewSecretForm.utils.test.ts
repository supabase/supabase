import { describe, expect, it } from 'vitest'

import { parseEnvText } from './AddNewSecretForm.utils'

const pairs = (text: string) => parseEnvText(text).map(({ name, value }) => [name, value])

// Expected values are what `supabase secrets set --env-file` reads, which uses dotenv's parse.
describe('parseEnvText', () => {
  it.each([
    ['# only a comment\nA=1', [['A', '1']]],
    ['#OLD=1\nA=2', [['A', '2']]],
    ['  # indented comment\nA=3', [['A', '3']]],
    ['KEY=sk_test_123 # test key', [['KEY', 'sk_test_123']]],
    ['KEY=abc#def', [['KEY', 'abc']]],
    ['KEY="abc # def"', [['KEY', 'abc # def']]],
    ["KEY='abc # def' # note", [['KEY', 'abc # def']]],
    ['export STRIPE_KEY=sk_1', [['STRIPE_KEY', 'sk_1']]],
    ['export  A=1', [['A', '1']]],
    ["S='single'", [['S', 'single']]],
    ['D="double"', [['D', 'double']]],
    ['B=`back tick`', [['B', 'back tick']]],
    ['PEM="-----BEGIN\nabc\n-----END"', [['PEM', '-----BEGIN\nabc\n-----END']]],
    ["PEM='line1\nline2'", [['PEM', 'line1\nline2']]],
    [
      'U="unclosed\nB=2',
      [
        ['U', '"unclosed'],
        ['B', '2'],
      ],
    ],
    ['N="a\\nb\\rc"', [['N', 'a\nb\rc']]],
    ["N='a\\nb'", [['N', 'a\\nb']]],
    [
      'A=1\r\nB=2\r\n',
      [
        ['A', '1'],
        ['B', '2'],
      ],
    ],
    ['URL=postgres://u:p@h/db?x=1&y=2', [['URL', 'postgres://u:p@h/db?x=1&y=2']]],
    ['E=', [['E', '']]],
    [
      'my.key=1\nMY-KEY=2',
      [
        ['my.key', '1'],
        ['MY-KEY', '2'],
      ],
    ],
    ['K: v', [['K', 'v']]],
    ['K:v', []],
    ['  K  =  v  ', [['K', 'v']]],
    ['A=1\nA=2', [['A', '2']]],
    ['Q="say \\"hi\\""', [['Q', 'say \\"hi\\"']]],
    ['NOVALUE', []],
    ['MY KEY=1', []],
    [
      'A=1\n\n\nB=2',
      [
        ['A', '1'],
        ['B', '2'],
      ],
    ],
    ['T=a\tb', [['T', 'a\tb']]],
    ['J={"a":1}', [['J', '{"a":1}']]],
    ["A='a'b'\u2028c", [['A', "a'b\u2028c"]]],
    ['A="a"b"\u2029c', [['A', 'a"b\u2029c']]],
  ])('reads %j', (text, expected) => {
    expect(pairs(text)).toEqual(expected)
  })

  it.each(['\n', '\u2028', '\u2029', ' \u2028'])(
    'reads a long run of %j line breaks in linear time',
    (lineBreak) => {
      const start = performance.now()
      expect(pairs(lineBreak.repeat(100_000) + 'NOT_A_PAIR')).toEqual([])
      expect(performance.now() - start).toBeLessThan(1000)
    }
  )

  it('reads a realistic .env file', () => {
    const text = [
      '# Stripe',
      'export STRIPE_KEY=sk_test_123 # test mode',
      '',
      'DB_URL="postgres://user:p#ss@host:5432/db"',
      'SSL_CERT="-----BEGIN CERTIFICATE-----',
      'MIIB',
      '-----END CERTIFICATE-----"',
    ].join('\n')

    expect(pairs(text)).toEqual([
      ['STRIPE_KEY', 'sk_test_123'],
      ['DB_URL', 'postgres://user:p#ss@host:5432/db'],
      ['SSL_CERT', '-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----'],
    ])
  })
})
