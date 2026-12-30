import { execFile } from 'node:child_process'

export interface CommandResult {
  /** Exit code. `null` when the command did not run to its end, see `problem`. */
  code: number | null
  /** Why the command has no exit code: it timed out or could not be started. */
  problem: string | null
  stdout: string
  stderr: string
}

export interface CommandOptions {
  /** Text to write to the command's standard input. */
  input?: string
  /**
   * The command is stopped after this time. The default is below the default
   * test timeout, so a command cannot outlive its test and overlap with the
   * next one. A test that needs longer raises both.
   */
  timeoutMs?: number
}

export interface ProcessOptions extends CommandOptions {
  /** Working directory of the command. */
  cwd?: string
  /** The whole environment of the command. Without it, the command gets this process's. */
  env?: Record<string, string>
}

const DEFAULT_TIMEOUT_MS = 25_000

/**
 * Runs a command without a shell and resolves for every outcome: an exit
 * code, or the reason there is none.
 */
export function runCommand(
  command: string,
  args: string[],
  options: ProcessOptions = {}
): Promise<CommandResult> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  return new Promise((done) => {
    const child = execFile(
      command,
      args,
      { cwd: options.cwd, env: options.env, timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024 },
      (error, stdout, stderr) => {
        // error.message holds the whole command line, which can carry
        // credentials, so it is never passed on.
        let problem: string | null = null
        if (error !== null && typeof error.code !== 'number') {
          if (error.code === 'ENOENT') problem = `the ${command} command is not available`
          else if (error.killed) problem = `timed out after ${timeoutMs / 1000} s`
          else problem = `could not run (${String(error.code ?? error.signal)})`
        }
        const code = error === null ? 0 : typeof error.code === 'number' ? error.code : null
        done({ code, problem, stdout, stderr })
      }
    )
    // A command that exits before it has read all input closes the pipe.
    child.stdin?.on('error', () => {})
    child.stdin?.end(options.input ?? '')
  })
}
