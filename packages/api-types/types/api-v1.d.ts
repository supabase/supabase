/**
 * This file was auto-generated from the OpenAPI specification by Effect Codegen.
 * Do not make direct changes to the file.
 */

export type BranchDetailResponse_Output = {
  readonly ref: string
  readonly region: string
  readonly postgres_version: string
  readonly postgres_engine: string
  readonly release_channel: string
  readonly status:
    | 'INACTIVE'
    | 'ACTIVE_HEALTHY'
    | 'ACTIVE_UNHEALTHY'
    | 'COMING_UP'
    | 'UNKNOWN'
    | 'GOING_DOWN'
    | 'INIT_FAILED'
    | 'REMOVED'
    | 'RESTORING'
    | 'UPGRADING'
    | 'PAUSING'
    | 'RESTORE_FAILED'
    | 'RESTARTING'
    | 'PAUSE_FAILED'
    | 'RESIZING'
    | 'PROMOTING'
    | 'RIGHTSIZING'
  readonly db_host: string
  readonly db_port: number
  readonly db_user?: string
  readonly db_pass?: string
  readonly jwt_secret?: string
}

export type UpdateBranchBody = {
  readonly branch_name?: string
  readonly git_branch?: string
  readonly reset_on_push?: boolean
  readonly persistent?: boolean
  readonly status?:
    | 'CREATING_PROJECT'
    | 'RUNNING_MIGRATIONS'
    | 'MIGRATIONS_PASSED'
    | 'MIGRATIONS_FAILED'
    | 'FUNCTIONS_DEPLOYED'
    | 'FUNCTIONS_FAILED'
  readonly request_review?: boolean
  readonly notify_url?: string
}

export type BranchResponse_Output = {
  readonly id: string
  readonly name: string
  readonly project_ref: string
  readonly parent_project_ref: string
  readonly region: string
  readonly is_default: boolean
  readonly git_branch?: string
  readonly pr_number?: number
  readonly latest_check_run_id?: number
  readonly persistent: boolean
  readonly status:
    | 'CREATING_PROJECT'
    | 'RUNNING_MIGRATIONS'
    | 'MIGRATIONS_PASSED'
    | 'MIGRATIONS_FAILED'
    | 'FUNCTIONS_DEPLOYED'
    | 'FUNCTIONS_FAILED'
  readonly created_at: string
  readonly updated_at: string
  readonly review_requested_at?: string
  readonly with_data: boolean
  readonly notify_url?: string
  readonly deletion_scheduled_at?: string
  readonly preview_project_status?:
    | 'INACTIVE'
    | 'ACTIVE_HEALTHY'
    | 'ACTIVE_UNHEALTHY'
    | 'COMING_UP'
    | 'UNKNOWN'
    | 'GOING_DOWN'
    | 'INIT_FAILED'
    | 'REMOVED'
    | 'RESTORING'
    | 'UPGRADING'
    | 'PAUSING'
    | 'RESTORE_FAILED'
    | 'RESTARTING'
    | 'PAUSE_FAILED'
    | 'RESIZING'
    | 'PROMOTING'
    | 'RIGHTSIZING'
}

export type PlanGateErrorBody = {
  readonly message: string
  readonly error?: {
    readonly code: 'entitlement_required'
    readonly feature: string
    readonly upgrade_url?: string
  }
}

export type BranchDeleteResponse_Output = { readonly message: 'ok' }

export type BranchActionBody = { readonly migration_version?: string }

export type BranchUpdateResponse_Output = {
  readonly workflow_run_id: string
  readonly message: 'ok'
}

export type BranchRestoreResponse_Output = { readonly message: 'Branch restoration initiated' }

export type V1ProjectWithDatabaseResponse_Output = {
  readonly id: string
  readonly ref: string
  readonly organization_id: string
  readonly organization_slug: string
  readonly name: string
  readonly region: string
  readonly created_at: string
  readonly status:
    | 'INACTIVE'
    | 'ACTIVE_HEALTHY'
    | 'ACTIVE_UNHEALTHY'
    | 'COMING_UP'
    | 'UNKNOWN'
    | 'GOING_DOWN'
    | 'INIT_FAILED'
    | 'REMOVED'
    | 'RESTORING'
    | 'UPGRADING'
    | 'PAUSING'
    | 'RESTORE_FAILED'
    | 'RESTARTING'
    | 'PAUSE_FAILED'
    | 'RESIZING'
    | 'PROMOTING'
    | 'RIGHTSIZING'
  readonly database: {
    readonly host: string
    readonly version: string
    readonly postgres_engine: string
    readonly release_channel: string
  }
}

export type V1CreateProjectBody = {
  readonly db_pass: string
  readonly name: string
  readonly organization_id?: string
  readonly organization_slug: string
  readonly plan?: 'free' | 'pro'
  readonly region?:
    | 'us-east-1'
    | 'us-east-2'
    | 'us-west-1'
    | 'us-west-2'
    | 'ap-east-1'
    | 'ap-southeast-1'
    | 'ap-northeast-1'
    | 'ap-northeast-2'
    | 'ap-southeast-2'
    | 'eu-west-1'
    | 'eu-west-2'
    | 'eu-west-3'
    | 'eu-north-1'
    | 'eu-central-1'
    | 'eu-central-2'
    | 'ca-central-1'
    | 'ap-south-1'
    | 'sa-east-1'
  readonly region_selection?:
    | {
        readonly type: 'specific'
        readonly code:
          | 'us-east-1'
          | 'us-east-2'
          | 'us-west-1'
          | 'us-west-2'
          | 'ap-east-1'
          | 'ap-southeast-1'
          | 'ap-northeast-1'
          | 'ap-northeast-2'
          | 'ap-southeast-2'
          | 'eu-west-1'
          | 'eu-west-2'
          | 'eu-west-3'
          | 'eu-north-1'
          | 'eu-central-1'
          | 'eu-central-2'
          | 'ca-central-1'
          | 'ap-south-1'
          | 'sa-east-1'
      }
    | { readonly type: 'smartGroup'; readonly code: 'americas' | 'emea' | 'apac' }
  readonly kps_enabled?: boolean
  readonly desired_instance_size?:
    | 'nano'
    | 'micro'
    | 'small'
    | 'medium'
    | 'large'
    | 'xlarge'
    | '2xlarge'
    | '4xlarge'
    | '8xlarge'
    | '12xlarge'
    | '16xlarge'
    | '24xlarge'
    | '24xlarge_optimized_memory'
    | '24xlarge_optimized_cpu'
    | '24xlarge_high_memory'
    | '48xlarge'
    | '48xlarge_optimized_memory'
    | '48xlarge_optimized_cpu'
    | '48xlarge_high_memory'
  readonly template_url?: string
  readonly release_channel?: null
  readonly postgres_engine?: null
  readonly high_availability?: boolean
  readonly db_sql?: string
  readonly auth_site_url?: string
  readonly data_api_exposed_schemas?: globalThis.ReadonlyArray<string>
  readonly data_api_use_api_schema?: boolean
  readonly data_api_revoke_default_privileges?: boolean
  readonly github_installation_id?: number
  readonly github_repository_id?: number
}

export type V1ProjectResponse_Output = {
  readonly id: string
  readonly ref: string
  readonly organization_id: string
  readonly organization_slug: string
  readonly name: string
  readonly region: string
  readonly created_at: string
  readonly status:
    | 'INACTIVE'
    | 'ACTIVE_HEALTHY'
    | 'ACTIVE_UNHEALTHY'
    | 'COMING_UP'
    | 'UNKNOWN'
    | 'GOING_DOWN'
    | 'INIT_FAILED'
    | 'REMOVED'
    | 'RESTORING'
    | 'UPGRADING'
    | 'PAUSING'
    | 'RESTORE_FAILED'
    | 'RESTARTING'
    | 'PAUSE_FAILED'
    | 'RESIZING'
    | 'PROMOTING'
    | 'RIGHTSIZING'
}

export type RegionsInfoV1_Output = {
  readonly recommendations: {
    readonly smartGroup: {
      readonly name: string
      readonly code: 'americas' | 'emea' | 'apac'
      readonly type: 'smartGroup'
    }
    readonly specific: globalThis.ReadonlyArray<{
      readonly name: string
      readonly code:
        | 'us-east-1'
        | 'us-east-2'
        | 'us-west-1'
        | 'us-west-2'
        | 'ap-southeast-1'
        | 'ap-northeast-1'
        | 'ap-northeast-2'
        | 'ap-east-1'
        | 'ap-southeast-2'
        | 'eu-west-1'
        | 'eu-west-2'
        | 'eu-west-3'
        | 'eu-north-1'
        | 'eu-central-1'
        | 'eu-central-2'
        | 'ca-central-1'
        | 'ap-south-1'
        | 'sa-east-1'
      readonly type: 'specific'
      readonly provider: 'AWS' | 'AWS_K8S' | 'AWS_NIMBUS' | 'AWS_SPARK'
      readonly status?: 'capacity' | 'other'
    }>
  }
  readonly all: {
    readonly smartGroup: globalThis.ReadonlyArray<{
      readonly name: string
      readonly code: 'americas' | 'emea' | 'apac'
      readonly type: 'smartGroup'
    }>
    readonly specific: globalThis.ReadonlyArray<{
      readonly name: string
      readonly code:
        | 'us-east-1'
        | 'us-east-2'
        | 'us-west-1'
        | 'us-west-2'
        | 'ap-southeast-1'
        | 'ap-northeast-1'
        | 'ap-northeast-2'
        | 'ap-east-1'
        | 'ap-southeast-2'
        | 'eu-west-1'
        | 'eu-west-2'
        | 'eu-west-3'
        | 'eu-north-1'
        | 'eu-central-1'
        | 'eu-central-2'
        | 'ca-central-1'
        | 'ap-south-1'
        | 'sa-east-1'
      readonly type: 'specific'
      readonly provider: 'AWS' | 'AWS_K8S' | 'AWS_NIMBUS' | 'AWS_SPARK'
      readonly status?: 'capacity' | 'other'
    }>
  }
}

export type OrganizationResponseV1_Output = {
  readonly id: string
  readonly slug: string
  readonly name: string
}

export type CreateOrganizationV1 = { readonly name: string }

export type OAuthTokenBody = {
  readonly grant_type?:
    | 'authorization_code'
    | 'refresh_token'
    | 'urn:ietf:params:oauth:grant-type:jwt-bearer'
  readonly client_id?: string
  readonly client_secret?: string
  readonly code?: string
  readonly code_verifier?: string
  readonly redirect_uri?: string
  readonly refresh_token?: string
  readonly assertion?: string
  readonly resource?: string
  readonly scope?: string
}

export type OAuthTokenResponse_Output = {
  readonly access_token: string
  readonly refresh_token?: string
  readonly expires_in: number
  readonly token_type: 'Bearer'
  readonly scope?: string
  readonly project_refs: globalThis.ReadonlyArray<string> | null
}

export type OAuthRevokeTokenBody = {
  readonly client_id: string
  readonly client_secret: string
  readonly refresh_token: string
}

export type SnippetList_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly id: string
    readonly inserted_at: string
    readonly updated_at: string
    readonly type: 'sql'
    readonly visibility: 'user' | 'project' | 'org' | 'public'
    readonly name: string
    readonly description: string | null
    readonly project: { readonly id: number; readonly name: string }
    readonly owner: { readonly id: number; readonly username: string }
    readonly updated_by: { readonly id: number; readonly username: string }
    readonly favorite: boolean
  }>
  readonly cursor?: string
}

export type SnippetResponse_Output = {
  readonly id: string
  readonly inserted_at: string
  readonly updated_at: string
  readonly type: 'sql'
  readonly visibility: 'user' | 'project' | 'org' | 'public'
  readonly name: string
  readonly description: string | null
  readonly project: { readonly id: number; readonly name: string }
  readonly owner: { readonly id: number; readonly username: string }
  readonly updated_by: { readonly id: number; readonly username: string }
  readonly favorite: boolean
  readonly content: {
    readonly favorite?: boolean
    readonly schema_version?: string
    readonly sql: string
  }
}

export type V1ProfileResponse_Output = {
  readonly gotrue_id: string
  readonly primary_email: string | null
  readonly username: string
}

export type ListActionRunResponse_Output = globalThis.ReadonlyArray<{
  readonly id: string
  readonly branch_id: string
  readonly run_steps: globalThis.ReadonlyArray<{
    readonly name: 'clone' | 'pull' | 'health' | 'configure' | 'migrate' | 'seed' | 'deploy'
    readonly status:
      | 'CREATED'
      | 'DEAD'
      | 'EXITED'
      | 'PAUSED'
      | 'REMOVING'
      | 'RESTARTING'
      | 'RUNNING'
    readonly created_at: string
    readonly updated_at: string
  }>
  readonly git_config?: unknown
  readonly workdir: string | null
  readonly check_run_id: number | null
  readonly created_at: string
  readonly updated_at: string
}>

export type ActionRunResponse_Output = {
  readonly id: string
  readonly branch_id: string
  readonly run_steps: globalThis.ReadonlyArray<{
    readonly name: 'clone' | 'pull' | 'health' | 'configure' | 'migrate' | 'seed' | 'deploy'
    readonly status:
      | 'CREATED'
      | 'DEAD'
      | 'EXITED'
      | 'PAUSED'
      | 'REMOVING'
      | 'RESTARTING'
      | 'RUNNING'
    readonly created_at: string
    readonly updated_at: string
  }>
  readonly git_config?: unknown
  readonly workdir: string | null
  readonly check_run_id: number | null
  readonly created_at: string
  readonly updated_at: string
}

export type ActionRunApiError = {
  readonly step: 'clone' | 'pull' | 'health' | 'configure' | 'migrate' | 'seed' | 'deploy'
  readonly method: string
  readonly path: string
  readonly status_code: number
}

export type UpdateRunStatusBody = {
  readonly clone?: 'CREATED' | 'DEAD' | 'EXITED' | 'PAUSED' | 'REMOVING' | 'RESTARTING' | 'RUNNING'
  readonly pull?: 'CREATED' | 'DEAD' | 'EXITED' | 'PAUSED' | 'REMOVING' | 'RESTARTING' | 'RUNNING'
  readonly health?: 'CREATED' | 'DEAD' | 'EXITED' | 'PAUSED' | 'REMOVING' | 'RESTARTING' | 'RUNNING'
  readonly configure?:
    | 'CREATED'
    | 'DEAD'
    | 'EXITED'
    | 'PAUSED'
    | 'REMOVING'
    | 'RESTARTING'
    | 'RUNNING'
  readonly migrate?:
    | 'CREATED'
    | 'DEAD'
    | 'EXITED'
    | 'PAUSED'
    | 'REMOVING'
    | 'RESTARTING'
    | 'RUNNING'
  readonly seed?: 'CREATED' | 'DEAD' | 'EXITED' | 'PAUSED' | 'REMOVING' | 'RESTARTING' | 'RUNNING'
  readonly deploy?: 'CREATED' | 'DEAD' | 'EXITED' | 'PAUSED' | 'REMOVING' | 'RESTARTING' | 'RUNNING'
  readonly api_errors?: globalThis.ReadonlyArray<ActionRunApiError>
}

export type UpdateRunStatusResponse_Output = { readonly message: 'ok' }

export type ApiKeyResponse_Output = {
  readonly api_key?: string | null
  readonly id?: string | null
  readonly type?: 'legacy' | 'publishable' | 'secret' | null
  readonly prefix?: string | null
  readonly name: string
  readonly description?: string | null
  readonly hash?: string | null
  readonly secret_jwt_template?: { readonly [x: string]: unknown } | null
  readonly inserted_at?: string | null
  readonly updated_at?: string | null
}

export type LegacyApiKeysResponse_Output = { readonly enabled: boolean }

export type CreateApiKeyBody = {
  readonly type: 'publishable' | 'secret'
  readonly name: string
  readonly description?: string | null
  readonly secret_jwt_template?: { readonly [x: string]: unknown } | null
}

export type UpdateApiKeyBody = {
  readonly name?: string
  readonly description?: string | null
  readonly secret_jwt_template?: { readonly [x: string]: unknown } | null
}

export type CreateBranchBody = {
  readonly branch_name: string
  readonly git_branch?: string
  readonly is_default?: boolean
  readonly persistent?: boolean
  readonly region?: string
  readonly desired_instance_size?:
    | 'pico'
    | 'nano'
    | 'micro'
    | 'small'
    | 'medium'
    | 'large'
    | 'xlarge'
    | '2xlarge'
    | '4xlarge'
    | '8xlarge'
    | '12xlarge'
    | '16xlarge'
    | '24xlarge'
    | '24xlarge_optimized_memory'
    | '24xlarge_optimized_cpu'
    | '24xlarge_high_memory'
    | '48xlarge'
    | '48xlarge_optimized_memory'
    | '48xlarge_optimized_cpu'
    | '48xlarge_high_memory'
  readonly release_channel?: 'internal' | 'alpha' | 'beta' | 'ga' | 'withdrawn' | 'preview'
  readonly postgres_engine?: '15' | '17' | '17-oriole'
  readonly secrets?: { readonly [x: string]: string }
  readonly with_data?: boolean
  readonly notify_url?: string
}

export type JsonValue_Output =
  | string
  | number
  | boolean
  | null
  | globalThis.ReadonlyArray<JsonValue_Output>
  | { readonly [x: string]: JsonValue_Output }

export type UpdateCustomHostnameResponse_Output = {
  readonly status:
    | '1_not_started'
    | '2_initiated'
    | '3_challenge_verified'
    | '4_origin_setup_completed'
    | '5_services_reconfigured'
  readonly custom_hostname?: string
  readonly data: {
    readonly success: boolean
    readonly errors: globalThis.ReadonlyArray<JsonValue_Output>
    readonly messages: globalThis.ReadonlyArray<JsonValue_Output>
    readonly result: {
      readonly id: string
      readonly hostname: string
      readonly ssl?: {
        readonly status?: string
        readonly validation_records?: globalThis.ReadonlyArray<{
          readonly txt_name?: string
          readonly txt_value?: string
        }>
        readonly validation_errors?: globalThis.ReadonlyArray<{ readonly message: string }>
      }
      readonly ownership_verification?: {
        readonly type?: string
        readonly name?: string
        readonly value?: string
      }
      readonly custom_origin_server?: string
      readonly verification_errors?: globalThis.ReadonlyArray<string>
      readonly status?: string
    }
  }
}

export type UpdateCustomHostnameBody = { readonly custom_hostname: string }

export type JitAccessRequestRequest = { readonly state: 'enabled' | 'disabled' }

export type NetworkBanResponse_Output = {
  readonly banned_ipv4_addresses: globalThis.ReadonlyArray<string>
}

export type NetworkBanResponseEnriched_Output = {
  readonly banned_ipv4_addresses: globalThis.ReadonlyArray<{
    readonly banned_address: string
    readonly identifier: string
    readonly type: string
  }>
}

export type RemoveNetworkBanRequest = {
  readonly ipv4_addresses: globalThis.ReadonlyArray<string>
  readonly requester_ip?: boolean
  readonly identifier?: string
}

export type NetworkRestrictionsResponse_Output = {
  readonly entitlement: 'disallowed' | 'allowed'
  readonly config: {
    readonly dbAllowedCidrs?: globalThis.ReadonlyArray<string>
    readonly dbAllowedCidrsV6?: globalThis.ReadonlyArray<string>
  }
  readonly old_config?: {
    readonly dbAllowedCidrs?: globalThis.ReadonlyArray<string>
    readonly dbAllowedCidrsV6?: globalThis.ReadonlyArray<string>
  }
  readonly pending_config?: {
    readonly dbAllowedCidrs?: globalThis.ReadonlyArray<string>
    readonly dbAllowedCidrsV6?: globalThis.ReadonlyArray<string>
  }
  readonly pending_requested_at?: string
  readonly status: 'stored' | 'applied'
  readonly updated_at?: string
  readonly applied_at?: string
}

