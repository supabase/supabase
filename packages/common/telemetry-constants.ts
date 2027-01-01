/**
 * Consolidated event definitions coming from the frontend, including studio, www, and docs.
 *
 * Note that events are not emitted for users that have opted out of telemetry.
 *
 * ## Naming conventions
 * Event naming, the approved verbs and property rules live in `.agents/skills/telemetry-standards/SKILL.md`.
 * That list is the authority: this file still holds older events with other verbs, so don't take a verb from an existing event.
 * Adding new verbs requires @growth-eng review to prevent data pollution.
 *
 * @module telemetry-frontend
 */
import type { components } from 'api-types'

export type TelemetryGroups = {
  project: string
  organization: string
}

/**
 * Category of a failed data-changing action, sent as `errorType` next to `result: 'error'`. A fixed
 * list so the event never carries an error message, which can quote the customer's data.
 */
export type MutationErrorType =
  | 'validation'
  | 'permission'
  | 'not_found'
  | 'rate_limited'
  | 'timeout'
  | 'network'
  | 'server'
  | 'unknown'

/**
 * The user actions tracked by `resource_action_completed`, in `resource_action` form. A mutation
 * hook opts in with `meta: { telemetry: '<name>' }`. Only add user-initiated actions that create,
 * edit or delete data: never a mutation that only reads data or runs in the background.
 */
export type MutationTelemetryName =
  | 'api_key_create'
  | 'api_key_delete'
  | 'project_update'
  | 'project_pause'
  | 'project_resume'
  | 'project_restart'
  | 'project_restart_services'
  | 'project_transfer'
  | 'replica_restart'

/**
 * Triggered once when the request of a mutation that opted in with `meta: { telemetry }` settles,
 * after any retries and before the mutation hook's own callbacks run. Fires on success and on error.
 *
 * @group Events
 * @source studio
 * @page any
 */
export interface ResourceActionCompletedEvent {
  action: 'resource_action_completed'
  properties: {
    /** The user action, in `resource_action` form */
    resourceAction: MutationTelemetryName
    /** Whether the request succeeded or failed */
    result: 'success' | 'error'
    /** Category of the error. Only on error. Never the error message. */
    errorType?: MutationErrorType
  }
  groups: TelemetryGroups
}

/**
 * Product area attached automatically to Studio telemetry events from the active route.
 */
export const TELEMETRY_FEATURE_AREAS = [
  'Table Editor',
  'SQL Editor',
  'Auth',
  'Storage',
  'Edge Functions',
  'Database',
  'Settings',
  'Billing',
  'other',
] as const

export type TelemetryFeatureArea = (typeof TELEMETRY_FEATURE_AREAS)[number]

/**
 * Resource kind targeted by a Studio telemetry event.
 */
export const TELEMETRY_RESOURCE_TYPES = [
  'table',
  'function',
  'bucket',
  'key',
  'policy',
  'user',
  'project',
  'other',
] as const

export type TelemetryResourceType = (typeof TELEMETRY_RESOURCE_TYPES)[number]

/**
 * Entry-point or surface origin of a Studio telemetry event.
 */
export const TELEMETRY_ENTRY_SOURCES = ['sidebar', 'cmd_k', 'link', 'assistant', 'other'] as const

export type TelemetryEntrySource = (typeof TELEMETRY_ENTRY_SOURCES)[number]

/**
 * Shared properties injected onto Studio telemetry events by the shared tracking helpers.
 * `feature_area` is derived from the route; `resource_type` and `entry_source` are inferred from
 * the action, properties, and route. `entry_source` is distinct from existing event-specific
 * `source` properties so every event carries the shared enum without collisions.
 *
 * Uses snake_case as an explicit exception to the camelCase event-property guideline to match the
 * cross-event analytics contract (FE-5263).
 */
export type TelemetrySharedProperties = {
  feature_area: TelemetryFeatureArea
  resource_type: TelemetryResourceType
  entry_source: TelemetryEntrySource
}

export const TABLE_EVENT_ACTIONS = {
  TableCreated: 'table_created',
  TableDataAdded: 'table_data_added',
  TableRLSEnabled: 'table_rls_enabled',
} as const satisfies {
  TableCreated: TableCreatedEvent['action']
  TableDataAdded: TableDataAddedEvent['action']
  TableRLSEnabled: TableRlsEnabledEvent['action']
}

export type TableEventAction = (typeof TABLE_EVENT_ACTIONS)[keyof typeof TABLE_EVENT_ACTIONS]

export const TABLE_EVENT_VALUES: TableEventAction[] = Object.values(TABLE_EVENT_ACTIONS)

/**
 * Triggered when a user signs up. When signing up with Email and Password, this is only triggered once user confirms their email.
 *
 * @group Events
 * @source studio
 * @page /sign-up
 */
export interface SignUpEvent {
  action: 'sign_up'
  properties: {
    category: 'conversion'
    /**
     * The provider the account was created with, in the sign_in event's method vocabulary, e.g.
     * email, github, chatgpt. SSO providers are reported as sso, and unknown when the session
     * carries no provider.
     */
    method: string
  }
}

/**
 * Triggered when a user submits the email and password sign-up form, including submits that
 * fail client-side validation, before the sign-up request resolves. OAuth and custom-provider
 * clicks on the sign-up page send sign_in_submitted instead.
 * Pre-auth, so distinct_id is the anonymous cookie: not a person-level join key.
 *
 * @group Events
 * @source studio
 * @page /sign-up
 */
export interface SignUpSubmittedEvent {
  action: 'sign_up_submitted'
  properties: {
    category: 'account'
    method: 'email'
  }
}

/**
 * Triggered when the invisible hCaptcha on the email sign-up form opens a challenge window.
 * Visitors who pass without a puzzle never send it. Abandonment is an opened event with no
 * completed, failed or closed event after it in the same session.
 *
 * @group Events
 * @source studio
 * @page /sign-up
 */
export interface SignUpCaptchaOpenedEvent {
  action: 'sign_up_captcha_opened'
}

/**
 * Triggered when the sign-up hCaptcha returns a token, before the sign-up request is sent.
 * The server can still reject the token, which sends sign_up_captcha_failed with stage server.
 *
 * @group Events
 * @source studio
 * @page /sign-up
 */
export interface SignUpCaptchaCompletedEvent {
  action: 'sign_up_captcha_completed'
  properties: {
    /** Whether a challenge window opened during this run, false when the visitor passed without one */
    challengeShown: boolean
  }
}

/**
 * Triggered when the sign-up hCaptcha fails on the client, or the sign-up request is rejected
 * because of the captcha.
 *
 * @group Events
 * @source studio
 * @page /sign-up
 */
export interface SignUpCaptchaFailedEvent {
  action: 'sign_up_captcha_failed'
  properties: {
    /** client: hCaptcha rejected the challenge. server: the sign-up API rejected the token */
    stage: 'client' | 'server'
    /** The hCaptcha error code for client failures, captcha_failed for server failures */
    reason:
      | 'challenge-expired'
      | 'challenge-error'
      | 'network-error'
      | 'rate-limited'
      | 'invalid-data'
      | 'internal-error'
      | 'captcha_failed'
      | 'unknown'
  }
}

/**
 * Triggered when the visitor closes the sign-up hCaptcha challenge window without solving it.
 *
 * @group Events
 * @source studio
 * @page /sign-up
 */
export interface SignUpCaptchaClosedEvent {
  action: 'sign_up_captcha_closed'
}

/**
 * Triggered when a user signs in with an OAuth provider, Email and Password, or SSO.
 *
 * Some unintuitive behavior:
 *   - If signing up with GitHub the SignInEvent gets triggered first before the SignUpEvent.
 *   - distinct_id often resolves to the anonymous cookie (races identify); not a person-level join key.
 *
 * @group Events
 * @source studio
 * @page /sign-in, /sign-in-mfa
 */
export interface SignInEvent {
  action: 'sign_in'
  properties: {
    category: 'account'
    /**
     * The method used to sign in, e.g. email, github, sso
     */
    method: string
  }
}

/**
 * Triggered when a user initiates a sign-in (form submit including client-side validation
 * failures, OAuth or custom-provider click, partner token exchange), before auth resolves.
 * Pre-auth, so distinct_id is the anonymous cookie: not a person-level join key.
 *
 * @group Events
 * @source studio
 * @page /sign-in, /sign-up, /sign-in-sso, /sign-in-partner
 */
export interface SignInSubmittedEvent {
  action: 'sign_in_submitted'
  properties: {
    category: 'account'
    /**
     * Matches the sign_in event's method vocabulary, e.g. email (password path), github, sso
     */
    method: string
  }
}

/**
 * User copied a connection string, code snippet or setup command from the Connect UI.
 *
 * @group Events
 * @source studio
 */
export interface ConnectionStringCopiedEvent {
  action: 'connection_string_copied'
  properties: {
    /**
     * Method selected by user, e.g. URI, PSQL, SQLAlchemy, MCP URL, Framework snippet, Command Line, Install command, JSON, etc.
     * In the Connection String tab also File snippet and Connection parameters. In the Server tab the item copied:
     * Install command, Skills install command, Environment variables, Project URL, Publishable key, Secret key or JWKS URL.
     * Never the copied value.
     * Required for Connection String, App Frameworks, Mobile Frameworks and Server tabs
     */
    connectionType?: string
    /**
     * Language of the code block if selected, e.g. bash, go, http, typescript
     * Required for Connection String, App Frameworks, and Mobile Frameworks tabs
     */
    lang?: string
    /**
     * Connection Method, e.g. direct, transaction_pooler, session_pooler
     * Only used for Connection String tab
     */
    connectionMethod?: 'direct' | 'transaction_pooler' | 'session_pooler'
    /**
     * Tab from which the connection string was copied
     */
    connectionTab:
      | 'Connection String'
      | 'App Frameworks'
      | 'Mobile Frameworks'
      | 'ORMs'
      | 'MCP'
      | 'Server'
    /**
     * Selected framework, tool, or client (e.g., 'Next.js', 'Prisma', 'Cursor')
     */
    selectedItem?: string
    /**
     * Source of the event, either 'studio' or 'docs'
     */
    source?: 'studio' | 'docs'
  }
  groups: TelemetryGroups
}

/**
 * User clicked the MCP install button (one-click installation for Cursor or VS Code).
 *
 * @group Events
 * @source studio, docs
 */
export interface McpInstallButtonClickedEvent {
  action: 'mcp_install_button_clicked'
  properties: {
    /**
     * The MCP client that was selected (e.g., 'Cursor', 'VS Code')
     */
    client: string
    /**
     * Source of the event, either 'studio' or 'docs'
     */
    source?: 'studio' | 'docs'
  }
  groups: TelemetryGroups
}

/**
 * Cron job created.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/cron/jobs?new=true
 */
export interface CronJobCreatedEvent {
  action: 'cron_job_created'
  properties: {
    /**
     * What the cron job executes, e.g. sql_function or sql_snippet
     */
    type: 'sql_function' | 'sql_snippet' | 'edge_function' | 'http_request'
    /**
     * Schedule of the cron job in the format of * * * * *
     */
    schedule: string
  }
  groups: TelemetryGroups
}

/**
 * Cron job updated.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/cron/jobs?new=true
 */
export interface CronJobUpdatedEvent {
  action: 'cron_job_updated'
  properties: {
    /**
     * What the cron job executes, e.g. sql_function or sql_snippet
     */
    type: 'sql_function' | 'sql_snippet' | 'edge_function' | 'http_request'
    /**
     * Schedule of the cron job in the format of * * * * *
     */
    schedule: string
  }
  groups: TelemetryGroups
}

/**
 * Cron job removed. Previously: cron_job_deleted
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/cron/jobs
 */
export interface CronJobRemovedEvent {
  action: 'cron_job_removed'
  properties: {
    /** Cron job classification, parsed from the job's command at deletion time. */
    type: 'sql_function' | 'sql_snippet' | 'edge_function' | 'http_request'
  }
  groups: TelemetryGroups
}

/**
 * Create job button clicked that opens the dialog.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/cron/jobs
 */
export interface CronJobCreateClickedEvent {
  action: 'cron_job_create_clicked'
  groups: TelemetryGroups
}

/**
 * Edit cron job button (hidden in the dropdown) clicked that opens the dialog.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/cron/jobs
 */
export interface CronJobUpdateClickedEvent {
  action: 'cron_job_update_clicked'
  groups: TelemetryGroups
}

/**
 * Delete cron job button (hidden in the dropdown) clicked that opens the deletion confirmation modal.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/cron/jobs
 */
