import { realpathSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { CallExpression, Node, SourceFile } from 'typescript/ast'
import {
  isCallExpression,
  isIdentifier,
  isObjectLiteralExpression,
  isPropertyAccessExpression,
  isSpreadAssignment,
  isSpreadElement,
} from 'typescript/ast/is'
import { API, flattenDiagnosticMessage, type Checker, type Type } from 'typescript/sync'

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

function shouldCheckFile(fileName: string, rootDir: string): boolean {
  const resolved = path.resolve(fileName)
  const rel = path.relative(rootDir, resolved).split(path.sep).join('/')
  if (!rel || rel.startsWith('..')) return false

  const topSegment = rel.split('/')[0]
  if (IGNORED_TOP_LEVEL_DIRS.has(topSegment)) return false
  if (rel.endsWith('.mts') || rel.endsWith('.cts') || rel.endsWith('.d.ts')) return false
  if (rel.endsWith('.test.ts') || rel.endsWith('.test.tsx')) return false

  return rel.endsWith('.ts') || rel.endsWith('.tsx')
}

function isObjectAssignCall(node: CallExpression): boolean {
  return (
    isPropertyAccessExpression(node.expression) &&
    isIdentifier(node.expression.expression) &&
    node.expression.expression.text === 'Object' &&
    node.expression.name.text === 'assign'
  )
}

function isBrandedType(checker: Checker, type: Type): boolean {
  const constituents = type.isUnionType() ? type.getTypes() : [type]
  return constituents.some((t) => checker.getPropertyOfType(t, GRANTED_QUERY_OPTIONS_BRAND))
}

export function checkSourceFileForGrantedQueryOptions(
  sourceFile: SourceFile,
  checker: Checker
): GrantedQueryOptionsViolation[] {
  const candidates: Array<{ reportNode: Node; expressions: Node[] }> = []

  const visit = (node: Node) => {
    if (isSpreadAssignment(node) && isObjectLiteralExpression(node.parent)) {
      candidates.push({ reportNode: node, expressions: [node.expression] })
    } else if (isCallExpression(node) && isObjectAssignCall(node)) {
      const expressions = node.arguments.map((arg) => (isSpreadElement(arg) ? arg.expression : arg))
      if (expressions.length > 0) {
        candidates.push({ reportNode: node, expressions })
      }
    }

    node.forEachChild(visit)
  }

  visit(sourceFile)
  if (candidates.length === 0) return []

  const allExpressions = candidates.flatMap((candidate) => candidate.expressions)
  const allTypes = checker.getTypeAtLocation(allExpressions)
  const violations: GrantedQueryOptionsViolation[] = []
  let typeIndex = 0

  for (const { reportNode, expressions } of candidates) {
    const candidateTypes = allTypes.slice(typeIndex, typeIndex + expressions.length)
    typeIndex += expressions.length

    if (candidateTypes.some((type) => isBrandedType(checker, type))) {
      const { line, character } = sourceFile.getLineAndCharacterOfPosition(
        reportNode.getStart(sourceFile)
      )
      violations.push({
        filePath: path.resolve(sourceFile.fileName),
        line: line + 1,
        column: character + 1,
        message: SPREAD_VIOLATION_MESSAGE,
      })
    }
  }

  return violations
}

function main(): void {
  const studioDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const tsconfigPath = path.join(studioDir, 'tsconfig.json')
  const startMs = performance.now()
  const api = new API({ cwd: studioDir })

  try {
    const snapshot = api.createSnapshot({ openProjects: [tsconfigPath] })
    try {
      const project = snapshot.getConfiguredProject(tsconfigPath)
      if (!project) {
        throw new Error(`check-granted-query-options could not load ${tsconfigPath}`)
      }

      const { program, checker } = project
      const configDiagnostics = program.getConfigFileParsingDiagnostics()
      if (configDiagnostics.length > 0) {
        const details = configDiagnostics
          .map((diagnostic) => flattenDiagnosticMessage(diagnostic, '\n'))
          .join('\n')
        throw new Error(`check-granted-query-options could not parse ${tsconfigPath}:\n${details}`)
      }

      const violations: GrantedQueryOptionsViolation[] = []
      let checkedFileCount = 0

      for (const fileName of program.getSourceFileNames()) {
        if (!shouldCheckFile(fileName, studioDir)) continue
        const sourceFile = program.getSourceFile(fileName)
        if (!sourceFile || sourceFile.isDeclarationFile) continue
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
    } finally {
      snapshot.dispose()
    }
  } finally {
    api.close()
  }
}

if (process.argv[1]) {
  const invokedPath = pathToFileURL(realpathSync(path.resolve(process.argv[1]))).href
  if (import.meta.url === invokedPath) {
    main()
  }
}
