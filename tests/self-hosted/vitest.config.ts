import { defineConfig } from 'vitest/config'
import { BaseSequencer, type TestSpecification } from 'vitest/node'

// Every file that talks to a stack talks to the same one, so the order is fixed
// and the same on every run: the health group first, then the other files by
// path. The upgrade files run in the order of their steps.
const RANKED = ['/smoke/health.test.ts', '/upgrade/seed.test.ts', '/upgrade/verify.test.ts']

class StackSequencer extends BaseSequencer {
  override async sort(files: TestSpecification[]): Promise<TestSpecification[]> {
    const rank = (file: TestSpecification) => {
      const index = RANKED.findIndex((path) => file.moduleId.endsWith(path))
      return index === -1 ? RANKED.length : index
    }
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
        // Data that is written before an update of the stack and read after it,
        // by separate runs. One file per step.
        test: {
          name: 'upgrade',
          include: ['upgrade/**/*.test.ts'],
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
