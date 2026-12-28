---
name: studio-error-handling
description: Error display and troubleshooting pattern for Supabase Studio. Use when
  showing a failed API request or query error in the UI (AlertError, toast, inline
  message), adding troubleshooting steps for a new error type, or wiring up the AI
  assistant debug button from an error state.
---

# Studio Error Handling Pattern

Full architecture, SQLSTATE predicates, and mapping walkthrough: `apps/studio/components/interfaces/ErrorHandling/README.md`

## How it works

```
handleError() → throws tagged StudioError → React Query catches → ErrorMatcher / AlertError renders UI
```

- **Tagged errors**: `handleError` (`@/data/fetchers`) throws Effect `Data.TaggedError` instances (`_tag`, `fault: user | platform | third_party | studio`, `reason`, `classifiedBy: rule | default`, `retryable`, `service`, plus legacy `message`, `code`, `requestId`, …). Check with `isStudioError(e)` from `@/lib/errors/studio-errors`, never `instanceof`; `StudioError` is a union type only.
- **API vs non-API classifiers** (`data/error-classification.ts`): `classifyResponseError({ message, code })` is for HTTP API responses only (`ERROR_PATTERNS` win, else 5xx `PlatformError`, 4xx `UnclassifiedApiError`, no status `UnexpectedError` — never pass a made-up status). `classifyError(e)` handles everything else (tagged passes through, `AbortError` → `RequestAborted`, browser fetch failure → `NetworkUnreachable`, else `UnexpectedError`). Successful JSON `GET`s still empty after recovery reject from the fetch layer as `MalformedResponseError` (`normalizeEmptyBodyResponse`) without hitting `handleError` (`reportQueryError` still reports it).
- **SQL errors**: `executeSql` runs pg-meta errors through `classifySqlResponseError`: user/AI SQL becomes `UserSqlError` (never sent to Sentry); Studio SQL becomes `StudioSqlError` (redacted message, static `queryName` required; marked `fault: 'user'`, `reason: 'user_input'` when `isUserFaultSqlState` accepts the SQLSTATE via composable `isUserFaultForValues` (typed values: filters, row edits) or `isUserFaultForSql` (embedded SQL: policies, functions) in `data/error-classification.ts`).
- **Privacy & Sentry sampling**: the class decides privacy (`UserSqlError` never sent, `StudioSqlError` redacted), while `ERROR_ROUTING` (`lib/errors/error-routing.ts`) maps every tag + fault to `{ sentrySampleRate }` (`SAMPLE_NEVER` / `SAMPLE_USER_FAULT` / `SAMPLE_OTHER` / `SAMPLE_OWNED` / `SAMPLE_ALWAYS`, looked up via `getErrorRouting`). `reportStudioError` tags `sample_rate` (enforced in `beforeSend`) and sets `errorEventId`.
- **Reporting timing**: `QueryCache`/`MutationCache` `onError` (`reportQueryError`) reports once after the final retry using `sentryContext` and `alwaysCapture` remembered by `handleError`. Pass `reportImmediately: true` to `handleError` **only** for callers outside React Query.

## Key files

| File                                                                                  | Purpose                                                                                          |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `apps/studio/data/error-patterns.ts`                                                  | `ERROR_PATTERN_MAP` (`Map<ErrorConstructor, RegExp>`) — regex lives here, never in UI components |
| `apps/studio/lib/errors/studio-errors.ts`                                             | Tagged error classes, `StudioError` union type, `isStudioError`                                  |
| `apps/studio/data/error-classification.ts`                                            | `classifyResponseError`, `classifyError`, `classifySqlResponseError`, predicates                 |
| `apps/studio/lib/errors/error-routing.ts`                                             | `ERROR_ROUTING` table per tag and fault, `getErrorRouting`                                       |
| `apps/studio/components/interfaces/ErrorHandling/ErrorMatcher.tsx`                    | Looks up error class in `error-mappings.tsx` and renders troubleshooting UI                      |
| `apps/studio/components/interfaces/ErrorHandling/error-mappings.tsx`                  | `Map<ErrorConstructor, ErrorMapping>` (`{ id, Troubleshooting }`)                                |
| `apps/studio/components/interfaces/ErrorHandling/errorMappings/ConnectionTimeout.tsx` | Reference troubleshooting component (including AI Assistant debug button wiring)                 |
| `apps/studio/components/interfaces/ErrorHandling/TroubleshootingSections.tsx`         | Reusable accordion section components                                                            |
| `apps/studio/components/interfaces/ErrorHandling/TroubleshootingAccordion.tsx`        | Accordion wrapper with telemetry                                                                 |