export interface CronJobDeleteClickedEvent {
  action: 'cron_job_delete_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the history button to see previous runs of the cron job
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/cron/jobs
 */
export interface CronJobHistoryClickedEvent {
  action: 'cron_job_history_clicked'
  groups: TelemetryGroups
}

/**
 * Fired when the user clicks the header 'Enable cleanup' button to open the
 * confirmation dialog.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/cron/jobs
 */
export interface CronJobCleanupDialogOpenedEvent {
  action: 'cron_job_cleanup_dialog_opened'
  groups: TelemetryGroups
}

/**
 * Fired when the user confirms the cleanup dialog, initiating the request to
 * schedule the daily cleanup job (deletes old rows from cron.job_run_details).
 * Emitted on confirm, before the scheduling request resolves, so it does not
 * indicate the job was scheduled successfully.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/cron/jobs
 */
export interface CronJobCleanupEnableButtonClickedEvent {
  action: 'cron_job_cleanup_enable_button_clicked'
  properties: {
    /** Retention period chosen for the cleanup job, e.g. 7 days. */
    retentionInterval?: string
  }
  groups: TelemetryGroups
}

/**
 * A feature preview was enabled by the user through the FeaturePreviewModal.
 *
 * The FeaturePreviewModal can be opened clicking at the profile icon at the bottom left corner of the project sidebar.
 *
 * @group Events
 * @source studio
 */
export interface FeaturePreviewEnabledEvent {
  action: 'feature_preview_enabled'
  properties: {
    /**
     * Feature key of the preview that was enabled. e.g. supabase-ui-api-side-panel
     */
    feature: string
  }
  groups: TelemetryGroups
}

/**
 * A feature preview was disabled by the user through the FeaturePreviewModal.
 *
 * The FeaturePreviewModal can be opened clicking at the profile icon at the bottom left corner of the project sidebar.
 *
 * @group Events
 * @source studio
 */
export interface FeaturePreviewDisabledEvent {
  action: 'feature_preview_disabled'
  properties: {
    /**
     * Feature key of the preview that was disabled. e.g. supabase-ui-api-side-panel
     */
    feature: string
  }
  groups: TelemetryGroups
}

/**
 * The user picked a timezone in the dashboard timezone picker (in the user
 * avatar dropdown). Setting an explicit IANA value or returning to the auto
 * detected default both fire this event.
 *
 * @group Events
 * @source studio
 */
export interface TimezonePickerClickedEvent {
  action: 'timezone_picker_clicked'
  properties: {
    /** IANA name resolved before the change. */
    previousTimezone: string
    /** IANA name resolved after the change. */
    nextTimezone: string
    /** True when the user opted back into the browser-detected default. */
    isAutoDetected: boolean
    /** Where the picker was rendered. */
    source: 'user_dropdown' | 'account_preferences'
  }
  groups: TelemetryGroups
}
/**
 * Top-of-funnel event for the dataApiRevokeOnCreateDefault rollout. Fires once per
 * mount after the flag resolves so cohort attribution is clean — pair with
 * project_creation_simple_version_submitted to measure the flag's impact on
 * project creation completion rate.
 *
 * @group Events
 * @source studio
 * @page new/{slug} and /integrations/vercel/{slug}/deploy-button/new-project
 */
export interface ProjectCreationDefaultPrivilegesExposedEvent {
  action: 'project_creation_default_privileges_exposed'
  properties: {
    /** Where the checkbox was shown. */
    surface: 'main' | 'vercel'
    /**
     * Current state of the "Automatically expose new tables" checkbox
     * (`dataApiDefaultPrivileges` form field) at exposure time. This is the
     * field the experiment actually controls.
     * true = default privileges granted (legacy behaviour)
     * false = revoke SQL runs on create (new behaviour, treatment default)
     */
    dataApiDefaultPrivileges: boolean
    /**
     * Raw value of the dataApiRevokeOnCreateDefault PostHog flag at exposure time.
     * Accepts boolean (current rollout shape) or string (post-multivariate-migration
     * variant name, e.g. 'test' / 'control'). See GROWTH-877 for the migration plan.
     * true | 'test' = revoke cohort (checkbox defaulted to unchecked)
     * false = outside the rollout (checkbox defaulted to checked)
     * 'control' = in-experiment control arm (checkbox defaulted to checked)
     */
    dataApiRevokeOnCreateDefaultEnabled: boolean | string
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Project creation form was submitted and the project was created. Fires from both
 * the main project creation wizard and the Vercel deploy-button flow — disambiguate
 * by the `surface` property.
 *
 * @group Events
 * @source studio
 * @page new/{slug} and /integrations/vercel/{slug}/deploy-button/new-project
 */
export interface ProjectCreationSimpleVersionSubmittedEvent {
  action: 'project_creation_simple_version_submitted'
  properties: {
    /**
     * Which surface produced the submission. Omitted on events emitted before this
     * property was introduced; treat absent as 'main' for backfill.
     */
    surface?: 'main' | 'vercel'
    /**
     * The instance size selected in the project creation form.
     */
    instanceSize?: string
    /**
     * Whether the automatic RLS event trigger option was enabled
     */
    enableRlsEventTrigger?: boolean
    /**
     * Experiment variant: 'control' (checkbox not shown) or 'test' (checkbox shown)
     */
    rlsOptionVariant?: 'control' | 'test'
    /**
     * Whether Data API is enabled.
     * true = "Data API + Connection String" (default)
     * false = "Only Connection String"
     */
    dataApiEnabled?: boolean
    /**
     * Data API schema configuration. Only relevant when dataApiEnabled is true.
     * true = "Use dedicated API schema for Data API"
     * false = "Use public schema for Data API" (default)
     */
    useApiSchema?: boolean
    /**
     * Postgres engine type selection.
     * true = "Postgres with OrioleDB" (beta)
     * false = "Postgres" (default)
     */
    useOrioleDb?: boolean
    /**
     * Raw checkbox state for "Automatically expose new tables and functions" at submission.
     * true = default privileges are granted on new entities (current behaviour)
     * false = revoke SQL ran; user must manually grant access per entity
     */
    dataApiDefaultPrivilegesGranted?: boolean
    /**
     * Raw value of the dataApiRevokeOnCreateDefault PostHog flag at submission time.
     * Controls only the default checkbox state of "Automatically expose new tables and functions"
     * at project creation. Tracking it lets us correlate flag cohort with user choice.
     * Accepts boolean (current rollout shape) or string (post-multivariate-migration
     * variant name, e.g. 'test' / 'control'). See GROWTH-877 for the migration plan.
     * true | 'test' = user is in the treatment arm (checkbox defaulted to unchecked)
     * false = user is outside the rollout (checkbox defaulted to checked)
     * 'control' = in-experiment control arm (checkbox defaulted to checked)
     * omitted = PostHog flags had not loaded at the time of project creation
     */
    dataApiRevokeOnCreateDefaultEnabled?: boolean | string
    /**
     * freeTierGeneralRegionExperiment variant at submission time. Omitted when the org isn't
     * in the experiment (paid plan, smart regions disabled for the selected cloud provider,
     * or not enrolled via the freeTierGeneralRegionEnrollment ConfigCat flag).
     */
    freeTierGeneralRegionExperiment?: 'control' | 'test'
    /**
     * Which kind of region was submitted. 'auto' = the Auto (best available) region option.
     * 'general' = a smart region group (e.g. Americas). 'specific' = an exact region (e.g.
     * us-east-1). An untouched field reports whichever default it holds. Only set when smart
     * regions are enabled for the selected cloud provider.
     */
    regionSelectionType?: 'general' | 'auto' | 'specific'
    /**
     * The exact region code the project was provisioned in (e.g. sa-east-1), as returned by
     * the create-project API. This is the resolved region — for a smart group selection (e.g.
     * Americas) it's the specific region the backend picked, not the group name.
     */
    regionCode?: string
  }
  groups: TelemetryGroups
}

/**
 * User clicked to connect GitHub during project creation.
 *
 * @group Events
 * @source studio
 * @page new/{slug}
 */
export interface ProjectCreationGithubConnectClickedEvent {
  action: 'project_creation_github_connect_clicked'
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Existing project creation form confirm modal was triggered and opened.
 *
 * @group Events
 * @source studio
 * @page new/{slug}
 */
export interface ProjectCreationSimpleVersionConfirmModalOpenedEvent {
  action: 'project_creation_simple_version_confirm_modal_opened'
  /**
   * the instance size selected in the project creation form
   */
  properties: {
    instanceSize?: string
  }
  groups: Omit<TelemetryGroups, 'project'>
}

type OnboardingSurveySurface = 'org_form' | 'follow_up'

/**
 * User clicked Answer on the onboarding survey follow-up card.
 *
 * @group Events
 * @source studio
 */
export interface OnboardingSurveyAnswerButtonClickedEvent {
  action: 'onboarding_survey_answer_button_clicked'
  properties: { surface: 'follow_up' }
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked Submit. Fires before the backend mutation; pair with
 * OnboardingSurveySubmitFailedEvent for failure rate. The platform's own
 * `onboarding_survey_submitted` event tracks actual completions.
 *
 * @group Events
 * @source studio
 */
export interface OnboardingSurveySubmitButtonClickedEvent {
  action: 'onboarding_survey_submit_button_clicked'
  properties: {
    surface: OnboardingSurveySurface
    hasKind: boolean
    hasBuilding: boolean
    hasCanCode: boolean
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User dismissed the onboarding survey.
 *
 * @group Events
 * @source studio
 */
export interface OnboardingSurveyDismissedEvent {
  action: 'onboarding_survey_dismissed'
  properties: {
    surface: OnboardingSurveySurface
    reason: 'org_form_blank' | 'follow_up_skip' | 'follow_up_closed' | 'follow_up_expired'
  }
  groups: Partial<TelemetryGroups>
}

/**
 * Onboarding survey submit failed.
 *
 * @group Events
 * @source studio
 */
export interface OnboardingSurveySubmitFailedEvent {
  action: 'onboarding_survey_submit_failed'
  properties: {
    surface: OnboardingSurveySurface
    hasKind: boolean
    hasBuilding: boolean
    hasCanCode: boolean
  }
  groups: Partial<TelemetryGroups>
}

/**
 * Project creation form was rendered and shown to the user. Passive impression that
 * anchors the project-creation funnel (exposed -> completed). Fires once per form view,
 * after the org and create-project permission have resolved, so it tracks the form
 * actually being visible rather than the route loading. Disambiguate by `surface`.
 * Completion is measured by `project_creation_simple_version_submitted` (which fires
 * client-side on the create success callback).
 *
 * @group Events
 * @source studio
 * @page new/{slug}
 */
export interface ProjectCreationFormExposedEvent {
  action: 'project_creation_form_exposed'
  properties: {
    /**
     * Which surface rendered the form. 'main' is the standard project creation wizard.
     */
    surface?: 'main' | 'vercel'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Org was targeted for the freeTierGeneralRegionExperiment: a free-plan org with smart
 * regions enabled for the selected cloud provider, enrolled (control or test arm) via the
 * freeTierGeneralRegionEnrollment ConfigCat flag.
 *
 * @group Events
 * @source studio
 * @page new/{slug} and /integrations/vercel/{slug}/deploy-button/new-project
 */
export interface FreeTierGeneralRegionExperimentExposedEvent {
  action: 'free_tier_general_region_experiment_exposed'
  properties: {
    /** The experiment variant the user is enrolled in */
    variant: 'control' | 'test'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User enrolled in the freeProjectLimitWarning experiment saw the warning that blocks project
 * creation when members of a Free Plan organization have reached their free project limit.
 *
 * @group Events
 * @source studio
 * @page new/{slug} and /integrations/vercel/{slug}/deploy-button/new-project
 */
export interface FreeProjectLimitWarningExperimentExposedEvent {
  action: 'free_project_limit_warning_experiment_exposed'
  properties: {
    /** The experiment variant the user is enrolled in */
    variant: 'control' | 'previous' | 'upgrade_first' | 'equal_choices'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User clicked the "Upgrade to Pro" link in the region selector's footer.
 *
 * @group Events
 * @source studio
 * @page new/{slug} and /integrations/vercel/{slug}/deploy-button/new-project
 */
export interface FreeTierGeneralRegionUpgradeClickedEvent {
  action: 'free_tier_general_region_upgrade_clicked'
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User clicked the "specific region" docs link in the region selector's footer.
 *
 * @group Events
 * @source studio
 * @page new/{slug} and /integrations/vercel/{slug}/deploy-button/new-project
 */
export interface FreeTierGeneralRegionDocsLinkClickedEvent {
  action: 'free_tier_general_region_docs_link_clicked'
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User clicked a link to the Supabase docs rendered by the shared DocsButton or InlineLink component.
 *
 * @group Events
 * @source studio
 * @page any page that renders a DocsButton, or an InlineLink with a docs href; the page is identified by the pathname sent with every event
 */
export interface StudioDocsLinkClickedEvent {
  action: 'studio_docs_link_clicked'
  properties: {
    /** Docs path the link opens, relative to the docs root, with any #anchor kept, e.g. `/guides/auth#redirect-urls`. The query string is removed, except the `lint` param that identifies an advisor lint doc, e.g. `/guides/observability/advisors?lint=0001_unindexed_foreign_keys`. */
    docsPath: string
  }
  // Rendered on project, organization, and account pages, so either group can be missing
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the "Need a specific region?" link to reveal the specific regions
 * list in the project creation region selector.
 *
 * @group Events
 * @source studio
 * @page new/{slug}
 */
export interface ProjectCreationSpecificRegionLinkClickedEvent {
  action: 'project_creation_specific_region_link_clicked'
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * New-organization form was rendered and shown to the user. Passive impression that
 * anchors the organization-creation funnel (exposed -> completed). Fires once per form
 * view, after the user's profile has resolved (i.e. an authenticated session), so it
 * does not count pre-auth redirects. No organization group: the org does not exist yet
 * at this point in the flow.
 *
 * @group Events
 * @source studio
 * @page new
 */
export interface OrganizationCreationFormExposedEvent {
  action: 'organization_creation_form_exposed'
}

/**
 * Organization was created and the new org slug is available client-side. Fires from the
 * create success callback (both the free path and the paid path that confirms a pending
 * payment intent), so org-creation completion is measurable from frontend events without
 * relying on the backend `organization_created` event (which fires across all surfaces).
 * Closes the organization-creation funnel (exposed -> completed).
 *
 * @group Events
 * @source studio
 * @page new
 */
export interface OrganizationCreationCompletedEvent {
  action: 'organization_creation_completed'
  properties: {
    /**
     * Billing tier provisioned at creation. tier_payg is uncapped PRO.
     */
    tier: 'tier_free' | 'tier_pro' | 'tier_payg' | 'tier_team'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User toggled Data API access on a table via the switch in the table editor side panel.
 * Only fires for new tables — editing existing tables links out to the settings page instead.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/editor
 */
export interface TableApiAccessToggleClickedEvent {
  action: 'table_api_access_toggle_clicked'
  properties: {
    /**
     * The resulting state of the toggle after the click.
     */
    newState: 'enabled' | 'disabled'
    /**
     * The schema containing the table being created.
     */
    schemaName: string
  }
  groups: TelemetryGroups
}

/**
 * User clicked either "Listening to channel" or "Start listening" button after selecting a channel.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/realtime/inspector
 */
export interface RealtimeInspectorListenChannelClickedEvent {
  action: 'realtime_inspector_listen_channel_clicked'
  groups: TelemetryGroups
}

/**
 * A broadcast message was sent from the SendMessageModal.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/realtime/inspector
 */
export interface RealtimeInspectorBroadcastSubmittedEvent {
  action: 'realtime_inspector_broadcast_submitted'
  groups: TelemetryGroups
}

/**
 * User clicked a message in the RealtimeInspector, which opens a sidebar that shows the messsage details including metadata.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/realtime/inspector
 */
export interface RealtimeInspectorMessageClickedEvent {
  action: 'realtime_inspector_message_clicked'
  groups: TelemetryGroups
}

/**
 * A message was copied from the RealtimeInspector.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/realtime/inspector
 */
export interface RealtimeInspectorCopyMessageClickedEvent {
  action: 'realtime_inspector_copy_message_clicked'
  groups: TelemetryGroups
}

/**
 * Filters were applied in the RealtimeInspector.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/realtime/inspector
 */
export interface RealtimeInspectorFiltersAppliedEvent {
  action: 'realtime_inspector_filters_applied'
  groups: TelemetryGroups
}

/**
 * Database role was updated in the RealtimeInspector.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/realtime/inspector
 */
export interface RealtimeInspectorDatabaseRoleUpdatedEvent {
  action: 'realtime_inspector_database_role_updated'
  groups: TelemetryGroups
}

/**
 * User clicked to toggle realtime on a table.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/editor
 */
export interface RealtimeToggleTableClickedEvent {
  action: 'realtime_toggle_table_clicked'
  properties: {
    /**
     * The state of the toggle.
     */
    newState: 'enabled' | 'disabled'
    /**
     * Where the toggle was clicked from
     */
    origin: 'tableSidePanel' | 'tableGridHeader'
  }
  groups: TelemetryGroups
}

/**
 * Realtime was enabled on a table.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/editor
 */
export interface TableRealtimeEnabledEvent {
  action: 'table_realtime_enabled'
  properties: {
    /**
     * The method used to enable realtime
     */
    method: 'ui' | 'sql_editor' | 'api'
    /**
     * Schema name
     */
    schema_name: string
    /**
     * Table name
     */
    table_name: string
  }
  groups: TelemetryGroups
}

/**
 * Realtime was disabled on a table.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/editor
 */
export interface TableRealtimeDisabledEvent {
  action: 'table_realtime_disabled'
  properties: {
    /**
     * The method used to disable realtime
     */
    method: 'ui' | 'sql_editor' | 'api'
    /**
     * Schema name
     */
    schema_name: string
    /**
     * Table name
     */
    table_name: string
  }
  groups: TelemetryGroups
}

/**
 * User clicked the quickstart card in the SQL editor.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql
 */
export interface SqlEditorQuickstartClickedEvent {
  action: 'sql_editor_quickstart_clicked'
  properties: {
    /**
     * The title of the quickstart card clicked.
     */
    quickstartName: string
  }
  groups: TelemetryGroups
}

/**
 * User clicked the template card in the SQL editor.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql
 */
export interface SqlEditorTemplateClickedEvent {
  action: 'sql_editor_template_clicked'
  properties: {
    /**
     * The name of the template card clicked.
     */
    templateName: string
  }
  groups: TelemetryGroups
}

/**
 * User chose an option in the "+" (create new) menu of the SQL editor sidebar.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/sql
 * @page /project/{ref}/sql/{id}
 */
export interface SqlEditorNewItemClickedEvent {
  action: 'sql_editor_new_item_clicked'
  properties: {
    /** Which item the user chose to create */
    itemType: 'snippet' | 'logs_query' | 'folder'
  }
  groups: TelemetryGroups
}

/**
 * User started a search in the SQL editor sidebar snippet search. Fires once per search
 * session, on the first keystroke into an empty search input. Clearing the input ends the
 * session. The search text is not sent.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/sql
 * @page /project/{ref}/sql/{id}
 */
export interface SqlEditorSnippetSearchSubmittedEvent {
  action: 'sql_editor_snippet_search_submitted'
  groups: TelemetryGroups
}

/**
 * User changed the sort order of the SQL editor sidebar snippet list.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/sql
 * @page /project/{ref}/sql/{id}
 */
export interface SqlEditorSnippetSortUpdatedEvent {
  action: 'sql_editor_snippet_sort_updated'
  properties: {
    /** The sort order the user chose: alphabetical (name) or created at (inserted_at) */
    sortBy: 'name' | 'inserted_at'
  }
  groups: TelemetryGroups
}

/**
 * User chose an action in the context menu of a snippet or a folder in the SQL editor sidebar.
 * Actions that open a modal (rename, move, share, unshare, export, delete) fire when the menu
 * item is chosen, not when the modal is confirmed.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/sql
 * @page /project/{ref}/sql/{id}
 */
export interface SqlEditorSnippetActionClickedEvent {
  action: 'sql_editor_snippet_action_clicked'
  properties: {
    /** Which context menu action the user chose */
    action:
      | 'rename'
      | 'move'
      | 'share'
      | 'unshare'
      | 'duplicate'
      | 'favorite'
      | 'unfavorite'
      | 'export'
      | 'delete'
      | 'open_new_tab'
      | 'folder_create_snippet'
      | 'folder_rename'
      | 'folder_delete'
    /** Whether the action applies to several selected snippets at once */
    isBulk: boolean
  }
  groups: TelemetryGroups
}

/**
 * User confirmed sharing a snippet with the project team in the share snippet modal.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/sql
 * @page /project/{ref}/sql/{id}
 */
export interface SqlEditorSnippetShareSubmittedEvent {
  action: 'sql_editor_snippet_share_submitted'
  groups: TelemetryGroups
}

/**
 * One or more snippets were moved to a folder from the move snippet modal. Fires after the
 * move succeeds.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/sql
 * @page /project/{ref}/sql/{id}
 */
export interface SqlEditorSnippetFolderUpdatedEvent {
  action: 'sql_editor_snippet_folder_updated'
  properties: {
    /** Number of snippets moved */
    snippetCount: number
    /** Whether the snippets were moved into a folder created in the same step */
    toNewFolder: boolean
  }
  groups: TelemetryGroups
}

/**
 * User closed one or more editor tabs in the SQL, Table or Explorer editor tab bar. Fires when
 * the tabs close, after any unsaved changes confirmation.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/sql
 * @page /project/{ref}/editor
 * @page /project/{ref}/explorer
 */
export interface EditorTabClosedEvent {
  action: 'editor_tab_closed'
  properties: {
    /** Which close option the user chose: the tab itself, other tabs, tabs to the right, or all tabs */
    closeType: 'single' | 'others' | 'right' | 'all'
    /** Which editor the tab bar belongs to */
    editor: 'sql' | 'table' | 'explorer'
  }
  groups: TelemetryGroups
}

/**
 * User clicked the "Disable" button next to the autosave status text in the
 * SQL Editor, to open the feature preview modal for manual snippet saving.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorAutosaveDisableClickedEvent {
  action: 'sql_editor_autosave_disable_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the "Result download CSV" button in the SQL editor.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql
 */
export interface SqlEditorResultDownloadCsvClickedEvent {
  action: 'sql_editor_result_download_csv_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the "Result copy Markdown" button in the SQL editor.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql
 */
export interface SqlEditorResultCopyMarkdownClickedEvent {
  action: 'sql_editor_result_copy_markdown_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the "Result copy JSON" button in the SQL editor
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql
 */
export interface SqlEditorResultCopyJsonClickedEvent {
  action: 'sql_editor_result_copy_json_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the "Result copy CSV" button in the SQL editor
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql
 */
export interface SqlEditorResultCopyCsvClickedEvent {
  action: 'sql_editor_result_copy_csv_clicked'
  groups: TelemetryGroups
}

/**
 * User submitted a prompt to the assistant sidebar.
 *
 * @group Events
 * @source studio
 */
export interface AssistantPromptSubmittedEvent {
  action: 'assistant_prompt_submitted'
  properties: {
    /** UUID of the chat session in which the prompt was submitted */
    chatId?: string
  }
  groups: TelemetryGroups
}

/**
 * User submitted a debug request to the assistant sidebar or prompt submitted has Help me to debug.
 *
 * @group Events
 * @source studio
 */
export interface AssistantDebugSubmittedEvent {
  action: 'assistant_debug_submitted'
  properties: {
    /** UUID of the chat session in which the debug request was submitted */
    chatId?: string
  }
  groups: TelemetryGroups
}

/**
 * User clicked the run query button in the suggestion provided in the assistant sidebar.
 *
 * @group Events
 * @source studio
 */
export interface AssistantSuggestionRunQueryClickedEvent {
  action: 'assistant_suggestion_run_query_clicked'
  properties: {
    /**
     * The type of suggestion that was run by the user. Mutate or Select query types only.
     */
    queryType: string
    /**
     * For mutation queries only: the DDL subtype detected from the SQL.
     * 'functions' for CREATE FUNCTION / CREATE OR REPLACE FUNCTION,
     * 'rls-policies' for CREATE POLICY / ALTER POLICY,
     * 'unknown' for any other mutation. Omitted for non-mutation queries.
     */
    mutationType?: 'functions' | 'rls-policies' | 'unknown'
  }
  groups: TelemetryGroups
}

/**
 * User accepted or rejected changes in sql ai diff handler.
 * They can accept change by clicking accept button or typing shortcut (CMD+Enter) or reject by clicking reject button or typing shortcut (Esc).
 * Handler only appears after clicking any dropdown option in Edit in Sql Editor in suggestion provided by the assistant.
 * The dropdown options only appear in any page with 'sql' in url.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql
 */
export interface AssistantSqlDiffHandlerEvaluatedEvent {
  action: 'assistant_sql_diff_handler_evaluated'
  properties: {
    /**
     * Whether the user accepted or rejected the changes.
     */
    handlerAccepted: boolean
  }
  groups: TelemetryGroups
}

/**
 * User clicked Edit in SQL Editor button in the assistant sidebar when user is in any page that does not have 'sql' in url or is in a new snippet.
 *
 * @group Events
 * @source studio
 */
export interface AssistantEditInSqlEditorClickedEvent {
  action: 'assistant_edit_in_sql_editor_clicked'
  properties: {
    /**
     * Whether the user is in the SQL editor page or in a new snippet.
     */
    isInSQLEditor: boolean
    isInNewSnippet: boolean
  }
  groups: TelemetryGroups
}

/**
 * User took a chat-level action in the AI Assistant side panel: from the header buttons and its
 * "More options" menu, from the chat history popover, or with the matching keyboard shortcut.
 * `rename` fires only when a chat gets a new name. `new_chat` also fires from the "New chat"
 * button shown when a chat exceeds its context.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/*
 */
export interface AssistantChatActionClickedEvent {
  action: 'assistant_chat_action_clicked'
  properties: {
    /** The chat action the user took. */
    action:
      | 'new_chat'
      | 'rename'
      | 'copy_chat_id'
      | 'maximize'
      | 'minimize'
      | 'open_in_explorer'
      | 'permission_settings'
      | 'history_opened'
      | 'history_selected'
      | 'delete'
  }
  groups: TelemetryGroups
}

/**
 * User clicked a suggestion card on the empty state of an AI Assistant chat, which puts the
 * suggested prompt in the chat input.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/*
 */
export interface AssistantSuggestionClickedEvent {
  action: 'assistant_suggestion_clicked'
  properties: {
    /**
     * Which set of cards the suggestion came from: the default templates, the templates shown
     * when SQL snippets are attached, or suggestions that a Studio page passed in when it opened
     * the chat.
     */
    suggestionSource: 'default' | 'sql_snippet' | 'contextual'
    /** Title of the built-in template. Omitted for contextual suggestions. */
    suggestion?: string
  }
  groups: TelemetryGroups
}

/**
 * User clicked the Stop response button while the AI Assistant was responding.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/*
 */
export interface AssistantStopButtonClickedEvent {
  action: 'assistant_stop_button_clicked'
  groups: TelemetryGroups
}

/**
 * User took an action on a single AI Assistant message: copied a response, branched a chat
 * from a response, or confirmed deleting their own message.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/*
 */
export interface AssistantMessageActionClickedEvent {
  action: 'assistant_message_action_clicked'
  properties: {
    /** The message action the user took. */
    action: 'copy' | 'branch' | 'delete'
  }
  groups: TelemetryGroups
}

/**
 * User approved or skipped a tool action that the AI Assistant asked to run, from the confirm
 * bar under the tool preview.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/*
 */
export interface AssistantToolConfirmationClickedEvent {
  action: 'assistant_tool_confirmation_clicked'
  properties: {
    /**
     * The tool the Assistant asked to run: a SQL query, an Edge Function deploy, a notebook
     * create, update or delete, or a notebook run. Opt-in level requests
     * (`update_opt_in_level`) are not tracked.
     */
    toolType: 'sql' | 'edge_function' | 'notebook' | 'notebook_run'
    /** Whether the user approved or skipped the tool action. */
    decision: 'approve' | 'deny'
  }
  groups: TelemetryGroups
}

/**
 * User clicked on Add block -> SQL Snippets -> a SQL snippet in a custom reports page.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/reports/{id}
 */
export interface CustomReportAddSqlBlockClickedEvent {
  action: 'custom_report_add_sql_block_clicked'
  groups: TelemetryGroups
}

/**
 * User voted on the feedback button on a docs page. The feedback button is located at the sidebar of every docs page.
 *
 * @group Events
 * @source docs
 */
export interface DocsFeedbackClickedEvent {
  action: 'docs_feedback_clicked'
  properties: {
    /**
     * 'yes' means clicking on the tick button, 'no' means clicking on the cross button.
     */
    response: 'yes' | 'no'
  }
}

export type MarkdownAffordancePageType =
  | 'blog'
  | 'customers'
  | 'events'
  | 'pricing'
  | 'changelog'
  | 'guide'
  | 'reference'
  | 'kb'
  | 'ask_ai_answer'

/**
 * Part of the docs page actions split button that a user ran an action from.
 */
export type PageActionsOrigin = 'page_actions_button' | 'page_actions_menu'

/**
 * User clicked 'Copy as Markdown' on a page or under a Supabase AI answer, and the markdown was copied
 * successfully.
 * Fires on success only; failed fetch/clipboard writes are not counted.
 *
 * @group Events
 * @source www, docs, kb
 */
export interface CopyAsMarkdownClickedEvent {
  action: 'copy_as_markdown_clicked'
  properties: {
    /**
     * Page class the affordance sits on.
     */
    pageType: MarkdownAffordancePageType
    /**
     * Docs page actions control that sent the event. Not set by other surfaces.
     */
    origin?: PageActionsOrigin
  }
}

/**
 * User clicked the sidebar link to set up an AI coding agent with Supabase.
 *
 * @group Events
 * @source docs, kb
 */
export interface AgentSetupClickedEvent {
  action: 'agent_setup_clicked'
}

/**
 * User copied the URL of a page's Markdown version and the clipboard write succeeded.
 *
 * @group Events
 * @source docs
 * @page /docs/guides, /docs/reference-beta
 */
export interface MarkdownUrlCopiedEvent {
  action: 'markdown_url_copied'
  properties: {
    /**
     * Page class the affordance sits on.
     */
    pageType: MarkdownAffordancePageType
    /**
     * Docs page actions control that sent the event.
     */
    origin: PageActionsOrigin
  }
}

/**
 * User clicked "View as Markdown" to open a page's Markdown version.
 *
 * @group Events
 * @source docs
 * @page /docs/guides, /docs/reference-beta
 */
export interface ViewAsMarkdownClickedEvent {
  action: 'view_as_markdown_clicked'
  properties: {
    /**
     * Page class the affordance sits on.
     */
    pageType: MarkdownAffordancePageType
    /**
     * Docs page actions control that sent the event.
     */
    origin: PageActionsOrigin
  }
}

/**
 * User clicked the sidebar link to add Supabase as a preferred source on Google.
 *
 * @group Events
 * @source docs
 */
export interface PreferredSourceClickedEvent {
  action: 'preferred_source_clicked'
  properties: {
    /**
     * Page class the affordance sits on.
     */
    pageType: MarkdownAffordancePageType
  }
}

/**
 * User clicked "Ask..." to open a new window to consult an agent about the current page.
 *
 * @group Events
 * @source www, docs, kb
 */
export interface AskAiClickedEvent {
  action: 'ask_ai_clicked'
  properties: {
    agent: 'chatgpt' | 'claude'
    /**
     * Page class the affordance sits on.
     */
    pageType: MarkdownAffordancePageType
    /**
     * Docs page actions control that sent the event. Not set by other surfaces.
     */
    origin?: PageActionsOrigin
  }
}

/**
 * Surface that rendered the prompt panel a user copied from.
 */
export type DocsAiPromptSource = 'homepage' | 'guide' | 'agent_setup'

/**
 * User copied the contents of a docs prompt panel - the homepage setup card or an
 * `AiPrompt` block - and the clipboard write succeeded. Fires on success only;
 * failed clipboard writes are not counted.
 *
 * Distinct from `ai_prompt_copied`, which belongs to Studio's AI assistant.
 *
 * @group Events
 * @source docs
 * @page /docs, /docs/guides
 */
export interface DocsAiPromptCopiedEvent {
  action: 'docs_ai_prompt_copied'
  properties: {
    /**
     * Surface the panel was rendered on.
     */
    source: DocsAiPromptSource
    /**
     * `value` of the pane that was active when the copy happened. Known panes
     * are `prompt` and `cli`; other strings remain allowed for future panes.
     */
    tab: 'prompt' | 'cli' | (string & {})
    /**
     * Prompt identifier, set when the panel comes from an `AiPrompt` block.
     */
    promptId?: string
  }
}

/**
 * User clicked a curated orientation link from a content listings MDX component, or a
 * link card or quickstart link in the getting started stepper (`listingId` is
 * `getting-started-stepper`).
 *
 * @group Events
 * @source docs
 */
export interface DocsContentListingClickedEvent {
  action: 'docs_content_listing_clicked'
  properties: {
    targetPath: string
    linkTitle: string
    groupTitle?: string
    listingId?: string
  }
}

/**
 * User clicked a link to an example in the supabase/supabase GitHub repo's examples/ folder.
 *
 * @group Events
 * @source PageTelemetry, in every app that mounts it (docs, www, studio, learn, ui-library, kb)
 */
export interface ExampleLinkClickedEvent {
  action: 'example_link_clicked'
  properties: {
    /**
     * Path after examples/ in the GitHub URL, e.g. auth/nextjs.
     */
    examplePath: string
  }
}

/**
 * User copied a docs code block with its copy button, and the clipboard write succeeded.
 *
 * @group Events
 * @source docs
 */
export interface DocsCodeCopiedEvent {
  action: 'docs_code_copied'
  properties: {
    /**
     * Language of the code block, such as `bash` or `ts`.
     */
    lang?: string
    /**
     * Identifier that a page gives a code block it measures, such as
     * `getting-started-install`.
     */
    copyId?: string
  }
}

/**
 * User picked an option in the getting started stepper: how to start, a framework, or a
 * feature for the agent prompt.
 *
 * @group Events
 * @source docs
 * @page /docs/guides/getting-started
 */
export interface DocsGettingStartedOptionClickedEvent {
  action: 'docs_getting_started_option_clicked'
  properties: {
    /**
     * Stepper step the option belongs to.
     */
    optionType: 'start' | 'framework' | 'feature'
    /**
     * Start option id, framework slug, or feature id.
     */
    optionId: string
    /**
     * For a feature, true when the click selected it and false when it cleared it.
     */
    isSelected?: boolean
  }
}

/**
 * User opened the Search V2 dialog.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2OpenedEvent {
  action: 'docs_search_v2_opened'
  properties: {
    /**
     * The trigger that opened the Search V2 dialog.
     */
    triggerType: 'keyboard_shortcut' | 'search_input' | 'not_found_button'
  }
}

/**
 * How a search term is reported. Free text can contain credentials and personal data, so the
 * term's text is sent only when it is a short letters-only keyword.
 */
export interface SearchQueryProperties {
  /**
   * The search term, present only when it is a keyword: up to 4 letters-only parts of at most
   * 16 letters each, joined by single spaces, hyphens or underscores, 40 characters at most.
   */
  query?: string
  /** Length of the search term, trimmed and with repeated whitespace collapsed. */
  queryLength: number
  /** Number of whitespace-separated words in the search term. */
  queryWordCount: number
}

/**
 * User's search term was sent to the Search V2 endpoint.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2SearchSubmittedEvent {
  action: 'docs_search_v2_search_submitted'
  properties: SearchQueryProperties & {
    /**
     * Whether the Search V2 endpoint returned at least one result for the query.
     */
    hasResults: boolean
  }
}

/**
 * User activated a Search V2 result, either by clicking it or selecting it via keyboard.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2ResultClickedEvent {
  action: 'docs_search_v2_result_clicked'
  properties: SearchQueryProperties & {
    /**
     * The path of the result that was activated.
     */
    resultPath: string
  }
}

/**
 * User opened the knowledge base search dialog.
 *
 * @group Events
 * @source kb
 */
export interface KbSearchOpenedEvent {
  action: 'kb_search_opened'
  properties: {
    /** The trigger that opened the dialog: Cmd+K or Ctrl+K, or a search button on the page. */
    triggerType: 'keyboard_shortcut' | 'search_input'
  }
}

/**
 * User closed the knowledge base search dialog.
 *
 * @group Events
 * @source kb
 */
export interface KbSearchClosedEvent {
  action: 'kb_search_closed'
  properties: {
    /** Why the dialog closed: the user dismissed it or opened a result. */
    closeReason: 'dismissed' | 'result_navigated'
  }
}

/**
 * A knowledge base search returned, with or without results.
 *
 * @group Events
 * @source kb
 */
export interface KbSearchSubmittedEvent {
  action: 'kb_search_submitted'
  properties: SearchQueryProperties & {
    /** Number of results the search returned. */
    resultCount: number
    /** Whether the search returned at least one result. */
    hasResults: boolean
  }
}

/**
 * User activated a knowledge base search result, by clicking it or selecting it via keyboard.
 *
 * @group Events
 * @source kb
 */
export interface KbSearchResultClickedEvent {
  action: 'kb_search_result_clicked'
  properties: {
    /** The path of the result that was activated. */
    resultPath: string
    /** 1-based position of the result in the list. */
    resultPosition: number
    /** Number of results showing when the result was activated. */
    resultCount: number
  }
}

/**
 * User closed the Search V2 dialog.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2ClosedEvent {
  action: 'docs_search_v2_closed'
  properties: {
    /**
     * Why the dialog closed: the user dismissed it, opened a result, or switched to Ask AI.
     */
    closeReason: 'dismissed' | 'result_navigated' | 'switched_to_ask_ai'
  }
}

/**
 * User opened Ask AI in the Search V2 dialog.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2AskAiOpenedEvent {
  action: 'docs_search_v2_ask_ai_opened'
  properties: {
    /**
     * The trigger that opened Ask AI: the top bar button, Cmd+I or Ctrl+I, the item shown when a
     * search has no results, or the button in the search results footer.
     */
    triggerType: 'ask_ai_button' | 'keyboard_shortcut' | 'no_results_item' | 'results_footer_button'
  }
}

/**
 * User's question was sent to Ask AI in the Search V2 dialog. The question text is left out
 * because it can contain personal data; only its length is sent.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2AskAiQuestionSubmittedEvent {
  action: 'docs_search_v2_ask_ai_question_submitted'
  properties: {
    /**
     * The length of the question, in characters.
     */
    questionLength: number
    /**
     * Where the question came from: typed in Ask AI, or carried over from a search.
     */
    questionSource: 'typed' | 'search'
  }
}

/**
 * User clicked a source link under an Ask AI answer in the Search V2 dialog.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2AskAiSourceClickedEvent {
  action: 'docs_search_v2_ask_ai_source_clicked'
  properties: {
    /**
     * The path of the source that was clicked.
     */
    sourcePath: string
  }
}

/**
 * User closed Ask AI in the Search V2 dialog, by closing the dialog or by switching to search.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2AskAiClosedEvent {
  action: 'docs_search_v2_ask_ai_closed'
  properties: {
    /**
     * Why Ask AI closed: the user dismissed the dialog, or switched to search.
     */
    closeReason: 'dismissed' | 'switched_to_search'
  }
}

/**
 * Ask AI finished streaming an answer in the Search V2 dialog.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2AskAiAnswerCompletedEvent {
  action: 'docs_search_v2_ask_ai_answer_completed'
  properties: {
    /**
     * Where the question came from: typed in Ask AI, or carried over from a search.
     */
    questionSource: 'typed' | 'search'
    /**
     * Time from sending the question to the end of the answer, in milliseconds.
     */
    durationMs: number
    /**
     * The number of source pages listed under the answer.
     */
    sourceCount: number
  }
}

/**
 * Ask AI failed to answer a question in the Search V2 dialog.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2AskAiAnswerFailedEvent {
  action: 'docs_search_v2_ask_ai_answer_failed'
  properties: {
    /**
     * Where the question came from: typed in Ask AI, or carried over from a search.
     */
    questionSource: 'typed' | 'search'
    /**
     * Time from sending the question to the failure, in milliseconds.
     */
    durationMs: number
  }
}

/**
 * User clicked a link inside an Ask AI answer in the Search V2 dialog.
 *
 * @group Events
 * @source docs
 */
export interface DocsSearchV2AskAiAnswerLinkClickedEvent {
  action: 'docs_search_v2_ask_ai_answer_link_clicked'
  properties: {
    /**
     * The link's destination, as written in the answer.
     */
    href: string
  }
}

/**
 * User clicked a recommended page card shown on a docs "not found" page.
 *
 * @group Events
 * @source docs
 */
export interface Docs404RecommendationClickedEvent {
  action: 'docs_404_recommendation_clicked'
  properties: {
    /**
     * The path of the recommended page that was clicked.
     */
    destinationPath: string
    /**
     * The path of the "not found" page where the recommendation was shown.
     */
    sourcePath: string
  }
}

/**
 * User clicked the copy button on a project config variable in the docs.
 *
 * @group Events
 * @source docs
 */
export interface DocsProjectConfigVariablesCopyButtonClickedEvent {
  action: 'docs_project_config_variables_copy_button_clicked'
  properties: {
    variable: 'url' | 'publishable' | 'anon' | 'sessionPooler'
  }
}

/**
 * User clicked the docs link for the selected framework in the homepage frameworks section, leading to that framework's quickstart.
 *
 * @group Events
 * @source www
 * @page /
 */
export interface HomepageFrameworkQuickstartClickedEvent {
  action: 'homepage_framework_quickstart_clicked'
  properties: {
    /**
     * The name of the selected framework.
     */
    frameworkName: string
  }
}

/**
 * User clicked on a product card in the homepage products section.
 *
 * @group Events
 * @source www
 * @page /
 */
export interface HomepageProductCardClickedEvent {
  action: 'homepage_product_card_clicked'
  properties: {
    product: string
  }
}

/**
 * User clicked on the CTA button on a plan in the pricing page.
 *
 * @group Events
 * @source www
 * @page /pricing
 */
export interface WwwPricingPlanCtaClickedEvent {
  action: 'www_pricing_plan_cta_clicked'
  properties: {
    /**
     * The plan type that was clicked.
     */
    plan: string
    /**
     * Whether the upgrade now text is shown on the cta button. This is only shown when org is upgradeable and user is logged in.
     */
    showUpgradeText: boolean
    /**
     * The section of the page where the plan was clicked.
     * Main means the big top section of the page,
     * comparison_table means the comparison table with all plans listed together below.
     */
    section: 'main' | 'comparison_table'
    tableMode?: 'mobile' | 'desktop'
  }
  groups?: Partial<TelemetryGroups>
}

/**
 * User clicked the main CTA button in an event page.
 *
 * @group Events
 * @source www
 * @page /events/*
 */
export interface WwwEventPageCtaClickedEvent {
  action: 'www_event_page_cta_clicked'
  properties: {
    /**
     * The title of the event clicked.
     */
    eventTitle: string
  }
}

/**
 * User successfully subscribed to subprocessor list update notifications.
 *
 * @group Events
 * @source www
 * @page /legal/customer-resources/subprocessor-list
 */
export interface WwwSubprocessorUpdatesFormCompletedEvent {
  action: 'www_subprocessor_updates_form_completed'
}

/**
 * User clicked the GitHub button in the homepage header section. The button is hidden in mobile view.
 *
 * @group Events
 * @source www
 * @page /
 */
export interface HomepageGithubButtonClickedEvent {
  action: 'homepage_github_button_clicked'
}

/**
 * User clicked the Discord button in the homepage community section.
 *
 * @group Events
 * @source www
 * @page /
 */
export interface HomepageDiscordButtonClickedEvent {
  action: 'homepage_discord_button_clicked'
}

/**
 * User clicked the "Read the story" link on a customer story card in the homepage.
 *
 * @group Events
 * @source www
 * @page /
 */
export interface HomepageCustomerStoryCardClickedEvent {
  action: 'homepage_customer_story_card_clicked'
  properties: {
    customer?: string
  }
}

/**
 * User clicked the project template card in the homepage.
 *
 * @group Events
 * @source www
 * @page /
 */
export interface HomepageProjectTemplateCardClickedEvent {
  action: 'homepage_project_template_card_clicked'
  properties: {
    /**
     * The title of the project template card clicked.
     */
    templateTitle: string
  }
}

/**
 * User clicked the open source repository card.
 *
 * @group Events
 * @source www
 * @page /open-source
 */
export interface OpenSourceRepoCardClickedEvent {
  action: 'open_source_repo_card_clicked'
  properties: {
    /**
     * The name of the open source repository clicked.
     */
    repoName: string
  }
}

/**
 * User clicked the green "Start Project" button in various locations described in properties.
 *
 * @group Events
 * @source www, docs
 */
export interface StartProjectButtonClickedEvent {
  action: 'start_project_button_clicked'
  properties: {
    /**
     * The source of the button click, e.g. homepage hero, product page header.
     */
    buttonLocation: string
  }
}

/**
 * User clicked the "Documentation" button next to the "Start your project" button in a product page hero.
 *
 * @group Events
 * @source www
 */
export interface SeeDocumentationButtonClickedEvent {
  action: 'see_documentation_button_clicked'
  properties: {
    /**
     * Where the button sits, e.g. Product Page Hero - Database. Same value as the start_project_button_clicked button beside it.
     */
    buttonLocation: string
  }
}

/**
 * User clicked the "Request a Demo" button in various locations described in properties.
 *
 * @group Events
 * @source www
 */
export interface RequestDemoButtonClickedEvent {
  action: 'request_demo_button_clicked'
  properties: {
    /**
     * The source of the button click, e.g. homepage hero, cta banner, product page header.
     * If it states it came from the request demo form, it can come from different pages so refer to path name to determine.
     */
    buttonLocation: string
  }
}

/**
 * User clicked the sign-in button in various locations described in properties.
 *
 * @group Events
 * @source www
 */
export interface SignInButtonClickedEvent {
  action: 'sign_in_button_clicked'
  properties: {
    /**
     * The source of the button click, e.g. homepage hero, cta banner, product page header.
     */
    buttonLocation: string
  }
}

/**
 * User clicked the "Help" button in the top right corner of the page header.
 *
 * @group Events
 * @source studio
 */
export interface HelpButtonClickedEvent {
  action: 'help_button_clicked'
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked an option in the help options list, either in the Help & Support side panel or in
 * the "Issue with my project" step of the header Feedback dropdown. On the side panel, the
 * Discord card under the list also sends `option: 'discord'`.
 *
 * @group Events
 * @source studio
 */
export interface HelpOptionClickedEvent {
  action: 'help_option_clicked'
  properties: {
    /** The help option the user picked. */
    option: 'assistant' | 'docs' | 'troubleshooting' | 'discord' | 'status' | 'support'
    /** Where the help options were shown. */
    source: 'help_panel' | 'feedback_dropdown'
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the "Send Feedback" button in the top right corner of the page header.
 *
 * @group Events
 * @source studio
 */
export interface SendFeedbackButtonClickedEvent {
  action: 'send_feedback_button_clicked'
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the "Import Data" button.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/editor
 */
export interface ImportDataButtonClickedEvent {
  action: 'import_data_button_clicked'
  properties: {
    /**
     * The type of table the data is imported to.
     * New Table means added when creating new table by clicking from New table sidebar,
     * Existing Table means added to an existing table by going to the table and clicking from the green Insert button..
     */
    tableType: 'New Table' | 'Existing Table'
  }
  groups: TelemetryGroups
}

/**
 * User added a file to the import data dropzone on an empty table.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/editor
 */
export interface ImportDataDropzoneFileAddedEvent {
  action: 'import_data_dropzone_file_added'
  groups: TelemetryGroups
}

/**
 * User added data from the import data via CSV/spreadsheet successfully.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/editor
 */
export interface ImportDataAddedEvent {
  action: 'import_data_added'
  groups: TelemetryGroups
}

/**
 * User clicked the run query button in the SQL editor.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorQueryRunButtonClickedEvent {
  action: 'sql_editor_query_run_button_clicked'
  properties: {
    /** Which backend the query ran against. */
    source: 'database' | 'logs'
    /** Whether the user ran only the selected part of the snippet. */
    hasSelection: boolean
  }
  groups: TelemetryGroups
}

/**
 * User prettified the SQL in the SQL editor.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorPrettifyClickedEvent {
  action: 'sql_editor_prettify_clicked'
  properties: {
    /**
     * How the user prettified the SQL: the toolbar button or its More actions menu item,
     * the editor's context menu, or the Alt+Shift+F shortcut (also run from the command menu).
     */
    trigger: 'toolbar' | 'context_menu' | 'shortcut'
  }
  groups: TelemetryGroups
}

/**
 * User added or removed the current snippet from favorites in the SQL editor toolbar.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorSnippetFavoriteUpdatedEvent {
  action: 'sql_editor_snippet_favorite_updated'
  properties: {
    /** Whether the snippet is a favorite after the change. */
    isFavorite: boolean
  }
  groups: TelemetryGroups
}

