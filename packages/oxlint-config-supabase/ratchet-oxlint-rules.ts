/**
 * Ratchet Oxlint violations for selected rules.
 *
 * Examples:
 *   # Initialize baselines for two rules
 *   tsx node_modules/oxlint-config-supabase/ratchet-oxlint-rules.ts --init \
 *     --rule react/exhaustive-deps --rule no-console
 *
 *   # Compare current counts vs baselines
 *   tsx node_modules/oxlint-config-supabase/ratchet-oxlint-rules.ts \
 *     --rule react/exhaustive-deps --rule no-console
 *
 *   # Decrease baselines when improvements occur
 *   tsx node_modules/oxlint-config-supabase/ratchet-oxlint-rules.ts \
 *     --rule react/exhaustive-deps --rule no-console --decrease-baselines
 *
 * Flags:
 *   --metadata <path>     Path to baseline file (default .github/oxlint-rule-baselines.json)
 *   --init                Write current counts for the provided --rule(s) into metadata and exit 0
 *   --oxlint "<cmd>"      Oxlint command to run (default "oxlint"). Do not pass untrusted input.
 *   --oxlint-args "<...>" Extra args/paths for Oxlint (e.g., "."). Do not pass untrusted input.
 *   --rule <id>[,<id>...] Rule id(s). Repeat flag or comma-separate.
 *   --rules-file <path>   Path to a JSON file containing an array of rule id strings.
 *                         Combines with --rule if both are given. One of the two is REQUIRED.
 *   --decrease-baselines  When improvements occur, lower stored baselines to match the new counts.
 *
 * Notes:
 * - Counts occurrences regardless of severity (warn/error).
 * - Fails if any selected rule has currentCount > baselineCount.
 */

import { spawnSync } from 'node:child_process'
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

interface Args {
  metadata: string
  init: boolean
  oxlint: string
  oxlintArgs: string
  decreaseBaselines: boolean
  rules: string[]
  rulesFiles: string[]
}

interface OxlintDiagnostic {
  code?: string | null
  severity?: string | null
  message?: string | null
  filename?: string
}

interface OxlintExecutionResult {
  diagnostics: OxlintDiagnostic[]
  stderr: string
}

interface BaselineData {
  rules: Record<string, number>
  ruleFiles?: Record<string, Record<string, number>>
}

interface RuleSnapshot {
  total: number
  files: Record<string, number>
}

function readRulesFile(filePath: string): string[] {
  let raw: string
  try {
    raw = readFileSync(filePath, 'utf8')
  } catch (e) {
    console.error(`Error: Could not read --rules-file ${filePath}: ${e}`)
    process.exit(2)
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch (e) {
    console.error(`Error: Could not parse --rules-file ${filePath} as JSON: ${e}`)
    process.exit(2)
  }

  if (!Array.isArray(parsed) || !parsed.every((r) => typeof r === 'string')) {
    console.error(`Error: --rules-file ${filePath} must contain a JSON array of rule id strings.`)
    process.exit(2)
  }

  return parsed
}

function resolveDefaultOxlintCommand(): string {
  const binName = process.platform === 'win32' ? 'oxlint.cmd' : 'oxlint'
  const candidates = [
    path.join(process.cwd(), 'node_modules', '.bin', binName),
    path.join(path.dirname(fileURLToPath(import.meta.url)), 'node_modules', '.bin', binName),
  ]
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate.includes(' ') ? `"${candidate}"` : candidate
    }
  }
  return 'oxlint'
}

function parseArgs(argv: string[]): Args {
  const args: Args = {
    metadata: '.github/oxlint-rule-baselines.json',
    init: false,
    oxlint: resolveDefaultOxlintCommand(),
    oxlintArgs: '',
    decreaseBaselines: false,
    rules: [],
    rulesFiles: [],
  }

  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i]
    if (a === '--init') {
      args.init = true
    } else if (a === '--metadata') {
      args.metadata = argv[++i]
    } else if (a === '--oxlint') {
      args.oxlint = argv[++i]
    } else if (a === '--oxlint-args') {
      args.oxlintArgs = argv[++i]
    } else if (a === '--rule') {
      const val = (argv[++i] ?? '').trim()
      if (val) {
        args.rules.push(
          ...val
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        )
      }
    } else if (a === '--rules-file') {
      args.rulesFiles.push(argv[++i])
    } else if (a === '--decrease-baselines') {
      args.decreaseBaselines = true
    } else {
      console.warn(`Unknown argument: ${a}`)
    }
  }

  for (const rulesFile of args.rulesFiles) {
    args.rules.push(...readRulesFile(rulesFile))
  }

  if (args.rules.length === 0) {
    console.error('Error: You must provide at least one --rule <rule-id> or a --rules-file.')
    console.error('Example: --rule react/exhaustive-deps --rule no-console')
    console.error('Example: --rules-file node_modules/oxlint-config-supabase/ratchet-rules.json')
    process.exit(2)
  }

  args.rules = Array.from(new Set(args.rules))
  return args
}