## Which component

| Situation                                                                    | Use                                                                                                                      |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Query failed and page/section cannot render its data (default across Studio) | `AlertError` from `@/components/ui/AlertError`                                                                           |
| Error may be a classified class with troubleshooting steps (e.g. timeout)    | `ErrorMatcher` from `@/components/interfaces/ErrorHandling/ErrorMatcher` — pass `fallback` for unclassified errors       |
| Mutation failed                                                              | The mutation hook's default `onError` toast (`toast.error` from `sonner`) — don't render an alert (see `studio-queries`) |

### `AlertError` (default)

```tsx
if (isError) return <AlertError error={error} subject="Failed to retrieve invoices" />
```

- Phrase `subject` as `Failed to <verb> <thing>` and pass `projectRef` in project context to pre-fill the support link. `503` responses are reworded automatically.
- For `StudioError`s, `getErrorPresentation` (`AlertError.utils.ts`) applies tag/fault defaults (caller props win): displays `requestId`, `errorEventId` ("before sampling"), and **Copy details** (`formatErrorDetails` strips `formattedError`, `metadata`, `cause`, SQL, and SQL error messages). `fault: 'user'` hides support/IDs/copy; offline `NetworkUnreachable` shows a dedicated offline message.
- Use `additionalActions` for retry/navigation; use `hideContactSupport` only when support cannot help on a non-user fault. Prefer early return for primary data and inline `{isError && <AlertError … />}` for secondary panels.
- **System-fault assumption**: `AlertError`'s default copy for plain or non-user-fault errors (including unclassified 4xxs) tells users to refresh/contact support — don't use it blindly for mutation or client-side user-input errors; use the mutation's `onError` toast or actionable inline copy instead.
- **Never collapse errors into empty states**: check `isError` before rendering empty states, and distinguish unparseable/dropped records from genuinely empty responses.
- **Never turn empty results into errors**: zero items (no organizations, no projects) is an empty state with a next action (create, go back, cancel), not an `AlertError`, whose only exit is contacting support. Hooks that resolve data return an explicit empty variant, not an `Error`.
- **Multi-query views**: consolidate errors into a single `AlertError` rather than sprawling multiple banners, and hide dependent sub-sections whose prerequisite query failed.

### `ErrorMatcher` (classified errors)

Reach for `ErrorMatcher` when adding dedicated troubleshooting steps for a classified error class (not as a general replacement for `AlertError`). Pass the **full error object** from React Query, never `error.message`:

```tsx
{
  isError && (
    <ErrorMatcher title="Failed to load tables" error={error} supportFormParams={{ projectRef }} />
  )
}
```

## What NOT to do

- Do not pass `error.message` to `ErrorMatcher`, put regex in `error-mappings.tsx`, or use `Object.assign` to stamp `_tag` (add a tagged class + pattern in `data/error-patterns.ts`).
- Do not pass a raw support URL (use `supportFormParams={{ projectRef }}`), put page titles inside error mappings, or add callback props (`onDebugWithAI`, `onRestartProject`) to troubleshooting components (use hooks inside them).
- Do not assume caught `unknown` rejections are `Error` instances (external/WASM libraries can reject with non-Errors) — use `getErrorMessage` from `@/lib/get-error-message`.
- Handle an error's user-facing side effect (toast or inline alert) in a **single layer** — do not toast and also rethrow to a caller that surfaces errors (or leave an unhandled rejection).