/**
 * User saved the current snippet by hand in the SQL editor.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorSaveClickedEvent {
  action: 'sql_editor_save_clicked'
  properties: {
    /** How the user saved: the Save button, Cmd/Ctrl+S, or the editor's context menu. */
    trigger: 'button' | 'shortcut' | 'context_menu'
  }
  groups: TelemetryGroups
}

/**
 * User picked the Postgres role to run queries or view data as.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id} or /dashboard/project/{ref}/editor/{id}
 */
export interface RoleImpersonationUpdatedEvent {
  action: 'role_impersonation_updated'
  properties: {
    /** The role the user picked. `postgres` is the default superuser role. */
    role: 'postgres' | 'anon' | 'authenticated'
    /** The editor the role selector is in. */
    surface: 'sql_editor' | 'table_editor'
  }
  groups: TelemetryGroups
}

/**
 * User picked the database to run queries against in the SQL editor.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorDatabaseUpdatedEvent {
  action: 'sql_editor_database_updated'
  properties: {
    /** Whether the user picked the primary database or a read replica. */
    databaseType: 'primary' | 'read_replica'
  }
  groups: TelemetryGroups
}

/**
 * User changed the row limit of query results in the SQL editor.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorRowLimitUpdatedEvent {
  action: 'sql_editor_row_limit_updated'
  properties: {
    /** The row limit the user picked: 100, 500 or 1000, or -1 for no limit. */
    rowLimit: number
  }
  groups: TelemetryGroups
}

/**
 * User switched the query source of the SQL editor between the database and logs.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorQuerySourceUpdatedEvent {
  action: 'sql_editor_query_source_updated'
  properties: {
    /** The query source the user switched to. */
    querySource: 'database' | 'logs'
  }
  groups: TelemetryGroups
}

/**
 * User clicked a tab of the results panel in the SQL editor.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorResultTabClickedEvent {
  action: 'sql_editor_result_tab_clicked'
  properties: {
    /** The tab the user opened. */
    tab: 'results' | 'chart'
  }
  groups: TelemetryGroups
}

/**
 * User changed a chart option in the Chart tab of the SQL editor results panel.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorChartConfigUpdatedEvent {
  action: 'sql_editor_chart_config_updated'
  properties: {
    /** The chart option the user changed. */
    setting: 'x_axis' | 'y_axis' | 'cumulative' | 'show_labels' | 'show_grid' | 'flip'
  }
  groups: TelemetryGroups
}

/**
 * User submitted a prompt in the SQL editor's inline AI widget (opened with Cmd/Ctrl+Shift+K).
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorInlineAiSubmittedEvent {
  action: 'sql_editor_inline_ai_submitted'
  properties: {
    /** Whether the user selected part of the SQL before opening the inline AI widget. */
    hasSelection: boolean
  }
  groups: TelemetryGroups
}

/**
 * User clicked "Explain Code" in the SQL editor's context menu.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorExplainCodeClickedEvent {
  action: 'sql_editor_explain_code_clicked'
  groups: TelemetryGroups
}

/**
 * User toggled an editor setting in the SQL editor toolbar's More actions menu.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorSettingUpdatedEvent {
  action: 'sql_editor_setting_updated'
  properties: {
    /** The setting the user toggled. */
    setting: 'intellisense' | 'confirm_unsaved_changes'
    /** Whether the setting is on after the toggle. */
    enabled: boolean
  }
  groups: TelemetryGroups
}

/**
 * A query run from the SQL editor returned, with a result or an error. Fires once for each run
 * that `sql_editor_query_run_button_clicked` counts, after the response arrives.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/sql/{id}
 */
