import pgMeta from '@supabase/pg-meta'
import { createFileRoute } from '@tanstack/react-router'
import {
  createUIMessageStreamResponse,
  safeValidateUIMessages,
  toUIMessageStream,
  type UIMessageChunk,
} from 'ai'
import { IS_PLATFORM } from 'common'
import z from 'zod'

import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import type { AiOptInLevel } from '@/hooks/misc/useOrgOptedIntoAi'
import { getAIDetails } from '@/lib/ai/ai-details'
import { NO_SCHEMA_ACCESS_MESSAGE } from '@/lib/ai/assistant-context'
import {
  assistantMessageMetadataSchema,
  messagesIncludeLogsSnippets,
  type AssistantMessageMetadata,
} from '@/lib/ai/assistant-message-metadata'
import { ASSISTANT_TIMEOUT_MS } from '@/lib/ai/assistant-timeout'
import { IS_TRACING_ENABLED } from '@/lib/ai/braintrust-logger'
import { generateAssistantResponse } from '@/lib/ai/generate-assistant-response'
import { isExplorerEnabled } from '@/lib/ai/is-explorer-enabled'
import { getModel } from '@/lib/ai/model'
import { ASSISTANT_CHAT_MODEL } from '@/lib/ai/model.utils'
import { orgUsageContextSchema } from '@/lib/ai/org-usage-context'
import { getTools } from '@/lib/ai/tools'
import { encodeNotebookToolError } from '@/lib/ai/tools/notebook-tool-error'
import type { ToolScope } from '@/lib/ai/tools/types'
import { parseJsonBody } from '@/lib/api/apiHelpers'
import { createApiHandlers, type ApiHandlerContext } from '@/lib/api/apiWrapper'
import { executeQuery } from '@/lib/api/self-hosted/query'
import { getBasePathURL } from '@/lib/helpers'
import { trustedUserEmail } from '@/lib/server/configcat'

const requestBodySchema = z.object({
  messages: z.array(z.any()),
  // Both are omitted for an org-scoped chat, which is tied to `orgSlug` instead of a project.
  projectRef: z.string().optional(),
  connectionString: z.string().optional(),
  schema: z.string().optional(),
  table: z.string().optional(),
  chatId: z.string().optional(),
  chatName: z.string().optional(),
  supportMode: z.boolean().optional(),
  orgSlug: z.string().optional(),
  orgUsage: orgUsageContextSchema.optional().catch(undefined),
})

