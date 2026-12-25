import { Chat, type UIMessage as MessageType } from '@ai-sdk/react'
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithApprovalResponses } from 'ai'
import { LOCAL_STORAGE_KEYS, safeLocalStorage } from 'common'
import { DBSchema, IDBPDatabase, openDB } from 'idb'
import { debounce } from 'lodash'
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
  useState,
} from 'react'
import { v4 as uuidv4 } from 'uuid'
import { proxy, ref, snapshot, subscribe, useSnapshot } from 'valtio'

import type { SqlSnippetSource } from '@/components/interfaces/SQLEditor/querySource'
import type { AiSupportStatus } from '@/data/feedback/ai-chat-front-sync'
import { constructHeaders } from '@/data/fetchers'
import { getQueryClient } from '@/data/query-client'
import { useAssistantScope } from '@/hooks/misc/useAssistantScope'
import { getAssistantScopeStorageKey } from '@/lib/ai/assistant-scope'
import { prepareMessagesForAPI } from '@/lib/ai/message-utils'
import {
  applyNotebookCacheEffects,
  collectNotebookCacheEffects,
} from '@/lib/ai/notebook-cache-invalidation'
import type { OrgUsageContext } from '@/lib/ai/org-usage-context'
import type { contract as renameChatContract } from '@/lib/ai/tools/rename-chat'
import type { ToolContractInput } from '@/lib/ai/tools/types'
import { BASE_PATH, IS_PLATFORM } from '@/lib/constants'

type SuggestionsType = {
  title: string
  prompts?: { label: string; description: string }[]
}

export type AssistantMessageType = MessageType

/**
 * A query attached to the composer (the "Current Query" chip). `source` records which
 * backend the attached query runs against, so the dialect travels with the query it
 * describes.
 */
export type SqlSnippet = string | { label: string; content: string; source?: SqlSnippetSource }

export type SupportChatMetadata = {
  subject: string
  category: string
  severity: string
  organizationSlug?: string
  projectRef?: string
  library?: string
  affectedServices?: string
  allowSupportAccess: boolean
  browserInformation?: string
  frontConversationId?: string
  // Front thread_ref shared with the submit-time conversation. Sent as the sync
  // API `chatId` so AI messages thread into that same Front conversation.
  threadRef?: string
  isSupportChat: true
  lifecycleStatus: AiSupportStatus
  // A lifecycle transition requested before the Front conversation id existed
  // (e.g. the assistant resolved the chat before the first message sync
  // returned an id). Flushed by syncSupportChatToFront once the id is assigned.
  pendingLifecycleStatus?: AiSupportStatus
  lifecycleClosedAt?: string
  lastSyncedMessageCount: number
  // Guards message syncs; lifecycle syncs use `isLifecycleSyncing` so the two
  // never block each other.
  isSyncing: boolean
  isLifecycleSyncing: boolean
}

export type ChatSession = {
  id: string
  name: string
  messages: AssistantMessageType[]
  createdAt: Date
  updatedAt: Date
  supportMetadata?: SupportChatMetadata
  branchedFrom?: { chatId: string; messageId: string }
}

export type AiAssistantContext = {
  projectRef?: string
  orgSlug?: string
  connectionString?: string
  /** What the organization Usage page is showing; set only while that page is mounted. */
  orgUsage?: OrgUsageContext
}

type AiAssistantData = {
  initialInput: string
  /**
   * Counts the chats started with a prefilled question. The composer adopts `initialInput` when
   * this changes too, so asking the same question twice still refills a composer that was sent.
   */
  initialInputRevision: number
  sqlSnippets?: SqlSnippet[]
  suggestions?: SuggestionsType
  tables: { schema: string; name: string }[]
  chats: Record<string, ChatSession>
  activeChatId?: string
  context: AiAssistantContext
}

type CreateChatOptions = { name?: string; initialMessage?: string }
type NewChatOptions = CreateChatOptions &
  Partial<Pick<AiAssistantData, 'initialInput' | 'sqlSnippets' | 'suggestions' | 'tables'>>