export type NetworkRestrictionsRequest = {
  readonly dbAllowedCidrs?: globalThis.ReadonlyArray<string>
  readonly dbAllowedCidrsV6?: globalThis.ReadonlyArray<string>
}

export type NetworkRestrictionsPatchRequest = {
  readonly add?: {
    readonly dbAllowedCidrs?: globalThis.ReadonlyArray<string>
    readonly dbAllowedCidrsV6?: globalThis.ReadonlyArray<string>
  }
  readonly remove?: {
    readonly dbAllowedCidrs?: globalThis.ReadonlyArray<string>
    readonly dbAllowedCidrsV6?: globalThis.ReadonlyArray<string>
  }
}

export type NetworkRestrictionsV2Response_Output = {
  readonly entitlement: 'disallowed' | 'allowed'
  readonly config: {
    readonly dbAllowedCidrs?: globalThis.ReadonlyArray<{
      readonly address: string
      readonly type: 'v4' | 'v6'
    }>
  }
  readonly old_config?: {
    readonly dbAllowedCidrs?: globalThis.ReadonlyArray<{
      readonly address: string
      readonly type: 'v4' | 'v6'
    }>
  }
  readonly updated_at?: string
  readonly applied_at?: string
  readonly status: 'stored' | 'applied'
}

export type NetworkRestrictionsReviewRequest = {
  readonly action: 'apply' | 'reject'
  readonly requested_at: string
}

export type PgsodiumConfigResponse_Output = { readonly root_key: string }

export type UpdatePgsodiumConfigBody = { readonly root_key: string }

export type PostgrestConfigWithJWTSecretResponse_Output = {
  readonly db_schema: string
  readonly max_rows: number
  readonly db_extra_search_path: string
  readonly db_pool: number | null
  readonly db_pool_acquisition_timeout: number | null
  readonly db_pool_max_lifetime: number | null
  readonly db_pool_max_idletime: number | null
  readonly jwt_secret?: string
}

export type V1UpdatePostgrestConfigBody = {
  readonly db_extra_search_path?: string
  readonly db_schema?: string
  readonly max_rows?: number
  readonly db_pool?: number
  readonly db_pool_acquisition_timeout?: number
  readonly db_pool_max_lifetime?: number
  readonly db_pool_max_idletime?: number
}

export type V1PostgrestConfigResponse_Output = {
  readonly db_schema: string
  readonly max_rows: number
  readonly db_extra_search_path: string
  readonly db_pool: number | null
  readonly db_pool_acquisition_timeout: number | null
  readonly db_pool_max_lifetime: number | null
  readonly db_pool_max_idletime: number | null
}

export type V1ProjectRefResponse_Output = {
  readonly id: number
  readonly ref: string
  readonly name: string
}

export type V1UpdateProjectBody = { readonly name: string }

export type SecretResponse_Output = {
  readonly name: string
  readonly value: string
  readonly updated_at?: string
}

export type CreateSecretBody = globalThis.ReadonlyArray<{
  readonly name: string
  readonly value: string
}>

export type DeleteSecretsBody = globalThis.ReadonlyArray<string>

export type SslEnforcementResponse_Output = {
  readonly currentConfig: { readonly database: boolean }
  readonly appliedSuccessfully: boolean
}

export type SslEnforcementRequest = { readonly requestedConfig: { readonly database: boolean } }

export type TypescriptResponse_Output = { readonly types: string }

export type VanitySubdomainConfigResponse_Output = {
  readonly status: 'not-used' | 'custom-domain-used' | 'active'
  readonly custom_domain?: string
}

export type VanitySubdomainBody = { readonly vanity_subdomain: string }

export type SubdomainAvailabilityResponse_Output = { readonly available: boolean }

export type ActivateVanitySubdomainResponse_Output = { readonly custom_domain: string }

export type UpgradeDatabaseBody = {
  readonly target_version: string
  readonly release_channel?: 'internal' | 'alpha' | 'beta' | 'ga' | 'withdrawn' | 'preview'
}

export type ProjectUpgradeInitiateResponse_Output = { readonly tracking_id: string }

export type ProjectUpgradeEligibilityResponse_Output = {
  readonly eligible: boolean
  readonly current_app_version: string
  readonly current_app_version_release_channel:
    | 'internal'
    | 'alpha'
    | 'beta'
    | 'ga'
    | 'withdrawn'
    | 'preview'
  readonly latest_app_version: string
  readonly target_upgrade_versions: globalThis.ReadonlyArray<{
    readonly postgres_version: '13' | '14' | '15' | '17' | '17-oriole'
    readonly release_channel: 'internal' | 'alpha' | 'beta' | 'ga' | 'withdrawn' | 'preview'
    readonly app_version: string
  }>
  readonly duration_estimate_hours: number
  readonly legacy_auth_custom_roles: globalThis.ReadonlyArray<string>
  readonly objects_to_be_dropped: globalThis.ReadonlyArray<string>
  readonly unsupported_extensions: globalThis.ReadonlyArray<string>
  readonly user_defined_objects_in_internal_schemas: globalThis.ReadonlyArray<string>
  readonly validation_errors: globalThis.ReadonlyArray<
    | {
        readonly type: 'objects_depending_on_pg_cron'
        readonly dependents: globalThis.ReadonlyArray<string>
      }
    | {
        readonly type: 'indexes_referencing_ll_to_earth'
        readonly schema_name: string
        readonly table_name: string
        readonly index_name: string
      }
    | {
        readonly type: 'function_using_obsolete_lang'
        readonly schema_name: string
        readonly function_name: string
        readonly lang_name: string
      }
    | { readonly type: 'unsupported_extension'; readonly extension_name: string }
    | {
        readonly type: 'unsupported_fdw_handler'
        readonly fdw_name: string
        readonly fdw_handler_name: string
      }
    | {
        readonly type: 'unlogged_table_with_persistent_sequence'
        readonly schema_name: string
        readonly table_name: string
        readonly sequence_name: string
      }
    | {
        readonly type: 'user_defined_objects_in_internal_schemas'
        readonly obj_type: 'table' | 'function'
        readonly schema_name: string
        readonly obj_name: string
      }
    | { readonly type: 'active_replication_slot'; readonly slot_name: string }
    | {
        readonly type: 'table_using_reg_type'
        readonly schema_name: string
        readonly table_name: string
        readonly column_name: string
        readonly type_name: string
      }
    | {
        readonly type: 'table_using_aclitem_type'
        readonly schema_name: string
        readonly table_name: string
        readonly column_name: string
        readonly type_name: string
      }
    | { readonly type: 'x86_architecture' }
    | { readonly type: 'project_hibernating' }
  >
  readonly warnings: globalThis.ReadonlyArray<
    | { readonly type: 'pg_graphql_introspection_change' }
    | { readonly type: 'ltree_reindex_required' }
    | { readonly type: 'operator_estimator_gate' }
    | { readonly type: 'btree_gist_nan_reindex' }
    | { readonly type: 'collation_reindex_required' }
  >
}

export type DatabaseUpgradeStatusResponse_Output = {
  readonly databaseUpgradeStatus: {
    readonly initiated_at: string
    readonly latest_status_at: string
    readonly target_version: string
    readonly error?:
      | '1_upgraded_instance_launch_failed'
      | '2_volume_detachchment_from_upgraded_instance_failed'
      | '3_volume_attachment_to_original_instance_failed'
      | '4_data_upgrade_initiation_failed'
      | '5_data_upgrade_completion_failed'
      | '6_volume_detachchment_from_original_instance_failed'
      | '7_volume_attachment_to_upgraded_instance_failed'
      | '8_upgrade_completion_failed'
      | '9_post_physical_backup_failed'
    readonly progress?:
      | '0_requested'
      | '1_started'
      | '2_launched_upgraded_instance'
      | '3_detached_volume_from_upgraded_instance'
      | '4_attached_volume_to_original_instance'
      | '5_initiated_data_upgrade'
      | '6_completed_data_upgrade'
      | '7_detached_volume_from_original_instance'
      | '8_attached_volume_to_upgraded_instance'
      | '9_completed_upgrade'
      | '10_completed_post_physical_backup'
    readonly status: number
  } | null
}

export type ReadOnlyStatusResponse_Output = {
  readonly enabled: boolean
  readonly override_enabled: boolean
  readonly override_active_until: string
}

export type SetUpReadReplicaBody = {
  readonly read_replica_region:
    | 'us-east-1'
    | 'us-east-2'
    | 'us-west-1'
    | 'us-west-2'
    | 'ap-east-1'
    | 'ap-southeast-1'
    | 'ap-northeast-1'
    | 'ap-northeast-2'
    | 'ap-southeast-2'
    | 'eu-west-1'
    | 'eu-west-2'
    | 'eu-west-3'
    | 'eu-north-1'
    | 'eu-central-1'
    | 'eu-central-2'
    | 'ca-central-1'
    | 'ap-south-1'
    | 'sa-east-1'
}

export type RemoveReadReplicaBody = { readonly database_identifier: string }

export type V1ServiceHealthResponse_Output = {
  readonly name:
    | 'auth'
    | 'db'
    | 'db_postgres_user'
    | 'pooler'
    | 'realtime'
    | 'rest'
    | 'storage'
    | 'pg_bouncer'
  readonly healthy: boolean
  readonly status: 'COMING_UP' | 'ACTIVE_HEALTHY' | 'UNHEALTHY'
  readonly info?:
    | { readonly name: 'GoTrue'; readonly version: string; readonly description: string }
    | {
        readonly healthy: boolean
        readonly db_connected: boolean
        readonly replication_connected: boolean
        readonly connected_cluster: number
      }
    | { readonly db_schema: string }
  readonly error?: string
}

export type SigningKeyResponse_Output = {
  readonly id: string
  readonly algorithm: 'EdDSA' | 'ES256' | 'RS256' | 'HS256'
  readonly status: 'in_use' | 'previously_used' | 'revoked' | 'standby'
  readonly public_jwk: unknown
  readonly created_at: string
  readonly updated_at: string
}

export type CreateSigningKeyBody = {
  readonly algorithm: 'EdDSA' | 'ES256' | 'RS256' | 'HS256'
  readonly status?: 'in_use' | 'standby'
  readonly private_jwk?:
    | {
        readonly kid?: string
        readonly use?: 'sig'
        readonly key_ops?: globalThis.ReadonlyArray<'sign' | 'verify'>
        readonly ext?: true
        readonly kty: 'RSA'
        readonly alg?: 'RS256'
        readonly n: string
        readonly e: 'AQAB'
        readonly d: string
        readonly p: string
        readonly q: string
        readonly dp: string
        readonly dq: string
        readonly qi: string
      }
    | {
        readonly kid?: string
        readonly use?: 'sig'
        readonly key_ops?: globalThis.ReadonlyArray<'sign' | 'verify'>
        readonly ext?: true
        readonly kty: 'EC'
        readonly alg?: 'ES256'
        readonly crv: 'P-256'
        readonly x: string
        readonly y: string
        readonly d: string
      }
    | {
        readonly kid?: string
        readonly use?: 'sig'
        readonly key_ops?: globalThis.ReadonlyArray<'sign' | 'verify'>
        readonly ext?: true
        readonly kty: 'OKP'
        readonly alg?: 'EdDSA'
        readonly crv: 'Ed25519'
        readonly x: string
        readonly d: string
      }
    | {
        readonly kid?: string
        readonly use?: 'sig'
        readonly key_ops?: globalThis.ReadonlyArray<'sign' | 'verify'>
        readonly ext?: true
        readonly kty: 'oct'
        readonly alg?: 'HS256'
        readonly k: string
      }
}

export type SigningKeysResponse_Output = {
  readonly keys: globalThis.ReadonlyArray<{
    readonly id: string
    readonly algorithm: 'EdDSA' | 'ES256' | 'RS256' | 'HS256'
    readonly status: 'in_use' | 'previously_used' | 'revoked' | 'standby'
    readonly public_jwk: unknown
    readonly created_at: string
    readonly updated_at: string
  }>
}

export type UpdateSigningKeyBody = {
  readonly status: 'in_use' | 'previously_used' | 'revoked' | 'standby'
}

export type AuthConfigResponse_Output = {
  readonly api_max_request_duration: number | null
  readonly db_max_pool_size: number | null
  readonly db_max_pool_size_unit: 'connections' | 'percent' | null
  readonly disable_signup: boolean | null
  readonly external_anonymous_users_enabled: boolean | null
  readonly external_apple_additional_client_ids: string | null
  readonly external_apple_client_id: string | null
  readonly external_apple_email_optional: boolean | null
  readonly external_apple_enabled: boolean | null
  readonly external_apple_secret: string | null
  readonly external_azure_client_id: string | null
  readonly external_azure_email_optional: boolean | null
  readonly external_azure_enabled: boolean | null
  readonly external_azure_secret: string | null
  readonly external_azure_url: string | null
  readonly external_bitbucket_client_id: string | null
  readonly external_bitbucket_email_optional: boolean | null
  readonly external_bitbucket_enabled: boolean | null
  readonly external_bitbucket_secret: string | null
  readonly external_discord_client_id: string | null
  readonly external_discord_email_optional: boolean | null
  readonly external_discord_enabled: boolean | null
  readonly external_discord_secret: string | null
  readonly external_email_enabled: boolean | null
  readonly external_facebook_client_id: string | null
  readonly external_facebook_email_optional: boolean | null
  readonly external_facebook_enabled: boolean | null
  readonly external_facebook_secret: string | null
  readonly external_figma_client_id: string | null
  readonly external_figma_email_optional: boolean | null
  readonly external_figma_enabled: boolean | null
  readonly external_figma_secret: string | null
  readonly external_github_client_id: string | null
  readonly external_github_email_optional: boolean | null
  readonly external_github_enabled: boolean | null
  readonly external_github_secret: string | null
  readonly external_gitlab_client_id: string | null
  readonly external_gitlab_email_optional: boolean | null
  readonly external_gitlab_enabled: boolean | null
  readonly external_gitlab_secret: string | null
  readonly external_gitlab_url: string | null
  readonly external_google_additional_client_ids: string | null
  readonly external_google_client_id: string | null
  readonly external_google_email_optional: boolean | null
  readonly external_google_enabled: boolean | null
  readonly external_google_secret: string | null
  readonly external_google_skip_nonce_check: boolean | null
  readonly external_kakao_client_id: string | null
  readonly external_kakao_email_optional: boolean | null
  readonly external_kakao_enabled: boolean | null
  readonly external_kakao_secret: string | null
  readonly external_keycloak_client_id: string | null
  readonly external_keycloak_email_optional: boolean | null
  readonly external_keycloak_enabled: boolean | null
  readonly external_keycloak_secret: string | null
  readonly external_keycloak_url: string | null
  readonly external_linkedin_oidc_client_id: string | null
  readonly external_linkedin_oidc_email_optional: boolean | null
  readonly external_linkedin_oidc_enabled: boolean | null
  readonly external_linkedin_oidc_secret: string | null
  readonly external_slack_oidc_client_id: string | null
  readonly external_slack_oidc_email_optional: boolean | null
  readonly external_slack_oidc_enabled: boolean | null
  readonly external_slack_oidc_secret: string | null
  readonly external_notion_client_id: string | null
  readonly external_notion_email_optional: boolean | null
  readonly external_notion_enabled: boolean | null
  readonly external_notion_secret: string | null
  readonly external_phone_enabled: boolean | null
  readonly external_slack_client_id: string | null
  readonly external_slack_email_optional: boolean | null
  readonly external_slack_enabled: boolean | null
  readonly external_slack_secret: string | null
  readonly external_spotify_client_id: string | null
  readonly external_spotify_email_optional: boolean | null
  readonly external_spotify_enabled: boolean | null
  readonly external_spotify_secret: string | null
  readonly external_twitch_client_id: string | null
  readonly external_twitch_email_optional: boolean | null
  readonly external_twitch_enabled: boolean | null
  readonly external_twitch_secret: string | null
  readonly external_twitter_client_id: string | null
  readonly external_twitter_email_optional: boolean | null
  readonly external_twitter_enabled: boolean | null
  readonly external_twitter_secret: string | null
  readonly external_x_client_id: string | null
  readonly external_x_email_optional: boolean | null
  readonly external_x_enabled: boolean | null
  readonly external_x_secret: string | null
  readonly external_workos_client_id: string | null
  readonly external_workos_enabled: boolean | null
  readonly external_workos_secret: string | null
  readonly external_workos_url: string | null
  readonly external_web3_solana_enabled: boolean | null
  readonly external_web3_ethereum_enabled: boolean | null
  readonly external_zoom_client_id: string | null
  readonly external_zoom_email_optional: boolean | null
  readonly external_zoom_enabled: boolean | null
  readonly external_zoom_secret: string | null
  readonly hook_custom_access_token_enabled: boolean | null
  readonly hook_custom_access_token_uri: string | null
  readonly hook_custom_access_token_secrets: string | null
  readonly hook_mfa_verification_attempt_enabled: boolean | null
  readonly hook_mfa_verification_attempt_uri: string | null
  readonly hook_mfa_verification_attempt_secrets: string | null
  readonly hook_password_verification_attempt_enabled: boolean | null
  readonly hook_password_verification_attempt_uri: string | null
  readonly hook_password_verification_attempt_secrets: string | null
  readonly hook_send_sms_enabled: boolean | null
  readonly hook_send_sms_uri: string | null
  readonly hook_send_sms_secrets: string | null
  readonly hook_send_email_enabled: boolean | null
  readonly hook_send_email_uri: string | null
  readonly hook_send_email_secrets: string | null
  readonly hook_before_user_created_enabled: boolean | null
  readonly hook_before_user_created_uri: string | null
  readonly hook_before_user_created_secrets: string | null
  readonly hook_after_user_created_enabled: boolean | null
  readonly hook_after_user_created_uri: string | null
  readonly hook_after_user_created_secrets: string | null
  readonly jwt_exp: number | null
  readonly mailer_allow_unverified_email_sign_ins: boolean | null
  readonly mailer_autoconfirm: boolean | null
  readonly mailer_otp_exp: number
  readonly mailer_otp_length: number | null
  readonly mailer_secure_email_change_enabled: boolean | null
  readonly mailer_subjects_confirmation: string | null
  readonly mailer_subjects_email_change: string | null
  readonly mailer_subjects_invite: string | null
  readonly mailer_subjects_magic_link: string | null
  readonly mailer_subjects_reauthentication: string | null
  readonly mailer_subjects_recovery: string | null
  readonly mailer_subjects_password_changed_notification: string | null
  readonly mailer_subjects_email_changed_notification: string | null
  readonly mailer_subjects_phone_changed_notification: string | null
  readonly mailer_subjects_mfa_factor_enrolled_notification: string | null
  readonly mailer_subjects_mfa_factor_unenrolled_notification: string | null
  readonly mailer_subjects_identity_linked_notification: string | null
  readonly mailer_subjects_identity_unlinked_notification: string | null
  readonly mailer_templates_confirmation_content: string | null
  readonly mailer_templates_email_change_content: string | null
  readonly mailer_templates_invite_content: string | null
  readonly mailer_templates_magic_link_content: string | null
  readonly mailer_templates_reauthentication_content: string | null
  readonly mailer_templates_recovery_content: string | null
  readonly mailer_templates_password_changed_notification_content: string | null
  readonly mailer_templates_email_changed_notification_content: string | null
  readonly mailer_templates_phone_changed_notification_content: string | null
  readonly mailer_templates_mfa_factor_enrolled_notification_content: string | null
  readonly mailer_templates_mfa_factor_unenrolled_notification_content: string | null
  readonly mailer_templates_identity_linked_notification_content: string | null
  readonly mailer_templates_identity_unlinked_notification_content: string | null
  readonly mailer_notifications_password_changed_enabled: boolean | null
  readonly mailer_notifications_email_changed_enabled: boolean | null
  readonly mailer_notifications_phone_changed_enabled: boolean | null
  readonly mailer_notifications_mfa_factor_enrolled_enabled: boolean | null
  readonly mailer_notifications_mfa_factor_unenrolled_enabled: boolean | null
  readonly mailer_notifications_identity_linked_enabled: boolean | null
  readonly mailer_notifications_identity_unlinked_enabled: boolean | null
  readonly mfa_max_enrolled_factors: number | null
  readonly mfa_totp_enroll_enabled: boolean | null
  readonly mfa_totp_verify_enabled: boolean | null
  readonly mfa_phone_enroll_enabled: boolean | null
  readonly mfa_phone_verify_enabled: boolean | null
  readonly mfa_web_authn_enroll_enabled: boolean | null
  readonly mfa_web_authn_verify_enabled: boolean | null
  readonly passkey_enabled: boolean
  readonly webauthn_rp_display_name: string | null
  readonly webauthn_rp_id: string | null
  readonly webauthn_rp_origins: string | null
  readonly mfa_phone_otp_length: number
  readonly mfa_phone_template: string | null
  readonly mfa_phone_max_frequency: number | null
  readonly nimbus_oauth_client_id: string | null
  readonly nimbus_oauth_email_optional: boolean | null
  readonly nimbus_oauth_client_secret: string | null
  readonly password_hibp_enabled: boolean | null
  readonly password_min_length: number | null
  readonly password_required_characters:
    | 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ:0123456789'
    | 'abcdefghijklmnopqrstuvwxyz:ABCDEFGHIJKLMNOPQRSTUVWXYZ:0123456789'
    | 'abcdefghijklmnopqrstuvwxyz:ABCDEFGHIJKLMNOPQRSTUVWXYZ:0123456789:!@#$%^&*()_+-=[]{};\'\\\\:"|<>?,./`~'
    | ''
    | null
  readonly rate_limit_anonymous_users: number | null
  readonly rate_limit_email_sent: number | null
  readonly rate_limit_sms_sent: number | null
  readonly rate_limit_token_refresh: number | null
  readonly rate_limit_verify: number | null
  readonly rate_limit_otp: number | null
  readonly rate_limit_web3: number | null
  readonly refresh_token_rotation_enabled: boolean | null
  readonly saml_enabled: boolean | null
  readonly saml_external_url: string | null
  readonly saml_allow_encrypted_assertions: boolean | null
  readonly security_sb_forwarded_for_enabled: boolean | null
  readonly external_email_magic_link_disabled: boolean | null
  readonly security_captcha_enabled: boolean | null
  readonly security_captcha_provider: 'turnstile' | 'hcaptcha' | null
  readonly security_captcha_secret: string | null
  readonly security_manual_linking_enabled: boolean | null
  readonly security_refresh_token_reuse_interval: number | null
  readonly security_update_password_require_current_password: boolean | null
  readonly security_update_password_require_reauthentication: boolean | null
  readonly sessions_inactivity_timeout: number | null
  readonly sessions_single_per_user: boolean | null
  readonly sessions_tags: string | null
  readonly sessions_timebox: number | null
  readonly site_url: string | null
  readonly sms_autoconfirm: boolean | null
  readonly sms_max_frequency: number | null
  readonly sms_messagebird_access_key: string | null
  readonly sms_messagebird_originator: string | null
  readonly sms_otp_exp: number | null
  readonly sms_otp_length: number
  readonly sms_provider: 'messagebird' | 'textlocal' | 'twilio' | 'twilio_verify' | 'vonage' | null
  readonly sms_template: string | null
  readonly sms_test_otp: string | null
  readonly sms_test_otp_valid_until: string | null
  readonly sms_textlocal_api_key: string | null
  readonly sms_textlocal_sender: string | null
  readonly sms_twilio_account_sid: string | null
  readonly sms_twilio_auth_token: string | null
  readonly sms_twilio_content_sid: string | null
  readonly sms_twilio_message_service_sid: string | null
  readonly sms_twilio_verify_account_sid: string | null
  readonly sms_twilio_verify_auth_token: string | null
  readonly sms_twilio_verify_message_service_sid: string | null
  readonly sms_vonage_api_key: string | null
  readonly sms_vonage_api_secret: string | null
  readonly sms_vonage_from: string | null
  readonly smtp_admin_email: string | null
  readonly smtp_host: string | null
  readonly smtp_max_frequency: number | null
  readonly smtp_pass: string | null
  readonly smtp_port: string | null
  readonly smtp_sender_name: string | null
  readonly smtp_user: string | null
  readonly uri_allow_list: string | null
  readonly oauth_server_enabled: boolean
  readonly oauth_server_allow_dynamic_registration: boolean
  readonly oauth_server_authorization_path: string | null
  readonly custom_oauth_enabled: boolean
  readonly custom_oauth_max_providers: number
}

