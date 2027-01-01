/** @jsxRuntime automatic */
/** @jsxImportSource mdast-jsx */
import type { Content, Root } from 'mdast'

import { MCP_CLI_COMMANDS } from './clients.data'

/**
 * Per-client setup instructions, authored once as mdast (via the mdast-jsx
 * runtime) so a single source feeds both surfaces:
 *
 * - the dashboard's Connect panel, via the React adapter in
 *   `components/InstructionBlocks.tsx` (mdast -> React), and
 * - the generated markdown docs, via `McpConfigPanel.md.tsx` (mdast -> markdown).
 *
 * Both render the same tree, so the prose can't drift. Editing a client is a
 * content-only change here. This module stays React-free (it emits plain mdast
 * objects), so the Node markdown build can import it.
 */

/** A single mdast node, or a Fragment-produced `root` wrapping several. */
export type McpInstructionContent = Root | Content

export interface InstructionOptions {
  /** Hosted platform (docs) vs self-hosted/local. Switches a few steps. */
  isPlatform: boolean
  /** Resolved MCP server URL, interpolated into command snippets. */
  url: string
}

export interface McpClientInstructions {
  /** Steps shown before the config-file block (e.g. CLI install). */
  primary?: (options: InstructionOptions) => McpInstructionContent
  /** Steps shown after the config-file block (e.g. authentication). */
  alternate?: (options: InstructionOptions) => McpInstructionContent
  /** Inline description shown above a deep-link/connector install. */
  deepLinkDescription?: McpInstructionContent
}

export type McpCalloutVariant = 'warning' | 'note'

/**
 * Reads the callout variant off a blockquote's `data`. Callouts are authored as
 * `<blockquote data={{ callout: 'warning' }}>`; the variant lives in `data`
 * (in-memory only - it does not survive markdown serialization), so each adapter
 * materializes it: the dashboard styles the blockquote, the markdown adapter
 * prefixes a label.
 */
export const calloutVariant = (data: unknown): McpCalloutVariant | undefined =>
  (data as { callout?: McpCalloutVariant } | undefined)?.callout

const GEMINI_EXTENSION_URL = 'https://github.com/supabase-community/gemini-extension'

const AGENT_FOUNDATION_YAML = `schema_version: "2"
kind: mcp_server
id: mcp-supabase
name: Supabase
transport:
  url: https://mcp.supabase.com/mcp?project_ref=YOUR_PROJECT_REF&read_only=true&features=database,docs
  oauth:
    registration: dcr`

