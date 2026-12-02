import { readFileSync, writeFileSync } from 'node:fs'
import type { FullConfig, Reporter, Suite, TestCase } from '@playwright/test/reporter'

import { blockingViolations, scanLooksEmpty, type A11yScanResult } from './axe-helpers.ts'
import type { Failure, RunFailures } from './open-failures.ts'

function scanResult(test: TestCase): A11yScanResult | null {
  const attachment = test.results
    .at(-1)
    ?.attachments.find((item) => item.name === 'axe-results.json')
  if (!attachment) return null
  const body = attachment.body ?? (attachment.path ? readFileSync(attachment.path) : null)
  return body ? (JSON.parse(body.toString('utf8')) as A11yScanResult) : null
}

// Writes the pages and axe rules that failed, for docs-master-alert.yml. A page that returned an
// error status fails as http-<status>. A page whose scan is missing, empty, or skipped is listed
// as unchecked, so a flaky run doesn't count as a new failure or a fix.
export default class A11yFailuresReporter implements Reporter {
  private suite: Suite | undefined

  constructor(private options: { outputFile: string }) {}

  onBegin(_config: FullConfig, suite: Suite) {
    this.suite = suite
  }

  onEnd() {
    const failures: Failure[] = []
    const unchecked: string[] = []

    for (const test of this.suite?.allTests() ?? []) {
      if (!test.tags.includes('@a11y')) continue
      const page = test.title.split(' ')[0]
      const result = scanResult(test)
      if (result?.status != null && result.status >= 400) {
        failures.push({ key: `${page}: http-${result.status}`, page })
        continue
      }
      if (test.outcome() === 'skipped' || !result?.loaded || scanLooksEmpty(result)) {
        unchecked.push(page)
        continue
      }
      if (test.outcome() !== 'unexpected') continue

      const blocking = blockingViolations(result)
      if (blocking.length === 0) unchecked.push(page)
      for (const violation of blocking) failures.push({ key: `${page}: ${violation.id}`, page })
    }

    const output: RunFailures = { failures, unchecked }
    writeFileSync(this.options.outputFile, JSON.stringify(output, null, 2))
  }
}