// Data structure stored in IndexedDB
type StoredAiAssistantState = {
  // The store's key. A project ref for a project's chats, `org:<slug>` for an org's (see
  // `getAssistantScopeStorageKey`). Named for what it first held, to avoid a DB migration.
  projectRef: string
  activeChatId?: string
  chats: Record<string, ChatSession>
}

const createInitialAiAssistantData = (): AiAssistantData => ({
  initialInput: '',
  initialInputRevision: 0,
  sqlSnippets: undefined,
  suggestions: undefined,
  tables: [],
  chats: {},
  activeChatId: undefined,
  context: {},
})

const DB_NAME = 'ai-assistant-db'
const DB_VERSION = 1
const STORE_NAME = 'assistantState'

interface AiAssistantDB extends DBSchema {
  [STORE_NAME]: {
    key: string
    value: StoredAiAssistantState
  }
}

async function openAiDb(): Promise<IDBPDatabase<AiAssistantDB>> {
  return openDB<AiAssistantDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'projectRef' })
      }
    },
  })
}

async function getAiState(projectRef: string): Promise<StoredAiAssistantState | undefined> {
  if (!projectRef) return undefined
  try {
    const db = await openAiDb()
    return await db.get(STORE_NAME, projectRef)
  } catch (error) {
    console.error('Failed to get AI state from IndexedDB:', error)
    return undefined
  }
}

async function saveAiState(state: StoredAiAssistantState): Promise<void> {
  if (!state.projectRef) return
  try {
    const db = await openAiDb()
    await db.put(STORE_NAME, state)
  } catch (error) {
    console.error('Failed to save AI state to IndexedDB:', error)
  }
}

async function clearStorage(): Promise<void> {
  try {
    const db = await openAiDb()
    await db.clear(STORE_NAME)
  } catch (error) {
    console.error('Failed to clear AI state from IndexedDB:', error)
  }
}

// Helper function to sanitize objects to ensure they're cloneable
// Issue due to addToolResult
export function sanitizeForCloning(obj: any): any {
  if (obj === null || obj === undefined) return obj
  if (typeof obj !== 'object') return obj
  return JSON.parse(JSON.stringify(obj))
}

// Helper function to load state from IndexedDB
async function loadFromIndexedDB(projectRef: string): Promise<StoredAiAssistantState | null> {
  try {
    const persistedState = await getAiState(projectRef)
    if (persistedState) {
      // Revive dates and sanitize message data
      Object.values(persistedState.chats).forEach((chat: ChatSession) => {
        if (chat && typeof chat === 'object') {
          chat.createdAt = new Date(chat.createdAt)
          chat.updatedAt = new Date(chat.updatedAt)

          // Sanitize message parts to remove proxy objects
          if (chat.messages) {
            chat.messages.forEach((message: any) => {
              if (message.parts) {
                message.parts = message.parts.map((part: any) => sanitizeForCloning(part))
              }
            })
          }
        }
      })
      return persistedState
    }
  } catch (error) {
    console.error('Error loading AI state from IndexedDB:', error)
  }
  return null
}

// Helper function to attempt migration from localStorage
async function tryMigrateFromLocalStorage(
  projectRef: string
): Promise<StoredAiAssistantState | null> {
  const stored = safeLocalStorage.getItem(LOCAL_STORAGE_KEYS.AI_ASSISTANT_STATE(projectRef))
  if (!stored) {
    return null
  }

  let migratedState: StoredAiAssistantState | null = null
  try {
    const parsedFromLocalStorage = JSON.parse(stored, (key, value) => {
      if ((key === 'createdAt' || key === 'updatedAt') && value) {
        return new Date(value)
      }
      return value
    })

    if (parsedFromLocalStorage && typeof parsedFromLocalStorage.chats === 'object') {
      migratedState = {
        projectRef: projectRef,
        activeChatId: parsedFromLocalStorage.activeChatId,
        chats: parsedFromLocalStorage.chats,
      }
    } else {
      console.warn('Data in localStorage is not in the expected format, ignoring.')
      // Clean up invalid data
      safeLocalStorage.removeItem(LOCAL_STORAGE_KEYS.AI_ASSISTANT_STATE(projectRef))
    }
  } catch (error) {
    console.error('Failed to parse state from localStorage:', error)
    // Clear potentially corrupted data
    safeLocalStorage.removeItem(LOCAL_STORAGE_KEYS.AI_ASSISTANT_STATE(projectRef))
  }

  if (migratedState) {
    try {
      await saveAiState(migratedState)
      safeLocalStorage.removeItem(LOCAL_STORAGE_KEYS.AI_ASSISTANT_STATE(projectRef))
      return migratedState
    } catch (saveError) {
      console.error('Failed to save migrated state to IndexedDB:', saveError)
      return null
    }
  }

  return null
}