export type UpdateAuthConfigBody = {
  readonly site_url?: string | null
  readonly disable_signup?: boolean | null
  readonly jwt_exp?: number | null
  readonly smtp_admin_email?: string | null
  readonly smtp_host?: string | null
  readonly smtp_port?: string | null
  readonly smtp_user?: string | null
  readonly smtp_pass?: string | null
  readonly smtp_max_frequency?: number | null
  readonly smtp_sender_name?: string | null
  readonly mailer_allow_unverified_email_sign_ins?: boolean | null
  readonly mailer_autoconfirm?: boolean | null
  readonly mailer_subjects_invite?: string | null
  readonly mailer_subjects_confirmation?: string | null
  readonly mailer_subjects_recovery?: string | null
  readonly mailer_subjects_email_change?: string | null
  readonly mailer_subjects_magic_link?: string | null
  readonly mailer_subjects_reauthentication?: string | null
  readonly mailer_subjects_password_changed_notification?: string | null
  readonly mailer_subjects_email_changed_notification?: string | null
  readonly mailer_subjects_phone_changed_notification?: string | null
  readonly mailer_subjects_mfa_factor_enrolled_notification?: string | null
  readonly mailer_subjects_mfa_factor_unenrolled_notification?: string | null
  readonly mailer_subjects_identity_linked_notification?: string | null
  readonly mailer_subjects_identity_unlinked_notification?: string | null
  readonly mailer_templates_invite_content?: string | null
  readonly mailer_templates_confirmation_content?: string | null
  readonly mailer_templates_recovery_content?: string | null
  readonly mailer_templates_email_change_content?: string | null
  readonly mailer_templates_magic_link_content?: string | null
  readonly mailer_templates_reauthentication_content?: string | null
  readonly mailer_templates_password_changed_notification_content?: string | null
  readonly mailer_templates_email_changed_notification_content?: string | null
  readonly mailer_templates_phone_changed_notification_content?: string | null
  readonly mailer_templates_mfa_factor_enrolled_notification_content?: string | null
  readonly mailer_templates_mfa_factor_unenrolled_notification_content?: string | null
  readonly mailer_templates_identity_linked_notification_content?: string | null
  readonly mailer_templates_identity_unlinked_notification_content?: string | null
  readonly mailer_notifications_password_changed_enabled?: boolean | null
  readonly mailer_notifications_email_changed_enabled?: boolean | null
  readonly mailer_notifications_phone_changed_enabled?: boolean | null
  readonly mailer_notifications_mfa_factor_enrolled_enabled?: boolean | null
  readonly mailer_notifications_mfa_factor_unenrolled_enabled?: boolean | null
  readonly mailer_notifications_identity_linked_enabled?: boolean | null
  readonly mailer_notifications_identity_unlinked_enabled?: boolean | null
  readonly mfa_max_enrolled_factors?: number | null
  readonly uri_allow_list?: string | null
  readonly external_anonymous_users_enabled?: boolean | null
  readonly external_email_enabled?: boolean | null
  readonly external_phone_enabled?: boolean | null
  readonly saml_enabled?: boolean | null
  readonly saml_external_url?: string | null
  readonly security_sb_forwarded_for_enabled?: boolean | null
  readonly external_email_magic_link_disabled?: boolean
  readonly security_captcha_enabled?: boolean | null
  readonly security_captcha_provider?: 'turnstile' | 'hcaptcha' | null
  readonly security_captcha_secret?: string | null
  readonly sessions_timebox?: number | null
  readonly sessions_inactivity_timeout?: number | null
  readonly sessions_single_per_user?: boolean | null
  readonly sessions_tags?: string | null
  readonly rate_limit_anonymous_users?: number | null
  readonly rate_limit_email_sent?: number | null
  readonly rate_limit_sms_sent?: number | null
  readonly rate_limit_verify?: number | null
  readonly rate_limit_token_refresh?: number | null
  readonly rate_limit_otp?: number | null
  readonly rate_limit_web3?: number | null
  readonly mailer_secure_email_change_enabled?: boolean | null
  readonly refresh_token_rotation_enabled?: boolean | null
  readonly password_hibp_enabled?: boolean | null
  readonly password_min_length?: number | null
  readonly password_required_characters?:
    | 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ:0123456789'
    | 'abcdefghijklmnopqrstuvwxyz:ABCDEFGHIJKLMNOPQRSTUVWXYZ:0123456789'
    | 'abcdefghijklmnopqrstuvwxyz:ABCDEFGHIJKLMNOPQRSTUVWXYZ:0123456789:!@#$%^&*()_+-=[]{};\'\\\\:"|<>?,./`~'
    | ''
    | null
  readonly security_manual_linking_enabled?: boolean | null
  readonly security_update_password_require_reauthentication?: boolean | null
  readonly security_update_password_require_current_password?: boolean | null
  readonly security_refresh_token_reuse_interval?: number | null
  readonly mailer_otp_exp?: number
  readonly mailer_otp_length?: number | null
  readonly sms_autoconfirm?: boolean | null
  readonly sms_max_frequency?: number | null
  readonly sms_otp_exp?: number | null
  readonly sms_otp_length?: number
  readonly sms_provider?: 'messagebird' | 'textlocal' | 'twilio' | 'twilio_verify' | 'vonage' | null
  readonly sms_messagebird_access_key?: string | null
  readonly sms_messagebird_originator?: string | null
  readonly sms_test_otp?: string | null
  readonly sms_test_otp_valid_until?: string | null
  readonly sms_textlocal_api_key?: string | null
  readonly sms_textlocal_sender?: string | null
  readonly sms_twilio_account_sid?: string | null
  readonly sms_twilio_auth_token?: string | null
  readonly sms_twilio_content_sid?: string | null
  readonly sms_twilio_message_service_sid?: string | null
  readonly sms_twilio_verify_account_sid?: string | null
  readonly sms_twilio_verify_auth_token?: string | null
  readonly sms_twilio_verify_message_service_sid?: string | null
  readonly sms_vonage_api_key?: string | null
  readonly sms_vonage_api_secret?: string | null
  readonly sms_vonage_from?: string | null
  readonly sms_template?: string | null
  readonly hook_mfa_verification_attempt_enabled?: boolean | null
  readonly hook_mfa_verification_attempt_uri?: string | null
  readonly hook_mfa_verification_attempt_secrets?: string | null
  readonly hook_password_verification_attempt_enabled?: boolean | null
  readonly hook_password_verification_attempt_uri?: string | null
  readonly hook_password_verification_attempt_secrets?: string | null
  readonly hook_custom_access_token_enabled?: boolean | null
  readonly hook_custom_access_token_uri?: string | null
  readonly hook_custom_access_token_secrets?: string | null
  readonly hook_send_sms_enabled?: boolean | null
  readonly hook_send_sms_uri?: string | null
  readonly hook_send_sms_secrets?: string | null
  readonly hook_send_email_enabled?: boolean | null
  readonly hook_send_email_uri?: string | null
  readonly hook_send_email_secrets?: string | null
  readonly hook_before_user_created_enabled?: boolean | null
  readonly hook_before_user_created_uri?: string | null
  readonly hook_before_user_created_secrets?: string | null
  readonly hook_after_user_created_enabled?: boolean | null
  readonly hook_after_user_created_uri?: string | null
  readonly hook_after_user_created_secrets?: string | null
  readonly external_apple_enabled?: boolean | null
  readonly external_apple_client_id?: string | null
  readonly external_apple_email_optional?: boolean | null
  readonly external_apple_secret?: string | null
  readonly external_apple_additional_client_ids?: string | null
  readonly external_azure_enabled?: boolean | null
  readonly external_azure_client_id?: string | null
  readonly external_azure_email_optional?: boolean | null
  readonly external_azure_secret?: string | null
  readonly external_azure_url?: string | null
  readonly external_bitbucket_enabled?: boolean | null
  readonly external_bitbucket_client_id?: string | null
  readonly external_bitbucket_email_optional?: boolean | null
  readonly external_bitbucket_secret?: string | null
  readonly external_discord_enabled?: boolean | null
  readonly external_discord_client_id?: string | null
  readonly external_discord_email_optional?: boolean | null
  readonly external_discord_secret?: string | null
  readonly external_facebook_enabled?: boolean | null
  readonly external_facebook_client_id?: string | null
  readonly external_facebook_email_optional?: boolean | null
  readonly external_facebook_secret?: string | null
  readonly external_figma_enabled?: boolean | null
  readonly external_figma_client_id?: string | null
  readonly external_figma_email_optional?: boolean | null
  readonly external_figma_secret?: string | null
  readonly external_github_enabled?: boolean | null
  readonly external_github_client_id?: string | null
  readonly external_github_email_optional?: boolean | null
  readonly external_github_secret?: string | null
  readonly external_gitlab_enabled?: boolean | null
  readonly external_gitlab_client_id?: string | null
  readonly external_gitlab_email_optional?: boolean | null
  readonly external_gitlab_secret?: string | null
  readonly external_gitlab_url?: string | null
  readonly external_google_enabled?: boolean | null
  readonly external_google_client_id?: string | null
  readonly external_google_email_optional?: boolean | null
  readonly external_google_secret?: string | null
  readonly external_google_additional_client_ids?: string | null
  readonly external_google_skip_nonce_check?: boolean | null
  readonly external_kakao_enabled?: boolean | null
  readonly external_kakao_client_id?: string | null
  readonly external_kakao_email_optional?: boolean | null
  readonly external_kakao_secret?: string | null
  readonly external_keycloak_enabled?: boolean | null
  readonly external_keycloak_client_id?: string | null
  readonly external_keycloak_email_optional?: boolean | null
  readonly external_keycloak_secret?: string | null
  readonly external_keycloak_url?: string | null
  readonly external_linkedin_oidc_enabled?: boolean | null
  readonly external_linkedin_oidc_client_id?: string | null
  readonly external_linkedin_oidc_email_optional?: boolean | null
  readonly external_linkedin_oidc_secret?: string | null
  readonly external_slack_oidc_enabled?: boolean | null
  readonly external_slack_oidc_client_id?: string | null
  readonly external_slack_oidc_email_optional?: boolean | null
  readonly external_slack_oidc_secret?: string | null
  readonly external_notion_enabled?: boolean | null
  readonly external_notion_client_id?: string | null
  readonly external_notion_email_optional?: boolean | null
  readonly external_notion_secret?: string | null
  readonly external_slack_enabled?: boolean | null
  readonly external_slack_client_id?: string | null
  readonly external_slack_email_optional?: boolean | null
  readonly external_slack_secret?: string | null
  readonly external_spotify_enabled?: boolean | null
  readonly external_spotify_client_id?: string | null
  readonly external_spotify_email_optional?: boolean | null
  readonly external_spotify_secret?: string | null
  readonly external_twitch_enabled?: boolean | null
  readonly external_twitch_client_id?: string | null
  readonly external_twitch_email_optional?: boolean | null
  readonly external_twitch_secret?: string | null
  readonly external_twitter_enabled?: boolean | null
  readonly external_twitter_client_id?: string | null
  readonly external_twitter_email_optional?: boolean | null
  readonly external_twitter_secret?: string | null
  readonly external_x_enabled?: boolean | null
  readonly external_x_client_id?: string | null
  readonly external_x_email_optional?: boolean | null
  readonly external_x_secret?: string | null
  readonly external_workos_enabled?: boolean | null
  readonly external_workos_client_id?: string | null
  readonly external_workos_secret?: string | null
  readonly external_workos_url?: string | null
  readonly external_web3_solana_enabled?: boolean | null
  readonly external_web3_ethereum_enabled?: boolean | null
  readonly external_zoom_enabled?: boolean | null
  readonly external_zoom_client_id?: string | null
  readonly external_zoom_email_optional?: boolean | null
  readonly external_zoom_secret?: string | null
  readonly db_max_pool_size?: number | null
  readonly db_max_pool_size_unit?: 'connections' | 'percent' | null
  readonly api_max_request_duration?: number | null
  readonly mfa_totp_enroll_enabled?: boolean | null
  readonly mfa_totp_verify_enabled?: boolean | null
  readonly mfa_web_authn_enroll_enabled?: boolean | null
  readonly mfa_web_authn_verify_enabled?: boolean | null
  readonly passkey_enabled?: boolean
  readonly webauthn_rp_display_name?: string | null
  readonly webauthn_rp_id?: string | null
  readonly webauthn_rp_origins?: string | null
  readonly mfa_phone_enroll_enabled?: boolean | null
  readonly mfa_phone_verify_enabled?: boolean | null
  readonly mfa_phone_max_frequency?: number | null
  readonly mfa_phone_otp_length?: number | null
  readonly mfa_phone_template?: string | null
  readonly nimbus_oauth_client_id?: string | null
  readonly nimbus_oauth_client_secret?: string | null
  readonly oauth_server_enabled?: boolean | null
  readonly oauth_server_allow_dynamic_registration?: boolean | null
  readonly oauth_server_authorization_path?: string | null
  readonly custom_oauth_enabled?: boolean
}

export type CreateThirdPartyAuthBody = {
  readonly oidc_issuer_url?: string
  readonly jwks_url?: string
  readonly custom_jwks?: unknown
}

export type ThirdPartyAuth_Output = {
  readonly id: string
  readonly type: string
  readonly oidc_issuer_url?: string | null
  readonly jwks_url?: string | null
  readonly custom_jwks?: unknown
  readonly resolved_jwks?: unknown
  readonly inserted_at: string
  readonly updated_at: string
  readonly resolved_at?: string | null
}

export type GetProjectAvailableRestoreVersionsResponse_Output = {
  readonly available_versions: globalThis.ReadonlyArray<{
    readonly version: string
    readonly release_channel: 'internal' | 'alpha' | 'beta' | 'ga' | 'withdrawn' | 'preview'
    readonly postgres_engine: '13' | '14' | '15' | '17' | '17-oriole'
  }>
}