async function handlePost({ request, claims }: ApiHandlerContext) {
  const requestStartedAt = Date.now()
  const authorization = request.headers.get('authorization') ?? undefined
  const accessToken = authorization?.replace('Bearer ', '')

  if (IS_PLATFORM && !accessToken) {
    return Response.json({ error: 'Authorization token is required' }, { status: 401 })
  }

  const userId = claims?.sub

  const body = await parseJsonBody(request)
  const { data, error: parseError } = requestBodySchema.safeParse(body)

  if (parseError) {
    return Response.json(
      { error: 'Invalid request body', issues: parseError.issues },
      { status: 400 }
    )
  }

  const {
    messages: rawMessages,
    projectRef: rawProjectRef,
    connectionString,
    orgSlug: rawOrgSlug,
    orgUsage,
    chatId,
    chatName,
    supportMode,
  } = data

  // An empty ref is the same as no project, so it can't pass as a project-scoped request.
  const projectRef = rawProjectRef || undefined
  const scope: ToolScope = projectRef ? 'project' : 'org'

  // An org-scoped chat exists only on the hosted platform, and only for a named org: that's
  // what its access check runs against.
  if (scope === 'org' && (!IS_PLATFORM || !rawOrgSlug)) {
    return Response.json(
      {
        error: 'Invalid request body',
        message: 'A project ref or an organization slug is required',
      },
      { status: 400 }
    )
  }

  const messagesValidation = await safeValidateUIMessages({
    messages: rawMessages,
    metadataSchema: assistantMessageMetadataSchema,
  })
  if (!messagesValidation.success) {
    return Response.json(
      {
        error: 'Invalid request body',
        message: messagesValidation.error.message,
      },
      { status: 400 }
    )
  }
  const messages = messagesValidation.data

  const includesLogsSnippets = messagesIncludeLogsSnippets(messages)

  let aiOptInLevel: AiOptInLevel = 'disabled'
  let isHighComplianceProject: boolean | undefined
  let orgId: number | undefined
  let orgSlug: string | undefined
  let planId: string | undefined
  let projectRegion: string | undefined

  if (!IS_PLATFORM) {
    aiOptInLevel = 'schema'
  }

  if (IS_PLATFORM && rawOrgSlug && authorization) {
    try {
      const aiDetails = await getAIDetails({
        orgSlug: rawOrgSlug,
        projectRef,
        authorization,
      })

      aiOptInLevel = aiDetails.aiOptInLevel
      orgId = aiDetails.orgId
      orgSlug = aiDetails.orgSlug
      planId = aiDetails.planId
      projectRegion = aiDetails.projectRegion
      isHighComplianceProject = aiDetails.isHighComplianceProject
    } catch {
      return Response.json(
        { error: 'There was an error fetching your organization details' },
        { status: 400 }
      )
    }

    // A project chat that doesn't match its org falls back to the restrictive posture. An org
    // chat has nothing but the org to authorize against, so it's refused instead.
    if (scope === 'org' && orgId === undefined) {
      return Response.json(
        { error: 'You do not have access to this organization' },
        { status: 403 }
      )
    }
  }

  const explorerEnabled = await isExplorerEnabled(trustedUserEmail(claims?.email))

  const {
    modelParams,
    error: modelError,
    systemProviderOptions,
  } = await getModel({
    provider: 'openai',
    modelEntry: ASSISTANT_CHAT_MODEL,
  })

  if (modelError) {
    return Response.json({ error: modelError.message }, { status: 500 })
  }

  // request.signal only aborts on client disconnect; `done` also releases the request once the
  // response stream ends or setup fails.
  const done = new AbortController()
  const signal = AbortSignal.any([request.signal, done.signal])
  const release = () => done.abort()

  try {
    const tools = await getTools({
      orgSlug,
      projectRef,
      connectionString,
      authorization,
      aiOptInLevel,
      accessToken,
      baseUrl: getBasePathURL(),
      supportMode,
      isExplorerEnabled: explorerEnabled,
      signal,
    })

    // Get a list of all schemas to add to context
    const getSchemas = async (): Promise<string> => {
      const pgMetaSchemasList = pgMeta.schemas.list()
      type Schemas = z.infer<(typeof pgMetaSchemasList)['zod']>

      const { result: schemas } = await executeSql<Schemas>(
        {
          projectRef,
          connectionString,
          sqlOrigin: 'studio',
          queryName: 'ai-sql-generate-schemas',
          sql: pgMetaSchemasList.sql,
          grant: unguarded.migrating,
        },
        undefined,
        {
          'Content-Type': 'application/json',
          ...(authorization && { Authorization: authorization }),
        },
        IS_PLATFORM ? undefined : executeQuery
      )

      return schemas?.length > 0
        ? `The available database schema names are: ${JSON.stringify(schemas)}`
        : NO_SCHEMA_ACCESS_MESSAGE
    }

    // Tracing exports the prompt. A project request is bound to its org by getAIDetails; an org
    // chat has only membership, so it also needs the org's AI data-sharing opt-in.
    const canTrace =
      IS_TRACING_ENABLED &&
      orgId !== undefined &&
      (scope === 'project' || aiOptInLevel !== 'disabled')

    let braintrustSpanId: string | undefined

    const result = await generateAssistantResponse({
      messages,
      ...modelParams,
      tools,
      aiOptInLevel,
      getSchemas: aiOptInLevel !== 'disabled' && projectRef ? getSchemas : undefined,
      scope,
      orgUsage: scope === 'org' ? orgUsage : undefined,
      projectRef,
      projectRegion,
      chatId,
      chatName,
      // A defined orgId means getAIDetails confirmed the project belongs to the organization.
      allowTracing: canTrace,
      supportMode,
      userId,
      orgId,
      orgSlug,
      planId,
      isHighComplianceProject,
      includesLogsSnippets,
      effectiveModel: ASSISTANT_CHAT_MODEL.id,
      systemProviderOptions,
      abortSignal: signal,
      timeout: { totalMs: Math.max(0, ASSISTANT_TIMEOUT_MS - (Date.now() - requestStartedAt)) },
      onSpanCreated: (spanId) => {
        braintrustSpanId = spanId
      },
    })

    const stream = toUIMessageStream({
      stream: result.stream,
      sendReasoning: true,
      onError: (error) => {
        console.error('Assistant stream error:', error)

        const encoded = encodeNotebookToolError(error)
        if (encoded !== null) return encoded

        if (error == null) {
          return 'unknown error'
        }

        if (typeof error === 'string') {
          return error
        }

        if (error instanceof Error) {
          return error.message
        }

        return JSON.stringify(error)
      },
      // The browser never receives an abort caused by its own disconnect, so any abort that
      // reaches it is the deadline. Chat ignores abort chunks, so flag the message instead.
      messageMetadata: ({ part }): AssistantMessageMetadata =>
        part.type === 'abort' ? { timedOut: true } : undefined,
    })

    // Abort when the stream finishes, errors, or is cancelled so the remote MCP connection opened
    // in getTools is always released. Abort here rather than in toUIMessageStream's onEnd: that
    // callback rebuilds the response message, which fails on approval continuations without the
    // client's original messages.
    // Bound outside the literal: TS's Transformer type doesn't declare `cancel` yet.
    const releaseOnEnd = { flush: release, cancel: release }

    return createUIMessageStreamResponse({
      stream: stream.pipeThrough(new TransformStream<UIMessageChunk, UIMessageChunk>(releaseOnEnd)),
      headers: {
        'Content-Encoding': 'none',
        ...(braintrustSpanId && { 'x-braintrust-span-id': braintrustSpanId }),
      },
    })
  } catch (error) {
    release()
    console.error('Error in handlePost:', error)
    if (error instanceof Error) {
      return Response.json({ message: error.message }, { status: 500 })
    }
    return Response.json({ message: 'An unexpected error occurred.' }, { status: 500 })
  }
}

export const Route = createFileRoute('/api/ai/sql/generate-v4')({
  server: {
    handlers: createApiHandlers({ POST: handlePost }, { withAuth: true }),
  },
})