// Org chats are stored under `org:<slug>`; see `getAssistantScopeStorageKey`.
const isOrgStorageKey = (key: string) => key.startsWith('org:')

// Helper function to ensure an active chat exists or initialize a new one
function ensureActiveChatOrInitialize(state: AiAssistantState) {
  // Ensure an active chat exists after loading/migration
  if (!state.activeChatId || !state.chats[state.activeChatId]) {
    const chatIds = Object.keys(state.chats)
    if (chatIds.length > 0) {
      // Select the most recently updated chat
      state.activeChatId = chatIds.sort(
        (a, b) =>
          (state.chats[b].updatedAt?.getTime() || 0) - (state.chats[a].updatedAt?.getTime() || 0)
      )[0]
    } else {
      // If loaded/migrated state had no chats, create a new one. newChat clears the composer, so
      // hand back what an action may have queued before history finished loading.
      state.newChat({
        initialInput: state.initialInput,
        sqlSnippets: state.sqlSnippets,
        suggestions: state.suggestions,
        tables: state.tables,
      })
    }
  }
}

function createChatInstance(
  state: AiAssistantState,
  options: { id: string; initialMessages: MessageType[] }
) {
  // Seeded so effects already reflected in persisted history aren't replayed on the first
  // onFinish after a reload.
  const processedNotebookToolCallIds = new Set<string>(
    collectNotebookCacheEffects(options.initialMessages, new Set()).map(
      (effect) => effect.toolCallId
    )
  )

  // The project a pending request's tool calls actually ran against — captured when the
  // request is sent, not re-read from (mutable) state.context in onFinish, since the user
  // can switch projects while the request is still in flight.
  let requestProjectRef: string | undefined

  return new Chat<MessageType>({
    id: options.id,
    messages: options.initialMessages.map((message) => sanitizeForCloning(message)),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
    transport: new DefaultChatTransport({
      api: `${BASE_PATH}/api/ai/sql/generate-v4`,
      fetch: async (url, init) => {
        const response = await globalThis.fetch(url as RequestInfo, init)
        const spanId = response.headers.get('x-braintrust-span-id')
        if (spanId) {
          state.pendingSpanIds[options.id] = spanId
        }
        return response
      },
      async prepareSendMessagesRequest({ messages, ...opts }) {
        const cleanedMessages = prepareMessagesForAPI(messages)

        // Read the scope and chat before awaiting the session headers. The user can switch
        // scope while those load, and the request must stay with the conversation it started in.
        const context = { ...state.context }
        const chat = state.chats[options.id]
        requestProjectRef = context.projectRef

        const headerData = await constructHeaders()
        const authorizationHeader = headerData.get('Authorization')

        return {
          ...opts,
          body: {
            messages: cleanedMessages,
            projectRef: context.projectRef,
            connectionString: context.connectionString,
            chatId: options.id,
            chatName: chat?.name,
            supportMode: chat?.supportMetadata?.isSupportChat ?? false,
            orgSlug: context.orgSlug,
            orgUsage: context.orgUsage,
            context,
            ...opts.body,
          },
          ...(IS_PLATFORM ? { headers: { Authorization: authorizationHeader ?? '' } } : {}),
        }
      },
    }),
    async onToolCall({ toolCall }) {
      if (toolCall.dynamic) {
        return
      }

      if (toolCall.toolName === 'escalate_to_human') {
        state.setSupportLifecycleStatus(options.id, 'escalated')
        return
      }

      if (toolCall.toolName === 'resolve_support_conversation') {
        state.setSupportLifecycleStatus(options.id, 'bot_resolved')
        return
      }

      if (toolCall.toolName === 'rename_chat') {
        const { newName } = toolCall.input as ToolContractInput<typeof renameChatContract>

        if (options.id && newName?.trim()) {
          state.renameChat(options.id, newName.trim())
        }
      }
    },
    onFinish(_result) {
      // Sync messages back to state
      const chatInstance = state.chatInstances[options.id]
      if (chatInstance) {
        const messages = chatInstance.messages
        const chat = state.chats[options.id]
        if (chat) {
          // Clone first — valtio's proxy() mutates nested properties in place and would corrupt the SDK's live array
          chat.messages = messages.map((message) => sanitizeForCloning(message))
          chat.updatedAt = new Date()
        }

        // Associate pending span ID with the last assistant message
        const pendingSpanId = state.pendingSpanIds[options.id]
        if (pendingSpanId) {
          const lastAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant')
          if (lastAssistantMsg) {
            state.messageSpanIds[lastAssistantMsg.id] = pendingSpanId
          }
          delete state.pendingSpanIds[options.id]
        }

        // Sync support chat messages to Front (fire-and-forget, dynamic import to avoid SSR issues)
        if (chat?.supportMetadata) {
          import('@/state/ai-chat-front-sync')
            .then(({ syncSupportChatToFront }) => syncSupportChatToFront(options.id, state))
            .catch(() => {})
        }

        const projectRef = requestProjectRef
        if (projectRef) {
          const effects = collectNotebookCacheEffects(messages, processedNotebookToolCallIds)
          effects.forEach((effect) => processedNotebookToolCallIds.add(effect.toolCallId))
          if (effects.length > 0) {
            void applyNotebookCacheEffects({ queryClient: getQueryClient(), projectRef, effects })
          }
        }
      }
    },
  })
}