export const MCP_CLIENT_INSTRUCTIONS: Record<string, McpClientInstructions> = {
  'agent-foundation': {
    primary: ({ isPlatform }) => (
      <>
        {!isPlatform && (
          <paragraph>The following steps use the hosted Supabase MCP server.</paragraph>
        )}
        <paragraph>
          In the Service Console, open <strong>Connections → New connection</strong> and select the{' '}
          <strong>Supabase</strong> preset. Set its URL to the project-scoped endpoint and complete
          the browser OAuth flow.
        </paragraph>
        <paragraph>
          For Harness UI, save this YAML as <inlineCode value="mcp/supabase.yaml" /> alongside{' '}
          <inlineCode value="a13n-harness-ui.yaml" />. Replace{' '}
          <inlineCode value="YOUR_PROJECT_REF" /> with your project reference. If you configured
          different options for the hosted server, use the builder's server URL for{' '}
          <inlineCode value="transport.url" />.
        </paragraph>
        <code lang="yaml" value={AGENT_FOUNDATION_YAML} />
        <paragraph>
          In Harness UI, open <strong>Settings → Connections → MCP servers</strong>, select{' '}
          <strong>Supabase</strong>, and click <strong>Connect</strong> to authorize access. See the{' '}
          <link url="https://a13n.dev/integrations/supabase/">Agent Foundation Supabase setup</link>{' '}
          for more details.
        </paragraph>
      </>
    ),
  },
  'claude-code': {
    primary: ({ url }) => (
      <>
        <paragraph>Add the MCP server to your project config using the command line:</paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['claude-code'].install!(url)} />
      </>
    ),
    alternate: () => (
      <>
        <paragraph>
          After configuring the MCP server, you need to authenticate. In a regular terminal (not the
          IDE extension) run:
        </paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['claude-code'].authenticate!} />
        <paragraph>
          Select the "supabase" server, then "Authenticate" to begin the authentication flow.
        </paragraph>
      </>
    ),
  },
  codex: {
    primary: ({ url }) => (
      <>
        <paragraph>Add the Supabase MCP server to Codex:</paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['codex'].install!(url)} />
      </>
    ),
    alternate: () => (
      <>
        <paragraph>Authenticate with the MCP server:</paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['codex'].authenticate!} />
        <paragraph>
          Finally, run <inlineCode value="/mcp" /> inside Codex to verify authentication.
        </paragraph>
      </>
    ),
  },
  grok: {
    primary: ({ url }) => (
      <>
        <paragraph>Add the Supabase MCP server to Grok:</paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['grok'].install!(url)} />
      </>
    ),
    alternate: () => (
      <>
        <paragraph>
          The command writes the server to your user config (
          <inlineCode value="~/.grok/config.toml" />
          ), making it available across all your projects. Start Grok and complete the Supabase
          OAuth flow when prompted on first use.
        </paragraph>
        <paragraph>
          Verify the connection by running <inlineCode value="/mcps" /> inside a Grok session, or{' '}
          <inlineCode value="grok mcp doctor supabase" /> from your terminal.
        </paragraph>
      </>
    ),
  },
  kimi: {
    alternate: () => (
      <>
        <paragraph>
          Kimi Code reads <inlineCode value=".kimi-code/mcp.json" /> from your current working
          directory. To make the server available in every project, place the file under{' '}
          <inlineCode value="$KIMI_CODE_HOME" /> instead, which defaults to{' '}
          <inlineCode value="~/.kimi-code" />.
        </paragraph>
        <paragraph>
          Restart Kimi Code or start a new session to load the server, then check its status by
          running:
        </paragraph>
        <code lang="bash" value="/mcp" />
        <paragraph>To configure MCP servers and complete the Supabase OAuth login, run:</paragraph>
        <code lang="bash" value="/mcp-config" />
      </>
    ),
  },
  'gemini-cli': {
    primary: ({ isPlatform, url }) => (
      <>
        <blockquote data={{ callout: 'warning' }}>
          <paragraph>
            Ensure you are running Gemini CLI version <inlineCode value="0.20.2" /> or higher.
          </paragraph>
        </blockquote>
        {isPlatform ? (
          <>
            <paragraph>
              Install the Supabase <link url={GEMINI_EXTENSION_URL}>extension</link> for Gemini CLI.
              This bundles the Supabase MCP server connection,{' '}
              <link url="https://github.com/supabase/agent-skills">agent skills</link>, and other
              context.
            </paragraph>
            <code lang="bash" value={`gemini extensions install ${GEMINI_EXTENSION_URL}`} />
            <paragraph>Or add just the MCP server to Gemini CLI:</paragraph>
          </>
        ) : (
          <paragraph>Add the Supabase MCP server to Gemini CLI:</paragraph>
        )}
        <code lang="bash" value={MCP_CLI_COMMANDS['gemini-cli'].install!(url)} />
      </>
    ),
    alternate: () => (
      <>
        <paragraph>
          After installation, start the Gemini CLI and run the following command to authenticate the
          server:
        </paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['gemini-cli'].authenticate!} />
      </>
    ),
  },
  'copilot-cli': {
    primary: ({ url }) => (
      <>
        <paragraph>
          Add the MCP server to your GitHub Copilot config using the command line:
        </paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['copilot-cli'].install!(url)} />
      </>
    ),
    alternate: () => (
      <>
        <paragraph>After configuring the MCP server, authenticate by running:</paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['copilot-cli'].authenticate!} />
        <paragraph>
          Follow the on-screen instructions to complete the authentication flow.
        </paragraph>
      </>
    ),
  },
  antigravity: {
    alternate: () => (
      <>
        <paragraph>
          After saving the config, restart Antigravity. It will prompt you to complete the OAuth
          flow to authenticate with Supabase.
        </paragraph>
        <paragraph>
          To edit the config from within Antigravity, click the <strong>···</strong> menu at the top
          of the Agent pane &gt; <strong>MCP Servers</strong> &gt;{' '}
          <strong>Manage MCP Servers</strong> &gt; <strong>View raw config</strong>. From the Manage
          MCP Servers page you can also <strong>Refresh</strong> server configs and enable/disable
          servers.
        </paragraph>
        <paragraph>
          If you run into authentication issues, open Agent Settings with <strong>Cmd+,</strong>{' '}
          (Mac) or <strong>Ctrl+,</strong> (Windows/Linux), navigate to the{' '}
          <strong>Customizations</strong> tab, and click the <strong>Authenticate</strong> button
          next to the Supabase server.
        </paragraph>
        <image
          url="antigravity-auth"
          alt="Antigravity MCP server settings showing the Authenticate button next to the Supabase server"
        />
      </>
    ),
  },
  windsurf: {
    primary: ({ url }) => (
      <>
        <paragraph>
          These instructions use the Devin Local agent in Devin Desktop or Devin CLI. Add the
          Supabase MCP server to your user configuration:
        </paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['windsurf'].install!(url)} />
      </>
    ),
    alternate: ({ isPlatform }) => (
      <>
        <paragraph>
          On Windows, the configuration file is{' '}
          <inlineCode value="%APPDATA%\devin\mcp_config.json" /> instead.
        </paragraph>
        {isPlatform && (
          <>
            <paragraph>
              If you skipped the browser sign-in or need to re-authenticate, run:
            </paragraph>
            <code lang="bash" value={MCP_CLI_COMMANDS['windsurf'].authenticate!} />
            <paragraph>Complete the authorization flow in your browser.</paragraph>
          </>
        )}
        <paragraph>Check the server configuration:</paragraph>
        <code lang="bash" value="devin mcp list" />
        <paragraph>
          Start a new Devin Local or Devin CLI session to load the server's tools.
        </paragraph>
      </>
    ),
  },
  goose: {
    primary: ({ url }) => (
      <>
        <paragraph>Start a Goose session with the Supabase extension:</paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['goose'].install!(url)} />
      </>
    ),
    alternate: () => (
      <paragraph>
        For more details, see{' '}
        <link url="https://block.github.io/goose/docs/getting-started/using-extensions">
          Using Extensions
        </link>{' '}
        in Goose.
      </paragraph>
    ),
  },
  factory: {
    primary: ({ url }) => (
      <>
        <paragraph>Add Supabase MCP server to Factory:</paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['factory'].install!(url)} />
      </>
    ),
    alternate: () => (
      <paragraph>
        Restart Factory or type <inlineCode value="/mcp" /> within droid to complete OAuth
        authentication flow.
      </paragraph>
    ),
  },
  opencode: {
    alternate: () => (
      <>
        <paragraph>
          After adding the configuration, run the following command to authenticate:
        </paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['opencode'].authenticate!} />
        <paragraph>
          This will open your browser to complete the OAuth authentication flow.
        </paragraph>
      </>
    ),
  },
  fx: {
    alternate: () => (
      <>
        <paragraph>
          fx reads MCP servers only from this profile, so a file inside a repository cannot add one.
          If a session is already open, apply the change with <inlineCode value="/mcp reload" />.
        </paragraph>
        <paragraph>
          Then authenticate from the fx shell. This opens your browser to complete the OAuth flow:
        </paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['fx'].authenticate!} />
        <paragraph>
          Confirm the server is connected with <inlineCode value="/mcp list" />.
        </paragraph>
        <paragraph>
          For more details, see{' '}
          <link url="https://fx.sh/docs/capabilities/mcp">MCP configuration</link> in fx.
        </paragraph>
      </>
    ),
  },
  cursor: {
    alternate: () => (
      <>
        <paragraph>
          To make the server available across all projects, place the configuration in{' '}
          <inlineCode value="~/.cursor/mcp.json" /> instead.
        </paragraph>
        <heading depth={5}>Using Cursor CLI</heading>
        <paragraph>
          Cursor IDE and the Cursor CLI (<inlineCode value="agent" />) use the same MCP
          configuration. After you add the configuration above or install with the one-click button,
          manage the server from your terminal using the{' '}
          <link url="https://cursor.com/docs/cli/mcp">Cursor CLI</link>.
        </paragraph>
        <paragraph>Approve the server locally:</paragraph>
        <code lang="bash" value="agent mcp enable supabase" />
        <paragraph>Authenticate with Supabase:</paragraph>
        <code lang="bash" value={MCP_CLI_COMMANDS['cursor'].authenticate!} />
        <paragraph>Check the server connection status:</paragraph>
        <code lang="bash" value="agent mcp list" />
      </>
    ),
  },
  omp: {
    primary: () => (
      <>
        <paragraph>
          Start <inlineCode value="omp" /> and add the Supabase MCP server with the guided setup:
        </paragraph>
        <code lang="bash" value="/mcp add" />
      </>
    ),
    alternate: () => (
      <>
        <paragraph>
          That path is project-scoped. To use the server in every project, add the same entry to{' '}
          <inlineCode value="~/.omp/agent/mcp.json" /> instead.
        </paragraph>
        <paragraph>
          If a session is already open, pick up the change with <inlineCode value="/mcp reload" />.
          omp opens your browser to complete the Supabase OAuth flow the first time it connects.
        </paragraph>
        <paragraph>
          Confirm the server is connected with <inlineCode value="/mcp list" />, or authorize again
          with a different account using <inlineCode value="/mcp reauth supabase" />.
        </paragraph>
      </>
    ),
  },
  kiro: {
    deepLinkDescription: (
      <paragraph>
        Install the Supabase <link url="https://kiro.dev/docs/powers/">power</link> for Kiro. This
        bundles the Supabase MCP server and steering files for best practices.
      </paragraph>
    ),
  },
}