export interface SqlEditorQueryCompletedEvent {
  action: 'sql_editor_query_completed'
  properties: {
    /** Which backend the query ran against. */
    source: 'database' | 'logs'
    /** Whether the query returned rows or an error. */
    result: 'success' | 'error'
    /**
     * Size of the result, only on success. `zero`: no rows. `inRowLimit`: one or more rows, and the
     * SQL editor's row limit didn't cut them off. `aboveRowLimit`: the SQL editor added its row
     * limit to the query and the result reached it, so more rows may exist. Logs queries have no
     * row limit, so they never send `aboveRowLimit`.
     */
    resultSize?: 'zero' | 'inRowLimit' | 'aboveRowLimit'
    /** Category of the error. Only on error. Never the error message. */
    errorType?:
      | 'sql_error'
      | 'connection_timeout'
      | 'session_pool_limit'
      | 'network_unreachable'
      | 'request_aborted'
      | 'platform_error'
      | 'api_error'
      | 'malformed_response'
      | 'logs_query_error'
      | 'unexpected'
    /** Postgres SQLSTATE code (e.g. `42601`) when Postgres rejected the SQL. Only on error. */
    sqlState?: string
  }
  groups: TelemetryGroups
}

/**
 * User clicked on the "Cancel subscription" Button on the billing settings page.
 *
 * @group Events
 * @source studio
 * @page /billing
 */
