import { defineConfig } from 'vitest/config'
import { BaseSequencer, type TestSpecification } from 'vitest/node'

// Every smoke file talks to the same stack, so the order is fixed and the same
// on every run: the health group first, then the other files by path.
class StackSequencer extends BaseSequencer {
  override async sort(files: TestSpecification[]): Promise<TestSpecification[]> {
    const rank = (file: TestSpecification) =>
      file.moduleId.endsWith('/smoke/health.test.ts') ? 0 : 1
    return [...files].sort(
      (a, b) => rank(a) - rank(b) || a.moduleId.localeCompare(b.moduleId, 'en')
    )
  }
}

export default defineConfig({
  test: {
    // One file at a time. Tests share one stack, and some of them restart
    // containers, which must never overlap with another test.
    fileParallelism: false,
    sequence: { sequencer: StackSequencer },
    // The tree lists every test by name, so a skipped test shows its reason.
    reporters: process.env.GITHUB_ACTIONS ? ['tree', 'github-actions'] : ['tree'],
    projects: [
      {
        test: {
          name: 'smoke',
          include: ['smoke/**/*.test.ts'],
          globalSetup: ['helpers/global-setup.ts'],
          setupFiles: ['helpers/setup.ts'],
          testTimeout: 30_000,
          hookTimeout: 60_000,
        },
      },
      {
        // Checks of the files in docker/. No stack, so no global setup.
        test: {
          name: 'static',
          include: ['static/**/*.test.ts'],
          testTimeout: 30_000,
          hookTimeout: 60_000,
        },
      },
    ],
  },
})