/**
 * SECURITY: Directly spawns a command from its arguments. Do not pass untrusted input.
 */
function dangerouslyRunOxlint(oxlintCmd: string, oxlintArgs: string): OxlintExecutionResult {
  const fullCmd = `${oxlintCmd} ${oxlintArgs || ''} --format json`.trim()
  const proc = spawnSync(fullCmd, {
    shell: true,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: process.env,
    // The Studio repository regularly emits more than 35MB of JSON.
    maxBuffer: 128 * 1024 * 1024,
  })

  const stdout = typeof proc.stdout === 'string' ? proc.stdout : ''
  const stderr = typeof proc.stderr === 'string' ? proc.stderr : ''

  if (proc.error) {
    console.error('Failed to execute Oxlint:', proc.error)
    process.exit(2)
  }

  if (proc.signal) {
    console.error(`Oxlint terminated by signal ${proc.signal}. stderr:\n`, stderr)
    process.exit(2)
  }

  if (proc.status !== null && proc.status !== 0 && proc.status !== 1) {
    console.error(`Oxlint exited with unexpected status ${proc.status}. stderr:\n`, stderr)
    process.exit(2)
  }

  if (!stdout.trim()) {
    console.error('Oxlint did not produce JSON output. stderr:\n', stderr)
    process.exit(2)
  }

  let result: { diagnostics?: OxlintDiagnostic[] }
  try {
    result = JSON.parse(stdout)
  } catch (e) {
    console.error('Failed to parse Oxlint JSON output:', e)
    console.error('Raw output (truncated to 4k):\n', stdout.slice(0, 4096))
    process.exit(2)
  }

  if (!Array.isArray(result.diagnostics)) {
    console.error('Oxlint JSON output did not contain a diagnostics array.')
    process.exit(2)
  }

  return { diagnostics: result.diagnostics, stderr }
}