export type ListProjectAddonsResponse_Output = {
  readonly selected_addons: globalThis.ReadonlyArray<{
    readonly type:
      | 'custom_domain'
      | 'compute_instance'
      | 'pitr'
      | 'ipv4'
      | 'auth_mfa_phone'
      | 'auth_mfa_web_authn'
      | 'log_drain'
      | 'etl_pipeline'
    readonly variant: {
      readonly id:
        | 'ci_micro'
        | 'ci_small'
        | 'ci_medium'
        | 'ci_large'
        | 'ci_xlarge'
        | 'ci_2xlarge'
        | 'ci_4xlarge'
        | 'ci_8xlarge'
        | 'ci_12xlarge'
        | 'ci_16xlarge'
        | 'ci_24xlarge'
        | 'ci_24xlarge_optimized_cpu'
        | 'ci_24xlarge_optimized_memory'
        | 'ci_24xlarge_high_memory'
        | 'ci_48xlarge'
        | 'ci_48xlarge_optimized_cpu'
        | 'ci_48xlarge_optimized_memory'
        | 'ci_48xlarge_high_memory'
        | 'cd_default'
        | 'pitr_7'
        | 'pitr_14'
        | 'pitr_28'
        | 'ipv4_default'
        | 'auth_mfa_phone_default'
        | 'auth_mfa_web_authn_default'
        | 'log_drain_default'
        | 'etl_pipeline_default'
      readonly name: string
      readonly price: {
        readonly description: string
        readonly type: 'fixed' | 'usage'
        readonly interval: 'monthly' | 'hourly'
        readonly amount: number
      }
      readonly meta?: JsonValue_Output
    }
  }>
  readonly available_addons: globalThis.ReadonlyArray<{
    readonly type:
      | 'custom_domain'
      | 'compute_instance'
      | 'pitr'
      | 'ipv4'
      | 'auth_mfa_phone'
      | 'auth_mfa_web_authn'
      | 'log_drain'
      | 'etl_pipeline'
    readonly name: string
    readonly variants: globalThis.ReadonlyArray<{
      readonly id:
        | 'ci_micro'
        | 'ci_small'
        | 'ci_medium'
        | 'ci_large'
        | 'ci_xlarge'
        | 'ci_2xlarge'
        | 'ci_4xlarge'
        | 'ci_8xlarge'
        | 'ci_12xlarge'
        | 'ci_16xlarge'
        | 'ci_24xlarge'
        | 'ci_24xlarge_optimized_cpu'
        | 'ci_24xlarge_optimized_memory'
        | 'ci_24xlarge_high_memory'
        | 'ci_48xlarge'
        | 'ci_48xlarge_optimized_cpu'
        | 'ci_48xlarge_optimized_memory'
        | 'ci_48xlarge_high_memory'
        | 'cd_default'
        | 'pitr_7'
        | 'pitr_14'
        | 'pitr_28'
        | 'ipv4_default'
        | 'auth_mfa_phone_default'
        | 'auth_mfa_web_authn_default'
        | 'log_drain_default'
        | 'etl_pipeline_default'
      readonly name: string
      readonly price: {
        readonly description: string
        readonly type: 'fixed' | 'usage'
        readonly interval: 'monthly' | 'hourly'
        readonly amount: number
      }
      readonly meta?: JsonValue_Output
    }>
  }>
}

export type ApplyProjectAddonBody = {
  readonly addon_variant:
    | 'ci_micro'
    | 'ci_small'
    | 'ci_medium'
    | 'ci_large'
    | 'ci_xlarge'
    | 'ci_2xlarge'
    | 'ci_4xlarge'
    | 'ci_8xlarge'
    | 'ci_12xlarge'
    | 'ci_16xlarge'
    | 'ci_24xlarge'
    | 'ci_24xlarge_optimized_cpu'
    | 'ci_24xlarge_optimized_memory'
    | 'ci_24xlarge_high_memory'
    | 'ci_48xlarge'
    | 'ci_48xlarge_optimized_cpu'
    | 'ci_48xlarge_optimized_memory'
    | 'ci_48xlarge_high_memory'
    | 'cd_default'
    | 'pitr_7'
    | 'pitr_14'
    | 'pitr_28'
    | 'ipv4_default'
  readonly addon_type:
    | 'custom_domain'
    | 'compute_instance'
    | 'pitr'
    | 'ipv4'
    | 'auth_mfa_phone'
    | 'auth_mfa_web_authn'
    | 'log_drain'
    | 'etl_pipeline'
}

export type ProjectClaimTokenResponse_Output = {
  readonly token_alias: string
  readonly expires_at: string
  readonly created_at: string
  readonly created_by: string
}

export type CreateProjectClaimTokenResponse_Output = {
  readonly token: string
  readonly token_alias: string
  readonly expires_at: string
  readonly created_at: string
  readonly created_by: string
}

export type ProjectOAuthTokenBody = {
  readonly grant_type?: string
  readonly subject_token?: string
  readonly subject_token_type?: string
  readonly requested_token_type?: string
  readonly audience?: string
}

export type ProjectOAuthTokenResponse_Output = {
  readonly access_token: string
  readonly issued_token_type: 'urn:ietf:params:oauth:token-type:access_token'
  readonly token_type: 'Bearer'
  readonly expires_in: number
}

export type V1ProjectAdvisorsResponse_Output = {
  readonly lints: globalThis.ReadonlyArray<{
    readonly name:
      | 'unindexed_foreign_keys'
      | 'auth_users_exposed'
      | 'auth_rls_initplan'
      | 'no_primary_key'
      | 'unused_index'
      | 'multiple_permissive_policies'
      | 'policy_exists_rls_disabled'
      | 'rls_enabled_no_policy'
      | 'duplicate_index'
      | 'security_definer_view'
      | 'function_search_path_mutable'
      | 'rls_disabled_in_public'
      | 'extension_in_public'
      | 'rls_references_user_metadata'
      | 'materialized_view_in_api'
      | 'foreign_table_in_api'
      | 'unsupported_reg_types'
      | 'auth_otp_long_expiry'
      | 'auth_otp_short_length'
      | 'ssl_not_enforced'
      | 'log_connections_not_enabled'
      | 'network_restrictions_not_set'
      | 'password_requirements_min_length'
      | 'pitr_not_enabled'
      | 'auth_leaked_password_protection'
      | 'auth_insufficient_mfa_options'
      | 'auth_password_policy_missing'
      | 'leaked_service_key'
      | 'no_backup_admin'
      | 'vulnerable_postgres_version'
      | 'db_not_reachable'
      | 'db_connection_failing'
      | 'db_connection_limit_reached'
      | 'instance_telemetry_lost'
      | 'instance_db_down'
      | 'instance_alert_firing'
      | 'log_data_api_error_rate_high'
      | 'log_auth_error_rate_high'
      | 'log_storage_error_rate_high'
      | 'log_edge_function_error_rate_high'
      | 'realtime_authorization_timeouts'
      | 'realtime_postgres_changes_spike'
      | 'realtime_concurrent_users_near_limit'
      | 'project_not_active'
      | 'advisor_check_unavailable'
    readonly title: string
    readonly level: 'ERROR' | 'WARN' | 'INFO'
    readonly facing: 'EXTERNAL'
    readonly categories: globalThis.ReadonlyArray<'PERFORMANCE' | 'SECURITY' | 'HEALTH'>
    readonly description: string
    readonly detail: string
    readonly remediation: string
    readonly metadata?: {
      readonly schema?: string
      readonly name?: string
      readonly entity?: string
      readonly type?:
        | 'table'
        | 'view'
        | 'materialized view'
        | 'foreign table'
        | 'auth'
        | 'function'
        | 'extension'
        | 'compliance'
        | 'health'
      readonly fkey_name?: string
      readonly fkey_columns?: globalThis.ReadonlyArray<number>
    }
    readonly cache_key: string
    readonly observed_at?: string
  }>
}

export type AnalyticsResponse_Output = {
  readonly result?: globalThis.ReadonlyArray<unknown>
  readonly error?:
    | string
    | {
        readonly code: number
        readonly errors: globalThis.ReadonlyArray<{
          readonly domain: string
          readonly location: string
          readonly locationType: string
          readonly message: string
          readonly reason: string
        }>
        readonly message: string
        readonly status: string
      }
}

export type V1PostProjectLogsBody = {
  readonly sql?: string
  readonly lql?: string
  readonly iso_timestamp_start?: string
  readonly iso_timestamp_end?: string
}

export type V1GetUsageApiCountResponse_Output = {
  readonly result?: globalThis.ReadonlyArray<{
    readonly timestamp: string
    readonly total_auth_requests: number
    readonly total_realtime_requests: number
    readonly total_rest_requests: number
    readonly total_storage_requests: number
  }>
  readonly error?:
    | string
    | {
        readonly code: number
        readonly errors: globalThis.ReadonlyArray<{
          readonly domain: string
          readonly location: string
          readonly locationType: string
          readonly message: string
          readonly reason: string
        }>
        readonly message: string
        readonly status: string
      }
}

export type V1GetUsageApiRequestsCountResponse_Output = {
  readonly result?: globalThis.ReadonlyArray<{ readonly count: number }>
  readonly error?:
    | string
    | {
        readonly code: number
        readonly errors: globalThis.ReadonlyArray<{
          readonly domain: string
          readonly location: string
          readonly locationType: string
          readonly message: string
          readonly reason: string
        }>
        readonly message: string
        readonly status: string
      }
}

export type CreateRoleBody = { readonly read_only: boolean }

export type CreateRoleResponse_Output = {
  readonly role: string
  readonly password: string
  readonly ttl_seconds: number
}

export type DeleteRolesResponse_Output = { readonly message: 'ok' }

export type V1ListMigrationsResponse_Output = globalThis.ReadonlyArray<{
  readonly version: string
  readonly name?: string
}>

export type V1CreateMigrationBody = {
  readonly query: string
  readonly name?: string
  readonly rollback?: string
}

export type V1UpsertMigrationBody = {
  readonly query: string
  readonly name?: string
  readonly rollback?: string
}

export type V1GetMigrationResponse_Output = {
  readonly version: string
  readonly name?: string
  readonly statements?: globalThis.ReadonlyArray<string>
  readonly rollback?: globalThis.ReadonlyArray<string>
  readonly created_by?: string
  readonly idempotency_key?: string
}

export type V1PatchMigrationBody = { readonly name?: string; readonly rollback?: string }

export type V1RunQueryBody = {
  readonly query: string
  readonly parameters?: globalThis.ReadonlyArray<unknown>
  readonly read_only?: boolean
  readonly disable_statement_timeout?: boolean
}

export type V1ReadOnlyQueryBody = {
  readonly query: string
  readonly parameters?: globalThis.ReadonlyArray<unknown>
  readonly disable_statement_timeout?: boolean
}

export type GetProjectDbMetadataResponse_Output = {
  readonly databases: globalThis.ReadonlyArray<{
    readonly name: string
    readonly schemas: globalThis.ReadonlyArray<{ readonly name: string }>
  }>
}

export type V1UpdatePasswordBody = { readonly password: string }

export type V1UpdatePasswordResponse_Output = { readonly message: string }

export type JitAccessResponse_Output = {
  readonly user_id?: string
  readonly user_roles: globalThis.ReadonlyArray<{
    readonly role: string
    readonly expires_at?: number
    readonly allowed_networks?: {
      readonly allowed_cidrs?: globalThis.ReadonlyArray<{ readonly cidr: string }>
      readonly allowed_cidrs_v6?: globalThis.ReadonlyArray<{ readonly cidr: string }>
    }
    readonly branches_only?: boolean
  }>
}

export type AuthorizeJitAccessBody = { readonly role: string; readonly rhost: string | string }

export type JitAuthorizeAccessResponse_Output = {
  readonly user_id?: string
  readonly act?: string
  readonly user_role: {
    readonly role: string
    readonly expires_at?: number
    readonly allowed_networks?: {
      readonly allowed_cidrs?: globalThis.ReadonlyArray<{ readonly cidr: string }>
      readonly allowed_cidrs_v6?: globalThis.ReadonlyArray<{ readonly cidr: string }>
    }
    readonly branches_only?: boolean
  }
}

export type JitListAccessResponse_Output = {
  readonly items: globalThis.ReadonlyArray<
    | {
        readonly user_id: string
        readonly primary_email: string | null
        readonly invite_id: null
        readonly expires_at: null
        readonly user_roles: globalThis.ReadonlyArray<{
          readonly role: string
          readonly expires_at?: number
          readonly allowed_networks?: {
            readonly allowed_cidrs?: globalThis.ReadonlyArray<{ readonly cidr: string }>
            readonly allowed_cidrs_v6?: globalThis.ReadonlyArray<{ readonly cidr: string }>
          }
          readonly branches_only?: boolean
        }>
      }
    | {
        readonly user_id: null
        readonly primary_email: string
        readonly invite_id: string
        readonly expires_at: string
        readonly user_roles: globalThis.ReadonlyArray<{
          readonly role: string
          readonly expires_at?: number
          readonly allowed_networks?: {
            readonly allowed_cidrs?: globalThis.ReadonlyArray<{ readonly cidr: string }>
            readonly allowed_cidrs_v6?: globalThis.ReadonlyArray<{ readonly cidr: string }>
          }
          readonly branches_only?: boolean
        }>
      }
  >
}

export type UpdateJitAccessBody = {
  readonly user_id: string
  readonly roles: globalThis.ReadonlyArray<{
    readonly role: string
    readonly expires_at?: number
    readonly allowed_networks?: {
      readonly allowed_cidrs?: globalThis.ReadonlyArray<{ readonly cidr: string }>
      readonly allowed_cidrs_v6?: globalThis.ReadonlyArray<{ readonly cidr: string }>
    }
    readonly branches_only?: boolean
  }>
}

export type InviteExternalUserJitAccessBody = {
  readonly email: string
  readonly roles: globalThis.ReadonlyArray<{
    readonly role: string
    readonly expires_at?: number
    readonly allowed_networks?: {
      readonly allowed_cidrs?: globalThis.ReadonlyArray<{ readonly cidr: string }>
      readonly allowed_cidrs_v6?: globalThis.ReadonlyArray<{ readonly cidr: string }>
    }
    readonly branches_only?: boolean
  }>
}

export type InviteExternalUserJitResponse_Output = {
  readonly email: string
  readonly invite_id: string
  readonly user_roles: globalThis.ReadonlyArray<{
    readonly role: string
    readonly expires_at?: number
    readonly allowed_networks?: {
      readonly allowed_cidrs?: globalThis.ReadonlyArray<{ readonly cidr: string }>
      readonly allowed_cidrs_v6?: globalThis.ReadonlyArray<{ readonly cidr: string }>
    }
    readonly branches_only?: boolean
  }>
}

export type AcceptInviteExternalUserJitAccessBody = {
  readonly email: string
  readonly token: string
}

export type FunctionResponse_Output = {
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly status: 'ACTIVE' | 'REMOVED' | 'THROTTLED'
  readonly version: number
  readonly created_at: number
  readonly updated_at: number
  readonly verify_jwt?: boolean
  readonly import_map?: boolean
  readonly entrypoint_path?: string
  readonly import_map_path?: string
  readonly ezbr_sha256?: string
  readonly source_sha256?: string
}

export type V1CreateFunctionBody = {
  readonly slug: string
  readonly name: string
  readonly body: string
  readonly verify_jwt?: boolean
}

export type BulkUpdateFunctionBody = globalThis.ReadonlyArray<{
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly status: 'ACTIVE' | 'REMOVED' | 'THROTTLED'
  readonly version: number
  readonly created_at?: number
  readonly verify_jwt?: boolean
  readonly import_map?: boolean
  readonly entrypoint_path?: string
  readonly import_map_path?: string
  readonly ezbr_sha256?: string
  readonly source_sha256?: string
}>

export type BulkUpdateFunctionResponse_Output = {
  readonly functions: globalThis.ReadonlyArray<{
    readonly id: string
    readonly slug: string
    readonly name: string
    readonly status: 'ACTIVE' | 'REMOVED' | 'THROTTLED'
    readonly version: number
    readonly created_at: number
    readonly updated_at: number
    readonly verify_jwt?: boolean
    readonly import_map?: boolean
    readonly entrypoint_path?: string
    readonly import_map_path?: string
    readonly ezbr_sha256?: string
    readonly source_sha256?: string
  }>
}

export type FunctionDeployBody = {
  readonly file: globalThis.ReadonlyArray<string>
  readonly metadata: {
    readonly entrypoint_path: string
    readonly import_map_path?: string
    readonly static_patterns?: globalThis.ReadonlyArray<string>
    readonly verify_jwt?: boolean
    readonly name?: string
  }
}

export type DeployFunctionResponse_Output = {
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly status: 'ACTIVE' | 'REMOVED' | 'THROTTLED'
  readonly version: number
  readonly created_at?: number
  readonly updated_at?: number
  readonly verify_jwt?: boolean
  readonly import_map?: boolean
  readonly entrypoint_path?: string
  readonly import_map_path?: string
  readonly ezbr_sha256?: string
  readonly source_sha256?: string
}

export type FunctionSlugResponse_Output = {
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly status: 'ACTIVE' | 'REMOVED' | 'THROTTLED'
  readonly version: number
  readonly created_at: number
  readonly updated_at: number
  readonly verify_jwt?: boolean
  readonly import_map?: boolean
  readonly entrypoint_path?: string
  readonly import_map_path?: string
  readonly ezbr_sha256?: string
  readonly source_sha256?: string
}

export type StreamableFile = { readonly [x: string]: unknown }

export type V1UpdateFunctionBodyJson = {
  readonly name?: string
  readonly body?: string
  readonly verify_jwt?: boolean
}

export type V1UpdateFunctionBodyEszip = string

export type V1StorageBucketResponse_Output = {
  readonly id: string
  readonly name: string
  readonly owner: string
  readonly created_at: string
  readonly updated_at: string
  readonly public: boolean
}

export type DiskResponse_Output = {
  readonly attributes:
    | {
        readonly iops: number
        readonly size_gb: number
        readonly throughput_mibps?: number
        readonly type: 'gp3'
      }
    | { readonly iops: number; readonly size_gb: number; readonly type: 'io2' }
  readonly last_modified_at?: string
}

export type DiskRequestBody = {
  readonly attributes:
    | {
        readonly iops: number
        readonly size_gb: number
        readonly throughput_mibps?: number
        readonly type: 'gp3'
      }
    | { readonly iops: number; readonly size_gb: number; readonly type: 'io2' }
}

export type DiskUtilMetricsResponse_Output = {
  readonly timestamp: string
  readonly metrics: {
    readonly fs_size_bytes: number
    readonly fs_avail_bytes: number
    readonly fs_used_bytes: number
  }
}

export type DiskAutoscaleConfig_Output = {
  readonly growth_percent: number | null
  readonly min_increment_gb: number | null
  readonly max_size_gb: number | null
}

export type StorageConfigResponse_Output = {
  readonly fileSizeLimit: number
  readonly features: {
    readonly imageTransformation: { readonly enabled: boolean }
    readonly s3Protocol: { readonly enabled: boolean }
    readonly purgeCache: { readonly enabled: boolean }
    readonly icebergCatalog: {
      readonly enabled: boolean
      readonly maxNamespaces: number
      readonly maxTables: number
      readonly maxCatalogs: number
    }
    readonly vectorBuckets: {
      readonly enabled: boolean
      readonly maxBuckets: number
      readonly maxIndexes: number
    }
  }
  readonly capabilities: {
    readonly list_v2: boolean
    readonly iceberg_catalog: boolean
    readonly object_versioning: boolean
  }
  readonly external: { readonly upstreamTarget: 'main' | 'canary' }
  readonly migrationVersion: string | null
}

export type UpdateStorageConfigBody = {
  readonly fileSizeLimit?: number
  readonly features?: {
    readonly imageTransformation?: { readonly enabled: boolean }
    readonly s3Protocol?: { readonly enabled: boolean }
    readonly purgeCache?: { readonly enabled: boolean }
    readonly icebergCatalog?: {
      readonly enabled: boolean
      readonly maxNamespaces: number
      readonly maxTables: number
      readonly maxCatalogs: number
    }
    readonly vectorBuckets?: {
      readonly enabled: boolean
      readonly maxBuckets: number
      readonly maxIndexes: number
    }
  }
  readonly external?: { readonly upstreamTarget: 'main' | 'canary' }
}

export type V1PgbouncerConfigResponse_Output = {
  readonly default_pool_size?: number
  readonly ignore_startup_parameters?: string
  readonly max_client_conn?: number
  readonly pool_mode?: 'transaction' | 'session' | 'statement'
  readonly connection_string?: string
  readonly server_idle_timeout?: number
  readonly server_lifetime?: number
  readonly query_wait_timeout?: number
  readonly reserve_pool_size?: number
}

export type SupavisorConfigResponse_Output = {
  readonly identifier: string
  readonly database_type: 'PRIMARY' | 'READ_REPLICA'
  readonly is_using_scram_auth: boolean
  readonly db_user: string
  readonly db_host: string
  readonly db_port: number
  readonly db_name: string
  readonly connection_string: string
  readonly connectionString: string
  readonly default_pool_size: number | null
  readonly max_client_conn: number | null
  readonly pool_mode: 'transaction' | 'session'
}

export type UpdateSupavisorConfigBody = {
  readonly default_pool_size?: number | null
  readonly pool_mode?: 'transaction' | 'session'
}

export type UpdateSupavisorConfigResponse_Output = {
  readonly default_pool_size: number | null
  readonly pool_mode: string
}

