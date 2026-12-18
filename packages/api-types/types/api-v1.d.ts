/**
 * This file was auto-generated from the OpenAPI specification by Effect Codegen.
 * Do not make direct changes to the file.
 */

export type BranchDetailResponse_Output = {
  readonly ref: string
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
  readonly idp_hint?: string
  readonly organization_slug?: string
  readonly project_ref?: string
  readonly redirect_uri: string
  readonly resource?: string
  readonly response_mode?: string
  readonly response_type: 'code' | 'token' | 'id_token token'
  readonly scope?: string
  readonly state?: string
  readonly target_flow?: string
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
  '/v1/branches/{branch_id_or_ref}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-a-branch-config']
    put?: never
    post?: never
    delete: operations['v1-delete-a-branch']
    options?: never
    head?: never
    patch: operations['v1-update-a-branch-config']
    trace?: never
  }
  '/v1/branches/{branch_id_or_ref}/diff': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-diff-a-branch']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/branches/{branch_id_or_ref}/merge': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-merge-a-branch']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/branches/{branch_id_or_ref}/push': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-push-a-branch']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/branches/{branch_id_or_ref}/reset': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-reset-a-branch']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/branches/{branch_id_or_ref}/restore': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-restore-a-branch']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/oauth/authorize': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-authorize-user']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/oauth/authorize/project-claim': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-oauth-authorize-project-claim']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/oauth/revoke': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-revoke-token']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/oauth/token': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-exchange-oauth-token']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/organizations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-all-organizations']
    put?: never
    post: operations['v1-create-an-organization']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/organizations/{slug}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-an-organization']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/organizations/{slug}/entitlements': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-organization-entitlements']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/organizations/{slug}/members': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-organization-members']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/organizations/{slug}/project-claim/{token}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-organization-project-claim']
    put?: never
    post: operations['v1-claim-project-for-organization']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/organizations/{slug}/projects': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-all-projects-for-organization']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/profile': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-profile']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-all-projects']
    put?: never
    post: operations['v1-create-a-project']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/available-regions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-available-regions']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project']
    put?: never
    post?: never
    delete: operations['v1-delete-a-project']
    options?: never
    head?: never
    patch: operations['v1-update-a-project']
    trace?: never
  }
  '/v1/projects/{ref}/actions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-action-runs']
    put?: never
    post?: never
    delete?: never
    options?: never
    head: operations['v1-count-action-runs']
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/actions/{run_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-action-run']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/actions/{run_id}/logs': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-action-run-logs']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/actions/{run_id}/status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-update-action-run-status']
    trace?: never
  }
  '/v1/projects/{ref}/advisors/performance': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-performance-advisors']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/advisors/security': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-security-advisors']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/analytics/endpoints/functions.combined-stats': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-function-combined-stats']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/analytics/endpoints/logs': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-logs']
    put?: never
    post: operations['v1-post-project-logs']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/analytics/endpoints/logs.all': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** @deprecated */
    get: operations['v1-get-project-logs-all']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/analytics/endpoints/metrics': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** @deprecated */
    get: operations['v1-scrape-project-metrics-legacy']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/analytics/endpoints/usage.api-counts': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-usage-api-count']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/analytics/endpoints/usage.api-requests-count': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-usage-request-count']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/analytics/metrics': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-scrape-project-metrics']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/api-keys': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-api-keys']
    put?: never
    post: operations['v1-create-project-api-key']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/api-keys/legacy': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-legacy-api-keys']
    put: operations['v1-update-project-legacy-api-keys']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/api-keys/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-api-key']
    put?: never
    post?: never
    delete: operations['v1-delete-project-api-key']
    options?: never
    head?: never
    patch: operations['v1-update-project-api-key']
    trace?: never
  }
  '/v1/projects/{ref}/billing/addons': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-project-addons']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-apply-project-addon']
    trace?: never
  }
  '/v1/projects/{ref}/billing/addons/{addon_variant}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['v1-remove-project-addon']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/branches': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-all-branches']
    put?: never
    post: operations['v1-create-a-branch']
    delete: operations['v1-disable-preview-branching']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/branches/{name}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-a-branch']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/claim-token': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-claim-token']
    put?: never
    post: operations['v1-create-project-claim-token']
    delete: operations['v1-delete-project-claim-token']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/cli/login-role': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-create-login-role']
    delete: operations['v1-delete-login-roles']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/auth': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-auth-service-config']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-update-auth-service-config']
    trace?: never
  }
  '/v1/projects/{ref}/config/auth/signing-keys': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-signing-keys']
    put?: never
    post: operations['v1-create-project-signing-key']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/auth/signing-keys/legacy': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-legacy-signing-key']
    put?: never
    post: operations['v1-create-legacy-signing-key']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/auth/signing-keys/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-signing-key']
    put?: never
    post?: never
    delete: operations['v1-remove-project-signing-key']
    options?: never
    head?: never
    patch: operations['v1-update-project-signing-key']
    trace?: never
  }
  '/v1/projects/{ref}/config/auth/sso/providers': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-all-sso-provider']
    put?: never
    post: operations['v1-create-a-sso-provider']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/auth/sso/providers/{provider_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-a-sso-provider']
    put: operations['v1-update-a-sso-provider']
    post?: never
    delete: operations['v1-delete-a-sso-provider']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/auth/third-party-auth': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-project-tpa-integrations']
    put?: never
    post: operations['v1-create-project-tpa-integration']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/auth/third-party-auth/{tpa_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-tpa-integration']
    put?: never
    post?: never
    delete: operations['v1-delete-project-tpa-integration']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/database/pgbouncer': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-pgbouncer-config']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/database/pooler': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-pooler-config']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-update-pooler-config']
    trace?: never
  }
  '/v1/projects/{ref}/config/database/postgres': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-postgres-config']
    put: operations['v1-update-postgres-config']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-patch-postgres-config']
    trace?: never
  }
  '/v1/projects/{ref}/config/disk': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-database-disk']
    put?: never
    post: operations['v1-modify-database-disk']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/disk/autoscale': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-project-disk-autoscale-config']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/disk/util': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-disk-utilization']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/realtime': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-realtime-config']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-update-realtime-config']
    trace?: never
  }
  '/v1/projects/{ref}/config/realtime/shutdown': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-shutdown-realtime']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/config/storage': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-storage-config']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-update-storage-config']
    trace?: never
  }
  '/v1/projects/{ref}/custom-hostname': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-hostname-config']
    put?: never
    post?: never
    delete: operations['v1-Delete hostname config']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/custom-hostname/activate': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-activate-custom-hostname']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/custom-hostname/initialize': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-update-hostname-config']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/custom-hostname/reverify': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-verify-dns-config']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/backups': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-all-backups']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/backups/restore': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-restore-physical-backup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/backups/restore-pitr': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-restore-pitr-backup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/backups/restore-point': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-restore-point']
    put?: never
    post: operations['v1-create-restore-point']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/backups/schedule': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-backup-schedule']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-update-backup-schedule']
    trace?: never
  }
  '/v1/projects/{ref}/database/backups/undo': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-undo']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/context': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-database-metadata']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/jit': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-jit-access']
    put: operations['v1-update-jit-access']
    post: operations['v1-authorize-jit-access']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/jit/invite': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-invite-external-jit-access']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/jit/invite/accept': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-accept-invite-external-jit-access']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/jit/invite/{invite_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['v1-delete-invite-external-jit-access']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/jit/list': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-jit-access']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/jit/{user_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['v1-delete-jit-access']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/migrations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-migration-history']
    put: operations['v1-upsert-a-migration']
    post: operations['v1-apply-a-migration']
    delete: operations['v1-rollback-migrations']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/migrations/{version}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-a-migration']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-patch-a-migration']
    trace?: never
  }
  '/v1/projects/{ref}/database/openapi': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-database-openapi']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/password': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-update-database-password']
    trace?: never
  }
  '/v1/projects/{ref}/database/query': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-run-a-query']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/query/read-only': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-read-only-query']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/database/webhooks/enable': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-enable-database-webhook']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/functions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-all-functions']
    put: operations['v1-bulk-update-functions']
    /** @deprecated */
    post: operations['v1-create-a-function']
    delete: operations['v1-delete-all-functions']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/functions/deploy': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-deploy-a-function']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/functions/{function_slug}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-a-function']
    put?: never
    post?: never
    delete: operations['v1-delete-a-function']
    options?: never
    head?: never
    patch: operations['v1-update-a-function']
    trace?: never
  }
  '/v1/projects/{ref}/functions/{function_slug}/body': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-a-function-body']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/health': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-services-health']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/jit-access': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-jit-access-config']
    put: operations['v1-update-jit-access-config']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/network-bans': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['v1-delete-network-bans']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/network-bans/retrieve': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-list-all-network-bans']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/network-bans/retrieve/enriched': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-list-all-network-bans-enriched']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/network-restrictions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-network-restrictions']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-patch-network-restrictions']
    trace?: never
  }
  '/v1/projects/{ref}/network-restrictions/apply': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-update-network-restrictions']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/network-restrictions/review': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-review-network-restrictions']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/oauth/token': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-exchange-project-token']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/pause': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-pause-a-project']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/pgsodium': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-pgsodium-config']
    put: operations['v1-update-pgsodium-config']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/postgrest': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-postgrest-service-config']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v1-update-postgrest-service-config']
    trace?: never
  }
  '/v1/projects/{ref}/read-replicas/remove': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-remove-a-read-replica']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/read-replicas/setup': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-setup-a-read-replica']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/readonly': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-readonly-mode-status']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/readonly/temporary-disable': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-disable-readonly-mode-temporarily']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/restart': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-restart-a-project']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/restore': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-available-restore-versions']
    put?: never
    post: operations['v1-restore-a-project']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/restore/cancel': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-cancel-a-project-restoration']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/secrets': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-all-secrets']
    put?: never
    post: operations['v1-bulk-create-secrets']
    delete: operations['v1-bulk-delete-secrets']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/ssl-enforcement': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-ssl-enforcement-config']
    put: operations['v1-update-ssl-enforcement-config']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/storage/buckets': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-all-buckets']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/types/typescript': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-generate-typescript-types']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/upgrade': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-upgrade-postgres-version']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/upgrade/eligibility': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-postgres-upgrade-eligibility']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/upgrade/status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-postgres-upgrade-status']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/vanity-subdomain': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-vanity-subdomain-config']
    put?: never
    post?: never
    delete: operations['v1-deactivate-vanity-subdomain-config']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/vanity-subdomain/activate': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-activate-vanity-subdomain-config']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/projects/{ref}/vanity-subdomain/check-availability': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v1-check-vanity-subdomain-availability']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/snippets': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-list-all-snippets']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v1/snippets/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v1-get-a-snippet']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
}