export const createAiAssistantState = (): AiAssistantState => {
  // Initialize with defaults, loading happens asynchronously in the provider
  const initialState = createInitialAiAssistantData()

  const state: AiAssistantState = proxy({
    ...initialState, // Spread initial values directly
    chatInstances: {},
    pendingSpanIds: {},
    messageSpanIds: {},
    isInitialized: false,

    setContext: (context: Partial<AiAssistantContext>) => {
      state.context = { ...state.context, ...context }
    },

    resetAiAssistantPanel: () => {
      Object.assign(state, createInitialAiAssistantData())
      state.isInitialized = false
    },

    setInitialInput: (text: string) => {
      state.initialInput = text
    },

    // Chat management
    get activeChat(): ChatSession | undefined {
      return state.activeChatId ? state.chats[state.activeChatId] : undefined
    },

    createChat: (options?: CreateChatOptions) => {
      const chatId = uuidv4()
      const newChat: ChatSession = {
        id: chatId,
        name: options?.name ?? 'New chat',
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      state.chats = {
        ...state.chats,
        [chatId]: newChat,
      }

      const chatInstance = createChatInstance(state, { id: chatId, initialMessages: [] })
      state.chatInstances[chatId] = ref(chatInstance)

      if (options?.initialMessage) {
        chatInstance.sendMessage({
          text: options.initialMessage,
        })
      }

      return chatId
    },

    newChat: (options?: NewChatOptions) => {
      const chatId = state.createChat(options)
      state.selectChat(chatId)

      const initialAiAssistantData = createInitialAiAssistantData()
      state.initialInput = options?.initialInput ?? initialAiAssistantData.initialInput
      if (options?.initialInput) state.initialInputRevision += 1
      state.sqlSnippets = options?.sqlSnippets ?? initialAiAssistantData.sqlSnippets
      state.suggestions = options?.suggestions ?? initialAiAssistantData.suggestions
      state.tables = options?.tables ?? initialAiAssistantData.tables

      return chatId
    },

    createBranch: (sourceChatId: string, messageId: string) => {
      const sourceChat = state.chats[sourceChatId]
      if (!sourceChat) return

      const messageIndex = sourceChat.messages.findIndex((msg) => msg.id === messageId)
      if (messageIndex === -1) return

      const branchedMessages = sourceChat.messages
        .slice(0, messageIndex + 1)
        .map((message) => sanitizeForCloning(message))

      const chatId = uuidv4()
      const newChat: ChatSession = {
        id: chatId,
        name: `Branch - ${sourceChat.name}`,
        messages: branchedMessages,
        createdAt: new Date(),
        updatedAt: new Date(),
        branchedFrom: { chatId: sourceChat.id, messageId },
      }

      state.chats = {
        ...state.chats,
        [chatId]: newChat,
      }

      state.chatInstances[chatId] = ref(
        createChatInstance(state, { id: chatId, initialMessages: branchedMessages })
      )

      return chatId
    },

    branchChat: (messageId: string) => {
      if (!state.activeChatId) return

      const chatId = state.createBranch(state.activeChatId, messageId)
      if (!chatId) return

      state.selectChat(chatId)

      const initialAiAssistantData = createInitialAiAssistantData()
      state.initialInput = initialAiAssistantData.initialInput
      state.sqlSnippets = initialAiAssistantData.sqlSnippets
      state.suggestions = initialAiAssistantData.suggestions
      state.tables = initialAiAssistantData.tables

      return chatId
    },

    setSupportLifecycleStatus: (chatId: string, status: AiSupportStatus) => {
      const chat = state.chats[chatId]
      if (!chat?.supportMetadata) return

      chat.supportMetadata.lifecycleStatus = status
      if (status !== 'bot_active') {
        chat.supportMetadata.lifecycleClosedAt = new Date().toISOString()
      }

      // No Front conversation yet (the initial message sync hasn't returned an
      // id). Queue the transition so syncSupportChatToFront can flush it once the
      // id is assigned, rather than silently dropping it.
      if (!chat.supportMetadata.frontConversationId) {
        chat.supportMetadata.pendingLifecycleStatus = status
        return
      }

      import('@/state/ai-chat-front-sync').then(({ syncSupportLifecycleToFront }) => {
        syncSupportLifecycleToFront(chatId, state, status).catch(() => {})
      })
    },

    ensureChatInstance: (id: string) => {
      const chat = state.chats[id]
      if (chat && !state.chatInstances[id]) {
        state.chatInstances[id] = ref(
          createChatInstance(state, { id, initialMessages: chat.messages })
        )
      }
    },

    selectChat: (id: string) => {
      if (!state.chats[id]) return

      state.activeChatId = id
      state.ensureChatInstance(id)
    },

    deleteChat: (id: string) => {
      const { [id]: _, ...remainingChats } = state.chats
      state.chats = remainingChats
      delete state.chatInstances[id]

      if (id === state.activeChatId) {
        const remainingChatIds = Object.keys(remainingChats)
        state.activeChatId = remainingChatIds.length > 0 ? remainingChatIds[0] : undefined

        if (state.activeChatId) {
          state.ensureChatInstance(state.activeChatId)
        }
      }
    },

    renameChat: (id: string, name: string) => {
      const chat = state.chats[id]
      if (chat && chat.name !== name) {
        chat.name = name
        chat.updatedAt = new Date()
      }
    },

    clearMessages: (chatId = state.activeChatId) => {
      if (!chatId) return

      const chat = state.chats[chatId]
      if (chat) {
        chat.messages = []
        const chatInstance = state.chatInstances[chatId]
        if (chatInstance) chatInstance.messages = []
        chat.updatedAt = new Date()
        if (chatId === state.activeChatId) {
          state.suggestions = undefined
          state.sqlSnippets = []
          state.initialInput = ''
        }
      }
    },

    deleteMessagesAfter: (id: string, { includeSelf = true, chatId = state.activeChatId } = {}) => {
      if (!chatId) return

      const chat = state.chats[chatId]
      if (!chat) return

      const messageIndex = chat.messages.findIndex((msg) => msg.id === id)
      if (messageIndex === -1) return

      // Delete all messages from the target message (optionally including) to the end
      const startIndex = includeSelf ? messageIndex : messageIndex + 1
      chat.messages.splice(startIndex)
      const chatInstance = state.chatInstances[chatId]
      const instanceMessageIndex = chatInstance?.messages.findIndex((message) => message.id === id)
      if (chatInstance && instanceMessageIndex !== undefined && instanceMessageIndex !== -1) {
        chatInstance.messages = chatInstance.messages.slice(
          0,
          includeSelf ? instanceMessageIndex : instanceMessageIndex + 1
        )
      }
      chat.updatedAt = new Date()
    },

    updateMessage: (updatedMessage: MessageType, chatId = state.activeChatId) => {
      if (!chatId) return

      const chat = state.chats[chatId]
      if (!chat) return

      const messageIndex = chat.messages.findIndex((msg) => msg.id === updatedMessage.id)
      if (messageIndex !== -1) {
        // Clone first — valtio's proxy() mutates nested properties in place and would corrupt the SDK's live array
        const clonedMessage = sanitizeForCloning(updatedMessage)
        chat.messages[messageIndex] = clonedMessage
        const chatInstance = state.chatInstances[chatId]
        const instanceMessageIndex = chatInstance?.messages.findIndex(
          (message) => message.id === updatedMessage.id
        )
        if (chatInstance && instanceMessageIndex !== undefined && instanceMessageIndex !== -1) {
          chatInstance.messages = chatInstance.messages.map((message, index) =>
            index === instanceMessageIndex ? sanitizeForCloning(updatedMessage) : message
          )
        }
        chat.updatedAt = new Date()
      }
    },

    setSqlSnippets: (snippets: SqlSnippet[]) => {
      state.sqlSnippets = snippets
    },

    clearSqlSnippets: () => {
      state.sqlSnippets = undefined
      state.suggestions = undefined
    },

    // --- New function to load persisted state ---
    loadPersistedState: (persistedState: StoredAiAssistantState) => {
      state.chats = persistedState.chats
      state.activeChatId = persistedState.activeChatId

      // Reset sync guards on any support chats (can't be mid-sync after reload)
      Object.values(state.chats).forEach((chat) => {
        if (chat.supportMetadata) {
          if (!chat.supportMetadata.isSupportChat) {
            chat.supportMetadata.isSupportChat = true
          }
          if (!chat.supportMetadata.lifecycleStatus) {
            chat.supportMetadata.lifecycleStatus = 'bot_active'
          }
          chat.supportMetadata.isSyncing = false
          chat.supportMetadata.isLifecycleSyncing = false
        }
      })

      // Ensure an active chat exists after loading
      if (!state.activeChat) {
        const chatIds = Object.keys(state.chats)
        if (chatIds.length > 0) {
          // Select the most recently updated chat
          state.activeChatId = chatIds.sort(
            (a, b) =>
              (state.chats[b].updatedAt?.getTime() || 0) -
              (state.chats[a].updatedAt?.getTime() || 0)
          )[0]
        } else {
          // If loaded state had no chats, create a new one
          state.newChat()
        }
      }

      // Initialize chat instance for the active chat
      if (state.activeChatId) state.ensureChatInstance(state.activeChatId)
    },

    clearStorage: async () => {
      await clearStorage()
    },
  })

  return state
}

export type AiAssistantState = AiAssistantData & {
  resetAiAssistantPanel: () => void
  activeChat: ChatSession | undefined
  chatInstances: Record<string, ReturnType<typeof ref<Chat<MessageType>>>>
  pendingSpanIds: Record<string, string>
  messageSpanIds: Record<string, string>
  isInitialized: boolean
  setContext: (context: Partial<AiAssistantContext>) => void
  setInitialInput: (text: string) => void
  createChat: (options?: CreateChatOptions) => string
  newChat: (options?: NewChatOptions) => string
  createBranch: (sourceChatId: string, messageId: string) => string | undefined
  branchChat: (messageId: string) => string | undefined
  setSupportLifecycleStatus: (chatId: string, status: AiSupportStatus) => void
  ensureChatInstance: (id: string) => void
  selectChat: (id: string) => void
  deleteChat: (id: string) => void
  renameChat: (id: string, name: string) => void
  clearMessages: (chatId?: string) => void
  deleteMessagesAfter: (id: string, options?: { includeSelf?: boolean; chatId?: string }) => void
  updateMessage: (message: MessageType, chatId?: string) => void
  setSqlSnippets: (snippets: SqlSnippet[]) => void
  clearSqlSnippets: () => void
  loadPersistedState: (persistedState: StoredAiAssistantState) => void
  clearStorage: () => Promise<void>
}

export const AiAssistantStateContext = createContext<AiAssistantState>(createAiAssistantState())

export const AiAssistantStateContextProvider = ({ children }: PropsWithChildren) => {
  // Chats are stored per scope: a project's chats under its ref, an org's under `org:<slug>`
  const storageKey = getAssistantScopeStorageKey(useAssistantScope())
  // Initialize state. createAiAssistantState now just sets defaults.
  const [state] = useState(() => createAiAssistantState())
  const previousStorageKeyRef = useRef<string | undefined>(undefined)
  // Reads the scope the component has moved to. The save effect's cleanup runs for the scope it
  // is leaving, and needs the next one to tell a switch from sign-out or unmount.
  const getLatestStorageKey = useEffectEvent(() => storageKey)

  // Effect to load state from IndexedDB on mount or projectRef change
  useEffect(() => {
    let isMounted = true
    state.isInitialized = false

    // Leaving one scope for another drops the outgoing chats right away, not after the async
    // load below: otherwise they'd be saved under the new scope's key, and a reset once the load
    // finishes would delete a chat the user started in the meantime. Skipped on first mount,
    // where components have already queued input for this scope. `context` belongs to mounted
    // components rather than to stored history. The composer's pending input (an "Explain with
    // AI" prompt and its SQL attachment) is typically set by the action that caused the switch,
    // so it survives a switch between projects. Organization chats take no SQL attachments, so
    // nothing crosses into, out of or between them.
    const previousStorageKey = previousStorageKeyRef.current
    previousStorageKeyRef.current = storageKey
    if (previousStorageKey && storageKey && previousStorageKey !== storageKey) {
      const { context, initialInput, sqlSnippets, suggestions } = state
      const keepsComposer = !isOrgStorageKey(previousStorageKey) && !isOrgStorageKey(storageKey)
      state.resetAiAssistantPanel()
      state.context = { ...context }
      if (keepsComposer) {
        state.initialInput = initialInput
        state.sqlSnippets = sqlSnippets
        state.suggestions = suggestions
      }
    }

    async function loadAndInitializeState() {
      if (!storageKey || typeof window === 'undefined') {
        if (storageKey === undefined) {
          state.resetAiAssistantPanel()
        }
        return // Don't load if there's no scope or not in browser
      }

      let loadedState: StoredAiAssistantState | null = null

      // 1. Try loading from IndexedDB
      loadedState = await loadFromIndexedDB(storageKey)

      // 2. If not in IndexedDB, try migrating from localStorage
      if (!loadedState) {
        loadedState = await tryMigrateFromLocalStorage(storageKey)
      }

      if (!isMounted) return // Component unmounted during async operations

      // 3. If state was loaded or migrated, update the valtio state
      // A record with no chats is the same as no record: loading it would only create an empty
      // chat, which clears the composer before the merge below.
      if (loadedState && Object.keys(loadedState.chats).length > 0) {
        // Chats started while this scope's history was loading come first: loading replaces
        // `chats`, which would otherwise drop them while leaving their composer input behind.
        const chatsStartedDuringLoad = { ...state.chats }
        const activeChatIdDuringLoad = state.activeChatId
        state.loadPersistedState(loadedState)
        if (Object.keys(chatsStartedDuringLoad).length > 0) {
          state.chats = { ...state.chats, ...chatsStartedDuringLoad }
          if (activeChatIdDuringLoad && chatsStartedDuringLoad[activeChatIdDuringLoad]) {
            state.activeChatId = activeChatIdDuringLoad
          }
        }
      }

      // 4. Ensure an active chat exists and handle URL overrides
      ensureActiveChatOrInitialize(state)
      state.isInitialized = true
    }

    loadAndInitializeState()

    return () => {
      isMounted = false
    }
  }, [storageKey, state])

  // Effect to save state to IndexedDB on changes
  useEffect(() => {
    if (typeof window !== 'undefined' && storageKey) {
      // Create a debounced version of saveAiState
      const debouncedSaveAiState = debounce(saveAiState, 500)

      const unsubscribe = subscribe(state, () => {
        const snap = snapshot(state)

        // Prepare state for IndexedDB
        const stateToSave: StoredAiAssistantState = {
          projectRef: storageKey,
          activeChatId: snap.activeChatId,
          chats: snap.chats
            ? (Object.entries(snap.chats) as Array<[string, ChatSession]>).reduce(
                (acc, [chatId, chat]) => {
                  return {
                    ...acc,
                    [chatId]: {
                      ...chat,
                      messages: chat.messages?.slice(-20) || [],
                    },
                  }
                },
                {} as Record<string, ChatSession>
              )
            : {},
        }
        debouncedSaveAiState(stateToSave)
      })
      return () => {
        // Leaving for another scope writes the outgoing scope's last change under its own key,
        // since the load effect drops those chats from memory. Not while its history is still
        // loading, when the snapshot holds only chats started since and would replace the saved
        // ones. Leaving for no scope, or unmounting, cancels instead, so a write can't land after
        // sign-out clears storage. `isInitialized` still describes the outgoing scope here: the
        // next load effect hasn't run yet.
        const latestStorageKey = getLatestStorageKey()
        const isSwitchingScope = !!latestStorageKey && latestStorageKey !== storageKey
        if (isSwitchingScope && state.isInitialized) {
          debouncedSaveAiState.flush()
        } else {
          debouncedSaveAiState.cancel()
        }
        unsubscribe()
      }
    }
    return undefined
  }, [state, storageKey])

  return (
    <AiAssistantStateContext.Provider value={state}>{children}</AiAssistantStateContext.Provider>
  )
}

export const useAiAssistantStateSnapshot = (options?: Parameters<typeof useSnapshot>[1]) => {
  const state = useContext(AiAssistantStateContext)
  return useSnapshot(state, options)
}

export const useAiAssistantChatList = (): ChatSession[] => {
  const state = useContext(AiAssistantStateContext)
  const [, rerender] = useReducer((count) => count + 1, 0)
  // Subscribe to the parent, not `state.chats` — createChat, createBranch, deleteChat and
  // loadPersistedState all replace `state.chats` wholesale, which would leave a subscription
  // to the old object silently stale.
  useEffect(() => subscribe(state, rerender), [state])
  return Object.values(state.chats)
}

/**
 * Resolves once the assistant state has hydrated from storage. `loadPersistedState` replaces
 * `state.chats` wholesale, so anything that adds a chat has to wait for hydration or the new
 * chat is dropped the moment the persisted state lands.
 */
export const whenAiAssistantInitialized = (state: AiAssistantState): Promise<void> => {
  if (state.isInitialized) return Promise.resolve()

  return new Promise((resolve) => {
    const unsubscribe = subscribe(state, () => {
      if (!state.isInitialized) return
      unsubscribe()
      resolve()
    })
  })
}

export const useAiAssistantState = () => {
  const state = useContext(AiAssistantStateContext)
  return state
}