export type PostgresConfigResponse_Output = {
  readonly effective_cache_size?: string
  readonly logical_decoding_work_mem?: string
  readonly 'pg_stat_statements.max'?: number
  readonly 'pg_net.batch_size'?: number
  readonly autovacuum_max_workers?: number
  readonly autovacuum_work_mem?: string
  readonly 'cron.log_statement'?: boolean
  readonly log_autovacuum_min_duration?: string
  readonly log_checkpoints?: boolean
  readonly log_connections?: boolean
  readonly log_disconnections?: boolean
  readonly log_duration?: boolean
  readonly log_lock_waits?: boolean
  readonly log_recovery_conflict_waits?: boolean
  readonly log_replication_commands?: boolean
  readonly log_startup_progress_interval?: string
  readonly log_temp_files?: string
  readonly maintenance_work_mem?: string
  readonly track_activity_query_size?: string
  readonly max_connections?: number
  readonly max_locks_per_transaction?: number
  readonly max_logical_replication_workers?: number
  readonly max_parallel_maintenance_workers?: number
  readonly max_parallel_workers?: number
  readonly max_parallel_workers_per_gather?: number
  readonly max_replication_slots?: number
  readonly max_slot_wal_keep_size?: string
  readonly max_standby_archive_delay?: string
  readonly max_standby_streaming_delay?: string
  readonly max_sync_workers_per_subscription?: number
  readonly max_wal_size?: string
  readonly max_wal_senders?: number
  readonly max_worker_processes?: number
  readonly session_replication_role?: 'origin' | 'replica' | 'local'
  readonly shared_buffers?: string
  readonly statement_timeout?: string
  readonly track_commit_timestamp?: boolean
  readonly wal_keep_size?: string
  readonly wal_sender_timeout?: string
  readonly work_mem?: string
  readonly checkpoint_timeout?: string
  readonly hot_standby_feedback?: boolean
}

export type UpdatePostgresConfigBody = {
  readonly effective_cache_size?: string
  readonly logical_decoding_work_mem?: string
  readonly 'pg_stat_statements.max'?: number
  readonly 'pg_net.batch_size'?: number
  readonly autovacuum_max_workers?: number
  readonly autovacuum_work_mem?: string
  readonly 'cron.log_statement'?: boolean
  readonly log_autovacuum_min_duration?: string
  readonly log_checkpoints?: boolean
  readonly log_connections?: boolean
  readonly log_disconnections?: boolean
  readonly log_duration?: boolean
  readonly log_lock_waits?: boolean
  readonly log_recovery_conflict_waits?: boolean
  readonly log_replication_commands?: boolean
  readonly log_startup_progress_interval?: string
  readonly log_temp_files?: string
  readonly maintenance_work_mem?: string
  readonly track_activity_query_size?: string
  readonly max_connections?: number
  readonly max_locks_per_transaction?: number
  readonly max_logical_replication_workers?: number
  readonly max_parallel_maintenance_workers?: number
  readonly max_parallel_workers?: number
  readonly max_parallel_workers_per_gather?: number
  readonly max_replication_slots?: number
  readonly max_slot_wal_keep_size?: string
  readonly max_standby_archive_delay?: string
  readonly max_standby_streaming_delay?: string
  readonly max_sync_workers_per_subscription?: number
  readonly max_wal_size?: string
  readonly max_wal_senders?: number
  readonly max_worker_processes?: number
  readonly session_replication_role?: 'origin' | 'replica' | 'local'
  readonly shared_buffers?: string
  readonly statement_timeout?: string
  readonly track_commit_timestamp?: boolean
  readonly wal_keep_size?: string
  readonly wal_sender_timeout?: string
  readonly work_mem?: string
  readonly checkpoint_timeout?: string
  readonly hot_standby_feedback?: boolean
  readonly restart_database?: boolean
}

export type RealtimeConfigResponse_Output = {
  readonly private_only: boolean | null
  readonly connection_pool: number | null
  readonly postgres_changes_pool: number | null
  readonly max_concurrent_users: number | null
  readonly max_events_per_second: number | null
  readonly max_bytes_per_second: number | null
  readonly max_channels_per_client: number | null
  readonly max_joins_per_second: number | null
  readonly max_presence_events_per_second: number | null
  readonly max_payload_size_in_kb: number | null
  readonly suspend: boolean | null
  readonly presence_enabled: boolean
  readonly admin_suspended_at: string | null
}

export type UpdateRealtimeConfigBody = {
  readonly private_only?: boolean
  readonly connection_pool?: number
  readonly postgres_changes_pool?: number
  readonly max_concurrent_users?: number
  readonly max_events_per_second?: number
  readonly max_bytes_per_second?: number
  readonly max_channels_per_client?: number
  readonly max_joins_per_second?: number
  readonly max_presence_events_per_second?: number
  readonly max_payload_size_in_kb?: number
  readonly suspend?: boolean
  readonly presence_enabled?: boolean
}

export type CreateProviderBody = {
  readonly type: 'saml'
  readonly metadata_xml?: string
  readonly metadata_url?: string
  readonly domains?: globalThis.ReadonlyArray<string>
  readonly attribute_mapping?: {
    readonly keys: {
      readonly [x: string]: {
        readonly name?: string
        readonly names?: globalThis.ReadonlyArray<string>
        readonly array?: boolean
        readonly default?: { readonly [x: string]: unknown } | number | string | boolean
      }
    }
  }
  readonly name_id_format?:
    | 'urn:oasis:names:tc:SAML:1.1:nameid-format:unspecified'
    | 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient'
    | 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress'
    | 'urn:oasis:names:tc:SAML:2.0:nameid-format:persistent'
  readonly dedicated_scope?: boolean
}

export type CreateProviderResponse_Output = {
  readonly id: string
  readonly domains?: globalThis.ReadonlyArray<{
    readonly domain?: string
    readonly created_at?: string
    readonly updated_at?: string
  }>
  readonly created_at?: string
  readonly updated_at?: string
  readonly saml?: {
    readonly entity_id: string
    readonly metadata_url?: string
    readonly metadata_xml?: string
    readonly attribute_mapping?: {
      readonly keys: {
        readonly [x: string]: {
          readonly name?: string
          readonly names?: globalThis.ReadonlyArray<string>
          readonly array?: boolean
          readonly default?: { readonly [x: string]: unknown } | number | string | boolean
        }
      }
    }
    readonly name_id_format?:
      | 'urn:oasis:names:tc:SAML:1.1:nameid-format:unspecified'
      | 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient'
      | 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress'
      | 'urn:oasis:names:tc:SAML:2.0:nameid-format:persistent'
    readonly dedicated_scope?: boolean | null
  }
}

export type ListProvidersResponse_Output = {
  readonly items: globalThis.ReadonlyArray<{
    readonly id: string
    readonly domains?: globalThis.ReadonlyArray<{
      readonly domain?: string
      readonly created_at?: string
      readonly updated_at?: string
    }>
    readonly created_at?: string
    readonly updated_at?: string
    readonly saml?: {
      readonly entity_id: string
      readonly metadata_url?: string
      readonly metadata_xml?: string
      readonly attribute_mapping?: {
        readonly keys: {
          readonly [x: string]: {
            readonly name?: string
            readonly names?: globalThis.ReadonlyArray<string>
            readonly array?: boolean
            readonly default?: { readonly [x: string]: unknown } | number | string | boolean
          }
        }
      }
      readonly name_id_format?:
        | 'urn:oasis:names:tc:SAML:1.1:nameid-format:unspecified'
        | 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient'
        | 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress'
        | 'urn:oasis:names:tc:SAML:2.0:nameid-format:persistent'
      readonly dedicated_scope?: boolean | null
    }
  }>
}

export type GetProviderResponse_Output = {
  readonly id: string
  readonly domains?: globalThis.ReadonlyArray<{
    readonly domain?: string
    readonly created_at?: string
    readonly updated_at?: string
  }>
  readonly created_at?: string
  readonly updated_at?: string
  readonly saml?: {
    readonly entity_id: string
    readonly metadata_url?: string
    readonly metadata_xml?: string
    readonly attribute_mapping?: {
      readonly keys: {
        readonly [x: string]: {
          readonly name?: string
          readonly names?: globalThis.ReadonlyArray<string>
          readonly array?: boolean
          readonly default?: { readonly [x: string]: unknown } | number | string | boolean
        }
      }
    }
    readonly name_id_format?:
      | 'urn:oasis:names:tc:SAML:1.1:nameid-format:unspecified'
      | 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient'
      | 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress'
      | 'urn:oasis:names:tc:SAML:2.0:nameid-format:persistent'
    readonly dedicated_scope?: boolean | null
  }
}

export type UpdateProviderBody = {
  readonly metadata_xml?: string
  readonly metadata_url?: string
  readonly domains?: globalThis.ReadonlyArray<string>
  readonly attribute_mapping?: {
    readonly keys: {
      readonly [x: string]: {
        readonly name?: string
        readonly names?: globalThis.ReadonlyArray<string>
        readonly array?: boolean
        readonly default?: { readonly [x: string]: unknown } | number | string | boolean
      }
    }
  }
  readonly name_id_format?:
    | 'urn:oasis:names:tc:SAML:1.1:nameid-format:unspecified'
    | 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient'
    | 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress'
    | 'urn:oasis:names:tc:SAML:2.0:nameid-format:persistent'
}

export type UpdateProviderResponse_Output = {
  readonly id: string
  readonly domains?: globalThis.ReadonlyArray<{
    readonly domain?: string
    readonly created_at?: string
    readonly updated_at?: string
  }>
  readonly created_at?: string
  readonly updated_at?: string
  readonly saml?: {
    readonly entity_id: string
    readonly metadata_url?: string
    readonly metadata_xml?: string
    readonly attribute_mapping?: {
      readonly keys: {
        readonly [x: string]: {
          readonly name?: string
          readonly names?: globalThis.ReadonlyArray<string>
          readonly array?: boolean
          readonly default?: { readonly [x: string]: unknown } | number | string | boolean
        }
      }
    }
    readonly name_id_format?:
      | 'urn:oasis:names:tc:SAML:1.1:nameid-format:unspecified'
      | 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient'
      | 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress'
      | 'urn:oasis:names:tc:SAML:2.0:nameid-format:persistent'
  }
}

export type DeleteProviderResponse_Output = {
  readonly id: string
  readonly domains?: globalThis.ReadonlyArray<{
    readonly domain?: string
    readonly created_at?: string
    readonly updated_at?: string
  }>
  readonly created_at?: string
  readonly updated_at?: string
  readonly saml?: {
    readonly entity_id: string
    readonly metadata_url?: string
    readonly metadata_xml?: string
    readonly attribute_mapping?: {
      readonly keys: {
        readonly [x: string]: {
          readonly name?: string
          readonly names?: globalThis.ReadonlyArray<string>
          readonly array?: boolean
          readonly default?: { readonly [x: string]: unknown } | number | string | boolean
        }
      }
    }
    readonly name_id_format?:
      | 'urn:oasis:names:tc:SAML:1.1:nameid-format:unspecified'
      | 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient'
      | 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress'
      | 'urn:oasis:names:tc:SAML:2.0:nameid-format:persistent'
    readonly dedicated_scope?: boolean | null
  }
}

export type V1BackupsResponse_Output = {
  readonly region: string
  readonly walg_enabled: boolean
  readonly pitr_enabled: boolean
  readonly backups: globalThis.ReadonlyArray<{
    readonly id: number
    readonly is_physical_backup: boolean
    readonly status: 'COMPLETED' | 'FAILED' | 'PENDING' | 'REMOVED' | 'ARCHIVED' | 'CANCELLED'
    readonly inserted_at: string
  }>
  readonly physical_backup_data: {
    readonly earliest_physical_backup_date_unix?: number
    readonly latest_physical_backup_date_unix?: number
  }
}

export type V1RestorePitrBody = { readonly recovery_time_target_unix: number }

export type V1RestorePointPostBody = { readonly name: string }

export type V1RestorePointResponse = {
  readonly name: string
  readonly status: 'AVAILABLE' | 'PENDING' | 'REMOVED' | 'FAILED'
  readonly completed_on: string | null
}

export type V1RestoreBackupBody = { readonly id: number }

export type V1BackupScheduleResponse_Output = {
  readonly schedule_for: string
  readonly updated_at: string
}

export type V1UpdateBackupScheduleBody = { readonly schedule_for: string }

export type V1UndoBody = { readonly name: string }

export type V1ListEntitlementsResponse_Output = {
  readonly entitlements: globalThis.ReadonlyArray<{
    readonly feature: {
      readonly key:
        | 'instances.compute_update_available_sizes'
        | 'instances.read_replicas'
        | 'instances.disk_modifications'
        | 'instances.high_availability'
        | 'instances.orioledb'
        | 'replication.etl'
        | 'storage.max_file_size'
        | 'storage.max_file_size.configurable'
        | 'storage.image_transformations'
        | 'storage.vector_buckets'
        | 'storage.iceberg_catalog'
        | 'storage.purge_cache'
        | 'security.audit_logs_days'
        | 'security.questionnaire'
        | 'security.soc2_report'
        | 'security.iso27001_certificate'
        | 'security.private_link'
        | 'security.enforce_mfa'
        | 'log.retention_days'
        | 'custom_domain'
        | 'vanity_subdomain'
        | 'ipv4'
        | 'pitr.available_variants'
        | 'log_drains'
        | 'audit_log_drains'
        | 'branching_limit'
        | 'branching_persistent'
        | 'auth.mfa_phone'
        | 'auth.mfa_web_authn'
        | 'auth.mfa_enhanced_security'
        | 'auth.hooks'
        | 'auth.platform.sso'
        | 'auth.custom_jwt_template'
        | 'auth.saml_2'
        | 'auth.user_sessions'
        | 'auth.leaked_password_protection'
        | 'auth.advanced_auth_settings'
        | 'auth.performance_settings'
        | 'auth.password_hibp'
        | 'auth.custom_oauth.max_providers'
        | 'backup.retention_days'
        | 'backup.restore_to_new_project'
        | 'backup.schedule'
        | 'function.max_count'
        | 'function.size_limit_mb'
        | 'realtime.max_concurrent_users'
        | 'realtime.max_events_per_second'
        | 'realtime.max_joins_per_second'
        | 'realtime.max_channels_per_client'
        | 'realtime.max_bytes_per_second'
        | 'realtime.max_presence_events_per_second'
        | 'realtime.max_payload_size_in_kb'
        | 'project_scoped_roles'
        | 'security.member_roles'
        | 'project_pausing'
        | 'project_cloning'
        | 'project_restore_after_expiry'
        | 'assistant.advance_model'
        | 'integrations.github_connections'
        | 'integrations.github_push_webhooks_limit'
        | 'dedicated_pooler'
        | 'observability.dashboard_advanced_metrics'
        | 'api.members.invitations'
        | 'api.members.roles'
      readonly type: 'boolean' | 'numeric' | 'set'
    }
    readonly hasAccess: boolean
    readonly type: 'boolean' | 'numeric' | 'set'
    readonly config:
      | { readonly enabled: boolean }
      | {
          readonly enabled: boolean
          readonly value: number
          readonly unlimited: boolean
          readonly unit: string
        }
      | { readonly enabled: boolean; readonly set: globalThis.ReadonlyArray<string> }
  }>
}

export type V1OrganizationMemberResponse_Output = {
  readonly user_id: string
  readonly user_name: string
  readonly email?: string
  readonly role_name?: string
  readonly mfa_enabled: boolean
  readonly avatar_url: string | null
}

export type V1OrganizationSlugResponse_Output = {
  readonly id: string
  readonly name: string
  readonly plan?: 'free' | 'pro' | 'team' | 'enterprise' | 'platform'
  readonly opt_in_tags: globalThis.ReadonlyArray<
    'AI_SQL_GENERATOR_OPT_IN' | 'AI_DATA_GENERATOR_OPT_IN' | 'AI_LOG_GENERATOR_OPT_IN'
  >
  readonly allowed_release_channels: globalThis.ReadonlyArray<
    'internal' | 'alpha' | 'beta' | 'ga' | 'withdrawn' | 'preview'
  >
}

export type OrganizationProjectClaimResponse_Output = {
  readonly project: { readonly ref: string; readonly name: string }
  readonly preview: {
    readonly valid: boolean
    readonly warnings: globalThis.ReadonlyArray<{ readonly key: string; readonly message: string }>
    readonly errors: globalThis.ReadonlyArray<{ readonly key: string; readonly message: string }>
    readonly info: globalThis.ReadonlyArray<{ readonly key: string; readonly message: string }>
    readonly members_exceeding_free_project_limit: globalThis.ReadonlyArray<{
      readonly name: string
      readonly limit: number
    }>
    readonly source_subscription_plan: 'free' | 'pro' | 'team' | 'enterprise' | 'platform'
    readonly target_subscription_plan: 'free' | 'pro' | 'team' | 'enterprise' | 'platform' | null
  }
  readonly expires_at: string
  readonly created_at: string
  readonly created_by: string
}

export type OrganizationProjectsResponse_Output = {
  readonly projects: globalThis.ReadonlyArray<{
    readonly ref: string
    readonly name: string
    readonly cloud_provider: string
    readonly region: string
    readonly is_branch: boolean
    readonly status:
      | 'INACTIVE'
      | 'ACTIVE_HEALTHY'
      | 'ACTIVE_UNHEALTHY'
      | 'COMING_UP'
      | 'UNKNOWN'
      | 'GOING_DOWN'
      | 'INIT_FAILED'
      | 'REMOVED'
      | 'RESTORING'
      | 'UPGRADING'
      | 'PAUSING'
      | 'RESTORE_FAILED'
      | 'RESTARTING'
      | 'PAUSE_FAILED'
      | 'RESIZING'
      | 'PROMOTING'
      | 'RIGHTSIZING'
    readonly inserted_at: string
    readonly databases: globalThis.ReadonlyArray<{
      readonly infra_compute_size?:
        | 'spark'
        | 'pico'
        | 'nano'
        | 'micro'
        | 'small'
        | 'medium'
        | 'large'
        | 'xlarge'
        | '2xlarge'
        | '4xlarge'
        | '8xlarge'
        | '12xlarge'
        | '16xlarge'
        | '24xlarge'
        | '24xlarge_optimized_memory'
        | '24xlarge_optimized_cpu'
        | '24xlarge_high_memory'
        | '48xlarge'
        | '48xlarge_optimized_memory'
        | '48xlarge_optimized_cpu'
        | '48xlarge_high_memory'
      readonly region: string
      readonly status:
        | 'ACTIVE_HEALTHY'
        | 'ACTIVE_UNHEALTHY'
        | 'COMING_UP'
        | 'GOING_DOWN'
        | 'INIT_FAILED'
        | 'REMOVED'
        | 'RESTORING'
        | 'UNKNOWN'
        | 'INIT_READ_REPLICA'
        | 'INIT_READ_REPLICA_FAILED'
        | 'RESTARTING'
        | 'RESIZING'
      readonly cloud_provider: string
      readonly identifier: string
      readonly type: 'PRIMARY' | 'READ_REPLICA'
      readonly disk_volume_size_gb?: number
      readonly disk_type?: 'gp3' | 'io2'
      readonly disk_throughput_mbps?: number
      readonly disk_last_modified_at?: string
    }>
  }>
  readonly pagination: { readonly count: number; readonly limit: number; readonly offset: number }
}

export type V1GetABranchConfigPath = { readonly branch_id_or_ref: string | string }

export type V1DeleteABranchQuery = { readonly force?: string }

export type V1DeleteABranchPath = { readonly branch_id_or_ref: string | string }

export type V1UpdateABranchConfigPath = { readonly branch_id_or_ref: string | string }

export type V1DiffABranchQuery = { readonly included_schemas?: string; readonly pgdelta?: string }

export type V1DiffABranchPath = { readonly branch_id_or_ref: string | string }