export function normalizeOxlintCode(code?: string | null): string {
  if (!code) return ''
  const match = /^([^(]+)\((.*)\)$/.exec(code)
  if (!match) return code
  const [, plugin, rule] = match
  if (plugin === 'eslint') return rule
  const configPlugin = plugin === 'react-hooks' ? 'react' : plugin === 'next' ? 'nextjs' : plugin
  return `${configPlugin}/${rule}`
}

function normalizeFilePath(filePath?: string | null): string | null {
  if (!filePath) return null
  const rel = path.relative(process.cwd(), filePath)
  const normalized = rel || path.basename(filePath)
  return normalized.split(path.sep).join('/')
}

function collectRuleSnapshots(
  diagnostics: Array<OxlintDiagnostic & { filename?: string }>,
  ruleIds: string[]
): Record<string, RuleSnapshot> {
  const checkedIds = new Set(ruleIds)
  const snapshots: Record<string, RuleSnapshot> = {}

  for (const id of ruleIds) {
    snapshots[id] = { total: 0, files: {} }
  }

  for (const diagnostic of diagnostics) {
    const id = normalizeOxlintCode(diagnostic.code)
    if (!id || !checkedIds.has(id)) continue
    const snapshot = snapshots[id] ?? { total: 0, files: {} }
    snapshot.total += 1
    const normalizedPath = normalizeFilePath(diagnostic.filename)
    if (normalizedPath) {
      snapshot.files[normalizedPath] = (snapshot.files[normalizedPath] ?? 0) + 1
    }
    snapshots[id] = snapshot
  }

  return snapshots
}

function readBaselines(fp: string): BaselineData {
  if (!existsSync(fp)) return { rules: {}, ruleFiles: {} }
  try {
    const data = JSON.parse(readFileSync(fp, 'utf8')) as Partial<BaselineData>
    if (data && typeof data === 'object' && data.rules && typeof data.rules === 'object') {
      return { rules: data.rules, ruleFiles: data.ruleFiles ?? {} }
    }
  } catch {
    // Invalid metadata falls back to blank baselines.
  }
  return { rules: {}, ruleFiles: {} }
}

function writeBaselines(fp: string, updates: Record<string, RuleSnapshot>, merge = true): void {
  mkdirSync(path.dirname(fp), { recursive: true })

  let current: BaselineData = { rules: {}, ruleFiles: {} }
  if (merge && existsSync(fp)) {
    current = readBaselines(fp)
  }

  const nextRules = merge ? { ...current.rules } : {}
  const nextRuleFiles = merge ? { ...(current.ruleFiles ?? {}) } : {}

  for (const [rule, snapshot] of Object.entries(updates)) {
    nextRules[rule] = snapshot.total
    nextRuleFiles[rule] = Object.fromEntries(
      Object.entries(snapshot.files).sort(([a], [b]) => a.localeCompare(b))
    )
  }

  const next: BaselineData = { rules: nextRules, ruleFiles: nextRuleFiles }
  writeFileSync(fp, `${JSON.stringify(next, null, 2)}\n`, 'utf8')
}

function writeSummary(markdown: string): void {
  const summaryFile = process.env.GITHUB_STEP_SUMMARY
  if (summaryFile) {
    try {
      appendFileSync(summaryFile, `${markdown}\n`, 'utf8')
    } catch {
      // Summary write errors should not block the script.
    }
  }
}

export function runRatchet(argv: string[], runOxlint = dangerouslyRunOxlint): number {
  const args = parseArgs(argv)

  // SECURITY: The caller must not pass untrusted input through --oxlint or --oxlint-args.
  const { diagnostics, stderr } = runOxlint(args.oxlint, args.oxlintArgs)

  const fatalDiagnostics = diagnostics.filter(
    (diagnostic) => !diagnostic.code && diagnostic.severity === 'error'
  )
  if (fatalDiagnostics.length > 0) {
    const details = fatalDiagnostics
      .slice(0, 5)
      .map((diagnostic) => {
        const file = normalizeFilePath(diagnostic.filename)
        const message = diagnostic.message || 'Unknown error'
        return file ? `${file}: ${message}` : message
      })
      .join('; ')
    const extra = fatalDiagnostics.length > 5 ? ` (+${fatalDiagnostics.length - 5} more)` : ''
    const msg = `Oxlint reported ${fatalDiagnostics.length} fatal/parse ${fatalDiagnostics.length === 1 ? 'error' : 'errors'}; refusing to compare or update baselines (${details}${extra}).`
    console.error(msg)
    if (stderr && stderr.trim()) console.error('\nOxlint stderr:\n', stderr)
    writeSummary(`### Oxlint rule ratchet\n${msg}`)
    console.log(`::error title=Oxlint execution failed::${msg}`)
    return 2
  }

  const filteredDiagnostics = diagnostics.filter(
    (diagnostic) => !diagnostic.filename?.includes('.test.')
  )

  const currentSnapshots = collectRuleSnapshots(filteredDiagnostics, args.rules)
  const currentCounts: Record<string, number> = {}
  for (const rule of args.rules) {
    currentCounts[rule] = currentSnapshots[rule]?.total ?? 0
  }

  if (args.init) {
    writeBaselines(args.metadata, currentSnapshots, true)
    const rows = Object.entries(currentCounts)
      .map(([rule, count]) => `| \`${rule}\` | **${count}** |`)
      .join('\n')

    writeSummary(
      [
        '### Oxlint rule baselines initialized',
        `Metadata: \`${args.metadata}\``,
        '',
        '| Rule | Baseline |',
        '| --- | ---: |',
        rows,
        '',
      ].join('\n')
    )
    console.log(
      `Initialized/updated baselines for: ${args.rules.join(', ')} (saved to ${args.metadata}).`
    )
    return 0
  }

  const baselineData = readBaselines(args.metadata)
  const baselineRules = baselineData.rules || {}
  const baselineRuleFiles = baselineData.ruleFiles || {}

  const missing = args.rules.filter((r) => typeof baselineRules[r] !== 'number')
  if (missing.length) {
    const msg = `Missing baselines for: ${missing.join(', ')} in ${args.metadata}. Run with --init to set them.`
    console.error(msg)
    writeSummary(`### Oxlint rule ratchet\n${msg}`)
    console.log(`::error title=Missing baselines::${msg}`)
    return 2
  }

  let failed = false
  const tableRows: string[] = []
  const improvedRules: string[] = []
  const decreasedBaselines: Record<string, { from: number; to: number; snapshot: RuleSnapshot }> =
    {}

  for (const rule of args.rules) {
    const baseline = baselineRules[rule] ?? 0
    const current = currentCounts[rule] ?? 0
    const delta = current - baseline
    const currentSnapshot = currentSnapshots[rule] ?? { total: 0, files: {} }
    const baselineFiles = baselineRuleFiles[rule] ?? {}

    tableRows.push(
      `| \`${rule}\` | **${baseline}** | **${current}** | ${delta >= 0 ? '+' : ''}${delta} |`
    )

    if (current > baseline) {
      failed = true
      const baselineHasFiles = Object.hasOwn(baselineRuleFiles, rule)
      const fileSummary = describeFileRegression(
        baselineFiles,
        currentSnapshot.files,
        baselineHasFiles
      )
      const msgParts = [
        `You added ${delta === 1 ? 'a new violation' : `${delta} new violations`} of ${rule}. Please fix it: baseline=${baseline}, current=${current}`,
      ]
      if (fileSummary) {
        msgParts.push(
          `Affected files: ${fileSummary}${baselineHasFiles ? '' : ' (baseline missing file breakdown; rerun with --init to capture it)'}`
        )
      }
      const msg = msgParts.join(' ')
      console.error(msg)
      console.log(`::error title=New violations::${msg}`)
    } else if (current < baseline) {
      improvedRules.push(rule)
      if (args.decreaseBaselines) {
        decreasedBaselines[rule] = { from: baseline, to: current, snapshot: currentSnapshot }
      }
    }
  }

  const summaryLines = [
    '### Oxlint rule ratchet',
    `Metadata: \`${args.metadata}\``,
    '',
    '| Rule | Baseline | Current | Δ |',
    '| --- | ---: | ---: | ---: |',
    ...tableRows,
    '',
  ]

  if (args.decreaseBaselines && Object.keys(decreasedBaselines).length > 0) {
    const updates: Record<string, RuleSnapshot> = {}
    const details: string[] = []
    const logParts: string[] = []
    for (const [rule, { from, to, snapshot }] of Object.entries(decreasedBaselines)) {
      updates[rule] = snapshot
      details.push(`- \`${rule}\`: ${from} -> ${to}`)
      logParts.push(`${rule}: ${from} -> ${to}`)
    }
    writeBaselines(args.metadata, updates, true)
    summaryLines.push('', 'Baselines decreased for improved rules:', ...details, '')
    console.log(`Baselines decreased for improved rules: ${logParts.join(', ')}`)
  }

  writeSummary(summaryLines.join('\n'))

  if (failed) {
    if (stderr && stderr.trim()) console.error('\nOxlint stderr:\n', stderr)
    return 1
  }

  console.log(
    improvedRules.length > 0
      ? 'Nice! Some rules improved.'
      : 'Stable: No regressions for selected rules.'
  )
  return 0
}

function main(): void {
  process.exit(runRatchet(process.argv, dangerouslyRunOxlint))
}

if (process.argv[1]) {
  const invokedPath = pathToFileURL(realpathSync(path.resolve(process.argv[1]))).href
  if (import.meta.url === invokedPath) {
    main()
  }
}

function describeFileRegression(
  baselineFiles: Record<string, number>,
  currentFiles: Record<string, number>,
  baselineHasFiles: boolean
): string {
  const MAX_FILES = 5
  if (baselineHasFiles) {
    const entries = Object.entries(currentFiles)
      .map(([file, count]) => ({ file, delta: count - (baselineFiles[file] ?? 0) }))
      .filter(({ delta }) => delta > 0)
      .sort((a, b) => b.delta - a.delta || a.file.localeCompare(b.file))

    if (!entries.length) return ''
    return formatFileList(
      entries.map(({ file, delta }) => `${file} (+${delta})`),
      MAX_FILES
    )
  }

  const currentEntries = Object.entries(currentFiles)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([file, count]) => `${file} (${count} current)`)

  if (!currentEntries.length) return ''
  return formatFileList(currentEntries, MAX_FILES)
}

function formatFileList(entries: string[], maxFiles: number): string {
  if (entries.length <= maxFiles) return entries.join(', ')
  const remainder = entries.length - maxFiles
  const plural = remainder === 1 ? 'file' : 'files'
  return `${entries.slice(0, maxFiles).join(', ')}, +${remainder} more ${plural}`
}