export interface StudioBillingCancelSubscriptionClickedEvent {
  action: 'studio_billing_cancel_subscription_clicked'
  properties: {
    /**
     * The plan type the org is currently on.
     */
    currentPlan: string
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User confirmed a downgrade to the Free Plan and was shown the modal saying members
 * have exceeded their free project limits, which blocks the downgrade.
 *
 * @group Events
 * @source studio
 * @page /billing or /billing?panel=subscriptionPlan
 */
export interface StudioBillingDowngradeBlockedModalOpenedEvent {
  action: 'studio_billing_downgrade_blocked_modal_opened'
  properties: {
    /**
     * The plan type the org is currently on.
     */
    currentPlan: string
    /**
     * Number of organization members over their free project limit.
     */
    membersExceedingLimitCount: number
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User selected a target organization in the transfer project dialog and the transfer
 * preview failed because members have reached their free project limits.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/settings/general
 */
export interface ProjectTransferPreviewFailedEvent {
  action: 'project_transfer_preview_failed'
  properties: {
    /**
     * The plan type of the organization the project is transferred from.
     */
    sourcePlan: string
    /**
     * The plan type of the selected target organization.
     */
    targetPlan: string | null
    /**
     * Number of members over their free project limit.
     */
    membersExceedingLimitCount: number
  }
  groups: TelemetryGroups
}

/**
 * User clicked on the CTA button on a plan in the pricing side panel in studio.
 *
 * @group Events
 * @source studio
 * @page /billing?panel=subscriptionPlan
 */
export interface StudioPricingPlanCtaClickedEvent {
  action: 'studio_pricing_plan_cta_clicked'
  properties: {
    /**
     * The plan type that was clicked.
     */
    selectedPlan: string
    /**
     * The plan type the org is currently on.
     */
    currentPlan?: string
    /**
     * Tracks how user landed on the Pricing side panel, e.g. diskManagementPanelDiskSize, backupsRestoreToNewProject
     */
    origin?: string
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User opened the pricing side panel in studio.
 *
 * @group Events
 * @source studio
 * @page /billing?panel=subscriptionPlan
 */
export interface StudioPricingSidePanelOpenedEvent {
  action: 'studio_pricing_side_panel_opened'
  properties: {
    currentPlan?: string
    /**
     * Tracks how user landed on the Pricing side panel, e.g. diskManagementPanelDiskSize, backupsRestoreToNewProject
     */
    origin?: string
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Properties shared by the events on the plan change screen that follows a plan CTA click.
 */
export interface StudioPricingPlanChangeProperties {
  /**
   * The plan type being changed to, same values as studio_pricing_plan_cta_clicked.
   */
  selectedPlan?: string
  /**
   * The plan type the org is currently on.
   */
  currentPlan?: string
  /**
   * Tracks how user landed on the Pricing side panel, e.g. diskManagementPanelDiskSize, backupsRestoreToNewProject
   */
  origin?: string
  /**
   * Paused projects listed on the plan change bill. Counts the first page of org projects only.
   */
  pausedProjectCount: number
}

/**
 * User expanded the "Billed every hour, even when idle" explainer on the plan change screen in studio.
 *
 * @group Events
 * @source studio
 * @page /billing?panel=subscriptionPlan
 */
export interface StudioPricingComputeBillingExplainerOpenedEvent {
  action: 'studio_pricing_compute_billing_explainer_opened'
  properties: StudioPricingPlanChangeProperties
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User clicked a docs link on the plan change screen in studio.
 *
 * @group Events
 * @source studio
 * @page /billing?panel=subscriptionPlan
 */
export interface StudioPricingPlanChangeDocsLinkClickedEvent {
  action: 'studio_pricing_plan_change_docs_link_clicked'
  properties: StudioPricingPlanChangeProperties & {
    docsLink: 'compute' | 'project_transfer'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User clicked the confirm button on the plan change screen in studio.
 *
 * @group Events
 * @source studio
 * @page /billing?panel=subscriptionPlan
 */
export interface StudioPricingPlanChangeConfirmClickedEvent {
  action: 'studio_pricing_plan_change_confirm_clicked'
  properties: StudioPricingPlanChangeProperties
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * The plan change submitted from the plan change screen in studio succeeded, including any payment confirmation step.
 *
 * @group Events
 * @source studio
 * @page /billing?panel=subscriptionPlan
 */
export interface StudioPricingPlanChangeCompletedEvent {
  action: 'studio_pricing_plan_change_completed'
  properties: StudioPricingPlanChangeProperties
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User clicked the enable button for Index Advisor, either from the banner or the confirmation dialog.
 *
 * @group Events
 * @source studio
 * @page /observability/query-performance
 */
export interface IndexAdvisorEnableButtonClickedEvent {
  action: 'index_advisor_enable_button_clicked'
  properties: {
    origin: 'banner' | 'dialog'
  }
  groups: TelemetryGroups
}

/**
 * Index Advisor banner dimissed event.
 *
 * @group Events
 * @source studio
 * @page /observability/query-performance
 */
export interface IndexAdvisorBannerDismissButtonClickedEvent {
  action: 'index_advisor_banner_dismiss_button_clicked'
  groups: TelemetryGroups
}

/**
 * Index Advisor tab clicked event.
 *
 * @group Events
 * @source studio
 * @page /observability/query-performance
 */
export interface IndexAdvisorTabClickedEvent {
  action: 'index_advisor_tab_clicked'
  properties: {
    hasRecommendations: boolean
    isIndexAdvisorEnabled: boolean
  }
  groups: TelemetryGroups
}

/**
 * User toggled live mode on the Database Connections observability page.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/observability/connections
 */
export interface DatabaseConnectionsLiveModeClickedEvent {
  action: 'database_connections_live_mode_clicked'
  properties: {
    newState: 'enabled' | 'disabled'
  }
  groups: TelemetryGroups
}

/**
 * The Explorer feature preview banner was rendered in studio project pages, fired at most once
 * per browser per week. Acts as the weekly denominator for the banner's dismiss and CTA rates.
 *
 * @group Events
 * @source studio
 */
export interface ExplorerBannerExposedEvent {
  action: 'explorer_banner_exposed'
  groups: TelemetryGroups
}

/**
 * User clicked the dismiss button on the Explorer feature preview banner in studio project pages.
 *
 * @group Events
 * @source studio
 */
export interface ExplorerBannerDismissButtonClickedEvent {
  action: 'explorer_banner_dismiss_button_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the CTA button on the Explorer feature preview banner in studio project pages.
 *
 * @group Events
 * @source studio
 */
export interface ExplorerBannerCtaButtonClickedEvent {
  action: 'explorer_banner_cta_button_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the SQL Editor button in the Explorer sidebar footer to temporarily switch
 * to the SQL Editor for snippet access.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/explorer
 */
export interface ExplorerTempAccessSqlEditorClickedEvent {
  action: 'explorer_temp_access_sql_editor_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the Explorer sidebar nav item while on the SQL Editor page, navigating back
 * to Explorer.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/sql
 */
export interface SqlEditorBackExplorerClickedEvent {
  action: 'sql_editor_back_explorer_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked a metric card PID in the Overview panel of the Database Connections observability page, selecting it in the activity table below.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/observability/connections
 */
export interface DatabaseConnectionsOverviewMetricCardClickedEvent {
  action: 'database_connections_overview_metric_card_clicked'
  properties: {
    type: 'longest_blocked' | 'top_blocker' | 'longest_running'
  }
  groups: TelemetryGroups
}

/**
 * User updated a filter on the Sessions table of the Database Connections observability page.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/observability/connections
 */
export interface DatabaseConnectionsFilterUpdatedEvent {
  action: 'database_connections_filter_updated'
  properties: {
    type: 'state' | 'roles' | 'application' | 'reset'
  }
  groups: TelemetryGroups
}

/**
 * User clicked the Root blockers filter button on the Database Connections activity table.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/observability/connections
 */
export interface DatabaseConnectionsBlockerViewClickedEvent {
  action: 'database_connections_blocker_view_clicked'
  properties: {
    newState: 'enabled' | 'disabled'
  }
  groups: TelemetryGroups
}

type DatabaseActivityState =
  | 'idle'
  | 'active'
  | 'idle in transaction'
  | 'idle in transaction (aborted)'
  | 'fastpath function call'
  | 'disabled'
  | null

/**
 * User clicked the Terminate menu item for a database session in the Database Connections activity table, opening the confirmation dialog.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/observability/connections
 */
export interface SessionTerminateButtonClickedEvent {
  action: 'session_terminate_button_clicked'
  properties: {
    activityState: DatabaseActivityState
    /**
     * Whether the session being terminated was itself blocking one or more other sessions.
     */
    isBlocking: boolean
  }
  groups: TelemetryGroups
}

/**
 * User confirmed terminating a database session in the Database Connections activity table.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/observability/connections
 */
export interface SessionTerminateSubmittedEvent {
  action: 'session_terminate_submitted'
  properties: {
    activityState: DatabaseActivityState
    /**
     * Whether the terminated session was itself blocking one or more other sessions.
     */
    isBlocking: boolean
  }
  groups: TelemetryGroups
}

/**
 * User clicked Cancel query for a database session in the Database Connections activity table,
 * either from the row's dropdown menu or from the terminate session confirmation dialog.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/observability/connections
 */
export interface QueryCancelButtonClickedEvent {
  action: 'query_cancel_button_clicked'
  properties: {
    activityState: DatabaseActivityState
    /**
     * Whether the session whose query is being cancelled was itself blocking one or more other sessions.
     */
    isBlocking: boolean
    /**
     * Which surface the cancel was triggered from.
     */
    origin: 'dropdown_menu' | 'terminate_dialog'
  }
  groups: TelemetryGroups
}

/**
 * Index Advisor create indexes button clicked event.
 *
 * @group Events
 * @source studio
 * @page /observability/query-performance
 */
export interface IndexAdvisorCreateIndexesButtonClickedEvent {
  action: 'index_advisor_create_indexes_button_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the deploy button for an Edge Function.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/functions/new
 */
export interface EdgeFunctionDeployButtonClickedEvent {
  action: 'edge_function_deploy_button_clicked'
  properties: {
    /**
     * Click on Deploy can either happen:
     *   1. in the functions editor page
     *   2. in the chat button in the functions editor
     */
    origin: 'functions_editor' | 'functions_ai_assistant'
  }
  groups: TelemetryGroups
}

/**
 * User clicked the confirm deploy updates button for an Edge Function in the code page within the warning model.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/functions/{id}/code
 */
export interface EdgeFunctionDeployUpdatesConfirmClickedEvent {
  action: 'edge_function_deploy_updates_confirm_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the AI Assistant button to create an Edge Function.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/functions
 */
export interface EdgeFunctionAiAssistantButtonClickedEvent {
  action: 'edge_function_ai_assistant_button_clicked'
  properties: {
    /**
     * Click on AI Assistant can either happen:
     *   1. on the main block when there are no functions
     *   2. in the secondary action section of the page
     *   3. on the chat button in the functions editor
     */
    origin: 'no_functions_block' | 'secondary_action' | 'functions_editor_chat'
  }
  groups: TelemetryGroups
}

/**
 * User clicked the button to go to the functions editor page to create an edge function.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/functions
 */
export interface EdgeFunctionViaEditorButtonClickedEvent {
  action: 'edge_function_via_editor_button_clicked'
  properties: {
    /**
     * Click on Via Editor can either happen:
     *   1. on the main block when there are no functions
     *   2. in the secondary action section of the page
     */
    origin: 'no_functions_block' | 'secondary_action'
  }
  groups: TelemetryGroups
}

/**
 * User clicked on an Edge Function template.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/functions
 */
export interface EdgeFunctionTemplateClickedEvent {
  action: 'edge_function_template_clicked'
  properties: {
    templateName: string
    /**
     * Where the edge function template was clicked from:
     *  1. functions page
     *  2. editor page
     */
    origin: 'functions_page' | 'editor_page'
  }
  groups: TelemetryGroups
}

/**
 * User clicked the button to create an edge function via CLI.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/functions
 */
export interface EdgeFunctionViaCliButtonClickedEvent {
  action: 'edge_function_via_cli_button_clicked'
  properties: {
    /**
     * Click on Via CLI can either happen:
     *   1. on the main block when there are no functions
     *   2. in the secondary action section of the page
     */
    origin: 'no_functions_block' | 'secondary_action'
  }
  groups: TelemetryGroups
}

/**
 * User clicked the deploy updates button for an edge function.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/functions/{id}/code
 */
export interface EdgeFunctionDeployUpdatesButtonClickedEvent {
  action: 'edge_function_deploy_updates_button_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the Send Request button for testing an Edge Function.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/functions/{id}
 */
export interface EdgeFunctionTestSendButtonClickedEvent {
  action: 'edge_function_test_send_button_clicked'
  properties: {
    /**
     * The HTTP method used for the test request, e.g., GET, POST.
     */
    httpMethod: string
  }
  groups: TelemetryGroups
}

/**
 * User opened the side panel for testing an edge function.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/functions/{id}
 */
export interface EdgeFunctionTestSidePanelOpenedEvent {
  action: 'edge_function_test_side_panel_opened'
  groups: TelemetryGroups
}

/**
 * User submitted a support ticket. Project and organization are optional because the ticket might be about user account issues.
 *
 * @group Events
 * @source studio
 * @page /dashboard/support/new
 */
export interface SupportTicketSubmittedEvent {
  action: 'support_ticket_submitted'
  properties: {
    ticketCategory: string
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the AI Assistant card on top of the support ticket form.
 * This event is specifically when the user goes back to the AI Assistant in the Studio.
 *
 * @group Events
 * @source studio
 * @page /dashboard/support/new
 */
export interface AiAssistantInSupportFormClickedEvent {
  action: 'ai_assistant_in_support_form_clicked'
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the Assistant follow-up card after submitting a support ticket.
 *
 * @group Events
 * @source studio
 * @page /dashboard/support/new
 */
export interface SupportAssistantFollowUpCardClickedEvent {
  action: 'support_assistant_follow_up_card_clicked'
  properties: {
    ticketCategory: string
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User rated an AI assistant message with thumbs up or thumbs down.
 *
 * @group Events
 * @source studio
 */
export interface AssistantMessageRatingSubmittedEvent {
  action: 'assistant_message_rating_submitted'
  properties: {
    /**
     * The rating given by the user: positive (thumbs up) or negative (thumbs down)
     */
    rating: 'positive' | 'negative'
    /**
     * The category of the conversation
     */
    category:
      | 'sql_generation'
      | 'schema_design'
      | 'rls_policies'
      | 'edge_functions'
      | 'database_optimization'
      | 'debugging'
      | 'general_help'
      | 'other'
    /** Optional reason provided by the user when rating negatively */
    reason?: string
    /** UUID of the chat session in which the message was rated */
    chatId?: string
  }
  groups: TelemetryGroups
}

/**
 * User copied the command for a Supabase UI component.
 *
 * @group Events
 * @source supabase-ui
 * @page /library/docs/{framework}/{templateTitle}
 */
export interface SupabaseUiCommandCopyButtonClickedEvent {
  action: 'supabase_ui_command_copy_button_clicked'
  properties: {
    templateTitle: string
    command: string
    framework: 'nextjs' | 'react-router' | 'tanstack' | 'react' | 'vue' | 'nuxtjs'
    packageManager: 'npm' | 'pnpm' | 'yarn' | 'bun'
  }
}

/**
 * Triggered when the organization MFA enforcement setting is updated.
 *
 * @group Events
 * @source studio
 * @page /dashboard/org/{slug}/security
 */
export interface OrganizationMfaEnforcementUpdatedEvent {
  action: 'organization_mfa_enforcement_updated'
  properties: {
    mfaEnforced: boolean
  }
  groups: Omit<TelemetryGroups, 'project'>
}

type OrgProjectsViewMode = 'grid' | 'table'

/**
 * Triggered when a search, status filter or sort is applied to the projects list. Search fires once
 * the input settles (debounced), never for an empty search.
 *
 * Not sent from the project picker (/project): its filters don't apply without an organization.
 *
 * @group Events
 * @source studio
 * @page /dashboard/org/{slug}
 */
export interface OrgProjectsFilterAppliedEvent {
  action: 'org_projects_filter_applied'
  properties:
    | {
        filterType: 'search'
        /** Number of projects matching the search. The search text is never sent. */
        projectCount: number
      }
    | {
        filterType: 'status'
        /** The statuses saved in the filter. Empty when the filter was cleared. */
        statuses: Array<'active' | 'paused'>
      }
    | {
        filterType: 'sort'
        sort: 'name_asc' | 'name_desc' | 'created_asc' | 'created_desc'
      }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when the projects list is switched between grid and table view.
 *
 * @group Events
 * @source studio
 * @page /dashboard/org/{slug}, /dashboard/project
 */
export interface OrgProjectsViewModeUpdatedEvent {
  action: 'org_projects_view_mode_updated'
  properties: {
    /** The view the list was switched to. */
    viewMode: OrgProjectsViewMode
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when an action is chosen from a project's menu in the projects list: the card menu in
 * grid view, the row menu or the inline project reference button in table view.
 *
 * @group Events
 * @source studio
 * @page /dashboard/org/{slug}, /dashboard/project
 */
export interface OrgProjectCardActionClickedEvent {
  action: 'org_project_card_action_clicked'
  properties: {
    action: 'copy_id' | 'settings'
    /** The view the list was in when the action was chosen. */
    viewMode: OrgProjectsViewMode
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when a search is entered on the organizations list. Fires once the input settles
 * (debounced), never for an empty search.
 *
 * @group Events
 * @source studio
 * @page /dashboard/organizations
 */
export interface OrgListSearchSubmittedEvent {
  action: 'org_list_search_submitted'
  properties: {
    /** Number of organizations matching the search. The search text is never sent. */
    orgCount: number
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when accepting an organization invite succeeds on the invite page.
 *
 * @group Events
 * @source studio
 * @page /dashboard/join
 */
export interface OrganizationInviteCompletedEvent {
  action: 'organization_invite_completed'
  properties: {
    /**
     * Whether the joined organization was in the organizations list refetched after the accept.
     * Omitted when that list has not loaded.
     */
    orgInListAfterAccept?: boolean
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when the Decline link is clicked on the organization invite page.
 *
 * @group Events
 * @source studio
 * @page /dashboard/join
 */
export interface OrganizationInviteDeclineButtonClickedEvent {
  action: 'organization_invite_decline_button_clicked'
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered once when the invite lookup on the organization invite page resolves to a screen
 * where the invite cannot be accepted.
 *
 * @group Events
 * @source studio
 * @page /dashboard/join
 */
export interface OrganizationInviteFailedEvent {
  action: 'organization_invite_failed'
  properties: {
    /** Why the invite cannot be accepted. `no_longer_valid` means already accepted or declined. */
    failureReason:
      | 'expired'
      | 'wrong_account'
      | 'invalid'
      | 'no_longer_valid'
      | 'mfa_required'
      | 'error'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Studio showed the toast that prompts a project to review the indexes affected by a collation
 * change after a Postgres upgrade. Fires once per project load, when the toast is shown.
 *
 * @group Events
 * @source studio
 */
export interface CollationCheckToastExposedEvent {
  action: 'collation_check_toast_exposed'
  groups: TelemetryGroups
}

/**
 * User clicked the action in the collation check toast, which opens the collation section in
 * General settings.
 *
 * @group Events
 * @source studio
 */
export interface CollationCheckToastActionClickedEvent {
  action: 'collation_check_toast_action_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the dismiss button in the collation check toast.
 *
 * @group Events
 * @source studio
 */
export interface CollationCheckToastDismissButtonClickedEvent {
  action: 'collation_check_toast_dismiss_button_clicked'
  groups: TelemetryGroups
}

/**
 * Triggered when a new foreign data wrapper is created in a project.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/database/integrations
 */
export interface ForeignDataWrapperCreatedEvent {
  action: 'foreign_data_wrapper_created'
  properties: {
    /**
     * The type of the foreign data wrapper, e.g. postgres_fdw, mysql_fdw, etc.
     */
    wrapperType: string
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a new storage bucket is created in a project.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/storage/buckets
 */
export interface StorageBucketCreatedEvent {
  action: 'storage_bucket_created'
  properties: {
    /**
     * The type of the bucket created. E.g. standard or analytics iceberg.
     */
    bucketType?: string
    /** Whether object versioning was turned on at creation time. */
    hasVersioningEnabled?: boolean
  }
  groups: TelemetryGroups
}

/**
 * Triggered when object versioning is turned on for a bucket that has never had it.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/storage/files/buckets/{bucketId}
 */
export interface StorageBucketVersioningEnabledEvent {
  action: 'storage_bucket_versioning_enabled'
  properties: {
    /** Whether a lifecycle policy was configured at the same time. */
    hasLifecyclePolicy?: boolean
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a standby URL signing key is created for a project's Storage.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/storage/signing-keys
 */
export interface StorageUrlSigningKeyCreatedEvent {
  action: 'storage_url_signing_key_created'
  properties: {
    /** The algorithm the standby key was created with. */
    algorithm: 'ES256' | 'HS512'
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a URL signing key's role changes: a standby key is rotated to active,
 * a standby key is revoked, or a revoked key is moved back to standby.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/storage/signing-keys
 */
export interface StorageUrlSigningKeyUpdatedEvent {
  action: 'storage_url_signing_key_updated'
  properties: {
    /** What happened to the key. */
    change: 'rotated' | 'revoked' | 'moved_to_standby'
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a revoked URL signing key is permanently deleted.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/storage/signing-keys
 */
export interface StorageUrlSigningKeyRemovedEvent {
  action: 'storage_url_signing_key_removed'
  groups: TelemetryGroups
}

/**
 * Triggered when a lifecycle rule is added to a bucket from its card on the Storage policies page.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/storage/files/policies
 */
export interface StorageBucketLifecycleRuleCreatedEvent {
  action: 'storage_bucket_lifecycle_rule_created'
  properties: {
    /** The new rule's status, Enabled or Disabled. */
    ruleStatus: 'Enabled' | 'Disabled'
    /** How many rules the bucket's lifecycle configuration holds after the save. */
    ruleCount: number
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a bucket lifecycle rule is edited, enabled, or disabled on the Storage policies page.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/storage/files/policies
 */
export interface StorageBucketLifecycleRuleUpdatedEvent {
  action: 'storage_bucket_lifecycle_rule_updated'
  properties: {
    /** The rule's status after the save, Enabled or Disabled. */
    ruleStatus: 'Enabled' | 'Disabled'
    /** How many rules the bucket's lifecycle configuration holds after the save. */
    ruleCount: number
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a bucket lifecycle rule is deleted on the Storage policies page.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/storage/files/policies
 */
export interface StorageBucketLifecycleRuleRemovedEvent {
  action: 'storage_bucket_lifecycle_rule_removed'
  properties: {
    /** How many rules remain; 0 means the configuration was removed. */
    ruleCount: number
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a new branch is created.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/branches
 */
export interface BranchCreateButtonClickedEvent {
  action: 'branch_create_button_clicked'
  properties: {
    /**
     * The type of branch created, e.g. preview, persistent
     */
    branchType: 'preview' | 'persistent'
    /**
     * Whether the branch was created with a git branch association
     */
    gitlessBranching: boolean
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a branch delete button is clicked.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/branches, /dashboard/project/{ref}/merge or /dashboard/project/{ref}/settings/general
 */
export interface BranchDeleteButtonClickedEvent {
  action: 'branch_delete_button_clicked'
  properties: {
    /**
     * The type of branch being deleted, e.g. preview, persistent
     */
    branchType?: 'preview' | 'persistent'
    /**
     * Where the delete action was initiated from
     */
    origin: 'branches_page' | 'merge_page' | 'settings_page'
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a user saves a new project name in project settings.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/settings/general
 */
export interface ProjectNameUpdatedEvent {
  action: 'project_name_updated'
  groups: TelemetryGroups
}

/**
 * Triggered when a user copies the project ID or region from project settings.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/settings/general
 */
export interface ProjectSettingsValueCopiedEvent {
  action: 'project_settings_value_copied'
  properties: {
    /**
     * The field that was copied
     */
    field: 'projectRef' | 'region'
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a user confirms a project lifecycle action: a full project restart, a fast
 * database reboot, a pause, a resume, or a transfer to another organization.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/settings/general or /dashboard/project/{ref} (resume from the paused project state)
 */
export interface ProjectLifecycleActionSubmittedEvent {
  action: 'project_lifecycle_action_submitted'
  properties: {
    /**
     * The lifecycle action the user confirmed
     */
    action: 'restart_project' | 'restart_database' | 'pause' | 'resume' | 'transfer'
    /**
     * Where the action was confirmed from
     */
    source: 'settings_general' | 'project_layout_paused'
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a user toggles the high compliance (sensitive data) mode of a project.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/settings/general
 */
export interface ProjectComplianceModeUpdatedEvent {
  action: 'project_compliance_mode_updated'
  properties: {
    /**
     * Whether the project is marked as storing sensitive data after the toggle
     */
    isSensitive: boolean
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a user saves the log volume control setting in project settings.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/settings/general
 */
export interface LogVolumeControlUpdatedEvent {
  action: 'log_volume_control_updated'
  properties: {
    /**
     * The log volume control mode that was saved
     */
    mode: 'all' | 'errors_only'
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a user submits a step of the custom domain flow: adding the hostname,
 * verifying its DNS records, activating it, or deleting the active custom domain.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/settings/general
 */
export interface CustomDomainStepSubmittedEvent {
  action: 'custom_domain_step_submitted'
  properties: {
    /**
     * The step of the custom domain flow that was submitted
     */
    step: 'configure' | 'verify' | 'activate' | 'remove'
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a user copies the name or value of a DNS record shown in the custom domain
 * verification step.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/settings/general
 */
export interface CustomDomainDnsRecordCopiedEvent {
  action: 'custom_domain_dns_record_copied'
  properties: {
    /**
     * The type of DNS record that was copied
     */
    recordType: 'CNAME' | 'TXT'
    /**
     * Whether the record name or the record value was copied
     */
    field: 'name' | 'value'
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a create merge request is clicked for a branch.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/branches
 */
export interface BranchCreateMergeRequestButtonClickedEvent {
  action: 'branch_create_merge_request_button_clicked'
  properties: {
    /**
     * The type of branch being merged, e.g. preview, persistent
     */
    branchType: 'preview' | 'persistent'
    origin: 'header' | 'merge_page' | 'branch_selector'
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a merge request is closed.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/branches/merge-requests
 */
export interface BranchCloseMergeRequestButtonClickedEvent {
  action: 'branch_close_merge_request_button_clicked'
  groups: TelemetryGroups
}

/**
 * Triggered when a user clicks the merge button successfully to attempt merging a branch.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/merge
 */
export interface BranchMergeSubmittedEvent {
  action: 'branch_merge_submitted'
  groups: TelemetryGroups
}

/**
 * Triggered when a branch merge completes successfully. Previously: branch_merge_succeeded
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/merge
 */
export interface BranchMergeCompletedEvent {
  action: 'branch_merge_completed'
  properties: {
    /**
     * The type of branch being merged, e.g. preview, persistent
     */
    branchType: 'preview' | 'persistent'
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a branch merge fails.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/merge
 */
export interface BranchMergeFailedEvent {
  action: 'branch_merge_failed'
  properties: {
    /**
     * The type of branch being merged, e.g. preview, persistent
     */
    branchType: 'preview' | 'persistent'
    /**
     * The error message or reason for failure
     */
    error?: string
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a branch is updated on push with latest changes from production.
 * Does not include renaming and linking to GitHub branch.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/merge
 */
export interface BranchUpdatedEvent {
  action: 'branch_updated'
  properties: {
    /**
     * The source of the update action
     */
    source: 'merge_page' | 'out_of_date_notice'
    modifiedEdgeFunctions?: boolean
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a user clicks the review with assistant button for a merge.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/merge
 */
export interface BranchReviewWithAssistantClickedEvent {
  action: 'branch_review_with_assistant_clicked'
  groups: TelemetryGroups
}

/**
 * Triggered when a user selects a branch from the branch selector dropdown.
 *
 * @group Events
 * @source studio
 * @page branch selector (header / sheet / popover)
 */
export interface BranchSelectorBranchClickedEvent {
  action: 'branch_selector_branch_clicked'
  properties: {
    branchId: string
    branchName: string
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a user clicks "Create branch" in the branch selector dropdown.
 *
 * @group Events
 * @source studio
 * @page branch selector (header / sheet / popover)
 */
export interface BranchSelectorCreateClickedEvent {
  action: 'branch_selector_create_clicked'
  groups: TelemetryGroups
}

/**
 * Triggered when a user clicks "Manage branches" in the branch selector dropdown.
 *
 * @group Events
 * @source studio
 * @page branch selector (header / sheet / popover)
 */
export interface BranchSelectorManageClickedEvent {
  action: 'branch_selector_manage_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked on an activity stat in HomeV2.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeActivityStatClickedEvent {
  action: 'home_activity_stat_clicked'
  properties: {
    /**
     * The type of activity stat clicked
     */
    stat_type: 'compute' | 'github' | 'migrations' | 'backups' | 'branches'
    /**
     * The current value of the stat: the number of migrations, backups or branches,
     * or 1 if a GitHub repository is connected and 0 if not. Not sent for compute.
     */
    stat_value?: number
  }
  groups: TelemetryGroups
}

/**
 * User clicked on a service title in Project Usage section of HomeV2.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeProjectUsageServiceClickedEvent {
  action: 'home_project_usage_service_clicked'
  properties: {
    /**
     * The service that was clicked
     */
    service_type: 'db' | 'functions' | 'auth' | 'storage' | 'realtime' | 'data_api'
    /**
     * Total requests for this service
     */
    total_requests: number
    /**
     * Number of errors for this service (optional, only sent when error data is available)
     */
    error_count?: number
  }
  groups: TelemetryGroups
}

/**
 * User clicked on a bar in the usage chart in HomeV2.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeProjectUsageChartClickedEvent {
  action: 'home_project_usage_chart_clicked'
  properties: {
    /**
     * The service type for this chart
     */
    service_type: 'db' | 'functions' | 'auth' | 'storage' | 'realtime' | 'data_api'
    /**
     * Timestamp of the bar clicked
     */
    bar_timestamp: string
  }
  groups: TelemetryGroups
}

/**
 * User added a block to the custom report in HomeV2.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeCustomReportBlockAddedEvent {
  action: 'home_custom_report_block_added'
  properties: {
    /**
     * ID of the snippet/block added
     */
    block_id: string
    /**
     * If position is 0 it is equivalent to 'Add your first chart'.
     */
    position: number
  }
  groups: TelemetryGroups
}

/**
 * User removed a block from the custom report in HomeV2.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeCustomReportBlockRemovedEvent {
  action: 'home_custom_report_block_removed'
  properties: {
    /**
     * ID of the block removed
     */
    block_id: string
  }
  groups: TelemetryGroups
}

/**
 * User copied a credential from the "Copy" popover next to the project URL on the project homepage.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeProjectCredentialCopiedEvent {
  action: 'home_project_credential_copied'
  properties: {
    /**
     * The kind of credential copied. The copied value itself is never sent.
     */
    credentialType: 'project_url' | 'publishable_key' | 'direct_connection_string' | 'cli_setup'
  }
  groups: TelemetryGroups
}

/**
 * User clicked the "Refresh" button of the custom report on the project homepage.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeCustomReportRefreshClickedEvent {
  action: 'home_custom_report_refresh_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked a notebook action in the Notebooks section on the project homepage:
 * "New notebook", "Create your first notebook" in the empty state, or "Analyze" on a notebook.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeNotebookActionClickedEvent {
  action: 'home_notebook_action_clicked'
  properties: {
    /**
     * The action clicked: creating a new notebook, or analyzing an existing one
     */
    action: 'create' | 'analyze'
  }
  groups: TelemetryGroups
}

/**
 * User copied the agent setup prompt from the Get started section on the project homepage.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeAgentPromptCopiedEvent {
  action: 'home_agent_prompt_copied'
  groups: TelemetryGroups
}

/**
 * User saw the Get started section on the project homepage while enrolled in the homeAgentPrompt
 * experiment: control shows the connect tiles, test shows the agent prompt card.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeAgentPromptExperimentExposedEvent {
  action: 'home_agent_prompt_experiment_exposed'
  properties: {
    /** The experiment variant the user is enrolled in */
    variant: 'control' | 'test'
  }
  groups: TelemetryGroups
}

/**
 * User clicked a connect action tile in the Connect section on the project homepage.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeConnectActionClickedEvent {
  action: 'home_connect_action_clicked'
  properties: {
    /**
     * The connect action/tile that was clicked
     */
    mode: 'framework' | 'direct' | 'orm' | 'mcp' | 'server' | 'warehouse' | 'api_keys'
  }
  groups: TelemetryGroups
}

export type ConnectSheetSource =
  | 'header_button'
  | 'connect_section'
  | 'keyboard_shortcut'
  | 'home_popover'

/**
 * User opened the ConnectSheet panel.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface ConnectSheetOpenedEvent {
  action: 'connect_sheet_opened'
  properties: {
    /**
     * Where the sheet was opened from
     */
    source: ConnectSheetSource
  }
  groups: TelemetryGroups
}

/**
 * User reordered sections in HomeV2 using drag and drop.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}
 */
export interface HomeSectionRowsUpdatedEvent {
  action: 'home_section_rows_updated'
  properties: {
    /**
     * The section that was moved
     */
    section_moved: string
    /**
     * The old position of the section (0-based index)
     */
    old_position: number
    /**
     * The new position of the section (0-based index)
     */
    new_position: number
  }
  groups: TelemetryGroups
}

/**
 * User clicked a document view/download button to access a document.
 *
 * @group Events
 * @source studio
 * @page /dashboard/org/{slug}/documents
 */
export interface DocumentViewButtonClickedEvent {
  action: 'document_view_button_clicked'
  properties: {
    /**
     * The name of the document being viewed, e.g. TIA, SOC2, Standard Security Questionnaire
     */
    documentName: 'TIA' | 'SOC2' | 'ISO27001' | 'Standard Security Questionnaire' | 'DPA'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User clicked the Request HIPAA button to open the HIPAA request form.
 *
 * @group Events
 * @source studio
 * @page /dashboard/org/{slug}/documents
 */
export interface HipaaRequestButtonClickedEvent {
  action: 'hipaa_request_button_clicked'
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User successfully created a table in the project.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/editor or /dashboard/project/{ref}/sql
 */
export interface TableCreatedEvent {
  action: 'table_created'
  properties: {
    /**
     * Method used to create the table
     */
    method: 'sql_editor' | 'table_editor'
    /**
     * Schema where table was created
     */
    schema_name?: string
    /**
     * Name of the table created
     */
    table_name?: string
    /**
     * Whether RLS policies were generated and saved with the table
     */
    has_generated_policies?: boolean
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User successfully added data to a table.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/editor or /dashboard/project/{ref}/sql
 */
export interface TableDataAddedEvent {
  action: 'table_data_added'
  properties: {
    /**
     * Method used to insert data
     */
    method: 'sql_editor' | 'table_editor' | 'spreadsheet_import'
    /**
     * Schema of the table
     */
    schema_name?: string
    /**
     * Name of the table
     */
    table_name?: string
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User successfully enabled RLS on a table.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/editor or /dashboard/project/{ref}/sql
 */
export interface TableRlsEnabledEvent {
  action: 'table_rls_enabled'
  properties: {
    /**
     * Method used to enable RLS
     */
    method: 'sql_editor' | 'table_editor'
    /**
     * Schema of the table
     */
    schema_name?: string
    /**
     * Name of the table
     */
    table_name?: string
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User picked a different schema in the Table Editor sidebar schema selector. Re-selecting the
 * current schema doesn't fire.
 *
 * @group Events
 * @source Table Editor sidebar schema selector (SchemaSelector in TableEditorMenu), when the user picks a schema other than the current one
 * @page /project/{ref}/editor, /project/{ref}/editor/{id}
 */
export interface TableEditorSchemaSelectorUpdatedEvent {
  action: 'table_editor_schema_selector_updated'
  properties: {
    /** Kind of the selected schema */
    schemaType: DatabaseSchemaType
  }
  groups: TelemetryGroups
}

/**
 * User clicked to create a new schema or table in the Table Editor.
 *
 * @group Events
 * @source "Create a new schema" in the sidebar schema selector, the sidebar "New table" button, or the "Create a table" card on the new-tab page
 * @page /project/{ref}/editor, /project/{ref}/editor/{id}, /project/{ref}/editor/new
 */
export interface TableEditorNewItemClickedEvent {
  action: 'table_editor_new_item_clicked'
  properties:
    | {
        /** The type of database item being created */
        itemType: 'schema'
      }
    | {
        /** The type of database item being created */
        itemType: 'table'
        /** Where the user clicked to create the table */
        trigger: 'sidebar' | 'new_tab_card'
      }
  groups: TelemetryGroups
}

/**
 * User searched the Table Editor sidebar entity list. Fires 500ms after the user stops typing a
 * non-empty search, so refining a search after a pause fires again. Clearing the search or
 * switching schema before then cancels it. The search text is not sent.
 *
 * @group Events
 * @source "Search tables..." input in the Table Editor sidebar
 * @page /project/{ref}/editor, /project/{ref}/editor/{id}
 */
export interface TableEditorTableSearchSubmittedEvent {
  action: 'table_editor_table_search_submitted'
  groups: TelemetryGroups
}

/**
 * User changed which entity types the Table Editor sidebar list shows.
 *
 * @group Events
 * @source Entity type checkboxes and "Select only" in the sidebar filter dropdown, or resetting filters from the empty state
 * @page /project/{ref}/editor, /project/{ref}/editor/{id}
 */
export interface TableEditorEntityFilterUpdatedEvent {
  action: 'table_editor_entity_filter_updated'
  properties: {
    /** Number of entity types shown after the change */
    visibleTypeCount: number
  }
  groups: TelemetryGroups
}

export type TableEditorEntityAction =
  | 'copy_name'
  | 'copy_schema'
  | 'copy_definition'
  | 'edit'
  | 'duplicate'
  | 'export_csv'
  | 'export_sql'
  | 'export_cli'
  | 'view_partitions'
  | 'delete'

export type TableEditorEntityType =
  | 'table'
  | 'view'
  | 'materialized_view'
  | 'foreign_table'
  | 'partitioned_table'

/**
 * User selected an action for a table, view or other entity in the Table Editor sidebar. The
 * dropdown and right-click menus share one handler, so each selection fires once. "View policies"
 * is a link covered by pageviews and isn't tracked here.
 *
 * @group Events
 * @source Entity dropdown (⋮) and context menus in the Table Editor sidebar list
 * @page /project/{ref}/editor, /project/{ref}/editor/{id}
 */
export interface TableEditorEntityActionClickedEvent {
  action: 'table_editor_entity_action_clicked'
  properties: {
    /** The menu action selected */
    action: TableEditorEntityAction
    /** The kind of entity the action targets */
    entityType: TableEditorEntityType
  }
  groups: TelemetryGroups
}

/**
 * User created a column from the column side panel. Fires after the column and its foreign keys
 * are saved. Columns added while editing a table in the table side panel count toward
 * `table_updated` instead.
 *
 * @group Events
 * @source Column side panel (ColumnEditor) save, once the save succeeds
 * @page /project/{ref}/editor/{id}, /project/{ref}/database/tables, /project/{ref}/database/schemas
 */
export interface TableColumnCreatedEvent {
  action: 'table_column_created'
  properties: {
    /** Whether the column has at least one foreign key */
    hasForeignKey: boolean
    /** Whether the column is an array type */
    isArray: boolean
  }
  groups: TelemetryGroups
}

/**
 * User updated an existing column from the column side panel. Fires once at least one column,
 * primary key, or foreign key change succeeds; no-op saves with nothing changed are skipped.
 * Column changes made while editing a table in the table side panel count toward `table_updated`
 * instead.
 *
 * @group Events
 * @source Column side panel (ColumnEditor) save, once a persisted change succeeds
 * @page /project/{ref}/editor/{id}, /project/{ref}/database/tables, /project/{ref}/database/schemas
 */
export interface TableColumnUpdatedEvent {
  action: 'table_column_updated'
  properties: {
    /** Whether the column has at least one foreign key after the update */
    hasForeignKey: boolean
    /** Whether the column is an array type after the update */
    isArray: boolean
  }
  groups: TelemetryGroups
}

/**
 * User saved changes to an existing table from the table side panel. Fires once the table,
 * column, primary key, foreign key, Realtime, and Data API updates succeed and at least one
 * change was persisted; no-op saves and saves where any step fails are skipped.
 *
 * @group Events
 * @source Table side panel (TableEditor) save for an existing table, once a persisted change succeeds
 * @page /project/{ref}/editor/{id}, /project/{ref}/database/tables, /project/{ref}/database/schemas
 */
export interface TableUpdatedEvent {
  action: 'table_updated'
  properties: {
    /**
     * Whether the table has a different number of columns after the save. Adding one column and
     * removing another in the same save reports `false`.
     */
    columnCountChanged: boolean
  }
  groups: TelemetryGroups
}

/**
 * User saved changes to an existing row in the Table Editor, either from the row side panel or by
 * committing an inline cell edit in the grid. Fires once the update is persisted: edits queued
 * with queue operations enabled, failed updates, saves from the expanded cell editors and foreign
 * row selections are not counted. Row inserts are tracked by `table_data_added`.
 *
 * @group Events
 * @source Row side panel (RowEditor) save for an existing row, or an inline grid cell edit, once the update succeeds
 * @page /project/{ref}/editor/{id}
 */
export interface TableEditorRowUpdatedEvent {
  action: 'table_editor_row_updated'
  properties: {
    /** How the row edit was made: an inline grid cell edit or the row side panel */
    editMethod: 'inline_cell' | 'side_panel'
  }
  groups: TelemetryGroups
}

/**
 * User chose an export format for selected rows in the Table Editor. Fires before
 * any confirmation or download, including when opening the CLI instructions.
 *
 * @group Events
 * @source Export menu in the Table Editor grid's selected rows toolbar (RowHeader)
 * @page /project/{ref}/editor/{id}
 */
export interface TableEditorRowsExportClickedEvent {
  action: 'table_editor_rows_export_clicked'
  properties: {
    /** Export format selected from the Export menu. */
    format: 'csv' | 'sql' | 'json' | 'cli'
    /** Whether the user selected all rows across pages. */
    allRowsSelected: boolean
  }
  groups: TelemetryGroups
}

/**
 * User applied filters to the Table Editor grid from the filter bar. Fires only when the applied
 * filters differ from the current ones, including when all filters are cleared. Filter columns,
 * operators and values are not sent.
 *
 * @group Events
 * @source Filter bar in the Table Editor grid header (FilterPopoverNew), when filters are applied
 * @page /project/{ref}/editor/{id}
 */
export interface TableEditorFilterAppliedEvent {
  action: 'table_editor_filter_applied'
  properties: {
    /** Number of filter conditions active after the change */
    filterCount: number
  }
  groups: TelemetryGroups
}

/**
 * User changed the sorting of the Table Editor grid, either with "Apply sorting" in the sort
 * popover or with Sort Ascending/Descending in a column header menu. Choosing the active direction
 * in the column menu removes that sort and also fires. Sort columns are not sent.
 *
 * @group Events
 * @source "Apply sorting" in the Table Editor sort popover (SortPopover), or Sort Ascending/Descending in the grid column header menu (ColumnMenu)
 * @page /project/{ref}/editor/{id}
 */
export interface TableEditorSortAppliedEvent {
  action: 'table_editor_sort_applied'
  properties: {
    /** Number of sort rules active after the change */
    sortCount: number
    /** Where the user changed the sorting */
    trigger: 'popover' | 'column_menu'
  }
  groups: TelemetryGroups
}

/**
 * User opened the expanded JSON or text editor for a cell, either from a grid cell's editor
 * popover or from a field in the row side panel.
 *
 * @group Events
 * @source "Expand editor" button in the grid cell editors (JsonEditor, TextEditor) and the row side panel fields
 * @page /project/{ref}/editor/{id}
 */
export interface TableEditorCellEditorOpenedEvent {
  action: 'table_editor_cell_editor_opened'
  properties: {
    /** Which expanded editor was opened */
    editorType: 'json' | 'text'
  }
  groups: TelemetryGroups
}

/**
 * User opened API docs panel.
 *
 * @group Events
 * @source studio
 * @page Various pages with API docs button
 */
export interface ApiDocsOpenedEvent {
  action: 'api_docs_opened'
  properties: {
    /**
     * Source of the API docs button click, e.g. table_editor, sidebar
     */
    source: string
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked copy button in API docs panel.
 *
 * @group Events
 * @source studio
 * @page API docs panel
 */
export interface ApiDocsCodeCopyButtonClickedEvent {
  action: 'api_docs_code_copy_button_clicked'
  properties: {
    /**
     * Title of the content being copied
     */
    title?: string
    /**
     * Selected programming language, e.g. js, bash
     */
    selectedLanguage?: string
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User added an auth user from the Auth Users page, either by creating the user
 * directly or by sending an invitation email. Fires after the request succeeds.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/auth/users
 */
export interface AuthUserCreatedEvent {
  action: 'auth_user_created'
  properties: {
    /**
     * How the user was added: created with a password, or invited by email
     */
    method: 'create' | 'invite'
    /**
     * Whether "Auto confirm user" was checked. Only sent when method is create
     */
    autoConfirm?: boolean
  }
  groups: TelemetryGroups
}

/**
 * User performed a search via the Auth Users page.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/auth/users
 */
export interface AuthUsersSearchSubmittedEvent {
  action: 'auth_users_search_submitted'
  properties: {
    /**
     * The trigger that initiated the search
     */
    trigger:
      | 'search_input'
      | 'refresh_button'
      | 'sort_change'
      | 'provider_filter'
      | 'user_type_filter'
      | 'filter_column_change'
    /**
     * The column being sorted on, e.g. email, phone, created_at, last_sign_in_at
     */
    sort_column: string
    /**
     * The sort order, either ascending or descending
     */
    sort_order: string
    /**
     * The authentication provider(s) being filtered on, e.g. email, phone, google, github
     */
    providers?: string[]
    /**
     * The user role(s) being filtered on, e.g. verified, unverified, anonymous
     */
    user_type?: string
    /**
     * The column being filtered on, e.g. email, phone
     * (only included if filtering by a specific column and not all columns)
     */
    filter_column?: string
  }
  groups: TelemetryGroups
}

/**
 * User changed which columns are visible in the Auth Users table, or reset them to show all columns.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/auth/users
 */
export interface AuthUsersColumnsUpdatedEvent {
  action: 'auth_users_columns_updated'
  properties: {
    /**
     * The number of columns visible after the update. When reset, this is the total number of
     * columns that can be shown
     */
    visibleColumnCount: number
    /**
     * Whether the columns were reset to show all columns (and the original order)
     */
    isReset: boolean
  }
  groups: TelemetryGroups
}

/**
 * User opened the command menu.
 *
 * @group Events
 * @source studio, docs, www
 * @page any
 */
export interface CommandMenuOpenedEvent {
  action: 'command_menu_opened'
  properties: {
    /**
     * The trigger that opened the command menu
     */
    trigger_type: 'keyboard_shortcut' | 'search_input'
    /**
     * The location where the command menu was opened
     */
    trigger_location?: string
    /**
     * In which app the command input was typed
     */
    app: 'studio' | 'docs' | 'www'
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User typed a search term in the command menu input.
 *
 * @group Events
 * @source studio, docs, www
 * @page any
 */
export interface CommandMenuSearchSubmittedEvent {
  action: 'command_menu_search_submitted'
  properties: Omit<SearchQueryProperties, 'query'> & {
    /**
     * Search term typed into the command menu input, present only when it is a keyword (see
     * `SearchQueryProperties`)
     */
    value?: string
    /**
     * In which app the command input was typed
     */
    app: 'studio' | 'docs' | 'www'
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked a command from the command menu.
 *
 * @group Events
 * @source studio, docs, www
 * @page any
 */
export interface CommandMenuCommandClickedEvent {
  action: 'command_menu_command_clicked'
  properties: {
    /**
     * The clicked command
     */
    command_name: string
    command_value?: string
    command_type: 'action' | 'route'
    /**
     * Heading of the section the command was listed under, e.g. `Related resources`.
     * Absent when the command was not listed under one, as on a command menu sub-page.
     */
    command_section?: string
    /**
     * The search query that was active when the command was clicked, present only when it is
     * a keyword (see `SearchQueryProperties`)
     */
    search_query?: string
    /**
     * The path or URL the clicked item leads to (only present for route commands)
     */
    result_path?: string
    /**
     * In which app the command input was typed
     */
    app: 'studio' | 'docs' | 'www'
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User closed the command menu.
 *
 * @group Events
 * @source studio, docs, www
 * @page any
 */
export interface CommandMenuClosedEvent {
  action: 'command_menu_closed'
  properties: {
    /**
     * In which app the command menu was closed
     */
    app: 'studio' | 'docs' | 'www'
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User opened a sidebar panel.
 *
 * @group Events
 * @source studio
 * @page Various pages with sidebar buttons
 */
export interface SidebarOpenedEvent {
  action: 'sidebar_opened'
  properties: {
    /**
     * The sidebar panel that was opened, e.g. ai-assistant, editor-panel, advisor-panel
     */
    sidebar: 'ai-assistant' | 'editor-panel' | 'advisor-panel' | 'help-panel'
  }
  groups: TelemetryGroups
}

/**
 * User changed the sidebar behavior (expanded, collapsed, or expand on hover). Fires only when the
 * chosen behavior differs from the current one.
 *
 * @group Events
 * @source studio
 * @page Any page with the sidebar (sidebar control menu) and /account/me (Appearance preferences)
 */
export interface SidebarBehaviorUpdatedEvent {
  action: 'sidebar_behavior_updated'
  properties: {
    /** The behavior the user switched to: expanded, collapsed, or expand on hover */
    behavior: 'open' | 'closed' | 'expandable'
    /** Where the user changed it: the sidebar's control menu or the account preferences page */
    source: 'sidebar' | 'account_preferences'
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User opened an org menu submenu in the mobile navigation sheet.
 *
 * @group Events
 * @source studio
 * @page Organization pages (mobile)
 */
export interface OrgSubmenuOpenedEvent {
  action: 'org_submenu_opened'
  properties: {
    /** The key of the submenu item that was opened */
    itemKey: string
    /** The display label of the submenu item */
    itemLabel: string
  }
  groups: TelemetryGroups
}

/**
 * User clicked the back button in the mobile org menu to return to the top-level menu.
 *
 * @group Events
 * @source studio
 * @page Organization pages (mobile)
 */
export interface OrgMenuBackClickedEvent {
  action: 'org_menu_back_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked a menu item in the mobile org navigation sheet.
 *
 * @group Events
 * @source studio
 * @page Organization pages (mobile)
 */
export interface OrgMenuItemClickedEvent {
  action: 'org_menu_item_clicked'
  properties: {
    /** The key identifying the menu item */
    itemKey: string
    /** The navigation href of the menu item */
    itemHref: string
  }
  groups: TelemetryGroups
}

/**
 * User toggled the inline editor setting in account preferences.
 *
 * @group Events
 * @source studio
 * @page /dashboard/account/preferences
 */
export interface InlineEditorSettingClickedEvent {
  action: 'inline_editor_setting_clicked'
  properties: {
    /**
     * Whether the inline editor was enabled or disabled
     */
    enabled: boolean
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User toggled the queue table operations setting in account preferences.
 *
 * @group Events
 * @source studio
 * @page /dashboard/account/preferences
 */
export interface QueueOperationsSettingClickedEvent {
  action: 'queue_operations_setting_clicked'
  properties: {
    /**
     * Whether the queue operations was enabled or disabled
     */
    enabled: boolean
  }
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the save destination button in add log drains sheet.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/settings/log-drains (LogDrainDestinationSheetForm)
 */
export interface LogDrainSaveButtonClickedEvent {
  action: 'log_drain_save_button_clicked'
  properties: {
    /**
     * Type of the destination saved
     */
    destination:
      | 'postgres'
      | 'bigquery'
      | 'clickhouse'
      | 'webhook'
      | 'datadog'
      | 'loki'
      | 'sentry'
      | 's3'
      | 'axiom'
      | 'last9'
      | 'otlp'
      | 'syslog'
  }
  groups: TelemetryGroups
}

/**
 * User confirmed removal of a log drain destination in the delete-confirm modal.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/settings/log-drains
 */
export interface LogDrainRemovedEvent {
  action: 'log_drain_removed'
  properties: {
    /**
     * Type of the destination removed
     */
    destination:
      | 'postgres'
      | 'bigquery'
      | 'clickhouse'
      | 'webhook'
      | 'datadog'
      | 'loki'
      | 'sentry'
      | 's3'
      | 'axiom'
      | 'last9'
      | 'otlp'
      | 'syslog'
  }
  groups: TelemetryGroups
}

/**
 * User clicked the save destination button in the add audit log drain sheet.
 *
 * @group Events
 * @source studio
 * @page /dashboard/org/{slug}/audit-log-drains (LogDrainDestinationSheetForm)
 */
export interface AuditLogDrainSaveButtonClickedEvent {
  action: 'audit_log_drain_save_button_clicked'
  properties: {
    /**
     * Type of the destination saved
     */
    destination:
      | 'postgres'
      | 'bigquery'
      | 'clickhouse'
      | 'webhook'
      | 'datadog'
      | 'loki'
      | 'sentry'
      | 's3'
      | 'axiom'
      | 'last9'
      | 'otlp'
      | 'syslog'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User confirmed removal of an audit log drain destination in the delete-confirm modal.
 *
 * @group Events
 * @source studio
 * @page /dashboard/org/{slug}/audit-log-drains
 */
export interface AuditLogDrainRemovedEvent {
  action: 'audit_log_drain_removed'
  properties: {
    /**
     * Type of the destination removed
     */
    destination:
      | 'postgres'
      | 'bigquery'
      | 'clickhouse'
      | 'webhook'
      | 'datadog'
      | 'loki'
      | 'sentry'
      | 's3'
      | 'axiom'
      | 'last9'
      | 'otlp'
      | 'syslog'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

type AdvisorCategory =
  components['schemas']['GetProjectLintsResponse_Output'][number]['categories'][number]
type AdvisorLevel = 'ERROR' | 'WARN' | 'INFO'

/**
 * User opened an advisor detail page to view a specific advisor (lint, notification, or signal).
 * This tracks when users engage with advisor recommendations.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/issues or home page or advisor panel sidebar
 */
export interface AdvisorDetailOpenedEvent {
  action: 'advisor_detail_opened'
  properties: {
    /**
     * Where the advisor was viewed from
     */
    origin: 'homepage' | 'advisor_panel' | 'advisors_page'
    /**
     * Source of the advisor
     */
    advisorSource: 'lint' | 'notification' | 'signal'
    /**
     * Category of the advisor
     */
    advisorCategory?: AdvisorCategory
    /**
     * Specific advisor type/name, e.g. missing_index, no_rls_policy
     */
    advisorType?: string
    /**
     * Severity level of the advisor (only for lints)
     */
    advisorLevel?: AdvisorLevel
  }
  groups: TelemetryGroups
}

/**
 * User clicked the Assistant button to get AI help with an advisor issue.
 * This opens the AI Assistant sidebar with a pre-filled prompt about the issue.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref} (homepage), /dashboard/project/{ref}/issues/{id} (issue detail)
 */
export interface AdvisorAssistantButtonClickedEvent {
  action: 'advisor_assistant_button_clicked'
  properties: {
    /**
     * Where the button was clicked
     */
    origin: 'homepage' | 'lint_detail'
    /**
     * Category of the advisor
     */
    advisorCategory?: AdvisorCategory
    /**
     * Specific advisor type/name
     */
    advisorType?: string
    /**
     * Severity level of the advisor (only for lints)
     */
    advisorLevel?: AdvisorLevel
    /**
     * Number of issues found (only included when origin is 'homepage')
     */
    issuesCount?: number
  }
  groups: TelemetryGroups
}

/**
 * User clicked on "Explain with AI" button in Query Performance detail panel
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/observability/query-performance
 */
export interface QueryPerformanceExplainWithAiButtonClickedEvent {
  action: 'query_performance_explain_with_ai_button_clicked'
  groups: TelemetryGroups
}

/**
 * Source/location where AI assistant actions originate from.
 */
export type AiAssistantSource =
  | 'explain_visualizer'
  | 'query_performance'
  | 'sql_debug'
  | 'lint_detail'
  | 'advisor_section'
  | 'advisor_widget'
  | 'branch_review'
  | 'log_explorer'
  | 'error_code'
  | 'advisor_signal_detail'
  | 'database_connections'
  | 'edge_function_errors'
  | 'connect_sheet'

/**
 * User copied an AI prompt to clipboard instead of using the built-in assistant.
 * This allows users to paste the prompt into external AI tools (Cursor, Claude, etc.)
 *
 * @group Events
 * @source studio
 */
export interface AiPromptCopiedEvent {
  action: 'ai_prompt_copied'
  properties: {
    /**
     * Source/location where the prompt was copied from
     */
    source: AiAssistantSource
  }
  groups: TelemetryGroups
}

/**
 * User clicked the main AI assistant button in the dropdown.
 *
 * @group Events
 * @source studio
 */
export interface AiAssistantDropdownButtonClickedEvent {
  action: 'ai_assistant_dropdown_button_clicked'
  properties: {
    /**
     * Source/location where the button was clicked
     */
    source: AiAssistantSource
  }
  groups: TelemetryGroups
}

/**
 * User clicked an external AI tool link (ChatGPT or Claude) in the dropdown.
 *
 * @group Events
 * @source studio
 */
export interface AiExternalToolClickedEvent {
  action: 'ai_external_tool_clicked'
  properties: {
    /**
     * Source/location where the link was clicked
     */
    source: AiAssistantSource
    /**
     * Which external AI tool was selected
     */
    tool: 'chatgpt' | 'claude'
  }
  groups: TelemetryGroups
}

/**
 * User clicked a CTA in the project security gate.
 *
 * @group Events
 * @source studio
 */
export interface ProjectSecurityCtaClickedEvent {
  action: 'project_security_cta_clicked'
  properties: {
    type: 'ask_assistant' | 'copy_prompt' | 'skip_to_home' | 'view_policies'
    schema?: string
    tableName?: string
  }
  groups: TelemetryGroups
}

/**
 * User opened the request upgrade modal (for users without billing permissions).
 *
 * @group Events
 * @source studio
 */
export interface RequestUpgradeModalOpenedEvent {
  action: 'request_upgrade_modal_opened'
  properties: {
    /** Target plan being requested */
    requestedPlan: 'Pro' | 'Team' | 'Enterprise'
    /** Addon being requested, if applicable */
    addon?: 'pitr' | 'customDomain' | 'ipv4' | 'spendCap' | 'computeSize'
    /** Current organization plan */
    currentPlan?: string
    /** Feature context driving the upgrade request */
    featureProposition?: string
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User submitted a request upgrade form to billing owners.
 *
 * @group Events
 * @source studio
 */
export interface RequestUpgradeSubmittedEvent {
  action: 'request_upgrade_submitted'
  properties: {
    /** Target plan being requested */
    requestedPlan: 'Pro' | 'Team' | 'Enterprise'
    /** Addon being requested, if applicable */
    addon?: 'pitr' | 'customDomain' | 'ipv4' | 'spendCap' | 'computeSize'
    /** Current organization plan */
    currentPlan?: string
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User clicked the Configure button on a row of the project Add-ons page.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/settings/addons
 */
export interface AddonConfigureButtonClickedEvent {
  action: 'addon_configure_button_clicked'
  properties: {
    /** Add-on the row belongs to */
    addon:
      | 'ipv4'
      | 'customDomain'
      | 'computeSize'
      | 'readReplicas'
      | 'pitr'
      | 'advancedDisk'
      | 'pipelines'
      | 'logDrains'
      | 'smsMfa'
  }
  groups: TelemetryGroups
}

/**
 * User opened an add-on side panel on the project Add-ons page, from a row's Configure button,
 * the PITR alert, or a URL that already carries the panel.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/settings/addons
 */
export interface AddonSidePanelOpenedEvent {
  action: 'addon_side_panel_opened'
  properties: {
    /** Add-on the side panel configures */
    addon: 'pitr' | 'customDomain' | 'ipv4'
    /** Where the link that opened the page came from, read from its `source` query parameter */
    origin?: string
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a Studio error UI element is displayed (mounted).
 * This includes error Admonitions, Toast notifications, and ErrorDisplay components.
 *
 * @group Events
 * @source studio
 */
export interface DashboardErrorCreatedEvent {
  action: 'dashboard_error_created'
  properties: {
    /**
     * Source of the error
     */
    source?: 'admonition' | 'toast' | 'error_display' | 'form'
    /**
     * Type of error matched (for error_display source)
     */
    errorType?: string
    /**
     * Whether troubleshooting steps are available (for error_display source)
     */
    hasTroubleshooting?: boolean
    /**
     * Funnel the error occurred in (set only for instrumented funnel errors)
     */
    origin?: 'signup' | 'signin' | 'project_creation' | 'org_creation'
    /**
     * Coarse classification of the funnel error
     */
    errorCategory?: 'validation' | 'api' | 'network' | 'payment' | 'unknown'
    /**
     * Controlled-vocabulary slug describing the reason (no free text, no PII).
     *
     * Typed `string` rather than a literal union on purpose: the source-of-truth
     * union `FunnelErrorReason` lives in `apps/studio/lib/telemetry/funnel-errors.ts`,
     * and this `common` package cannot import from an app. The constraint is enforced
     * at the only emit site instead: `useTrackFunnelError` accepts a classified
     * `FunnelErrorReason`, so free text never reaches this field. Do not widen usage by
     * setting `errorReason` from a raw error message.
     */
    errorReason?: string
    /**
     * HTTP status code for api/network errors (absent for validation/payment)
     */
    errorCode?: number
  }
  groups: TelemetryGroups
}

/**
 * Triggered when the inline error troubleshooter is shown to the user.
 *
 * @group Events
 * @source studio
 */
export interface InlineErrorTroubleshooterExposedEvent {
  action: 'inline_error_troubleshooter_exposed'
  properties: {
    /** ID of the matched error mapping */
    errorType: string
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a user opens or closes a troubleshooting accordion step.
 *
 * @group Events
 * @source studio
 */
export interface InlineErrorTroubleshooterStepClickedEvent {
  action: 'inline_error_troubleshooter_step_clicked'
  properties: {
    /** ID of the matched error mapping */
    errorType: string
    /** Step number that was clicked (1, 2, 3, ...) — null when a step is collapsed */
    step: number | null
    /** Title of the step that was clicked */
    stepTitle?: string
    /** Whether the step was opened (true) or closed (false) */
    expanded: boolean
  }
  groups: TelemetryGroups
}

/**
 * Triggered when a user clicks an action within the inline error troubleshooter.
 * Covers all CTAs including the contact support link.
 *
 * @group Events
 * @source studio
 */
export interface InlineErrorTroubleshooterActionClickedEvent {
  action: 'inline_error_troubleshooter_action_clicked'
  properties: {
    /** ID of the matched error mapping */
    errorType: string
    /** Which CTA was clicked */
    ctaType: 'restart_db' | 'troubleshooting_guide' | 'ask_ai' | 'contact_support'
  }
  groups: TelemetryGroups
}

/**
 * User submitted an integration install via the integrations marketplace. Previously: integration_install_started
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/{integration_slug}
 */
export interface IntegrationInstallSubmittedEvent {
  action: 'integration_install_submitted'
  properties: {
    /** The name of the integration being installed */
    integrationName: string
    /** The integration method (will be 'template' for frontend-driven integrations.) */
    method: string
  }
  groups: TelemetryGroups
}

/**
 * User submitted an integration uninstall via the integrations marketplace. Previously: integration_uninstall_started
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/{integration_slug}
 */
export interface IntegrationUninstallSubmittedEvent {
  action: 'integration_uninstall_submitted'
  properties: {
    /**
     * The name of the integration being uninstalled
     */
    integrationName: string
  }
  groups: TelemetryGroups
}

/**
 * Installation failed for an integration.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/{integration_slug}
 */
export interface IntegrationInstallFailedEvent {
  action: 'integration_install_failed'
  properties: {
    /**
     * The name of the integration whose installation failed
     */
    integrationName: string
  }
  groups: TelemetryGroups
}

/**
 * User clicked the enable Create rls_ensure trigger button in the RLS Event Trigger banner.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/database/policies
 */
export interface RlsEventTriggerBannerCreateButtonClickedEvent {
  action: 'rls_event_trigger_banner_create_button_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the Run button in the log explorer.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/logs/explorer
 */
export interface LogExplorerQueryRunButtonClickedEvent {
  action: 'log_explorer_query_run_button_clicked'
  properties: {
    /**
     * Whether the user is editing a saved query
     */
    is_saved_query: boolean
  }
  groups: TelemetryGroups
}

export type ExplorerQueryLocation =
  | { surface: 'query_tab'; queryId: string; notebookId?: never; cellId?: never }
  | { surface: 'notebook_cell'; notebookId: string; cellId: string; queryId?: never }

export type ExplorerQueryRunProperties = ExplorerQueryLocation & {
  runId: string
  source: 'database' | 'logs'
}

type ExplorerGroups = Pick<TelemetryGroups, 'project'> &
  Partial<Pick<TelemetryGroups, 'organization'>>

/**
 * User started an Explorer query run.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/explorer
 */
export interface ExplorerQuerySubmittedEvent {
  action: 'explorer_query_submitted'
  properties: ExplorerQueryRunProperties
  groups: ExplorerGroups
}

/**
 * An Explorer query run completed successfully.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/explorer
 */
export interface ExplorerQueryCompletedEvent {
  action: 'explorer_query_completed'
  properties: ExplorerQueryRunProperties
  groups: ExplorerGroups
}

/**
 * An Explorer query run failed.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/explorer
 */
export interface ExplorerQueryFailedEvent {
  action: 'explorer_query_failed'
  properties: ExplorerQueryRunProperties & {
    failureReason: 'logs_unavailable' | 'connection_unavailable' | 'execution_error'
  }
  groups: ExplorerGroups
}

/**
 * An Explorer notebook was saved for the first time.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/explorer
 */
export interface ExplorerNotebookCreatedEvent {
  action: 'explorer_notebook_created'
  properties: { notebookId: string }
  groups: ExplorerGroups
}

/**
 * An Explorer notebook was saved after creation.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/explorer
 */
export interface ExplorerNotebookUpdatedEvent {
  action: 'explorer_notebook_updated'
  properties: { notebookId: string }
  groups: ExplorerGroups
}

/**
 * User clicked an upgrade CTA inside the compute badge hover card.
 *
 * @group Events
 * @source studio
 */
export interface ComputeBadgeUpgradeClickedEvent {
  action: 'compute_badge_upgrade_clicked'
  properties: {
    computeSize: string
    planId: string
    upgradeType: 'free_micro_upgrade' | 'compute_upgrade'
  }
  groups: TelemetryGroups
}

/**
 * User dismissed the free Micro upgrade banner.
 *
 * @group Events
 * @source studio
 */
export interface FreeMicroUpgradeBannerDismissedEvent {
  action: 'free_micro_upgrade_banner_dismissed'
  groups: TelemetryGroups
}

/**
 * User clicked the CTA on the free Micro upgrade banner.
 *
 * @group Events
 * @source studio
 */
export interface FreeMicroUpgradeBannerCtaClickedEvent {
  action: 'free_micro_upgrade_banner_cta_clicked'
  groups: TelemetryGroups
}

/**
 * User confirmed moving a Nano project to Micro on the screen shown after upgrading the
 * organization to a paid plan. Starts the compute change, which restarts the project.
 *
 * @group Events
 * @source studio
 * @page /org/{slug}/billing?panel=planUpgraded
 */
export interface PlanUpgradedMicroComputeUpgradeSubmittedEvent {
  action: 'plan_upgraded_micro_compute_upgrade_submitted'
  properties: {
    /** The paid plan the organization just upgraded to. */
    planId: 'pro' | 'team'
    /** Projects on the screen that can still move to Micro, including the confirmed one. */
    nanoProjectCount: number
  }
  groups: TelemetryGroups
}

/**
 * User clicked the Navigate action in the storage explorer header.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/storage/files/buckets/{bucketId}
 */
export interface StorageExplorerNavigateClickedEvent {
  action: 'storage_explorer_navigate_clicked'
  groups: TelemetryGroups
}

/**
 * User submitted a folder path from the storage explorer Navigate action.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/storage/files/buckets/{bucketId}
 */
export interface StorageExplorerNavigateSubmittedEvent {
  action: 'storage_explorer_navigate_submitted'
  groups: TelemetryGroups
}

/**
 * User clicked the Remove policy button on the public bucket SELECT policy warning.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/storage/files/buckets/{bucketId}
 */
export interface StoragePublicBucketSelectPolicyRemovedEvent {
  action: 'storage_public_bucket_select_policy_removed'
  properties: {
    /** The ID of the bucket whose SELECT policy was removed */
    bucketId: string
  }
  groups: TelemetryGroups
}

/**
 * User dismissed the public bucket SELECT policy warning banner.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/storage/files/buckets/{bucketId}
 */
export interface StoragePublicBucketSelectPolicyWarningDismissButtonClickedEvent {
  action: 'storage_public_bucket_select_policy_warning_dismiss_button_clicked'
  properties: {
    /** The ID of the bucket whose warning was dismissed */
    bucketId: string
  }
  groups: TelemetryGroups
}

/**
 * Triggered when an access token is successfully created.
 *
 * @group Events
 * @source studio
 * @page /account/tokens
 */
export interface AccessTokenCreatedEvent {
  action: 'access_token_created'
  properties: {
    tokenType: 'classic' | 'scoped'
    expiryPreset: string
    resourceAccess?: 'project' | 'organization' | 'account'
    permissionCount?: number
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when the access token creation sheet is closed before a token was created, either by
 * the user (Escape, outside click, or Cancel) or because the permissions map failed to load and
 * forced the sheet shut. The token created step blocks non-safe closes, so this event never fires
 * for a completed creation.
 *
 * @group Events
 * @source studio
 * @page /account/tokens
 */
export interface AccessTokenCreationSheetDismissedEvent {
  action: 'access_token_creation_sheet_dismissed'
  properties: {
    resourceAccess: 'project' | 'organization' | 'account'
    formStep: 'form' | 'review'
    isFormTouched: boolean
    trigger: 'user' | 'permissions_load_error'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when an access token is successfully deleted.
 *
 * @group Events
 * @source studio
 * @page /account/tokens
 */
export interface AccessTokenRemovedEvent {
  action: 'access_token_removed'
  properties: {
    tokenType: 'classic' | 'scoped'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when the copy button is used on the token value shown after creation. The value is
 * only ever displayed once, so this measures how many users leave with a usable token.
 *
 * @group Events
 * @source studio
 * @page /account/tokens (token created step of the generate token sheet)
 */
export interface AccessTokenCopiedEvent {
  action: 'access_token_copied'
  properties: {
    tokenType: 'classic' | 'scoped'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered once per CLI sign-in session, when opening the `supabase login` link authorizes the
 * session and the dashboard issues the verification code. Not sent when the request fails.
 *
 * @group Events
 * @source studio
 * @page /cli/login
 */
export interface CliLoginSessionCreatedEvent {
  action: 'cli_login_session_created'
  properties: {
    /** The account was created in the last hour, so the person most likely signed up on the way. Omitted when the account's creation time is unknown. */
    isNewAccount?: boolean
    /** The CLI login session ID from the `session_id` query param, the same value the CLI sends as `login_session_id`. Omitted when it is not a UUID. */
    loginSessionId?: string
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when the CLI verification code is copied, from the Copy button or by selecting the
 * code and copying it.
 *
 * @group Events
 * @source studio
 * @page /cli/login
 */
export interface CliLoginCodeCopiedEvent {
  action: 'cli_login_code_copied'
  properties: {
    copyMethod: 'button' | 'selection'
    /** The account was created in the last hour, so the person most likely signed up on the way. Omitted when the account's creation time is unknown. */
    isNewAccount?: boolean
    /** The CLI login session ID this page created the code for, the same value the CLI sends as `login_session_id`. Omitted when it is not a UUID, or when the code page was opened or reloaded directly. */
    loginSessionId?: string
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when the "I have copied the key and stored it securely" checkbox is toggled on the
 * token created step. `isChecked` is the resulting state, so unticking is tracked too.
 *
 * @group Events
 * @source studio
 * @page /account/tokens (token created step of the generate token sheet)
 */
export interface AccessTokenStoredCheckboxClickedEvent {
  action: 'access_token_stored_checkbox_clicked'
  properties: {
    tokenType: 'classic' | 'scoped'
    /** The state the checkbox was toggled into */
    isChecked: boolean
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * Triggered when the "Done" button dismisses the token created step, completing the creation flow.
 *
 * @group Events
 * @source studio
 * @page /account/tokens (token created step of the generate token sheet)
 */
export interface AccessTokenDoneButtonClickedEvent {
  action: 'access_token_done_button_clicked'
  properties: {
    tokenType: 'classic' | 'scoped'
    /** Whether the copy button was used before finishing, as opposed to copying the value manually */
    hasCopiedToken: boolean
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User clicked the "Upgrade to Pro" CTA. Fired from each CTA placement surface, with
 * `placement` identifying which one (the user dropdown, the org project-list usage card, or the
 * Free plan badge next to the organization name in the header).
 *
 * @group Events
 * @source studio
 */
export interface UpgradeCtaClickedEvent {
  action: 'upgrade_cta_clicked'
  properties: {
    placement: 'user_dropdown' | 'org_projects_list' | 'org_plan_badge'
  }
  groups: Omit<TelemetryGroups, 'project'>
}

/**
 * User clicked the primary CTA on a resource exhaustion warning banner.
 *
 * @group Events
 * @source studio
 */
export interface ResourceExhaustionBannerUpgradeClickedEvent {
  action: 'resource_exhaustion_banner_upgrade_clicked'
  groups: TelemetryGroups
  properties: {
    warningTypes: string[]
    destination: string
  }
}

/**
 * User clicked "Ask AI Assistant" on a resource exhaustion warning banner.
 *
 * @group Events
 * @source studio
 */
export interface ResourceExhaustionBannerAiAssistantClickedEvent {
  action: 'resource_exhaustion_banner_ai_assistant_clicked'
  groups: TelemetryGroups
  properties: {
    warningTypes: string[]
  }
}

/**
 * User clicked a metrics or documentation link on a resource exhaustion warning banner (Troubleshoot menu item or single-action button).
 *
 * @group Events
 * @source studio
 */
export interface ResourceExhaustionBannerTroubleshootClickedEvent {
  action: 'resource_exhaustion_banner_troubleshoot_clicked'
  groups: TelemetryGroups
  properties: {
    troubleshootAction: 'metrics' | 'docs'
    warningType: string
    warningTypes: string[]
    destination: string
  }
}

/**
 * User clicked a row in the Unified Logs interface.
 *
 * @group Events
 * @source studio
 */
export interface UnifiedLogsRowClickedEvent {
  action: 'unified_logs_row_clicked'
  properties: {
    /**
     * Service that produced the log row. Mirrors `LOG_TYPES` in UnifiedLogs.constants.tsx.
     * Server values are validated against this set by zod (UnifiedLogs.schema.ts) before
     * reaching the table; anything else is rejected upstream so the union here is exhaustive.
     */
    logType:
      | 'edge'
      | 'postgres'
      | 'postgrest'
      | 'auth'
      | 'storage'
      | 'edge function'
      | 'edge function runtime'
      | 'realtime'
      | 'supavisor'
      | 'pgbouncer'
      | 'multigres'
      | 'pipelines'
      | 'compute'
  }
  groups: TelemetryGroups
}

/**
 * User opened the Unified Logs saved views panel from the sidebar entry or the mobile drawer.
 *
 * @group Events
 * @source studio
 * @page /project/[ref]/logs
 */
export interface UnifiedLogsViewsPanelOpenedEvent {
  action: 'unified_logs_views_panel_opened'
  properties: {
    surface: 'sidebar' | 'mobile_drawer'
  }
  groups: TelemetryGroups
}

/**
 * User applied a preset or saved view to the Unified Logs filters.
 *
 * @group Events
 * @source studio
 * @page /project/[ref]/logs
 */
export interface UnifiedLogsViewAppliedEvent {
  action: 'unified_logs_view_applied'
  properties: {
    viewType: 'preset' | 'saved'
    /** 'select' is a direct row click; 'reset' discards local edits by re-applying the active view. */
    trigger: 'select' | 'reset'
  }
  groups: TelemetryGroups
}

/**
 * User created a new saved view in Unified Logs.
 *
 * @group Events
 * @source studio
 * @page /project/[ref]/logs
 */
export interface UnifiedLogsViewCreatedEvent {
  action: 'unified_logs_view_created'
  properties: {
    source: 'new' | 'duplicate' | 'save_as_new'
  }
  groups: TelemetryGroups
}

/**
 * User updated an existing saved view's name or content in Unified Logs.
 *
 * @group Events
 * @source studio
 * @page /project/[ref]/logs
 */
export interface UnifiedLogsViewUpdatedEvent {
  action: 'unified_logs_view_updated'
  properties: {
    /** 'content' covers filters and view options (sort, latency range, log type toggles), which are saved and compared together. */
    updateType: 'name' | 'content'
  }
  groups: TelemetryGroups
}

/**
 * User deleted a saved view in Unified Logs.
 *
 * @group Events
 * @source studio
 * @page /project/[ref]/logs
 */
export interface UnifiedLogsViewRemovedEvent {
  action: 'unified_logs_view_removed'
  groups: TelemetryGroups
}

/**
 * User dismissed the "this view has been modified" popover without updating, saving, or
 * resetting.
 *
 * @group Events
 * @source studio
 * @page /project/[ref]/logs
 */
export interface UnifiedLogsViewModifiedPopoverClosedEvent {
  action: 'unified_logs_view_modified_popover_closed'
  groups: TelemetryGroups
}

/**
 * User clicked the Supabase logo in the top-left corner of the page header.
 *
 * @group Events
 * @source studio
 */
export interface HeaderHomeLogoClickedEvent {
  action: 'header_home_logo_clicked'
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the mobile back-to-dashboard chevron in the page header.
 *
 * @group Events
 * @source studio
 */
export interface HeaderBackToDashboardClickedEvent {
  action: 'header_back_to_dashboard_clicked'
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the "Exceeding usage limits" badge in the page header.
 *
 * @group Events
 * @source studio
 */
export interface HeaderExceedingUsageBadgeClickedEvent {
  action: 'header_exceeding_usage_badge_clicked'
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the merge-request trigger button in the page header.
 * Fires on click; the existing branch_create_merge_request_button_clicked
 * fires only on successful merge-request creation.
 *
 * @group Events
 * @source studio
 */
export interface HeaderMergeRequestButtonClickedEvent {
  action: 'header_merge_request_button_clicked'
  properties: {
    /** Whether a review has already been requested for this branch. */
    hasReviewRequested: boolean
  }
  groups: TelemetryGroups
}

/**
 * User clicked the "Connect" button in the page header.
 *
 * @group Events
 * @source studio
 */
export interface HeaderConnectButtonClickedEvent {
  action: 'header_connect_button_clicked'
  groups: TelemetryGroups
}

/**
 * User opened the feedback dropdown in the page header.
 *
 * @group Events
 * @source studio
 */
export interface HeaderFeedbackDropdownOpenedEvent {
  action: 'header_feedback_dropdown_opened'
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the Issues panel toggle button in the page header (formerly the Advisor Center).
 *
 * @group Events
 * @source studio
 */
export interface HeaderAdvisorButtonClickedEvent {
  action: 'header_advisor_button_clicked'
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the Inline SQL Editor toggle button in the page header.
 *
 * @group Events
 * @source studio
 */
export interface HeaderInlineEditorButtonClickedEvent {
  action: 'header_inline_editor_button_clicked'
  groups: Partial<TelemetryGroups>
}

/**
 * User clicked the AI Assistant toggle button in the page header.
 *
 * @group Events
 * @source studio
 */
export interface HeaderAssistantButtonClickedEvent {
  action: 'header_assistant_button_clicked'
  groups: Partial<TelemetryGroups>
}

/**
 * User enabled Warehouse by submitting a schema and table selection.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/warehouse/overview
 */
export interface WarehouseEnabledEvent {
  action: 'warehouse_enabled'
  properties: {
    /** Where the user initiated Warehouse setup. */
    source: 'integrations_overview'
    /** Number of schemas replicated in full. */
    schemaTargetCount: number
    /** Number of tables replicated individually. */
    tableTargetCount: number
  }
  groups: TelemetryGroups
}

/**
 * User disabled Warehouse for a project.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/integrations/warehouse/overview
 */
export interface WarehouseDisabledEvent {
  action: 'warehouse_disabled'
  properties: {
    /** Number of schemas that were replicated in full. Omitted when the replicated tables have not resolved. */
    schemaTargetCount?: number
    /** Number of tables that were replicated individually. Omitted when the replicated tables have not resolved. */
    tableTargetCount?: number
  }
  groups: TelemetryGroups
}

/**
 * Account recovery rollout exposure when the takeover opens.
 * @group Events
 * @source Automatic reminder controller
 * @page /organizations, /org/*, /project/*, /new, /new/*
 */
export interface AccountRecoveryReminderExposedEvent {
  action: 'account_recovery_reminder_exposed'
  properties: { gap: 'missing' | 'exhausted' }
  groups: TelemetryGroups
}

/**
 * @group Events
 * @source User starts a recovery task
 * @page /organizations, /org/*, /project/*, /new, /new/*
 */
export interface AccountRecoveryActionClickedEvent {
  action: 'account_recovery_action_clicked'
  properties: { actionType: 'generate_codes' | 'regenerate_codes' | 'add_factor' | 'set_password' }
  groups: TelemetryGroups
}

/**
 * @group Events
 * @source User saves recovery codes, verifies another authenticator, or adds a password
 * @page /organizations, /org/*, /project/*, /new, /new/*
 */
export interface AccountRecoveryTaskCompletedEvent {
  action: 'account_recovery_task_completed'
  properties: { taskType: 'recovery_codes' | 'authenticator' | 'password' }
  groups: TelemetryGroups
}

/**
 * @group Events
 * @source User skips or continues from the recovery interstitial
 * @page /organizations, /org/*, /project/*, /new, /new/*
 */
export interface AccountRecoveryReminderClosedEvent {
  action: 'account_recovery_reminder_closed'
  properties: { hasCompletedTask: boolean }
  groups: TelemetryGroups
}

/**
 * @group Events
 * @source Backup sign-in suggestion opens for an eligible account
 * @page /organizations, /org/*, /project/*, /new, /new/*
 */
export interface BackupSignInSuggestionExposedEvent {
  action: 'backup_sign_in_suggestion_exposed'
  groups: TelemetryGroups
}

/**
 * @group Events
 * @source User clicks Add password in the backup sign-in suggestion
 * @page /organizations, /org/*, /project/*, /new, /new/*
 */
export interface BackupSignInAddPasswordClickedEvent {
  action: 'backup_sign_in_add_password_clicked'
  groups: TelemetryGroups
}

/**
 * @group Events
 * @source User clicks Connect another sign-in method in the backup sign-in suggestion
 * @page /organizations, /org/*, /project/*, /new, /new/*
 */
export interface BackupSignInConnectProviderClickedEvent {
  action: 'backup_sign_in_connect_provider_clicked'
  groups: TelemetryGroups
}

export type RecoveryCodesSurface = 'account_security' | 'mfa_setup' | 'recovery_interstitial'

/**
 * @group Events
 * @source User successfully copies codes from the Save your recovery codes dialog
 * @page /account/security, /organizations, /org/*, /project/*, /new, /new/*
 */
export interface RecoveryCodesCopiedEvent {
  action: 'recovery_codes_copied'
  properties: { surface: RecoveryCodesSurface }
  groups: TelemetryGroups
}

/**
 * @group Events
 * @source User starts a download from the Save your recovery codes dialog
 * @page /account/security, /organizations, /org/*, /project/*, /new, /new/*
 */
export interface RecoveryCodesDownloadClickedEvent {
  action: 'recovery_codes_download_clicked'
  properties: { surface: RecoveryCodesSurface }
  groups: TelemetryGroups
}

/**
 * Kind of database schema, without the schema name.
 * `public` is the public schema, `protected` is a schema managed by Supabase
 * (internal or used by a foreign data wrapper), `custom` is any other schema.
 */
export type DatabaseSchemaType = 'public' | 'protected' | 'custom'

/**
 * User selected a schema in a database schema selector.
 *
 * @group Events
 * @source Studio schema selector (SchemaSelector), when the user picks a schema
 * @page /project/{ref}/database/schemas
 */
export interface DatabaseSchemaSelectorUpdatedEvent {
  action: 'database_schema_selector_updated'
  properties: {
    /** Kind of the selected schema */
    schemaType: DatabaseSchemaType
  }
  groups: TelemetryGroups
}

/**
 * User selected a table in the Find table selector of the schema visualizer.
 * Fires for selections opened by click and by keyboard shortcut.
 *
 * @group Events
 * @source Schema visualizer toolbar, Find table result
 * @page /project/{ref}/database/schemas
 */
export interface DatabaseSchemaVisualizerFindTableClickedEvent {
  action: 'database_schema_visualizer_find_table_clicked'
  groups: TelemetryGroups
}

/**
 * User copied something from the schema visualizer.
 *
 * @group Events
 * @source Schema visualizer toolbar (Copy as SQL, Copy as Markdown, or their keyboard shortcuts), or a table or column menu on the graph (Copy name, Copy as SQL, Copy as Markdown)
 * @page /project/{ref}/database/schemas
 */
export interface DatabaseSchemaVisualizerCopiedEvent {
  action: 'database_schema_visualizer_copied'
  properties: {
    /** What was copied: the whole schema, one table, or a name */
    content:
      | 'schema_sql'
      | 'schema_markdown'
      | 'table_name'
      | 'table_sql'
      | 'table_markdown'
      | 'column_name'
  }
  groups: TelemetryGroups
}

/**
 * User started a download of the schema visualizer graph as an image.
 *
 * @group Events
 * @source Schema visualizer toolbar export menu (Download as PNG or SVG), or their keyboard shortcuts
 * @page /project/{ref}/database/schemas
 */
export interface DatabaseSchemaVisualizerImageDownloadClickedEvent {
  action: 'database_schema_visualizer_image_download_clicked'
  properties: {
    /** Image format of the download */
    format: 'png' | 'svg'
  }
  groups: TelemetryGroups
}

/**
 * User confirmed Auto layout in the schema visualizer.
 * Fires for dialogs opened by click and by keyboard shortcut.
 *
 * @group Events
 * @source Schema visualizer Auto layout dialog, Apply button
 * @page /project/{ref}/database/schemas
 */
export interface DatabaseSchemaVisualizerAutoLayoutAppliedEvent {
  action: 'database_schema_visualizer_auto_layout_applied'
  groups: TelemetryGroups
}

/**
 * User chose an edit action in a table or column menu of the schema visualizer.
 *
 * @group Events
 * @source Schema visualizer table menu (Edit table) or column menu (Edit column)
 * @page /project/{ref}/database/schemas
 */
export interface DatabaseSchemaVisualizerNodeMenuClickedEvent {
  action: 'database_schema_visualizer_node_menu_clicked'
  properties: {
    /** Which edit action the user chose */
    action: 'edit_table' | 'edit_column'
  }
  groups: TelemetryGroups
}

/**
 * User copied an API key with its Copy button on the API keys pages: a publishable or secret key,
 * or a legacy anon or service_role key. Keyboard copies from the key input are not counted. Not
 * fired when the copy is blocked by missing permissions or the clipboard write fails.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/settings/api-keys
 * @page /project/{ref}/settings/api-keys/legacy
 */
export interface ApiKeyCopiedEvent {
  action: 'api_key_copied'
  properties: {
    /** Which key was copied */
    keyType: 'publishable' | 'secret' | 'legacy_anon' | 'legacy_service_role'
  }
  groups: TelemetryGroups
}

/**
 * User clicked to reveal a secret key (the new secret key or the legacy service_role key).
 * Publishable and legacy anon keys are always visible and don't fire this event.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/settings/api-keys
 * @page /project/{ref}/settings/api-keys/legacy
 */
export interface ApiKeyRevealClickedEvent {
  action: 'api_key_reveal_clicked'
  properties: {
    /** Which key the user revealed */
    keyType: 'secret' | 'legacy_service_role'
  }
  groups: TelemetryGroups
}

/**
 * An API key was successfully created, either from the create dialog or the first-time setup.
 * The first-time setup creates a default publishable and secret key and fires once per key, so a
 * failed secret key doesn't lose the publishable key's event.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/settings/api-keys
 */
export interface ApiKeyCreatedEvent {
  action: 'api_key_created'
  properties: {
    /** Which key was created */
    keyType: 'publishable' | 'secret'
    /** Where the user created the key */
    source: 'create_dialog' | 'initial_setup'
  }
  groups: TelemetryGroups
}

/**
 * An API key was successfully deleted after the user confirmed in the delete modal.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/settings/api-keys
 */
export interface ApiKeyRemovedEvent {
  action: 'api_key_removed'
  properties: {
    /** Which key was deleted */
    keyType: 'publishable' | 'secret'
  }
  groups: TelemetryGroups
}

/**
 * Legacy JWT-based API keys (anon and service_role) were successfully disabled or re-enabled.
 *
 * @group Events
 * @source studio
 * @page /project/{ref}/settings/api-keys/legacy
 */
export interface LegacyApiKeysUpdatedEvent {
  action: 'legacy_api_keys_updated'
  properties: {
    /** Whether the legacy keys are enabled after the update */
    enabled: boolean
  }
  groups: TelemetryGroups
}

/**
 * User clicked the Table Hit Rate card in the Observability overview.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/observability
 */
export interface ObservabilityTableHitRateCardClickedEvent {
  action: 'observability_table_hit_rate_card_clicked'
  groups: TelemetryGroups
}

/**
 * User clicked the Index Hit Rate card in the Observability overview.
 *
 * @group Events
 * @source studio
 * @page /dashboard/project/{ref}/observability
 */
export interface ObservabilityIndexHitRateCardClickedEvent {
  action: 'observability_index_hit_rate_card_clicked'
  groups: TelemetryGroups
}

/**
 * @hidden
 */
export type TelemetryEvent =
  | ObservabilityTableHitRateCardClickedEvent
  | ObservabilityIndexHitRateCardClickedEvent
  | HelpOptionClickedEvent
  | AssistantChatActionClickedEvent
  | AssistantSuggestionClickedEvent
  | AssistantStopButtonClickedEvent
  | AssistantMessageActionClickedEvent
  | AssistantToolConfirmationClickedEvent
  | ResourceActionCompletedEvent
  | AccountRecoveryReminderExposedEvent
  | StudioDocsLinkClickedEvent
  | AccountRecoveryActionClickedEvent
  | AccountRecoveryTaskCompletedEvent
  | AccountRecoveryReminderClosedEvent
  | BackupSignInSuggestionExposedEvent
  | BackupSignInAddPasswordClickedEvent
  | BackupSignInConnectProviderClickedEvent
  | RecoveryCodesCopiedEvent
  | RecoveryCodesDownloadClickedEvent
  | DatabaseSchemaSelectorUpdatedEvent
  | DatabaseSchemaVisualizerFindTableClickedEvent
  | DatabaseSchemaVisualizerCopiedEvent
  | DatabaseSchemaVisualizerImageDownloadClickedEvent
  | DatabaseSchemaVisualizerAutoLayoutAppliedEvent
  | DatabaseSchemaVisualizerNodeMenuClickedEvent
  | ExplorerQuerySubmittedEvent
  | ExplorerQueryCompletedEvent
  | ExplorerQueryFailedEvent
  | ExplorerNotebookCreatedEvent
  | ExplorerNotebookUpdatedEvent
  | SignUpEvent
  | SignUpSubmittedEvent
  | SignUpCaptchaOpenedEvent
  | SignUpCaptchaCompletedEvent
  | SignUpCaptchaFailedEvent
  | SignUpCaptchaClosedEvent
  | SignInEvent
  | SignInSubmittedEvent
  | ConnectionStringCopiedEvent
  | McpInstallButtonClickedEvent
  | ApiDocsOpenedEvent
  | ApiDocsCodeCopyButtonClickedEvent
  | CronJobCreatedEvent
  | CronJobUpdatedEvent
  | CronJobRemovedEvent
  | CronJobCreateClickedEvent
  | CronJobUpdateClickedEvent
  | CronJobDeleteClickedEvent
  | CronJobHistoryClickedEvent
  | CronJobCleanupDialogOpenedEvent
  | CronJobCleanupEnableButtonClickedEvent
  | FeaturePreviewEnabledEvent
  | FeaturePreviewDisabledEvent
  | TimezonePickerClickedEvent
  | ProjectCreationDefaultPrivilegesExposedEvent
  | ProjectCreationGithubConnectClickedEvent
  | ProjectCreationSimpleVersionSubmittedEvent
  | ProjectCreationSimpleVersionConfirmModalOpenedEvent
  | OnboardingSurveyAnswerButtonClickedEvent
  | OnboardingSurveySubmitButtonClickedEvent
  | OnboardingSurveyDismissedEvent
  | OnboardingSurveySubmitFailedEvent
  | ProjectCreationFormExposedEvent
  | FreeTierGeneralRegionExperimentExposedEvent
  | FreeProjectLimitWarningExperimentExposedEvent
  | FreeTierGeneralRegionUpgradeClickedEvent
  | FreeTierGeneralRegionDocsLinkClickedEvent
  | ProjectCreationSpecificRegionLinkClickedEvent
  | OrganizationCreationFormExposedEvent
  | OrganizationCreationCompletedEvent
  | TableApiAccessToggleClickedEvent
  | RealtimeInspectorListenChannelClickedEvent
  | RealtimeInspectorBroadcastSubmittedEvent
  | RealtimeInspectorMessageClickedEvent
  | RealtimeInspectorCopyMessageClickedEvent
  | RealtimeInspectorFiltersAppliedEvent
  | RealtimeInspectorDatabaseRoleUpdatedEvent
  | RealtimeToggleTableClickedEvent
  | TableRealtimeEnabledEvent
  | TableRealtimeDisabledEvent
  | SqlEditorQuickstartClickedEvent
  | SqlEditorTemplateClickedEvent
  | SqlEditorNewItemClickedEvent
  | SqlEditorSnippetSearchSubmittedEvent
  | SqlEditorSnippetSortUpdatedEvent
  | SqlEditorSnippetActionClickedEvent
  | SqlEditorSnippetShareSubmittedEvent
  | SqlEditorSnippetFolderUpdatedEvent
  | EditorTabClosedEvent
  | SqlEditorAutosaveDisableClickedEvent
  | SqlEditorResultDownloadCsvClickedEvent
  | SqlEditorResultCopyMarkdownClickedEvent
  | SqlEditorResultCopyJsonClickedEvent
  | SqlEditorResultCopyCsvClickedEvent
  | AssistantPromptSubmittedEvent
  | AssistantDebugSubmittedEvent
  | AssistantSuggestionRunQueryClickedEvent
  | AssistantSqlDiffHandlerEvaluatedEvent
  | AssistantEditInSqlEditorClickedEvent
  | AssistantMessageRatingSubmittedEvent
  | DocsFeedbackClickedEvent
  | CopyAsMarkdownClickedEvent
  | AgentSetupClickedEvent
  | PreferredSourceClickedEvent
  | MarkdownUrlCopiedEvent
  | ViewAsMarkdownClickedEvent
  | AskAiClickedEvent
  | DocsAiPromptCopiedEvent
  | DocsContentListingClickedEvent
  | ExampleLinkClickedEvent
  | DocsCodeCopiedEvent
  | DocsGettingStartedOptionClickedEvent
  | DocsSearchV2OpenedEvent
  | DocsSearchV2SearchSubmittedEvent
  | DocsSearchV2ResultClickedEvent
  | KbSearchOpenedEvent
  | KbSearchClosedEvent
  | KbSearchSubmittedEvent
  | KbSearchResultClickedEvent
  | DocsSearchV2ClosedEvent
  | DocsSearchV2AskAiOpenedEvent
  | DocsSearchV2AskAiQuestionSubmittedEvent
  | DocsSearchV2AskAiSourceClickedEvent
  | DocsSearchV2AskAiClosedEvent
  | DocsSearchV2AskAiAnswerCompletedEvent
  | DocsSearchV2AskAiAnswerFailedEvent
  | DocsSearchV2AskAiAnswerLinkClickedEvent
  | Docs404RecommendationClickedEvent
  | DocsProjectConfigVariablesCopyButtonClickedEvent
  | HomepageFrameworkQuickstartClickedEvent
  | HomepageProductCardClickedEvent
  | WwwPricingPlanCtaClickedEvent
  | WwwEventPageCtaClickedEvent
  | WwwSubprocessorUpdatesFormCompletedEvent
  | HomepageGithubButtonClickedEvent
  | HomepageDiscordButtonClickedEvent
  | HomepageCustomerStoryCardClickedEvent
  | HomepageProjectTemplateCardClickedEvent
  | CustomReportAddSqlBlockClickedEvent
  | OpenSourceRepoCardClickedEvent
  | StartProjectButtonClickedEvent
  | SeeDocumentationButtonClickedEvent
  | RequestDemoButtonClickedEvent
  | SignInButtonClickedEvent
  | HelpButtonClickedEvent
  | ImportDataButtonClickedEvent
  | ImportDataDropzoneFileAddedEvent
  | ImportDataAddedEvent
  | SendFeedbackButtonClickedEvent
  | SqlEditorQueryRunButtonClickedEvent
  | SqlEditorQueryCompletedEvent
  | SqlEditorPrettifyClickedEvent
  | SqlEditorSnippetFavoriteUpdatedEvent
  | SqlEditorSaveClickedEvent
  | RoleImpersonationUpdatedEvent
  | SqlEditorDatabaseUpdatedEvent
  | SqlEditorRowLimitUpdatedEvent
  | SqlEditorQuerySourceUpdatedEvent
  | SqlEditorResultTabClickedEvent
  | SqlEditorChartConfigUpdatedEvent
  | SqlEditorInlineAiSubmittedEvent
  | SqlEditorExplainCodeClickedEvent
  | SqlEditorSettingUpdatedEvent
  | LogExplorerQueryRunButtonClickedEvent
  | StorageExplorerNavigateClickedEvent
  | StorageExplorerNavigateSubmittedEvent
  | StoragePublicBucketSelectPolicyRemovedEvent
  | StoragePublicBucketSelectPolicyWarningDismissButtonClickedEvent
  | StudioPricingPlanCtaClickedEvent
  | StudioBillingCancelSubscriptionClickedEvent
  | StudioBillingDowngradeBlockedModalOpenedEvent
  | ProjectTransferPreviewFailedEvent
  | StudioPricingSidePanelOpenedEvent
  | StudioPricingComputeBillingExplainerOpenedEvent
  | StudioPricingPlanChangeDocsLinkClickedEvent
  | StudioPricingPlanChangeConfirmClickedEvent
  | StudioPricingPlanChangeCompletedEvent
  | IndexAdvisorEnableButtonClickedEvent
  | IndexAdvisorBannerDismissButtonClickedEvent
  | IndexAdvisorTabClickedEvent
  | DatabaseConnectionsLiveModeClickedEvent
  | DatabaseConnectionsOverviewMetricCardClickedEvent
  | DatabaseConnectionsFilterUpdatedEvent
  | DatabaseConnectionsBlockerViewClickedEvent
  | ExplorerBannerExposedEvent
  | ExplorerBannerDismissButtonClickedEvent
  | ExplorerBannerCtaButtonClickedEvent
  | ExplorerTempAccessSqlEditorClickedEvent
  | SqlEditorBackExplorerClickedEvent
  | SessionTerminateButtonClickedEvent
  | SessionTerminateSubmittedEvent
  | QueryCancelButtonClickedEvent
  | IndexAdvisorCreateIndexesButtonClickedEvent
  | EdgeFunctionDeployButtonClickedEvent
  | EdgeFunctionDeployUpdatesConfirmClickedEvent
  | EdgeFunctionAiAssistantButtonClickedEvent
  | EdgeFunctionViaEditorButtonClickedEvent
  | EdgeFunctionTemplateClickedEvent
  | EdgeFunctionViaCliButtonClickedEvent
  | EdgeFunctionDeployUpdatesButtonClickedEvent
  | EdgeFunctionTestSendButtonClickedEvent
  | EdgeFunctionTestSidePanelOpenedEvent
  | SupabaseUiCommandCopyButtonClickedEvent
  | SupportTicketSubmittedEvent
  | AiAssistantInSupportFormClickedEvent
  | SupportAssistantFollowUpCardClickedEvent
  | OrganizationMfaEnforcementUpdatedEvent
  | OrgProjectsFilterAppliedEvent
  | OrgProjectsViewModeUpdatedEvent
  | OrgProjectCardActionClickedEvent
  | OrgListSearchSubmittedEvent
  | OrganizationInviteCompletedEvent
  | OrganizationInviteDeclineButtonClickedEvent
  | OrganizationInviteFailedEvent
  | CollationCheckToastExposedEvent
  | CollationCheckToastActionClickedEvent
  | CollationCheckToastDismissButtonClickedEvent
  | ForeignDataWrapperCreatedEvent
  | StorageBucketCreatedEvent
  | StorageBucketVersioningEnabledEvent
  | StorageUrlSigningKeyCreatedEvent
  | StorageUrlSigningKeyUpdatedEvent
  | StorageUrlSigningKeyRemovedEvent
  | StorageBucketLifecycleRuleCreatedEvent
  | StorageBucketLifecycleRuleUpdatedEvent
  | StorageBucketLifecycleRuleRemovedEvent
  | BranchCreateButtonClickedEvent
  | BranchDeleteButtonClickedEvent
  | ProjectNameUpdatedEvent
  | ProjectSettingsValueCopiedEvent
  | ProjectLifecycleActionSubmittedEvent
  | ProjectComplianceModeUpdatedEvent
  | LogVolumeControlUpdatedEvent
  | CustomDomainStepSubmittedEvent
  | CustomDomainDnsRecordCopiedEvent
  | BranchCreateMergeRequestButtonClickedEvent
  | BranchCloseMergeRequestButtonClickedEvent
  | BranchMergeSubmittedEvent
  | BranchMergeCompletedEvent
  | BranchMergeFailedEvent
  | BranchUpdatedEvent
  | BranchReviewWithAssistantClickedEvent
  | BranchSelectorBranchClickedEvent
  | BranchSelectorCreateClickedEvent
  | BranchSelectorManageClickedEvent
  | HomeConnectActionClickedEvent
  | HomeAgentPromptCopiedEvent
  | HomeAgentPromptExperimentExposedEvent
  | ConnectSheetOpenedEvent
  | HomeSectionRowsUpdatedEvent
  | HomeActivityStatClickedEvent
  | HomeProjectUsageServiceClickedEvent
  | HomeProjectUsageChartClickedEvent
  | HomeCustomReportBlockAddedEvent
  | HomeCustomReportBlockRemovedEvent
  | HomeProjectCredentialCopiedEvent
  | HomeCustomReportRefreshClickedEvent
  | HomeNotebookActionClickedEvent
  | DocumentViewButtonClickedEvent
  | HipaaRequestButtonClickedEvent
  | TableCreatedEvent
  | TableDataAddedEvent
  | TableRlsEnabledEvent
  | TableEditorSchemaSelectorUpdatedEvent
  | TableEditorNewItemClickedEvent
  | TableEditorTableSearchSubmittedEvent
  | TableEditorEntityFilterUpdatedEvent
  | TableEditorEntityActionClickedEvent
  | TableColumnCreatedEvent
  | TableColumnUpdatedEvent
  | TableUpdatedEvent
  | TableEditorRowUpdatedEvent
  | TableEditorRowsExportClickedEvent
  | TableEditorCellEditorOpenedEvent
  | TableEditorFilterAppliedEvent
  | TableEditorSortAppliedEvent
  | AuthUsersSearchSubmittedEvent
  | AuthUsersColumnsUpdatedEvent
  | AuthUserCreatedEvent
  | CommandMenuOpenedEvent
  | CommandMenuClosedEvent
  | CommandMenuSearchSubmittedEvent
  | CommandMenuCommandClickedEvent
  | InlineEditorSettingClickedEvent
  | QueueOperationsSettingClickedEvent
  | SidebarOpenedEvent
  | SidebarBehaviorUpdatedEvent
  | LogDrainSaveButtonClickedEvent
  | LogDrainRemovedEvent
  | AuditLogDrainSaveButtonClickedEvent
  | AuditLogDrainRemovedEvent
  | AdvisorDetailOpenedEvent
  | AdvisorAssistantButtonClickedEvent
  | QueryPerformanceExplainWithAiButtonClickedEvent
  | AiPromptCopiedEvent
  | AiAssistantDropdownButtonClickedEvent
  | AiExternalToolClickedEvent
  | ProjectSecurityCtaClickedEvent
  | RequestUpgradeModalOpenedEvent
  | RequestUpgradeSubmittedEvent
  | AddonConfigureButtonClickedEvent
  | AddonSidePanelOpenedEvent
  | DashboardErrorCreatedEvent
  | InlineErrorTroubleshooterExposedEvent
  | InlineErrorTroubleshooterStepClickedEvent
  | InlineErrorTroubleshooterActionClickedEvent
  | IntegrationInstallSubmittedEvent
  | IntegrationUninstallSubmittedEvent
  | IntegrationInstallFailedEvent
  | RlsEventTriggerBannerCreateButtonClickedEvent
  | OrgSubmenuOpenedEvent
  | OrgMenuBackClickedEvent
  | OrgMenuItemClickedEvent
  | ComputeBadgeUpgradeClickedEvent
  | FreeMicroUpgradeBannerDismissedEvent
  | FreeMicroUpgradeBannerCtaClickedEvent
  | PlanUpgradedMicroComputeUpgradeSubmittedEvent
  | UpgradeCtaClickedEvent
  | AccessTokenCreatedEvent
  | AccessTokenCreationSheetDismissedEvent
  | AccessTokenRemovedEvent
  | AccessTokenCopiedEvent
  | CliLoginSessionCreatedEvent
  | CliLoginCodeCopiedEvent
  | AccessTokenStoredCheckboxClickedEvent
  | AccessTokenDoneButtonClickedEvent
  | ResourceExhaustionBannerUpgradeClickedEvent
  | ResourceExhaustionBannerAiAssistantClickedEvent
  | ResourceExhaustionBannerTroubleshootClickedEvent
  | UnifiedLogsRowClickedEvent
  | UnifiedLogsViewsPanelOpenedEvent
  | UnifiedLogsViewAppliedEvent
  | UnifiedLogsViewCreatedEvent
  | UnifiedLogsViewUpdatedEvent
  | UnifiedLogsViewRemovedEvent
  | UnifiedLogsViewModifiedPopoverClosedEvent
  | HeaderHomeLogoClickedEvent
  | HeaderBackToDashboardClickedEvent
  | HeaderExceedingUsageBadgeClickedEvent
  | HeaderMergeRequestButtonClickedEvent
  | HeaderConnectButtonClickedEvent
  | HeaderFeedbackDropdownOpenedEvent
  | HeaderAdvisorButtonClickedEvent
  | HeaderInlineEditorButtonClickedEvent
  | HeaderAssistantButtonClickedEvent
  | ApiKeyCopiedEvent
  | ApiKeyRevealClickedEvent
  | ApiKeyCreatedEvent
  | ApiKeyRemovedEvent
  | LegacyApiKeysUpdatedEvent
  | WarehouseEnabledEvent
  | WarehouseDisabledEvent