export type V1DiffABranch200TextPlain = string

export type V1MergeABranchPath = { readonly branch_id_or_ref: string | string }

export type V1PushABranchPath = { readonly branch_id_or_ref: string | string }

export type V1ResetABranchPath = { readonly branch_id_or_ref: string | string }

export type V1RestoreABranchPath = { readonly branch_id_or_ref: string | string }

export type V1AuthorizeUserQuery = {
  readonly client_id: string
  readonly code_challenge?: string
  readonly code_challenge_method?: 'plain' | 'sha256' | 'S256'
  readonly idp_hint?: 'claude'
  readonly organization_slug?: string
  readonly project_ref?: string
  readonly redirect_uri: string
  readonly resource?: string
  readonly response_mode?: string
  readonly response_type: 'code' | 'token' | 'id_token token'
  readonly scope?: string
  readonly state?: string
  readonly target_flow?: 'chatgpt_siwc'
}

export type V1OauthAuthorizeProjectClaimQuery = {
  readonly client_id: string
  readonly code_challenge?: string
  readonly code_challenge_method?: 'plain' | 'sha256' | 'S256'
  readonly project_ref: string
  readonly redirect_uri: string
  readonly response_mode?: string
  readonly response_type: 'code' | 'token' | 'id_token token'
  readonly state?: string
}

export type V1ListAllOrganizations200ApplicationJson =
  globalThis.ReadonlyArray<OrganizationResponseV1_Output>

export type V1GetAnOrganizationPath = { readonly slug: string }

export type V1GetOrganizationEntitlementsPath = { readonly slug: string }

export type V1ListOrganizationMembersPath = { readonly slug: string }

export type V1ListOrganizationMembers200ApplicationJson =
  globalThis.ReadonlyArray<V1OrganizationMemberResponse_Output>

export type V1GetOrganizationProjectClaimPath = { readonly slug: string; readonly token: string }

export type V1ClaimProjectForOrganizationPath = { readonly slug: string; readonly token: string }

export type V1GetAllProjectsForOrganizationQuery = {
  readonly limit?: number
  readonly offset?: number
  readonly search?: string
  readonly sort?: 'name_asc' | 'name_desc' | 'created_asc' | 'created_desc'
  readonly statuses?: string
}

export type V1GetAllProjectsForOrganizationPath = { readonly slug: string }

export type V1ListAllProjects200ApplicationJson =
  globalThis.ReadonlyArray<V1ProjectWithDatabaseResponse_Output>

export type V1GetAvailableRegionsQuery = {
  readonly continent?: 'NA' | 'SA' | 'EU' | 'AF' | 'AS' | 'OC' | 'AN'
  readonly desired_instance_size?:
    | 'nano'
    | 'micro'
    | 'small'
    | 'medium'
    | 'large'
    | 'xlarge'
    | '2xlarge'
    | '4xlarge'
    | '8xlarge'
    | '12xlarge'
    | '16xlarge'
    | '24xlarge'
    | '24xlarge_optimized_memory'
    | '24xlarge_optimized_cpu'
    | '24xlarge_high_memory'
    | '48xlarge'
    | '48xlarge_optimized_memory'
    | '48xlarge_optimized_cpu'
    | '48xlarge_high_memory'
  readonly organization_slug: string
}

export type V1GetProjectPath = { readonly ref: string }

export type V1DeleteAProjectPath = { readonly ref: string }

export type V1UpdateAProjectPath = { readonly ref: string }

export type V1ListActionRunsQuery = { readonly limit?: number; readonly offset?: number }

export type V1ListActionRunsPath = { readonly ref: string }

export type V1CountActionRunsPath = { readonly ref: string }

export type V1GetActionRunPath = { readonly ref: string; readonly run_id: string }

export type V1GetActionRunLogsPath = { readonly ref: string; readonly run_id: string }

export type V1GetActionRunLogs200TextPlain = string

export type V1UpdateActionRunStatusPath = { readonly ref: string; readonly run_id: string }

export type V1GetPerformanceAdvisorsPath = { readonly ref: string }

export type V1GetSecurityAdvisorsQuery = { readonly lint_type?: 'sql' }

export type V1GetSecurityAdvisorsPath = { readonly ref: string }

export type V1GetProjectFunctionCombinedStatsQuery = {
  readonly function_id: string
  readonly interval: '15min' | '1hr' | '3hr' | '1day'
}

export type V1GetProjectFunctionCombinedStatsPath = { readonly ref: string }

export type V1GetProjectLogsQuery = {
  readonly iso_timestamp_end?: string
  readonly iso_timestamp_start?: string
  readonly lql?: string
  readonly sql?: string
}

export type V1GetProjectLogsPath = { readonly ref: string }

export type V1PostProjectLogsPath = { readonly ref: string }

export type V1GetProjectLogsAllPath = { readonly ref: string }

export type V1ScrapeProjectMetricsLegacyQuery = { readonly instance_id?: string }

export type V1ScrapeProjectMetricsLegacyPath = { readonly ref: string }

export type V1ScrapeProjectMetricsLegacy200ApplicationOpenmetricsText = string

export type V1ScrapeProjectMetricsLegacy200TextPlain = string

export type V1GetProjectUsageApiCountQuery = {
  readonly interval?: '15min' | '30min' | '1hr' | '3hr' | '1day' | '3day' | '7day'
}

export type V1GetProjectUsageApiCountPath = { readonly ref: string }

export type V1GetProjectUsageRequestCountPath = { readonly ref: string }

export type V1ScrapeProjectMetricsQuery = { readonly instance_id?: string }

export type V1ScrapeProjectMetricsPath = { readonly ref: string }

export type V1ScrapeProjectMetrics200ApplicationOpenmetricsText = string

export type V1ScrapeProjectMetrics200TextPlain = string

export type V1GetProjectApiKeysQuery = { readonly reveal?: string }

export type V1GetProjectApiKeysPath = { readonly ref: string }

export type V1GetProjectApiKeys200ApplicationJson = globalThis.ReadonlyArray<ApiKeyResponse_Output>

export type V1CreateProjectApiKeyQuery = { readonly reveal?: string }

export type V1CreateProjectApiKeyPath = { readonly ref: string }

export type V1GetProjectLegacyApiKeysPath = { readonly ref: string }

export type V1UpdateProjectLegacyApiKeysQuery = { readonly enabled: string }

export type V1UpdateProjectLegacyApiKeysPath = { readonly ref: string }

export type V1GetProjectApiKeyQuery = { readonly reveal?: string }

export type V1GetProjectApiKeyPath = { readonly id: string; readonly ref: string }

export type V1DeleteProjectApiKeyQuery = {
  readonly reason?: string
  readonly reveal?: string
  readonly was_compromised?: string
}

export type V1DeleteProjectApiKeyPath = { readonly id: string; readonly ref: string }

export type V1UpdateProjectApiKeyQuery = { readonly reveal?: string }

export type V1UpdateProjectApiKeyPath = { readonly id: string; readonly ref: string }

export type V1ListProjectAddonsPath = { readonly ref: string }

export type V1ApplyProjectAddonPath = { readonly ref: string }

export type V1RemoveProjectAddonPath = {
  readonly addon_variant:
    | 'ci_micro'
    | 'ci_small'
    | 'ci_medium'
    | 'ci_large'
    | 'ci_xlarge'
    | 'ci_2xlarge'
    | 'ci_4xlarge'
    | 'ci_8xlarge'
    | 'ci_12xlarge'
    | 'ci_16xlarge'
    | 'ci_24xlarge'
    | 'ci_24xlarge_optimized_cpu'
    | 'ci_24xlarge_optimized_memory'
    | 'ci_24xlarge_high_memory'
    | 'ci_48xlarge'
    | 'ci_48xlarge_optimized_cpu'
    | 'ci_48xlarge_optimized_memory'
    | 'ci_48xlarge_high_memory'
    | 'cd_default'
    | 'pitr_7'
    | 'pitr_14'
    | 'pitr_28'
    | 'ipv4_default'
  readonly ref: string
}

export type V1ListAllBranchesPath = { readonly ref: string }

export type V1ListAllBranches200ApplicationJson = globalThis.ReadonlyArray<BranchResponse_Output>

export type V1CreateABranchPath = { readonly ref: string }

export type V1DisablePreviewBranchingPath = { readonly ref: string }

export type V1GetABranchPath = { readonly name: string; readonly ref: string }

export type V1GetProjectClaimTokenPath = { readonly ref: string }

export type V1CreateProjectClaimTokenPath = { readonly ref: string }

export type V1DeleteProjectClaimTokenPath = { readonly ref: string }

export type V1CreateLoginRolePath = { readonly ref: string }

export type V1DeleteLoginRolesPath = { readonly ref: string }

export type V1GetAuthServiceConfigPath = { readonly ref: string }

export type V1UpdateAuthServiceConfigPath = { readonly ref: string }

export type V1GetProjectSigningKeysPath = { readonly ref: string }

export type V1CreateProjectSigningKeyPath = { readonly ref: string }

export type V1GetLegacySigningKeyPath = { readonly ref: string }

export type V1CreateLegacySigningKeyPath = { readonly ref: string }

export type V1GetProjectSigningKeyPath = { readonly id: string; readonly ref: string }

export type V1RemoveProjectSigningKeyPath = { readonly id: string; readonly ref: string }

export type V1UpdateProjectSigningKeyPath = { readonly id: string; readonly ref: string }

export type V1ListAllSsoProviderPath = { readonly ref: string }

export type V1CreateASsoProviderPath = { readonly ref: string }

export type V1GetASsoProviderPath = { readonly provider_id: string; readonly ref: string }

export type V1UpdateASsoProviderPath = { readonly provider_id: string; readonly ref: string }

export type V1DeleteASsoProviderPath = { readonly provider_id: string; readonly ref: string }

export type V1ListProjectTpaIntegrationsPath = { readonly ref: string }

export type V1ListProjectTpaIntegrations200ApplicationJson =
  globalThis.ReadonlyArray<ThirdPartyAuth_Output>

export type V1CreateProjectTpaIntegrationPath = { readonly ref: string }

export type V1GetProjectTpaIntegrationPath = { readonly ref: string; readonly tpa_id: string }

export type V1DeleteProjectTpaIntegrationPath = { readonly ref: string; readonly tpa_id: string }

export type V1GetProjectPgbouncerConfigPath = { readonly ref: string }

export type V1GetPoolerConfigPath = { readonly ref: string }

export type V1GetPoolerConfig200ApplicationJson =
  globalThis.ReadonlyArray<SupavisorConfigResponse_Output>

export type V1UpdatePoolerConfigPath = { readonly ref: string }

export type V1GetPostgresConfigPath = { readonly ref: string }

export type V1UpdatePostgresConfigPath = { readonly ref: string }

export type V1PatchPostgresConfigPath = { readonly ref: string }

export type V1GetDatabaseDiskPath = { readonly ref: string }

export type V1ModifyDatabaseDiskPath = { readonly ref: string }

export type V1GetProjectDiskAutoscaleConfigPath = { readonly ref: string }

export type V1GetDiskUtilizationPath = { readonly ref: string }

export type V1GetRealtimeConfigPath = { readonly ref: string }

export type V1UpdateRealtimeConfigPath = { readonly ref: string }

export type V1ShutdownRealtimePath = { readonly ref: string }

export type V1GetStorageConfigPath = { readonly ref: string }

export type V1UpdateStorageConfigPath = { readonly ref: string }

export type V1GetHostnameConfigPath = { readonly ref: string }

export type V1DeleteHostnameConfigQuery = { readonly remove_addon?: string }

export type V1DeleteHostnameConfigPath = { readonly ref: string }

export type V1ActivateCustomHostnamePath = { readonly ref: string }

export type V1UpdateHostnameConfigPath = { readonly ref: string }

export type V1VerifyDnsConfigPath = { readonly ref: string }

export type V1ListAllBackupsPath = { readonly ref: string }

export type V1RestorePhysicalBackupPath = { readonly ref: string }

export type V1RestorePitrBackupPath = { readonly ref: string }

export type V1GetRestorePointQuery = { readonly name?: string }

export type V1GetRestorePointPath = { readonly ref: string }

export type V1CreateRestorePointPath = { readonly ref: string }

export type V1GetBackupSchedulePath = { readonly ref: string }

export type V1UpdateBackupSchedulePath = { readonly ref: string }

export type V1UndoPath = { readonly ref: string }

export type V1GetDatabaseMetadataPath = { readonly ref: string }

export type V1GetJitAccessPath = { readonly ref: string }

export type V1UpdateJitAccessPath = { readonly ref: string }

export type V1AuthorizeJitAccessPath = { readonly ref: string }

export type V1InviteExternalJitAccessPath = { readonly ref: string }

export type V1AcceptInviteExternalJitAccessPath = { readonly ref: string }

export type V1DeleteInviteExternalJitAccessPath = {
  readonly invite_id: string
  readonly ref: string
}

export type V1ListJitAccessPath = { readonly ref: string }

export type V1DeleteJitAccessPath = { readonly ref: string; readonly user_id: string }

export type V1ListMigrationHistoryPath = { readonly ref: string }

export type V1UpsertAMigrationHeader = { readonly 'Idempotency-Key'?: string }

export type V1UpsertAMigrationPath = { readonly ref: string }

export type V1ApplyAMigrationHeader = { readonly 'Idempotency-Key'?: string }

export type V1ApplyAMigrationPath = { readonly ref: string }

export type V1RollbackMigrationsQuery = { readonly gte: string }

export type V1RollbackMigrationsPath = { readonly ref: string }

export type V1GetAMigrationPath = { readonly ref: string; readonly version: string }

export type V1PatchAMigrationPath = { readonly ref: string; readonly version: string }

export type V1GetDatabaseOpenapiQuery = { readonly schema?: string }

export type V1GetDatabaseOpenapiPath = { readonly ref: string }

export type V1GetDatabaseOpenapi200ApplicationJson = { readonly [x: string]: unknown }

export type V1UpdateDatabasePasswordPath = { readonly ref: string }

export type V1RunAQueryPath = { readonly ref: string }

export type V1ReadOnlyQueryPath = { readonly ref: string }

export type V1EnableDatabaseWebhookPath = { readonly ref: string }

export type V1ListAllFunctionsPath = { readonly ref: string }

export type V1ListAllFunctions200ApplicationJson = globalThis.ReadonlyArray<FunctionResponse_Output>

export type V1BulkUpdateFunctionsPath = { readonly ref: string }

export type V1CreateAFunctionQuery = {
  readonly entrypoint_path?: string
  readonly ezbr_sha256?: string
  readonly import_map?: string
  readonly import_map_path?: string
  readonly name?: string
  readonly slug?: string
  readonly source_sha256?: string
  readonly verify_jwt?: string
}

export type V1CreateAFunctionPath = { readonly ref: string }

export type V1CreateAFunctionRequestApplicationVndDenolandEszip = string

export type V1DeleteAllFunctionsPath = { readonly ref: string }

export type V1DeployAFunctionQuery = {
  readonly bundleOnly?: string
  readonly forceBundle?: string
  readonly slug?: string
}

export type V1DeployAFunctionPath = { readonly ref: string }

export type V1GetAFunctionPath = { readonly function_slug: string; readonly ref: string }

export type V1DeleteAFunctionPath = { readonly function_slug: string; readonly ref: string }

export type V1UpdateAFunctionQuery = {
  readonly entrypoint_path?: string
  readonly ezbr_sha256?: string
  readonly import_map?: string
  readonly import_map_path?: string
  readonly name?: string
  readonly slug?: string
  readonly source_sha256?: string
  readonly verify_jwt?: string
}

export type V1UpdateAFunctionPath = { readonly function_slug: string; readonly ref: string }

export type V1GetAFunctionBodyPath = { readonly function_slug: string; readonly ref: string }

export type V1GetServicesHealthQuery = {
  readonly services:
    | string
    | globalThis.ReadonlyArray<
        | 'auth'
        | 'db'
        | 'db_postgres_user'
        | 'pooler'
        | 'realtime'
        | 'rest'
        | 'storage'
        | 'pg_bouncer'
      >
  readonly timeout_ms?: number
}

export type V1GetServicesHealthPath = { readonly ref: string }

export type V1GetServicesHealth200ApplicationJson =
  globalThis.ReadonlyArray<V1ServiceHealthResponse_Output>

export type V1GetJitAccessConfigPath = { readonly ref: string }

export type V1GetJitAccessConfig200ApplicationJson =
  | { readonly state: 'enabled' | 'disabled'; readonly appliedSuccessfully?: boolean }
  | {
      readonly state: 'unavailable'
      readonly unavailableReason:
        | 'platform_unsupported'
        | 'postgres_upgrade_required'
        | 'ssl_enforcement_required'
        | 'temporarily_unavailable'
    }

export type V1UpdateJitAccessConfigPath = { readonly ref: string }

export type V1UpdateJitAccessConfig200ApplicationJson =
  | { readonly state: 'enabled' | 'disabled'; readonly appliedSuccessfully?: boolean }
  | {
      readonly state: 'unavailable'
      readonly unavailableReason:
        | 'platform_unsupported'
        | 'postgres_upgrade_required'
        | 'ssl_enforcement_required'
        | 'temporarily_unavailable'
    }

export type V1DeleteNetworkBansPath = { readonly ref: string }

export type V1ListAllNetworkBansPath = { readonly ref: string }

export type V1ListAllNetworkBansEnrichedPath = { readonly ref: string }

export type V1GetNetworkRestrictionsPath = { readonly ref: string }

export type V1PatchNetworkRestrictionsPath = { readonly ref: string }

export type V1UpdateNetworkRestrictionsPath = { readonly ref: string }

export type V1ReviewNetworkRestrictionsPath = { readonly ref: string }

export type V1ExchangeProjectTokenPath = { readonly ref: string }

export type V1PauseAProjectPath = { readonly ref: string }

export type V1GetPgsodiumConfigPath = { readonly ref: string }

export type V1UpdatePgsodiumConfigPath = { readonly ref: string }

export type V1GetPostgrestServiceConfigPath = { readonly ref: string }

export type V1UpdatePostgrestServiceConfigPath = { readonly ref: string }

export type V1RemoveAReadReplicaPath = { readonly ref: string }

export type V1SetupAReadReplicaPath = { readonly ref: string }

export type V1GetReadonlyModeStatusPath = { readonly ref: string }

export type V1DisableReadonlyModeTemporarilyPath = { readonly ref: string }

export type V1RestartAProjectPath = { readonly ref: string }

export type V1ListAvailableRestoreVersionsPath = { readonly ref: string }

export type V1RestoreAProjectPath = { readonly ref: string }

export type V1CancelAProjectRestorationPath = { readonly ref: string }

export type V1ListAllSecretsPath = { readonly ref: string }

export type V1ListAllSecrets200ApplicationJson = globalThis.ReadonlyArray<SecretResponse_Output>

export type V1BulkCreateSecretsPath = { readonly ref: string }

export type V1BulkDeleteSecretsPath = { readonly ref: string }

export type V1GetSslEnforcementConfigPath = { readonly ref: string }

export type V1UpdateSslEnforcementConfigPath = { readonly ref: string }

export type V1ListAllBucketsPath = { readonly ref: string }

export type V1ListAllBuckets200ApplicationJson =
  globalThis.ReadonlyArray<V1StorageBucketResponse_Output>

export type V1GenerateTypescriptTypesQuery = { readonly included_schemas?: string }

export type V1GenerateTypescriptTypesPath = { readonly ref: string }

export type V1UpgradePostgresVersionPath = { readonly ref: string }

export type V1GetPostgresUpgradeEligibilityPath = { readonly ref: string }

export type V1GetPostgresUpgradeStatusQuery = { readonly tracking_id?: string }

export type V1GetPostgresUpgradeStatusPath = { readonly ref: string }

export type V1GetVanitySubdomainConfigPath = { readonly ref: string }

export type V1DeactivateVanitySubdomainConfigPath = { readonly ref: string }

export type V1ActivateVanitySubdomainConfigPath = { readonly ref: string }