export type webhooks = Record<string, never>

export interface components {
  schemas: {
    AcceptInviteExternalUserJitAccessBody: AcceptInviteExternalUserJitAccessBody
    ActionRunApiError: ActionRunApiError
    ActionRunResponse_Output: ActionRunResponse_Output
    ActivateVanitySubdomainResponse_Output: ActivateVanitySubdomainResponse_Output
    AnalyticsResponse_Output: AnalyticsResponse_Output
    ApiKeyResponse_Output: ApiKeyResponse_Output
    ApplyProjectAddonBody: ApplyProjectAddonBody
    AuthConfigResponse_Output: AuthConfigResponse_Output
    AuthorizeJitAccessBody: AuthorizeJitAccessBody
    BranchActionBody: BranchActionBody
    BranchDeleteResponse_Output: BranchDeleteResponse_Output
    BranchDetailResponse_Output: BranchDetailResponse_Output
    BranchResponse_Output: BranchResponse_Output
    BranchRestoreResponse_Output: BranchRestoreResponse_Output
    BranchUpdateResponse_Output: BranchUpdateResponse_Output
    BulkUpdateFunctionBody: BulkUpdateFunctionBody
    BulkUpdateFunctionResponse_Output: BulkUpdateFunctionResponse_Output
    CreateApiKeyBody: CreateApiKeyBody
    CreateBranchBody: CreateBranchBody
    CreateOrganizationV1: CreateOrganizationV1
    CreateProjectClaimTokenResponse_Output: CreateProjectClaimTokenResponse_Output
    CreateProviderBody: CreateProviderBody
    CreateProviderResponse_Output: CreateProviderResponse_Output
    CreateRoleBody: CreateRoleBody
    CreateRoleResponse_Output: CreateRoleResponse_Output
    CreateSecretBody: CreateSecretBody
    CreateSigningKeyBody: CreateSigningKeyBody
    CreateThirdPartyAuthBody: CreateThirdPartyAuthBody
    DatabaseUpgradeStatusResponse_Output: DatabaseUpgradeStatusResponse_Output
    DeleteProviderResponse_Output: DeleteProviderResponse_Output
    DeleteRolesResponse_Output: DeleteRolesResponse_Output
    DeleteSecretsBody: DeleteSecretsBody
    DeployFunctionResponse_Output: DeployFunctionResponse_Output
    DiskAutoscaleConfig_Output: DiskAutoscaleConfig_Output
    DiskRequestBody: DiskRequestBody
    DiskResponse_Output: DiskResponse_Output
    DiskUtilMetricsResponse_Output: DiskUtilMetricsResponse_Output
    FunctionDeployBody: FunctionDeployBody
    FunctionResponse_Output: FunctionResponse_Output
    FunctionSlugResponse_Output: FunctionSlugResponse_Output
    GetProjectAvailableRestoreVersionsResponse_Output: GetProjectAvailableRestoreVersionsResponse_Output
    GetProjectDbMetadataResponse_Output: GetProjectDbMetadataResponse_Output
    GetProviderResponse_Output: GetProviderResponse_Output
    InviteExternalUserJitAccessBody: InviteExternalUserJitAccessBody
    InviteExternalUserJitResponse_Output: InviteExternalUserJitResponse_Output
    JitAccessRequestRequest: JitAccessRequestRequest
    JitAccessResponse_Output: JitAccessResponse_Output
    JitAuthorizeAccessResponse_Output: JitAuthorizeAccessResponse_Output
    JitListAccessResponse_Output: JitListAccessResponse_Output
    JsonValue_Output: JsonValue_Output
    LegacyApiKeysResponse_Output: LegacyApiKeysResponse_Output
    ListActionRunResponse_Output: ListActionRunResponse_Output
    ListProjectAddonsResponse_Output: ListProjectAddonsResponse_Output
    ListProvidersResponse_Output: ListProvidersResponse_Output
    NetworkBanResponseEnriched_Output: NetworkBanResponseEnriched_Output
    NetworkBanResponse_Output: NetworkBanResponse_Output
    NetworkRestrictionsPatchRequest: NetworkRestrictionsPatchRequest
    NetworkRestrictionsRequest: NetworkRestrictionsRequest
    NetworkRestrictionsResponse_Output: NetworkRestrictionsResponse_Output
    NetworkRestrictionsReviewRequest: NetworkRestrictionsReviewRequest
    NetworkRestrictionsV2Response_Output: NetworkRestrictionsV2Response_Output
    OAuthRevokeTokenBody: OAuthRevokeTokenBody
    OAuthTokenBody: OAuthTokenBody
    OAuthTokenResponse_Output: OAuthTokenResponse_Output
    OrganizationProjectClaimResponse_Output: OrganizationProjectClaimResponse_Output
    OrganizationProjectsResponse_Output: OrganizationProjectsResponse_Output
    OrganizationResponseV1_Output: OrganizationResponseV1_Output
    PgsodiumConfigResponse_Output: PgsodiumConfigResponse_Output
    PlanGateErrorBody: PlanGateErrorBody
    PostgresConfigResponse_Output: PostgresConfigResponse_Output
    PostgrestConfigWithJWTSecretResponse_Output: PostgrestConfigWithJWTSecretResponse_Output
    ProjectClaimTokenResponse_Output: ProjectClaimTokenResponse_Output
    ProjectOAuthTokenBody: ProjectOAuthTokenBody
    ProjectOAuthTokenResponse_Output: ProjectOAuthTokenResponse_Output
    ProjectUpgradeEligibilityResponse_Output: ProjectUpgradeEligibilityResponse_Output
    ProjectUpgradeInitiateResponse_Output: ProjectUpgradeInitiateResponse_Output
    ReadOnlyStatusResponse_Output: ReadOnlyStatusResponse_Output
    RealtimeConfigResponse_Output: RealtimeConfigResponse_Output
    RegionsInfoV1_Output: RegionsInfoV1_Output
    RemoveNetworkBanRequest: RemoveNetworkBanRequest
    RemoveReadReplicaBody: RemoveReadReplicaBody
    SecretResponse_Output: SecretResponse_Output
    SetUpReadReplicaBody: SetUpReadReplicaBody
    SigningKeyResponse_Output: SigningKeyResponse_Output
    SigningKeysResponse_Output: SigningKeysResponse_Output
    SnippetList_Output: SnippetList_Output
    SnippetResponse_Output: SnippetResponse_Output
    SslEnforcementRequest: SslEnforcementRequest
    SslEnforcementResponse_Output: SslEnforcementResponse_Output
    StorageConfigResponse_Output: StorageConfigResponse_Output
    StreamableFile: StreamableFile
    SubdomainAvailabilityResponse_Output: SubdomainAvailabilityResponse_Output
    SupavisorConfigResponse_Output: SupavisorConfigResponse_Output
    ThirdPartyAuth_Output: ThirdPartyAuth_Output
    TypescriptResponse_Output: TypescriptResponse_Output
    UpdateApiKeyBody: UpdateApiKeyBody
    UpdateAuthConfigBody: UpdateAuthConfigBody
    UpdateBranchBody: UpdateBranchBody
    UpdateCustomHostnameBody: UpdateCustomHostnameBody
    UpdateCustomHostnameResponse_Output: UpdateCustomHostnameResponse_Output
    UpdateJitAccessBody: UpdateJitAccessBody
    UpdatePgsodiumConfigBody: UpdatePgsodiumConfigBody
    UpdatePostgresConfigBody: UpdatePostgresConfigBody
    UpdateProviderBody: UpdateProviderBody
    UpdateProviderResponse_Output: UpdateProviderResponse_Output
    UpdateRealtimeConfigBody: UpdateRealtimeConfigBody
    UpdateRunStatusBody: UpdateRunStatusBody
    UpdateRunStatusResponse_Output: UpdateRunStatusResponse_Output
    UpdateSigningKeyBody: UpdateSigningKeyBody
    UpdateStorageConfigBody: UpdateStorageConfigBody
    UpdateSupavisorConfigBody: UpdateSupavisorConfigBody
    UpdateSupavisorConfigResponse_Output: UpdateSupavisorConfigResponse_Output
    UpgradeDatabaseBody: UpgradeDatabaseBody
    V1BackupScheduleResponse_Output: V1BackupScheduleResponse_Output
    V1BackupsResponse_Output: V1BackupsResponse_Output
    V1CreateFunctionBody: V1CreateFunctionBody
    V1CreateMigrationBody: V1CreateMigrationBody
    V1CreateProjectBody: V1CreateProjectBody
    V1GetMigrationResponse_Output: V1GetMigrationResponse_Output
    V1GetUsageApiCountResponse_Output: V1GetUsageApiCountResponse_Output
    V1GetUsageApiRequestsCountResponse_Output: V1GetUsageApiRequestsCountResponse_Output
    V1ListEntitlementsResponse_Output: V1ListEntitlementsResponse_Output
    V1ListMigrationsResponse_Output: V1ListMigrationsResponse_Output
    V1OrganizationMemberResponse_Output: V1OrganizationMemberResponse_Output
    V1OrganizationSlugResponse_Output: V1OrganizationSlugResponse_Output
    V1PatchMigrationBody: V1PatchMigrationBody
    V1PgbouncerConfigResponse_Output: V1PgbouncerConfigResponse_Output
    V1PostProjectLogsBody: V1PostProjectLogsBody
    V1PostgrestConfigResponse_Output: V1PostgrestConfigResponse_Output
    V1ProfileResponse_Output: V1ProfileResponse_Output
    V1ProjectAdvisorsResponse_Output: V1ProjectAdvisorsResponse_Output
    V1ProjectRefResponse_Output: V1ProjectRefResponse_Output
    V1ProjectResponse_Output: V1ProjectResponse_Output
    V1ProjectWithDatabaseResponse_Output: V1ProjectWithDatabaseResponse_Output
    V1ReadOnlyQueryBody: V1ReadOnlyQueryBody
    V1RestoreBackupBody: V1RestoreBackupBody
    V1RestorePitrBody: V1RestorePitrBody
    V1RestorePointPostBody: V1RestorePointPostBody
    V1RestorePointResponse: V1RestorePointResponse
    V1RunQueryBody: V1RunQueryBody
    V1ServiceHealthResponse_Output: V1ServiceHealthResponse_Output
    V1StorageBucketResponse_Output: V1StorageBucketResponse_Output
    V1UndoBody: V1UndoBody
    V1UpdateBackupScheduleBody: V1UpdateBackupScheduleBody
    V1UpdateFunctionBodyEszip: V1UpdateFunctionBodyEszip
    V1UpdateFunctionBodyJson: V1UpdateFunctionBodyJson
    V1UpdatePasswordBody: V1UpdatePasswordBody
    V1UpdatePasswordResponse_Output: V1UpdatePasswordResponse_Output
    V1UpdatePostgrestConfigBody: V1UpdatePostgrestConfigBody
    V1UpdateProjectBody: V1UpdateProjectBody
    V1UpsertMigrationBody: V1UpsertMigrationBody
    VanitySubdomainBody: VanitySubdomainBody
    VanitySubdomainConfigResponse_Output: VanitySubdomainConfigResponse_Output
  }
  responses: never
  parameters: never
  requestBodies: never
  headers: never
  pathItems: never
}

