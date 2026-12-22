import { realpathSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ts from 'typescript'

import type { GrantedQueryOptionsBrand } from '../data/granted-query-options'

const GRANTED_QUERY_OPTIONS_BRAND = '__grantedQueryOptions' satisfies keyof GrantedQueryOptionsBrand

const SPREAD_VIOLATION_MESSAGE =
  'Pass query options as the second argument. Spreading lets callers override the grant gate.'

interface GrantedQueryOptionsViolation {
  filePath: string
  line: number
  column: number
  message: string
}

const IGNORED_TOP_LEVEL_DIRS = new Set([
  '.next',
  'dist',
  'public',
  '.output',
  '.vercel',
  'scripts',
  'tests',
  'node_modules',
])

function shouldCheckSourceFile(sourceFile: ts.SourceFile, rootDir: string): boolean {
  if (sourceFile.isDeclarationFile) return false
  const resolved = path.resolve(sourceFile.fileName)
  const rel = path.relative(rootDir, resolved).split(path.sep).join('/')
  if (!rel || rel.startsWith('..')) return false

  const topSegment = rel.split('/')[0]
  if (IGNORED_TOP_LEVEL_DIRS.has(topSegment)) return false
  if (rel.endsWith('.mts') || rel.endsWith('.cts') || rel.endsWith('.d.ts')) return false
  if (rel.endsWith('.test.ts') || rel.endsWith('.test.tsx')) return false

  return rel.endsWith('.ts') || rel.endsWith('.tsx')
}

function parseTsconfig(tsconfigPath: string): ts.ParsedCommandLine {
  const config = ts.readConfigFile(tsconfigPath, ts.sys.readFile)
  if (config.error) {
    throw new Error(
      `check-granted-query-options could not read ${tsconfigPath}: ${ts.flattenDiagnosticMessageText(config.error.messageText, '\n')}`
    )
  }
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, path.dirname(tsconfigPath))
  if (parsed.errors.length > 0) {
    const details = parsed.errors
      .map((error) => ts.flattenDiagnosticMessageText(error.messageText, '\n'))
      .join('\n')
    throw new Error(`check-granted-query-options could not parse ${tsconfigPath}:\n${details}`)
  }
  return parsed
}

function isObjectAssignCall(node: ts.CallExpression): boolean {
  return (
    ts.isPropertyAccessExpression(node.expression) &&
    ts.isIdentifier(node.expression.expression) &&
    node.expression.expression.text === 'Object' &&
    node.expression.name.text === 'assign'
  )
}

function isBrandedType(checker: ts.TypeChecker, node: ts.Node): boolean {
  const type = checker.getTypeAtLocation(node)
  const constituents = type.isUnion() ? type.types : [type]
  return constituents.some((t) => checker.getPropertyOfType(t, GRANTED_QUERY_OPTIONS_BRAND))
}

export function checkSourceFileForGrantedQueryOptions(
  sourceFile: ts.SourceFile,
  checker: ts.TypeChecker
): GrantedQueryOptionsViolation[] {
  const violations: GrantedQueryOptionsViolation[] = []

  const report = (node: ts.Node) => {
    const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile))
    violations.push({
      filePath: path.resolve(sourceFile.fileName),
      line: line + 1,
      column: character + 1,
      message: SPREAD_VIOLATION_MESSAGE,
    })
  }

  const visit = (node: ts.Node) => {
    if (ts.isSpreadAssignment(node) && ts.isObjectLiteralExpression(node.parent)) {
      if (isBrandedType(checker, node.expression)) {
        report(node)
      }
    } else if (ts.isCallExpression(node) && isObjectAssignCall(node)) {
      const targets = node.arguments.map((arg) => (ts.isSpreadElement(arg) ? arg.expression : arg))
      if (targets.some((arg) => isBrandedType(checker, arg))) {
        report(node)
      }
    }

    ts.forEachChild(node, visit)
  }

  visit(sourceFile)
  return violations
}

function main(): void {
  const studioDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const startMs = performance.now()
  const { fileNames, options } = parseTsconfig(path.join(studioDir, 'tsconfig.json'))
  const program = ts.createProgram(fileNames, options)
  const checker = program.getTypeChecker()
  const violations: GrantedQueryOptionsViolation[] = []
  let checkedFileCount = 0

  for (const sourceFile of program.getSourceFiles()) {
    if (!shouldCheckSourceFile(sourceFile, studioDir)) continue
    checkedFileCount += 1
    violations.push(...checkSourceFileForGrantedQueryOptions(sourceFile, checker))
  }

  const elapsedSeconds = ((performance.now() - startMs) / 1000).toFixed(1)

  if (violations.length > 0) {
    for (const violation of violations) {
      const rel = path.relative(studioDir, violation.filePath).split(path.sep).join('/')
      console.error(`${rel}:${violation.line}:${violation.column}: ${violation.message}`)
    }
    console.error(
      `\nFound ${violations.length} grantedQueryOptions spread violation${violations.length === 1 ? '' : 's'} across ${checkedFileCount} files in ${elapsedSeconds}s.`
    )
    process.exit(1)
  }

  console.log(
    `Checked ${checkedFileCount} files for grantedQueryOptions spreads in ${elapsedSeconds}s (0 errors).`
  )
}

if (process.argv[1]) {
  const invokedPath = pathToFileURL(realpathSync(path.resolve(process.argv[1]))).href
  if (import.meta.url === invokedPath) {
    main()
  }
}