export type V1CheckVanitySubdomainAvailabilityPath = { readonly ref: string }

export type V1ListAllSnippetsQuery = {
  readonly cursor?: string
  readonly limit?: string
  readonly project_ref?: string
  readonly sort_by?: 'name' | 'inserted_at'
  readonly sort_order?: 'asc' | 'desc'
}

export type V1GetASnippetPath = { readonly id: string }

export interface paths {
  readonly '/v1/branches/{branch_id_or_ref}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-a-branch-config']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-delete-a-branch']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-a-branch-config']
    readonly trace?: never
  }
  readonly '/v1/branches/{branch_id_or_ref}/diff': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-diff-a-branch']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/branches/{branch_id_or_ref}/merge': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-merge-a-branch']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/branches/{branch_id_or_ref}/push': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-push-a-branch']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/branches/{branch_id_or_ref}/reset': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-reset-a-branch']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/branches/{branch_id_or_ref}/restore': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-restore-a-branch']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/oauth/authorize': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-authorize-user']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/oauth/authorize/project-claim': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-oauth-authorize-project-claim']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/oauth/revoke': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-revoke-token']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/oauth/token': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-exchange-oauth-token']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/organizations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-all-organizations']
    readonly put?: never
    readonly post: operations['v1-create-an-organization']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/organizations/{slug}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-an-organization']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/organizations/{slug}/entitlements': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-organization-entitlements']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/organizations/{slug}/members': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-organization-members']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/organizations/{slug}/project-claim/{token}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-organization-project-claim']
    readonly put?: never
    readonly post: operations['v1-claim-project-for-organization']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/organizations/{slug}/projects': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-all-projects-for-organization']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/profile': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-profile']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-all-projects']
    readonly put?: never
    readonly post: operations['v1-create-a-project']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/available-regions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-available-regions']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-delete-a-project']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-a-project']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/actions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-action-runs']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head: operations['v1-count-action-runs']
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/actions/{run_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-action-run']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/actions/{run_id}/logs': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-action-run-logs']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/actions/{run_id}/status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-action-run-status']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/advisors/performance': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-performance-advisors']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/advisors/security': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-security-advisors']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/analytics/endpoints/functions.combined-stats': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-function-combined-stats']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/analytics/endpoints/logs': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-logs']
    readonly put?: never
    readonly post: operations['v1-post-project-logs']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/analytics/endpoints/logs.all': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    /** @deprecated */
    readonly get: operations['v1-get-project-logs-all']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/analytics/endpoints/metrics': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    /** @deprecated */
    readonly get: operations['v1-scrape-project-metrics-legacy']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/analytics/endpoints/usage.api-counts': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-usage-api-count']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/analytics/endpoints/usage.api-requests-count': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-usage-request-count']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/analytics/metrics': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-scrape-project-metrics']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/api-keys': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-api-keys']
    readonly put?: never
    readonly post: operations['v1-create-project-api-key']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/api-keys/legacy': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-legacy-api-keys']
    readonly put: operations['v1-update-project-legacy-api-keys']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/api-keys/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-api-key']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-delete-project-api-key']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-project-api-key']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/billing/addons': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-project-addons']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-apply-project-addon']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/billing/addons/{addon_variant}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-remove-project-addon']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/branches': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-all-branches']
    readonly put?: never
    readonly post: operations['v1-create-a-branch']
    readonly delete: operations['v1-disable-preview-branching']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/branches/{name}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-a-branch']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/claim-token': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-claim-token']
    readonly put?: never
    readonly post: operations['v1-create-project-claim-token']
    readonly delete: operations['v1-delete-project-claim-token']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/cli/login-role': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-create-login-role']
    readonly delete: operations['v1-delete-login-roles']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/auth': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-auth-service-config']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-auth-service-config']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/auth/signing-keys': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-signing-keys']
    readonly put?: never
    readonly post: operations['v1-create-project-signing-key']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/auth/signing-keys/legacy': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-legacy-signing-key']
    readonly put?: never
    readonly post: operations['v1-create-legacy-signing-key']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/auth/signing-keys/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-signing-key']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-remove-project-signing-key']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-project-signing-key']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/auth/sso/providers': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-all-sso-provider']
    readonly put?: never
    readonly post: operations['v1-create-a-sso-provider']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/auth/sso/providers/{provider_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-a-sso-provider']
    readonly put: operations['v1-update-a-sso-provider']
    readonly post?: never
    readonly delete: operations['v1-delete-a-sso-provider']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/auth/third-party-auth': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-project-tpa-integrations']
    readonly put?: never
    readonly post: operations['v1-create-project-tpa-integration']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/auth/third-party-auth/{tpa_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-tpa-integration']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-delete-project-tpa-integration']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/database/pgbouncer': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-pgbouncer-config']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/database/pooler': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-pooler-config']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-pooler-config']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/database/postgres': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-postgres-config']
    readonly put: operations['v1-update-postgres-config']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-patch-postgres-config']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/disk': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-database-disk']
    readonly put?: never
    readonly post: operations['v1-modify-database-disk']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/disk/autoscale': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-project-disk-autoscale-config']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/disk/util': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-disk-utilization']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/realtime': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-realtime-config']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-realtime-config']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/realtime/shutdown': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-shutdown-realtime']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/config/storage': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-storage-config']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-storage-config']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/custom-hostname': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-hostname-config']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-Delete hostname config']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/custom-hostname/activate': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-activate-custom-hostname']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/custom-hostname/initialize': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-update-hostname-config']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/custom-hostname/reverify': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-verify-dns-config']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/backups': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-all-backups']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/backups/restore': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-restore-physical-backup']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/backups/restore-pitr': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-restore-pitr-backup']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/backups/restore-point': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-restore-point']
    readonly put?: never
    readonly post: operations['v1-create-restore-point']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/backups/schedule': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-backup-schedule']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-backup-schedule']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/backups/undo': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-undo']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/context': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-database-metadata']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/jit': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-jit-access']
    readonly put: operations['v1-update-jit-access']
    readonly post: operations['v1-authorize-jit-access']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/jit/invite': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-invite-external-jit-access']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/jit/invite/accept': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-accept-invite-external-jit-access']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/jit/invite/{invite_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-delete-invite-external-jit-access']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/jit/list': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-jit-access']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/jit/{user_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-delete-jit-access']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/migrations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-migration-history']
    readonly put: operations['v1-upsert-a-migration']
    readonly post: operations['v1-apply-a-migration']
    readonly delete: operations['v1-rollback-migrations']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/migrations/{version}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-a-migration']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-patch-a-migration']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/openapi': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-database-openapi']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/password': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-database-password']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/query': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-run-a-query']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/query/read-only': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-read-only-query']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/database/webhooks/enable': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-enable-database-webhook']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/functions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-all-functions']
    readonly put: operations['v1-bulk-update-functions']
    /** @deprecated */
    readonly post: operations['v1-create-a-function']
    readonly delete: operations['v1-delete-all-functions']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/functions/deploy': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-deploy-a-function']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/functions/{function_slug}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-a-function']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-delete-a-function']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-a-function']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/functions/{function_slug}/body': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-a-function-body']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/health': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-services-health']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/jit-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-jit-access-config']
    readonly put: operations['v1-update-jit-access-config']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/network-bans': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-delete-network-bans']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/network-bans/retrieve': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-list-all-network-bans']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/network-bans/retrieve/enriched': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-list-all-network-bans-enriched']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/network-restrictions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-network-restrictions']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-patch-network-restrictions']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/network-restrictions/apply': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-update-network-restrictions']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/network-restrictions/review': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-review-network-restrictions']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/oauth/token': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-exchange-project-token']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/pause': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-pause-a-project']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/pgsodium': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-pgsodium-config']
    readonly put: operations['v1-update-pgsodium-config']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/postgrest': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-postgrest-service-config']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v1-update-postgrest-service-config']
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/read-replicas/remove': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-remove-a-read-replica']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/read-replicas/setup': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-setup-a-read-replica']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/readonly': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-readonly-mode-status']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/readonly/temporary-disable': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-disable-readonly-mode-temporarily']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/restart': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-restart-a-project']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/restore': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-available-restore-versions']
    readonly put?: never
    readonly post: operations['v1-restore-a-project']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/restore/cancel': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-cancel-a-project-restoration']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/secrets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-all-secrets']
    readonly put?: never
    readonly post: operations['v1-bulk-create-secrets']
    readonly delete: operations['v1-bulk-delete-secrets']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/ssl-enforcement': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-ssl-enforcement-config']
    readonly put: operations['v1-update-ssl-enforcement-config']
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/storage/buckets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-all-buckets']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/types/typescript': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-generate-typescript-types']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/upgrade': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-upgrade-postgres-version']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/upgrade/eligibility': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-postgres-upgrade-eligibility']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/upgrade/status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-postgres-upgrade-status']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/vanity-subdomain': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-vanity-subdomain-config']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v1-deactivate-vanity-subdomain-config']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/vanity-subdomain/activate': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-activate-vanity-subdomain-config']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/projects/{ref}/vanity-subdomain/check-availability': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v1-check-vanity-subdomain-availability']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/snippets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-list-all-snippets']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v1/snippets/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v1-get-a-snippet']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
}

export type webhooks = Record<string, never>

export interface components {
  readonly schemas: {
    readonly AcceptInviteExternalUserJitAccessBody: AcceptInviteExternalUserJitAccessBody
    readonly ActionRunApiError: ActionRunApiError
    readonly ActionRunResponse_Output: ActionRunResponse_Output
    readonly ActivateVanitySubdomainResponse_Output: ActivateVanitySubdomainResponse_Output
    readonly AnalyticsResponse_Output: AnalyticsResponse_Output
    readonly ApiKeyResponse_Output: ApiKeyResponse_Output
    readonly ApplyProjectAddonBody: ApplyProjectAddonBody
    readonly AuthConfigResponse_Output: AuthConfigResponse_Output
    readonly AuthorizeJitAccessBody: AuthorizeJitAccessBody
    readonly BranchActionBody: BranchActionBody
    readonly BranchDeleteResponse_Output: BranchDeleteResponse_Output
    readonly BranchDetailResponse_Output: BranchDetailResponse_Output
    readonly BranchResponse_Output: BranchResponse_Output
    readonly BranchRestoreResponse_Output: BranchRestoreResponse_Output
    readonly BranchUpdateResponse_Output: BranchUpdateResponse_Output
    readonly BulkUpdateFunctionBody: BulkUpdateFunctionBody
    readonly BulkUpdateFunctionResponse_Output: BulkUpdateFunctionResponse_Output
    readonly CreateApiKeyBody: CreateApiKeyBody
    readonly CreateBranchBody: CreateBranchBody
    readonly CreateOrganizationV1: CreateOrganizationV1
    readonly CreateProjectClaimTokenResponse_Output: CreateProjectClaimTokenResponse_Output
    readonly CreateProviderBody: CreateProviderBody
    readonly CreateProviderResponse_Output: CreateProviderResponse_Output
    readonly CreateRoleBody: CreateRoleBody
    readonly CreateRoleResponse_Output: CreateRoleResponse_Output
    readonly CreateSecretBody: CreateSecretBody
    readonly CreateSigningKeyBody: CreateSigningKeyBody
    readonly CreateThirdPartyAuthBody: CreateThirdPartyAuthBody
    readonly DatabaseUpgradeStatusResponse_Output: DatabaseUpgradeStatusResponse_Output
    readonly DeleteProviderResponse_Output: DeleteProviderResponse_Output
    readonly DeleteRolesResponse_Output: DeleteRolesResponse_Output
    readonly DeleteSecretsBody: DeleteSecretsBody
    readonly DeployFunctionResponse_Output: DeployFunctionResponse_Output
    readonly DiskAutoscaleConfig_Output: DiskAutoscaleConfig_Output
    readonly DiskRequestBody: DiskRequestBody
    readonly DiskResponse_Output: DiskResponse_Output
    readonly DiskUtilMetricsResponse_Output: DiskUtilMetricsResponse_Output
    readonly FunctionDeployBody: FunctionDeployBody
    readonly FunctionResponse_Output: FunctionResponse_Output
    readonly FunctionSlugResponse_Output: FunctionSlugResponse_Output
    readonly GetProjectAvailableRestoreVersionsResponse_Output: GetProjectAvailableRestoreVersionsResponse_Output
    readonly GetProjectDbMetadataResponse_Output: GetProjectDbMetadataResponse_Output
    readonly GetProviderResponse_Output: GetProviderResponse_Output
    readonly InviteExternalUserJitAccessBody: InviteExternalUserJitAccessBody
    readonly InviteExternalUserJitResponse_Output: InviteExternalUserJitResponse_Output
    readonly JitAccessRequestRequest: JitAccessRequestRequest
    readonly JitAccessResponse_Output: JitAccessResponse_Output
    readonly JitAuthorizeAccessResponse_Output: JitAuthorizeAccessResponse_Output
    readonly JitListAccessResponse_Output: JitListAccessResponse_Output
    readonly JsonValue_Output: JsonValue_Output
    readonly LegacyApiKeysResponse_Output: LegacyApiKeysResponse_Output
    readonly ListActionRunResponse_Output: ListActionRunResponse_Output
    readonly ListProjectAddonsResponse_Output: ListProjectAddonsResponse_Output
    readonly ListProvidersResponse_Output: ListProvidersResponse_Output
    readonly NetworkBanResponseEnriched_Output: NetworkBanResponseEnriched_Output
    readonly NetworkBanResponse_Output: NetworkBanResponse_Output
    readonly NetworkRestrictionsPatchRequest: NetworkRestrictionsPatchRequest
    readonly NetworkRestrictionsRequest: NetworkRestrictionsRequest
    readonly NetworkRestrictionsResponse_Output: NetworkRestrictionsResponse_Output
    readonly NetworkRestrictionsReviewRequest: NetworkRestrictionsReviewRequest
    readonly NetworkRestrictionsV2Response_Output: NetworkRestrictionsV2Response_Output
    readonly OAuthRevokeTokenBody: OAuthRevokeTokenBody
    readonly OAuthTokenBody: OAuthTokenBody
    readonly OAuthTokenResponse_Output: OAuthTokenResponse_Output
    readonly OrganizationProjectClaimResponse_Output: OrganizationProjectClaimResponse_Output
    readonly OrganizationProjectsResponse_Output: OrganizationProjectsResponse_Output
    readonly OrganizationResponseV1_Output: OrganizationResponseV1_Output
    readonly PgsodiumConfigResponse_Output: PgsodiumConfigResponse_Output
    readonly PlanGateErrorBody: PlanGateErrorBody
    readonly PostgresConfigResponse_Output: PostgresConfigResponse_Output
    readonly PostgrestConfigWithJWTSecretResponse_Output: PostgrestConfigWithJWTSecretResponse_Output
    readonly ProjectClaimTokenResponse_Output: ProjectClaimTokenResponse_Output
    readonly ProjectOAuthTokenBody: ProjectOAuthTokenBody
    readonly ProjectOAuthTokenResponse_Output: ProjectOAuthTokenResponse_Output
    readonly ProjectUpgradeEligibilityResponse_Output: ProjectUpgradeEligibilityResponse_Output
    readonly ProjectUpgradeInitiateResponse_Output: ProjectUpgradeInitiateResponse_Output
    readonly ReadOnlyStatusResponse_Output: ReadOnlyStatusResponse_Output
    readonly RealtimeConfigResponse_Output: RealtimeConfigResponse_Output
    readonly RegionsInfoV1_Output: RegionsInfoV1_Output
    readonly RemoveNetworkBanRequest: RemoveNetworkBanRequest
    readonly RemoveReadReplicaBody: RemoveReadReplicaBody
    readonly SecretResponse_Output: SecretResponse_Output
    readonly SetUpReadReplicaBody: SetUpReadReplicaBody
    readonly SigningKeyResponse_Output: SigningKeyResponse_Output
    readonly SigningKeysResponse_Output: SigningKeysResponse_Output
    readonly SnippetList_Output: SnippetList_Output
    readonly SnippetResponse_Output: SnippetResponse_Output
    readonly SslEnforcementRequest: SslEnforcementRequest
    readonly SslEnforcementResponse_Output: SslEnforcementResponse_Output
    readonly StorageConfigResponse_Output: StorageConfigResponse_Output
    readonly StreamableFile: StreamableFile
    readonly SubdomainAvailabilityResponse_Output: SubdomainAvailabilityResponse_Output
    readonly SupavisorConfigResponse_Output: SupavisorConfigResponse_Output
    readonly ThirdPartyAuth_Output: ThirdPartyAuth_Output
    readonly TypescriptResponse_Output: TypescriptResponse_Output
    readonly UpdateApiKeyBody: UpdateApiKeyBody
    readonly UpdateAuthConfigBody: UpdateAuthConfigBody
    readonly UpdateBranchBody: UpdateBranchBody
    readonly UpdateCustomHostnameBody: UpdateCustomHostnameBody
    readonly UpdateCustomHostnameResponse_Output: UpdateCustomHostnameResponse_Output
    readonly UpdateJitAccessBody: UpdateJitAccessBody
    readonly UpdatePgsodiumConfigBody: UpdatePgsodiumConfigBody
    readonly UpdatePostgresConfigBody: UpdatePostgresConfigBody
    readonly UpdateProviderBody: UpdateProviderBody
    readonly UpdateProviderResponse_Output: UpdateProviderResponse_Output
    readonly UpdateRealtimeConfigBody: UpdateRealtimeConfigBody
    readonly UpdateRunStatusBody: UpdateRunStatusBody
    readonly UpdateRunStatusResponse_Output: UpdateRunStatusResponse_Output
    readonly UpdateSigningKeyBody: UpdateSigningKeyBody
    readonly UpdateStorageConfigBody: UpdateStorageConfigBody
    readonly UpdateSupavisorConfigBody: UpdateSupavisorConfigBody
    readonly UpdateSupavisorConfigResponse_Output: UpdateSupavisorConfigResponse_Output
    readonly UpgradeDatabaseBody: UpgradeDatabaseBody
    readonly V1BackupScheduleResponse_Output: V1BackupScheduleResponse_Output
    readonly V1BackupsResponse_Output: V1BackupsResponse_Output
    readonly V1CreateFunctionBody: V1CreateFunctionBody
    readonly V1CreateMigrationBody: V1CreateMigrationBody
    readonly V1CreateProjectBody: V1CreateProjectBody
    readonly V1GetMigrationResponse_Output: V1GetMigrationResponse_Output
    readonly V1GetUsageApiCountResponse_Output: V1GetUsageApiCountResponse_Output
    readonly V1GetUsageApiRequestsCountResponse_Output: V1GetUsageApiRequestsCountResponse_Output
    readonly V1ListEntitlementsResponse_Output: V1ListEntitlementsResponse_Output
    readonly V1ListMigrationsResponse_Output: V1ListMigrationsResponse_Output
    readonly V1OrganizationMemberResponse_Output: V1OrganizationMemberResponse_Output
    readonly V1OrganizationSlugResponse_Output: V1OrganizationSlugResponse_Output
    readonly V1PatchMigrationBody: V1PatchMigrationBody
    readonly V1PgbouncerConfigResponse_Output: V1PgbouncerConfigResponse_Output
    readonly V1PostProjectLogsBody: V1PostProjectLogsBody
    readonly V1PostgrestConfigResponse_Output: V1PostgrestConfigResponse_Output
    readonly V1ProfileResponse_Output: V1ProfileResponse_Output
    readonly V1ProjectAdvisorsResponse_Output: V1ProjectAdvisorsResponse_Output
    readonly V1ProjectRefResponse_Output: V1ProjectRefResponse_Output
    readonly V1ProjectResponse_Output: V1ProjectResponse_Output
    readonly V1ProjectWithDatabaseResponse_Output: V1ProjectWithDatabaseResponse_Output
    readonly V1ReadOnlyQueryBody: V1ReadOnlyQueryBody
    readonly V1RestoreBackupBody: V1RestoreBackupBody
    readonly V1RestorePitrBody: V1RestorePitrBody
    readonly V1RestorePointPostBody: V1RestorePointPostBody
    readonly V1RestorePointResponse: V1RestorePointResponse
    readonly V1RunQueryBody: V1RunQueryBody
    readonly V1ServiceHealthResponse_Output: V1ServiceHealthResponse_Output
    readonly V1StorageBucketResponse_Output: V1StorageBucketResponse_Output
    readonly V1UndoBody: V1UndoBody
    readonly V1UpdateBackupScheduleBody: V1UpdateBackupScheduleBody
    readonly V1UpdateFunctionBodyEszip: V1UpdateFunctionBodyEszip
    readonly V1UpdateFunctionBodyJson: V1UpdateFunctionBodyJson
    readonly V1UpdatePasswordBody: V1UpdatePasswordBody
    readonly V1UpdatePasswordResponse_Output: V1UpdatePasswordResponse_Output
    readonly V1UpdatePostgrestConfigBody: V1UpdatePostgrestConfigBody
    readonly V1UpdateProjectBody: V1UpdateProjectBody
    readonly V1UpsertMigrationBody: V1UpsertMigrationBody
    readonly VanitySubdomainBody: VanitySubdomainBody
    readonly VanitySubdomainConfigResponse_Output: VanitySubdomainConfigResponse_Output
  }
  readonly responses: never
  readonly parameters: never
  readonly requestBodies: never
  readonly headers: never
  readonly pathItems: never
}