export type $defs = Record<string, never>

export interface operations {
  'v1-get-a-branch-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetABranchConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BranchDetailResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-a-branch': {
    parameters: {
      query?: V1DeleteABranchQuery
      header?: never
      path: V1DeleteABranchPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BranchDeleteResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-a-branch-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateABranchConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateBranchBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BranchResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-diff-a-branch': {
    parameters: {
      query?: V1DiffABranchQuery
      header?: never
      path: V1DiffABranchPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'text/plain': V1DiffABranch200TextPlain
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-merge-a-branch': {
    parameters: {
      query?: never
      header?: never
      path: V1MergeABranchPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': BranchActionBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BranchUpdateResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-push-a-branch': {
    parameters: {
      query?: never
      header?: never
      path: V1PushABranchPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': BranchActionBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BranchUpdateResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-reset-a-branch': {
    parameters: {
      query?: never
      header?: never
      path: V1ResetABranchPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': BranchActionBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BranchUpdateResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-restore-a-branch': {
    parameters: {
      query?: never
      header?: never
      path: V1RestoreABranchPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BranchRestoreResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-authorize-user': {
    parameters: {
      query: V1AuthorizeUserQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-oauth-authorize-project-claim': {
    parameters: {
      query: V1OauthAuthorizeProjectClaimQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-revoke-token': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': OAuthRevokeTokenBody
      }
    }
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-exchange-oauth-token': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/x-www-form-urlencoded': OAuthTokenBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OAuthTokenResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-all-organizations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ListAllOrganizations200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-an-organization': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateOrganizationV1
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationResponseV1_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-an-organization': {
    parameters: {
      query?: never
      header?: never
      path: V1GetAnOrganizationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1OrganizationSlugResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-organization-entitlements': {
    parameters: {
      query?: never
      header?: never
      path: V1GetOrganizationEntitlementsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ListEntitlementsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-organization-members': {
    parameters: {
      query?: never
      header?: never
      path: V1ListOrganizationMembersPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ListOrganizationMembers200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-organization-project-claim': {
    parameters: {
      query?: never
      header?: never
      path: V1GetOrganizationProjectClaimPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationProjectClaimResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-claim-project-for-organization': {
    parameters: {
      query?: never
      header?: never
      path: V1ClaimProjectForOrganizationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-all-projects-for-organization': {
    parameters: {
      query?: V1GetAllProjectsForOrganizationQuery
      header?: never
      path: V1GetAllProjectsForOrganizationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationProjectsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-profile': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ProfileResponse_Output
        }
      }
    }
  }
  'v1-list-all-projects': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ListAllProjects200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-a-project': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1CreateProjectBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ProjectResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-available-regions': {
    parameters: {
      query: V1GetAvailableRegionsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': RegionsInfoV1_Output
        }
      }
    }
  }
  'v1-get-project': {
    parameters: {
      query?: never
      header?: never
      path: V1GetProjectPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ProjectWithDatabaseResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-a-project': {
    parameters: {
      query?: never
      header?: never
      path: V1DeleteAProjectPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ProjectRefResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-a-project': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateAProjectPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1UpdateProjectBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ProjectRefResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-action-runs': {
    parameters: {
      query?: V1ListActionRunsQuery
      header?: never
      path: V1ListActionRunsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListActionRunResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-count-action-runs': {
    parameters: {
      query?: never
      header?: never
      path: V1CountActionRunsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          'X-Total-Count'?: number
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-action-run': {
    parameters: {
      query?: never
      header?: never
      path: V1GetActionRunPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ActionRunResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-action-run-logs': {
    parameters: {
      query?: never
      header?: never
      path: V1GetActionRunLogsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'text/plain': V1GetActionRunLogs200TextPlain
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-action-run-status': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateActionRunStatusPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateRunStatusBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateRunStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-performance-advisors': {
    parameters: {
      query?: never
      header?: never
      path: V1GetPerformanceAdvisorsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ProjectAdvisorsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-security-advisors': {
    parameters: {
      query?: V1GetSecurityAdvisorsQuery
      header?: never
      path: V1GetSecurityAdvisorsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ProjectAdvisorsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-function-combined-stats': {
    parameters: {
      query: V1GetProjectFunctionCombinedStatsQuery
      header?: never
      path: V1GetProjectFunctionCombinedStatsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-logs': {
    parameters: {
      query?: V1GetProjectLogsQuery
      header?: never
      path: V1GetProjectLogsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-post-project-logs': {
    parameters: {
      query?: never
      header?: never
      path: V1PostProjectLogsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1PostProjectLogsBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AnalyticsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  /** @deprecated */
  'v1-get-project-logs-all': {
    parameters: {
      query?: never
      header?: never
      path: V1GetProjectLogsAllPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      410: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  /** @deprecated */
  'v1-scrape-project-metrics-legacy': {
    parameters: {
      query?: V1ScrapeProjectMetricsLegacyQuery
      header?: never
      path: V1ScrapeProjectMetricsLegacyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/openmetrics-text': V1ScrapeProjectMetricsLegacy200ApplicationOpenmetricsText
          'text/plain': V1ScrapeProjectMetricsLegacy200TextPlain
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-usage-api-count': {
    parameters: {
      query?: V1GetProjectUsageApiCountQuery
      header?: never
      path: V1GetProjectUsageApiCountPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1GetUsageApiCountResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-usage-request-count': {
    parameters: {
      query?: never
      header?: never
      path: V1GetProjectUsageRequestCountPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1GetUsageApiRequestsCountResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-scrape-project-metrics': {
    parameters: {
      query?: V1ScrapeProjectMetricsQuery
      header?: never
      path: V1ScrapeProjectMetricsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/openmetrics-text': V1ScrapeProjectMetrics200ApplicationOpenmetricsText
          'text/plain': V1ScrapeProjectMetrics200TextPlain
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-api-keys': {
    parameters: {
      query?: V1GetProjectApiKeysQuery
      header?: never
      path: V1GetProjectApiKeysPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1GetProjectApiKeys200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-project-api-key': {
    parameters: {
      query?: V1CreateProjectApiKeyQuery
      header?: never
      path: V1CreateProjectApiKeyPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateApiKeyBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ApiKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-legacy-api-keys': {
    parameters: {
      query?: never
      header?: never
      path: V1GetProjectLegacyApiKeysPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LegacyApiKeysResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-project-legacy-api-keys': {
    parameters: {
      query: V1UpdateProjectLegacyApiKeysQuery
      header?: never
      path: V1UpdateProjectLegacyApiKeysPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LegacyApiKeysResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-api-key': {
    parameters: {
      query?: V1GetProjectApiKeyQuery
      header?: never
      path: V1GetProjectApiKeyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ApiKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-project-api-key': {
    parameters: {
      query?: V1DeleteProjectApiKeyQuery
      header?: never
      path: V1DeleteProjectApiKeyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ApiKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-project-api-key': {
    parameters: {
      query?: V1UpdateProjectApiKeyQuery
      header?: never
      path: V1UpdateProjectApiKeyPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateApiKeyBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ApiKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-project-addons': {
    parameters: {
      query?: never
      header?: never
      path: V1ListProjectAddonsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListProjectAddonsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-apply-project-addon': {
    parameters: {
      query?: never
      header?: never
      path: V1ApplyProjectAddonPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': ApplyProjectAddonBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-remove-project-addon': {
    parameters: {
      query?: never
      header?: never
      path: V1RemoveProjectAddonPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-all-branches': {
    parameters: {
      query?: never
      header?: never
      path: V1ListAllBranchesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ListAllBranches200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-a-branch': {
    parameters: {
      query?: never
      header?: never
      path: V1CreateABranchPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateBranchBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BranchResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-disable-preview-branching': {
    parameters: {
      query?: never
      header?: never
      path: V1DisablePreviewBranchingPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-a-branch': {
    parameters: {
      query?: never
      header?: never
      path: V1GetABranchPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BranchResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-claim-token': {
    parameters: {
      query?: never
      header?: never
      path: V1GetProjectClaimTokenPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectClaimTokenResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-project-claim-token': {
    parameters: {
      query?: never
      header?: never
      path: V1CreateProjectClaimTokenPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateProjectClaimTokenResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-project-claim-token': {
    parameters: {
      query?: never
      header?: never
      path: V1DeleteProjectClaimTokenPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-login-role': {
    parameters: {
      query?: never
      header?: never
      path: V1CreateLoginRolePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateRoleBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateRoleResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-login-roles': {
    parameters: {
      query?: never
      header?: never
      path: V1DeleteLoginRolesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DeleteRolesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-auth-service-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetAuthServiceConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AuthConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-auth-service-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateAuthServiceConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateAuthConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': AuthConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-signing-keys': {
    parameters: {
      query?: never
      header?: never
      path: V1GetProjectSigningKeysPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SigningKeysResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-project-signing-key': {
    parameters: {
      query?: never
      header?: never
      path: V1CreateProjectSigningKeyPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateSigningKeyBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SigningKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-legacy-signing-key': {
    parameters: {
      query?: never
      header?: never
      path: V1GetLegacySigningKeyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SigningKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-legacy-signing-key': {
    parameters: {
      query?: never
      header?: never
      path: V1CreateLegacySigningKeyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SigningKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-signing-key': {
    parameters: {
      query?: never
      header?: never
      path: V1GetProjectSigningKeyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SigningKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-remove-project-signing-key': {
    parameters: {
      query?: never
      header?: never
      path: V1RemoveProjectSigningKeyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SigningKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-project-signing-key': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateProjectSigningKeyPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateSigningKeyBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SigningKeyResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-all-sso-provider': {
    parameters: {
      query?: never
      header?: never
      path: V1ListAllSsoProviderPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListProvidersResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-a-sso-provider': {
    parameters: {
      query?: never
      header?: never
      path: V1CreateASsoProviderPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateProviderBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CreateProviderResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-a-sso-provider': {
    parameters: {
      query?: never
      header?: never
      path: V1GetASsoProviderPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetProviderResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-a-sso-provider': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateASsoProviderPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateProviderBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateProviderResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-a-sso-provider': {
    parameters: {
      query?: never
      header?: never
      path: V1DeleteASsoProviderPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DeleteProviderResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-project-tpa-integrations': {
    parameters: {
      query?: never
      header?: never
      path: V1ListProjectTpaIntegrationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ListProjectTpaIntegrations200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-project-tpa-integration': {
    parameters: {
      query?: never
      header?: never
      path: V1CreateProjectTpaIntegrationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateThirdPartyAuthBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ThirdPartyAuth_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-tpa-integration': {
    parameters: {
      query?: never
      header?: never
      path: V1GetProjectTpaIntegrationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ThirdPartyAuth_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-project-tpa-integration': {
    parameters: {
      query?: never
      header?: never
      path: V1DeleteProjectTpaIntegrationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ThirdPartyAuth_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-pgbouncer-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetProjectPgbouncerConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1PgbouncerConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-pooler-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetPoolerConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1GetPoolerConfig200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-pooler-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdatePoolerConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateSupavisorConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateSupavisorConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-postgres-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetPostgresConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PostgresConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-postgres-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdatePostgresConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePostgresConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PostgresConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-patch-postgres-config': {
    parameters: {
      query?: never
      header?: never
      path: V1PatchPostgresConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePostgresConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PostgresConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-database-disk': {
    parameters: {
      query?: never
      header?: never
      path: V1GetDatabaseDiskPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DiskResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-modify-database-disk': {
    parameters: {
      query?: never
      header?: never
      path: V1ModifyDatabaseDiskPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': DiskRequestBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-project-disk-autoscale-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetProjectDiskAutoscaleConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DiskAutoscaleConfig_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-disk-utilization': {
    parameters: {
      query?: never
      header?: never
      path: V1GetDiskUtilizationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DiskUtilMetricsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-realtime-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetRealtimeConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': RealtimeConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-realtime-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateRealtimeConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateRealtimeConfigBody
      }
    }
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-shutdown-realtime': {
    parameters: {
      query?: never
      header?: never
      path: V1ShutdownRealtimePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-storage-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetStorageConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StorageConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-storage-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateStorageConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateStorageConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-hostname-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetHostnameConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateCustomHostnameResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-Delete hostname config': {
    parameters: {
      query?: V1DeleteHostnameConfigQuery
      header?: never
      path: V1DeleteHostnameConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-activate-custom-hostname': {
    parameters: {
      query?: never
      header?: never
      path: V1ActivateCustomHostnamePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateCustomHostnameResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-hostname-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateHostnameConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateCustomHostnameBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateCustomHostnameResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-verify-dns-config': {
    parameters: {
      query?: never
      header?: never
      path: V1VerifyDnsConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': UpdateCustomHostnameResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-all-backups': {
    parameters: {
      query?: never
      header?: never
      path: V1ListAllBackupsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1BackupsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-restore-physical-backup': {
    parameters: {
      query?: never
      header?: never
      path: V1RestorePhysicalBackupPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1RestoreBackupBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-restore-pitr-backup': {
    parameters: {
      query?: never
      header?: never
      path: V1RestorePitrBackupPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1RestorePitrBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-restore-point': {
    parameters: {
      query?: V1GetRestorePointQuery
      header?: never
      path: V1GetRestorePointPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1RestorePointResponse
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-create-restore-point': {
    parameters: {
      query?: never
      header?: never
      path: V1CreateRestorePointPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1RestorePointPostBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1RestorePointResponse
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-backup-schedule': {
    parameters: {
      query?: never
      header?: never
      path: V1GetBackupSchedulePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1BackupScheduleResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-backup-schedule': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateBackupSchedulePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1UpdateBackupScheduleBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1BackupScheduleResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-undo': {
    parameters: {
      query?: never
      header?: never
      path: V1UndoPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1UndoBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-database-metadata': {
    parameters: {
      query?: never
      header?: never
      path: V1GetDatabaseMetadataPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetProjectDbMetadataResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-jit-access': {
    parameters: {
      query?: never
      header?: never
      path: V1GetJitAccessPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': JitAccessResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-jit-access': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateJitAccessPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateJitAccessBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': JitAccessResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-authorize-jit-access': {
    parameters: {
      query?: never
      header?: never
      path: V1AuthorizeJitAccessPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': AuthorizeJitAccessBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': JitAuthorizeAccessResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-invite-external-jit-access': {
    parameters: {
      query?: never
      header?: never
      path: V1InviteExternalJitAccessPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': InviteExternalUserJitAccessBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': InviteExternalUserJitResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-accept-invite-external-jit-access': {
    parameters: {
      query?: never
      header?: never
      path: V1AcceptInviteExternalJitAccessPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': AcceptInviteExternalUserJitAccessBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': JitAccessResponse_Output
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-invite-external-jit-access': {
    parameters: {
      query?: never
      header?: never
      path: V1DeleteInviteExternalJitAccessPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-jit-access': {
    parameters: {
      query?: never
      header?: never
      path: V1ListJitAccessPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': JitListAccessResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-jit-access': {
    parameters: {
      query?: never
      header?: never
      path: V1DeleteJitAccessPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-migration-history': {
    parameters: {
      query?: never
      header?: never
      path: V1ListMigrationHistoryPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ListMigrationsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-upsert-a-migration': {
    parameters: {
      query?: never
      header?: V1UpsertAMigrationHeader
      path: V1UpsertAMigrationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1UpsertMigrationBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-apply-a-migration': {
    parameters: {
      query?: never
      header?: V1ApplyAMigrationHeader
      path: V1ApplyAMigrationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1CreateMigrationBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-rollback-migrations': {
    parameters: {
      query: V1RollbackMigrationsQuery
      header?: never
      path: V1RollbackMigrationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-a-migration': {
    parameters: {
      query?: never
      header?: never
      path: V1GetAMigrationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1GetMigrationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-patch-a-migration': {
    parameters: {
      query?: never
      header?: never
      path: V1PatchAMigrationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1PatchMigrationBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-database-openapi': {
    parameters: {
      query?: V1GetDatabaseOpenapiQuery
      header?: never
      path: V1GetDatabaseOpenapiPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1GetDatabaseOpenapi200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-database-password': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateDatabasePasswordPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1UpdatePasswordBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1UpdatePasswordResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-run-a-query': {
    parameters: {
      query?: never
      header?: never
      path: V1RunAQueryPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1RunQueryBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-read-only-query': {
    parameters: {
      query?: never
      header?: never
      path: V1ReadOnlyQueryPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1ReadOnlyQueryBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-enable-database-webhook': {
    parameters: {
      query?: never
      header?: never
      path: V1EnableDatabaseWebhookPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-all-functions': {
    parameters: {
      query?: never
      header?: never
      path: V1ListAllFunctionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ListAllFunctions200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-bulk-update-functions': {
    parameters: {
      query?: never
      header?: never
      path: V1BulkUpdateFunctionsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': BulkUpdateFunctionBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': BulkUpdateFunctionResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  /** @deprecated */
  'v1-create-a-function': {
    parameters: {
      query?: V1CreateAFunctionQuery
      header?: never
      path: V1CreateAFunctionPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1CreateFunctionBody
        'application/vnd.denoland.eszip': V1CreateAFunctionRequestApplicationVndDenolandEszip
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': FunctionResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-all-functions': {
    parameters: {
      query?: never
      header?: never
      path: V1DeleteAllFunctionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-deploy-a-function': {
    parameters: {
      query?: V1DeployAFunctionQuery
      header?: never
      path: V1DeployAFunctionPath
      cookie?: never
    }
    requestBody: {
      content: {
        'multipart/form-data': FunctionDeployBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DeployFunctionResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-a-function': {
    parameters: {
      query?: never
      header?: never
      path: V1GetAFunctionPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': FunctionSlugResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-a-function': {
    parameters: {
      query?: never
      header?: never
      path: V1DeleteAFunctionPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-a-function': {
    parameters: {
      query?: V1UpdateAFunctionQuery
      header?: never
      path: V1UpdateAFunctionPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1UpdateFunctionBodyJson
        'application/vnd.denoland.eszip': V1UpdateFunctionBodyEszip
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': FunctionSlugResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-a-function-body': {
    parameters: {
      query?: never
      header?: never
      path: V1GetAFunctionBodyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': StreamableFile
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-services-health': {
    parameters: {
      query: V1GetServicesHealthQuery
      header?: never
      path: V1GetServicesHealthPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1GetServicesHealth200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-jit-access-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetJitAccessConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1GetJitAccessConfig200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-jit-access-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateJitAccessConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': JitAccessRequestRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1UpdateJitAccessConfig200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-delete-network-bans': {
    parameters: {
      query?: never
      header?: never
      path: V1DeleteNetworkBansPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': RemoveNetworkBanRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-all-network-bans': {
    parameters: {
      query?: never
      header?: never
      path: V1ListAllNetworkBansPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NetworkBanResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-all-network-bans-enriched': {
    parameters: {
      query?: never
      header?: never
      path: V1ListAllNetworkBansEnrichedPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NetworkBanResponseEnriched_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-network-restrictions': {
    parameters: {
      query?: never
      header?: never
      path: V1GetNetworkRestrictionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NetworkRestrictionsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-patch-network-restrictions': {
    parameters: {
      query?: never
      header?: never
      path: V1PatchNetworkRestrictionsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': NetworkRestrictionsPatchRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NetworkRestrictionsV2Response_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-network-restrictions': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateNetworkRestrictionsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': NetworkRestrictionsRequest
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NetworkRestrictionsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-review-network-restrictions': {
    parameters: {
      query?: never
      header?: never
      path: V1ReviewNetworkRestrictionsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': NetworkRestrictionsReviewRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': NetworkRestrictionsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-exchange-project-token': {
    parameters: {
      query?: never
      header?: never
      path: V1ExchangeProjectTokenPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/x-www-form-urlencoded': ProjectOAuthTokenBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectOAuthTokenResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-pause-a-project': {
    parameters: {
      query?: never
      header?: never
      path: V1PauseAProjectPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-pgsodium-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetPgsodiumConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PgsodiumConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-pgsodium-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdatePgsodiumConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdatePgsodiumConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PgsodiumConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-postgrest-service-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetPostgrestServiceConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PostgrestConfigWithJWTSecretResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-postgrest-service-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdatePostgrestServiceConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V1UpdatePostgrestConfigBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1PostgrestConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-remove-a-read-replica': {
    parameters: {
      query?: never
      header?: never
      path: V1RemoveAReadReplicaPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': RemoveReadReplicaBody
      }
    }
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-setup-a-read-replica': {
    parameters: {
      query?: never
      header?: never
      path: V1SetupAReadReplicaPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': SetUpReadReplicaBody
      }
    }
    responses: {
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-readonly-mode-status': {
    parameters: {
      query?: never
      header?: never
      path: V1GetReadonlyModeStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ReadOnlyStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-disable-readonly-mode-temporarily': {
    parameters: {
      query?: never
      header?: never
      path: V1DisableReadonlyModeTemporarilyPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-restart-a-project': {
    parameters: {
      query?: never
      header?: never
      path: V1RestartAProjectPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-available-restore-versions': {
    parameters: {
      query?: never
      header?: never
      path: V1ListAvailableRestoreVersionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': GetProjectAvailableRestoreVersionsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-restore-a-project': {
    parameters: {
      query?: never
      header?: never
      path: V1RestoreAProjectPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-cancel-a-project-restoration': {
    parameters: {
      query?: never
      header?: never
      path: V1CancelAProjectRestorationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-all-secrets': {
    parameters: {
      query?: never
      header?: never
      path: V1ListAllSecretsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ListAllSecrets200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-bulk-create-secrets': {
    parameters: {
      query?: never
      header?: never
      path: V1BulkCreateSecretsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateSecretBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-bulk-delete-secrets': {
    parameters: {
      query?: never
      header?: never
      path: V1BulkDeleteSecretsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': DeleteSecretsBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-ssl-enforcement-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetSslEnforcementConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SslEnforcementResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-update-ssl-enforcement-config': {
    parameters: {
      query?: never
      header?: never
      path: V1UpdateSslEnforcementConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': SslEnforcementRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SslEnforcementResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-all-buckets': {
    parameters: {
      query?: never
      header?: never
      path: V1ListAllBucketsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V1ListAllBuckets200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-generate-typescript-types': {
    parameters: {
      query?: V1GenerateTypescriptTypesQuery
      header?: never
      path: V1GenerateTypescriptTypesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': TypescriptResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-upgrade-postgres-version': {
    parameters: {
      query?: never
      header?: never
      path: V1UpgradePostgresVersionPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpgradeDatabaseBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectUpgradeInitiateResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-postgres-upgrade-eligibility': {
    parameters: {
      query?: never
      header?: never
      path: V1GetPostgresUpgradeEligibilityPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ProjectUpgradeEligibilityResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-postgres-upgrade-status': {
    parameters: {
      query?: V1GetPostgresUpgradeStatusQuery
      header?: never
      path: V1GetPostgresUpgradeStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DatabaseUpgradeStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-vanity-subdomain-config': {
    parameters: {
      query?: never
      header?: never
      path: V1GetVanitySubdomainConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': VanitySubdomainConfigResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-deactivate-vanity-subdomain-config': {
    parameters: {
      query?: never
      header?: never
      path: V1DeactivateVanitySubdomainConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-activate-vanity-subdomain-config': {
    parameters: {
      query?: never
      header?: never
      path: V1ActivateVanitySubdomainConfigPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': VanitySubdomainBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ActivateVanitySubdomainResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-check-vanity-subdomain-availability': {
    parameters: {
      query?: never
      header?: never
      path: V1CheckVanitySubdomainAvailabilityPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': VanitySubdomainBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SubdomainAvailabilityResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': PlanGateErrorBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-list-all-snippets': {
    parameters: {
      query?: V1ListAllSnippetsQuery
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SnippetList_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
  'v1-get-a-snippet': {
    parameters: {
      query?: never
      header?: never
      path: V1GetASnippetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': SnippetResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
    }
  }
}