export type $defs = Record<string, never>

export interface operations {
  readonly 'v1-get-a-branch-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetABranchConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BranchDetailResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-a-branch': {
    readonly parameters: {
      readonly query?: V1DeleteABranchQuery
      readonly header?: never
      readonly path: V1DeleteABranchPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BranchDeleteResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-a-branch-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateABranchConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateBranchBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BranchResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-diff-a-branch': {
    readonly parameters: {
      readonly query?: V1DiffABranchQuery
      readonly header?: never
      readonly path: V1DiffABranchPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'text/plain': V1DiffABranch200TextPlain
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-merge-a-branch': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1MergeABranchPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': BranchActionBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BranchUpdateResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-push-a-branch': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1PushABranchPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': BranchActionBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BranchUpdateResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-reset-a-branch': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ResetABranchPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': BranchActionBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BranchUpdateResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-restore-a-branch': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1RestoreABranchPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BranchRestoreResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-authorize-user': {
    readonly parameters: {
      readonly query: V1AuthorizeUserQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-oauth-authorize-project-claim': {
    readonly parameters: {
      readonly query: V1OauthAuthorizeProjectClaimQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-revoke-token': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': OAuthRevokeTokenBody
      }
    }
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-exchange-oauth-token': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/x-www-form-urlencoded': OAuthTokenBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OAuthTokenResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-all-organizations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ListAllOrganizations200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-an-organization': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateOrganizationV1
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationResponseV1_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-an-organization': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetAnOrganizationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1OrganizationSlugResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-organization-entitlements': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetOrganizationEntitlementsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ListEntitlementsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-organization-members': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListOrganizationMembersPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ListOrganizationMembers200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-organization-project-claim': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetOrganizationProjectClaimPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationProjectClaimResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-claim-project-for-organization': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ClaimProjectForOrganizationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-all-projects-for-organization': {
    readonly parameters: {
      readonly query?: V1GetAllProjectsForOrganizationQuery
      readonly header?: never
      readonly path: V1GetAllProjectsForOrganizationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationProjectsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-profile': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ProfileResponse_Output
        }
      }
    }
  }
  readonly 'v1-list-all-projects': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ListAllProjects200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-a-project': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1CreateProjectBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ProjectResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-available-regions': {
    readonly parameters: {
      readonly query: V1GetAvailableRegionsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': RegionsInfoV1_Output
        }
      }
    }
  }
  readonly 'v1-get-project': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetProjectPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ProjectWithDatabaseResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-a-project': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeleteAProjectPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ProjectRefResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-a-project': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateAProjectPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1UpdateProjectBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ProjectRefResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-action-runs': {
    readonly parameters: {
      readonly query?: V1ListActionRunsQuery
      readonly header?: never
      readonly path: V1ListActionRunsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListActionRunResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-count-action-runs': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CountActionRunsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly 'X-Total-Count'?: number
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-action-run': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetActionRunPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ActionRunResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-action-run-logs': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetActionRunLogsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'text/plain': V1GetActionRunLogs200TextPlain
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-action-run-status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateActionRunStatusPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateRunStatusBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateRunStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-performance-advisors': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetPerformanceAdvisorsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ProjectAdvisorsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-security-advisors': {
    readonly parameters: {
      readonly query?: V1GetSecurityAdvisorsQuery
      readonly header?: never
      readonly path: V1GetSecurityAdvisorsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ProjectAdvisorsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-function-combined-stats': {
    readonly parameters: {
      readonly query: V1GetProjectFunctionCombinedStatsQuery
      readonly header?: never
      readonly path: V1GetProjectFunctionCombinedStatsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-logs': {
    readonly parameters: {
      readonly query?: V1GetProjectLogsQuery
      readonly header?: never
      readonly path: V1GetProjectLogsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-post-project-logs': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1PostProjectLogsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1PostProjectLogsBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AnalyticsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  /** @deprecated */
  readonly 'v1-get-project-logs-all': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetProjectLogsAllPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 410: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  /** @deprecated */
  readonly 'v1-scrape-project-metrics-legacy': {
    readonly parameters: {
      readonly query?: V1ScrapeProjectMetricsLegacyQuery
      readonly header?: never
      readonly path: V1ScrapeProjectMetricsLegacyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/openmetrics-text': V1ScrapeProjectMetricsLegacy200ApplicationOpenmetricsText
          readonly 'text/plain': V1ScrapeProjectMetricsLegacy200TextPlain
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-usage-api-count': {
    readonly parameters: {
      readonly query?: V1GetProjectUsageApiCountQuery
      readonly header?: never
      readonly path: V1GetProjectUsageApiCountPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1GetUsageApiCountResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-usage-request-count': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetProjectUsageRequestCountPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1GetUsageApiRequestsCountResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-scrape-project-metrics': {
    readonly parameters: {
      readonly query?: V1ScrapeProjectMetricsQuery
      readonly header?: never
      readonly path: V1ScrapeProjectMetricsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/openmetrics-text': V1ScrapeProjectMetrics200ApplicationOpenmetricsText
          readonly 'text/plain': V1ScrapeProjectMetrics200TextPlain
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-api-keys': {
    readonly parameters: {
      readonly query?: V1GetProjectApiKeysQuery
      readonly header?: never
      readonly path: V1GetProjectApiKeysPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1GetProjectApiKeys200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-project-api-key': {
    readonly parameters: {
      readonly query?: V1CreateProjectApiKeyQuery
      readonly header?: never
      readonly path: V1CreateProjectApiKeyPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateApiKeyBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ApiKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-legacy-api-keys': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetProjectLegacyApiKeysPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LegacyApiKeysResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-project-legacy-api-keys': {
    readonly parameters: {
      readonly query: V1UpdateProjectLegacyApiKeysQuery
      readonly header?: never
      readonly path: V1UpdateProjectLegacyApiKeysPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LegacyApiKeysResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-api-key': {
    readonly parameters: {
      readonly query?: V1GetProjectApiKeyQuery
      readonly header?: never
      readonly path: V1GetProjectApiKeyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ApiKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-project-api-key': {
    readonly parameters: {
      readonly query?: V1DeleteProjectApiKeyQuery
      readonly header?: never
      readonly path: V1DeleteProjectApiKeyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ApiKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-project-api-key': {
    readonly parameters: {
      readonly query?: V1UpdateProjectApiKeyQuery
      readonly header?: never
      readonly path: V1UpdateProjectApiKeyPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateApiKeyBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ApiKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-project-addons': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListProjectAddonsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListProjectAddonsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-apply-project-addon': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ApplyProjectAddonPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': ApplyProjectAddonBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-remove-project-addon': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1RemoveProjectAddonPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-all-branches': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListAllBranchesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ListAllBranches200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-a-branch': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CreateABranchPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateBranchBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BranchResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-disable-preview-branching': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DisablePreviewBranchingPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-a-branch': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetABranchPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BranchResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-claim-token': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetProjectClaimTokenPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectClaimTokenResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-project-claim-token': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CreateProjectClaimTokenPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateProjectClaimTokenResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-project-claim-token': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeleteProjectClaimTokenPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-login-role': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CreateLoginRolePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateRoleBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateRoleResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-login-roles': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeleteLoginRolesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DeleteRolesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-auth-service-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetAuthServiceConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AuthConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-auth-service-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateAuthServiceConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateAuthConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': AuthConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-signing-keys': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetProjectSigningKeysPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SigningKeysResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-project-signing-key': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CreateProjectSigningKeyPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateSigningKeyBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SigningKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-legacy-signing-key': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetLegacySigningKeyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SigningKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-legacy-signing-key': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CreateLegacySigningKeyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SigningKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-signing-key': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetProjectSigningKeyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SigningKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-remove-project-signing-key': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1RemoveProjectSigningKeyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SigningKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-project-signing-key': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateProjectSigningKeyPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateSigningKeyBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SigningKeyResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-all-sso-provider': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListAllSsoProviderPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListProvidersResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-a-sso-provider': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CreateASsoProviderPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateProviderBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CreateProviderResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-a-sso-provider': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetASsoProviderPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetProviderResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-a-sso-provider': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateASsoProviderPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateProviderBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateProviderResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-a-sso-provider': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeleteASsoProviderPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DeleteProviderResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-project-tpa-integrations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListProjectTpaIntegrationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ListProjectTpaIntegrations200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-project-tpa-integration': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CreateProjectTpaIntegrationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateThirdPartyAuthBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ThirdPartyAuth_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-tpa-integration': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetProjectTpaIntegrationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ThirdPartyAuth_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-project-tpa-integration': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeleteProjectTpaIntegrationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ThirdPartyAuth_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-pgbouncer-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetProjectPgbouncerConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1PgbouncerConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-pooler-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetPoolerConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1GetPoolerConfig200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-pooler-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdatePoolerConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateSupavisorConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateSupavisorConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-postgres-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetPostgresConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PostgresConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-postgres-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdatePostgresConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePostgresConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PostgresConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-patch-postgres-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1PatchPostgresConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePostgresConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PostgresConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-database-disk': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetDatabaseDiskPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DiskResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-modify-database-disk': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ModifyDatabaseDiskPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': DiskRequestBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-project-disk-autoscale-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetProjectDiskAutoscaleConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DiskAutoscaleConfig_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-disk-utilization': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetDiskUtilizationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DiskUtilMetricsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-realtime-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetRealtimeConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': RealtimeConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-realtime-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateRealtimeConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateRealtimeConfigBody
      }
    }
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-shutdown-realtime': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ShutdownRealtimePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-storage-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetStorageConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StorageConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-storage-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateStorageConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateStorageConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-hostname-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetHostnameConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateCustomHostnameResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-Delete hostname config': {
    readonly parameters: {
      readonly query?: V1DeleteHostnameConfigQuery
      readonly header?: never
      readonly path: V1DeleteHostnameConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-activate-custom-hostname': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ActivateCustomHostnamePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateCustomHostnameResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-hostname-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateHostnameConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateCustomHostnameBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateCustomHostnameResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-verify-dns-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1VerifyDnsConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': UpdateCustomHostnameResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-all-backups': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListAllBackupsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1BackupsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-restore-physical-backup': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1RestorePhysicalBackupPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1RestoreBackupBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-restore-pitr-backup': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1RestorePitrBackupPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1RestorePitrBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-restore-point': {
    readonly parameters: {
      readonly query?: V1GetRestorePointQuery
      readonly header?: never
      readonly path: V1GetRestorePointPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1RestorePointResponse
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-create-restore-point': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CreateRestorePointPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1RestorePointPostBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1RestorePointResponse
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-backup-schedule': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetBackupSchedulePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1BackupScheduleResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-backup-schedule': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateBackupSchedulePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1UpdateBackupScheduleBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1BackupScheduleResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-undo': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UndoPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1UndoBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-database-metadata': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetDatabaseMetadataPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetProjectDbMetadataResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-jit-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetJitAccessPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': JitAccessResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-jit-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateJitAccessPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateJitAccessBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': JitAccessResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-authorize-jit-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1AuthorizeJitAccessPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': AuthorizeJitAccessBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': JitAuthorizeAccessResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-invite-external-jit-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1InviteExternalJitAccessPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': InviteExternalUserJitAccessBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': InviteExternalUserJitResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-accept-invite-external-jit-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1AcceptInviteExternalJitAccessPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': AcceptInviteExternalUserJitAccessBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': JitAccessResponse_Output
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-invite-external-jit-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeleteInviteExternalJitAccessPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-jit-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListJitAccessPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': JitListAccessResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-jit-access': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeleteJitAccessPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-migration-history': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListMigrationHistoryPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ListMigrationsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-upsert-a-migration': {
    readonly parameters: {
      readonly query?: never
      readonly header?: V1UpsertAMigrationHeader
      readonly path: V1UpsertAMigrationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1UpsertMigrationBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-apply-a-migration': {
    readonly parameters: {
      readonly query?: never
      readonly header?: V1ApplyAMigrationHeader
      readonly path: V1ApplyAMigrationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1CreateMigrationBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-rollback-migrations': {
    readonly parameters: {
      readonly query: V1RollbackMigrationsQuery
      readonly header?: never
      readonly path: V1RollbackMigrationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-a-migration': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetAMigrationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1GetMigrationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-patch-a-migration': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1PatchAMigrationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1PatchMigrationBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-database-openapi': {
    readonly parameters: {
      readonly query?: V1GetDatabaseOpenapiQuery
      readonly header?: never
      readonly path: V1GetDatabaseOpenapiPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1GetDatabaseOpenapi200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-database-password': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateDatabasePasswordPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1UpdatePasswordBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1UpdatePasswordResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-run-a-query': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1RunAQueryPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1RunQueryBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-read-only-query': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ReadOnlyQueryPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1ReadOnlyQueryBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-enable-database-webhook': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1EnableDatabaseWebhookPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-all-functions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListAllFunctionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ListAllFunctions200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-bulk-update-functions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1BulkUpdateFunctionsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': BulkUpdateFunctionBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': BulkUpdateFunctionResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  /** @deprecated */
  readonly 'v1-create-a-function': {
    readonly parameters: {
      readonly query?: V1CreateAFunctionQuery
      readonly header?: never
      readonly path: V1CreateAFunctionPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1CreateFunctionBody
        readonly 'application/vnd.denoland.eszip': V1CreateAFunctionRequestApplicationVndDenolandEszip
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': FunctionResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-all-functions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeleteAllFunctionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-deploy-a-function': {
    readonly parameters: {
      readonly query?: V1DeployAFunctionQuery
      readonly header?: never
      readonly path: V1DeployAFunctionPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'multipart/form-data': FunctionDeployBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DeployFunctionResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-a-function': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetAFunctionPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': FunctionSlugResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-a-function': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeleteAFunctionPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-a-function': {
    readonly parameters: {
      readonly query?: V1UpdateAFunctionQuery
      readonly header?: never
      readonly path: V1UpdateAFunctionPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1UpdateFunctionBodyJson
        readonly 'application/vnd.denoland.eszip': V1UpdateFunctionBodyEszip
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': FunctionSlugResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-a-function-body': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetAFunctionBodyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': StreamableFile
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-services-health': {
    readonly parameters: {
      readonly query: V1GetServicesHealthQuery
      readonly header?: never
      readonly path: V1GetServicesHealthPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1GetServicesHealth200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-jit-access-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetJitAccessConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1GetJitAccessConfig200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-jit-access-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateJitAccessConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': JitAccessRequestRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1UpdateJitAccessConfig200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-delete-network-bans': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeleteNetworkBansPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': RemoveNetworkBanRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-all-network-bans': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListAllNetworkBansPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NetworkBanResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-all-network-bans-enriched': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListAllNetworkBansEnrichedPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NetworkBanResponseEnriched_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-network-restrictions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetNetworkRestrictionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NetworkRestrictionsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-patch-network-restrictions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1PatchNetworkRestrictionsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': NetworkRestrictionsPatchRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NetworkRestrictionsV2Response_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-network-restrictions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateNetworkRestrictionsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': NetworkRestrictionsRequest
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NetworkRestrictionsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-review-network-restrictions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ReviewNetworkRestrictionsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': NetworkRestrictionsReviewRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': NetworkRestrictionsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-exchange-project-token': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ExchangeProjectTokenPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/x-www-form-urlencoded': ProjectOAuthTokenBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectOAuthTokenResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-pause-a-project': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1PauseAProjectPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-pgsodium-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetPgsodiumConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PgsodiumConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-pgsodium-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdatePgsodiumConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdatePgsodiumConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PgsodiumConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-postgrest-service-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetPostgrestServiceConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PostgrestConfigWithJWTSecretResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-postgrest-service-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdatePostgrestServiceConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V1UpdatePostgrestConfigBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1PostgrestConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-remove-a-read-replica': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1RemoveAReadReplicaPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': RemoveReadReplicaBody
      }
    }
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-setup-a-read-replica': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1SetupAReadReplicaPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': SetUpReadReplicaBody
      }
    }
    readonly responses: {
      readonly 204: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-readonly-mode-status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetReadonlyModeStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ReadOnlyStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-disable-readonly-mode-temporarily': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DisableReadonlyModeTemporarilyPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-restart-a-project': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1RestartAProjectPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-available-restore-versions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListAvailableRestoreVersionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': GetProjectAvailableRestoreVersionsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-restore-a-project': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1RestoreAProjectPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-cancel-a-project-restoration': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CancelAProjectRestorationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-all-secrets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListAllSecretsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ListAllSecrets200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-bulk-create-secrets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1BulkCreateSecretsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateSecretBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-bulk-delete-secrets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1BulkDeleteSecretsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': DeleteSecretsBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-ssl-enforcement-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetSslEnforcementConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SslEnforcementResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-update-ssl-enforcement-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpdateSslEnforcementConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': SslEnforcementRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SslEnforcementResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-all-buckets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ListAllBucketsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V1ListAllBuckets200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-generate-typescript-types': {
    readonly parameters: {
      readonly query?: V1GenerateTypescriptTypesQuery
      readonly header?: never
      readonly path: V1GenerateTypescriptTypesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': TypescriptResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-upgrade-postgres-version': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1UpgradePostgresVersionPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpgradeDatabaseBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectUpgradeInitiateResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-postgres-upgrade-eligibility': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetPostgresUpgradeEligibilityPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ProjectUpgradeEligibilityResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-postgres-upgrade-status': {
    readonly parameters: {
      readonly query?: V1GetPostgresUpgradeStatusQuery
      readonly header?: never
      readonly path: V1GetPostgresUpgradeStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DatabaseUpgradeStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-vanity-subdomain-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetVanitySubdomainConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': VanitySubdomainConfigResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-deactivate-vanity-subdomain-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1DeactivateVanitySubdomainConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-activate-vanity-subdomain-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1ActivateVanitySubdomainConfigPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': VanitySubdomainBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ActivateVanitySubdomainResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-check-vanity-subdomain-availability': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1CheckVanitySubdomainAvailabilityPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': VanitySubdomainBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SubdomainAvailabilityResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': PlanGateErrorBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-list-all-snippets': {
    readonly parameters: {
      readonly query?: V1ListAllSnippetsQuery
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SnippetList_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
  readonly 'v1-get-a-snippet': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V1GetASnippetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': SnippetResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content?: never
      }
    }
  }
}
