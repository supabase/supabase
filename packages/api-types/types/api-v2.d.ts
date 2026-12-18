/**
 * This file was auto-generated from the OpenAPI specification by Effect Codegen.
 * Do not make direct changes to the file.
 */

export type V2WarehouseRestartResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_replication_restart'
    readonly id: string
    readonly attributes: {
      readonly pipeline_id: string
      readonly action: 'start' | 'restart'
      readonly application_status: 'accepted'
      readonly pipeline_status_before: string
    }
  }
}

export type APIErrorObject = {
  readonly id?: string
  readonly code:
    | 'bad_request'
    | 'conflict'
    | 'forbidden'
    | 'internal_server_error'
    | 'not_found'
    | 'payment_required'
    | 'rate_limit_exceeded'
    | 'request_timeout'
    | 'request_too_large'
    | 'unauthorized'
    | 'validation_failed'
    | 'warehouse_selection_empty'
    | 'warehouse_selection_conflict'
    | 'warehouse_selection_changed'
    | 'warehouse_lifecycle_conflict'
    | 'warehouse_setup_invalid'
    | 'warehouse_not_found'
    | 'warehouse_metrics_unavailable'
    | 'warehouse_setup_unavailable'
    | 'agentic_credential_not_found'
    | 'backup_unsupported'
    | 'branch_admin_required'
    | 'compute_build_context_too_large'
    | 'compute_build_in_progress'
    | 'compute_deploy_rate_limit_exceeded'
    | 'compute_instance_limit_exceeded'
    | 'compute_instance_not_found'
    | 'compute_not_enabled'
    | 'compute_request_rejected'
    | 'compute_unavailable'
    | 'environment_deploy_launch_failed'
    | 'environment_deploy_partially_failed'
    | 'environment_root_project_required'
    | 'environment_secret_not_found'
    | 'environment_variable_already_exists'
    | 'environment_variable_limit_reached'
    | 'environment_variable_not_found'
    | 'notebook_cell_duplicate'
    | 'notebook_cell_unknown'
    | 'notebook_disabled'
    | 'notebook_not_found'
    | 'notebook_sort_invalid'
    | 'organization_invitation_email_delivery_failed'
    | 'organization_invitations_partially_failed'
    | 'organization_inviter_email_missing'
    | 'organization_role_name_invalid'
    | 'organization_role_not_entitled'
    | 'pagination_cursor_invalid'
    | 'project_branch_resync_unsupported'
    | 'project_not_found'
    | 'project_privatelink_disabled'
    | 'project_transfer_disabled'
    | 'usage_meter_variant_invalid'
    | 'usage_time_range_invalid'
    | 'usage_query_too_large'
    | 'usage_time_range_too_long'
    | 'delivery_not_found'
    | 'endpoint_disabled'
    | 'endpoint_event_type_not_subscribed'
    | 'endpoint_not_found'
    | 'endpoint_url_unresolvable'
    | 'webhooks_access_disabled'
  readonly message: string
  readonly description?: string
  readonly links?: {
    readonly [x: string]: {
      readonly href: string
      readonly rel?: string
      readonly title?: string
      readonly type?: string
      readonly describedby?: string
      readonly meta?: { readonly [x: string]: unknown }
    }
  }
  readonly meta?: { readonly [x: string]: unknown }
  readonly issues?: globalThis.ReadonlyArray<{
    readonly id?: string
    readonly code: string
    readonly message: string
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
  }>
}

export type ErrorResponseBody = { readonly error: APIErrorObject }

export type V2WarehouseReplicationRequest = {
  readonly data: {
    readonly type: 'warehouse_replication_change'
    readonly attributes: { readonly schema: string; readonly table?: string }
  }
}

export type V2WarehouseReplicationResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_replication_change'
    readonly id: string
    readonly attributes: {
      readonly pipeline_id: string
      readonly action: 'add' | 'remove'
      readonly changed: boolean
      readonly application_status: 'unchanged' | 'restart_requested' | 'configured'
      readonly pipeline_status_before: string
      readonly affected_tables: globalThis.ReadonlyArray<{
        readonly id: number
        readonly schema: string
        readonly name: string
      }>
      readonly unchanged_tables: globalThis.ReadonlyArray<{
        readonly id: number
        readonly schema: string
        readonly name: string
      }>
      readonly tables: globalThis.ReadonlyArray<{
        readonly id: number
        readonly schema: string
        readonly name: string
        readonly copy_name: string
        readonly state: 'syncing' | 'live' | 'error' | null
        readonly replication_state: string | null
        readonly lag_ms: number | null
      }>
      readonly selected_table_count: number
      readonly warehouse_enabled: true
      readonly source_data_preserved: true
      readonly warehouse_data_retained: true
      readonly includes_future_tables: false
    }
  }
}

export type V2WarehouseResyncRequest = {
  readonly data: {
    readonly type: 'warehouse_replication_resync'
    readonly attributes: { readonly schema: string; readonly table: string }
  }
}

export type V2WarehouseResyncResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_replication_resync'
    readonly id: string
    readonly attributes: {
      readonly pipeline_id: string
      readonly tables: globalThis.ReadonlyArray<{
        readonly table_id: number
        readonly new_state:
          | { readonly name: 'queued' }
          | { readonly name: 'copying_table' }
          | { readonly name: 'copied_table' }
          | { readonly name: 'following_wal' }
          | {
              readonly name: 'error'
              readonly reason: string
              readonly solution?: string | null
              readonly retry_policy:
                | { readonly policy: 'no_retry' }
                | { readonly policy: 'manual_retry' }
                | { readonly policy: 'timed_retry'; readonly next_retry: string }
            }
      }>
      readonly source_table: { readonly id: number; readonly schema: string; readonly name: string }
      readonly source_data_preserved: true
      readonly application_status: 'reset'
    }
  }
}

export type V2WarehouseCapacityResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'warehouse_metric'
    readonly id:
      | 'query_in_flight'
      | 'worker_admission_limit'
      | 'worker_admission_active'
      | 'worker_admission_pending'
      | 'worker_admission_occupied'
      | 'admission_rejection_rate'
      | 'assignment_wait_mean'
      | 'assignment_wait_p95'
      | 'activation_rate'
      | 'activation_duration_mean'
      | 'activation_duration_p95'
    readonly attributes: {
      readonly project_ref: string
      readonly definition: string
      readonly effective: {
        readonly start: number
        readonly end: number
        readonly step: number
        readonly rate_window_seconds: number
      }
      readonly scrape_interval_seconds: number
      readonly availability:
        | 'ok'
        | 'partial'
        | 'stale'
        | 'no_data'
        | 'insufficient_data'
        | 'not_provisioned'
        | 'disabled'
        | 'unavailable'
      readonly last_sample_at: number | null
      readonly series: globalThis.ReadonlyArray<{
        readonly labels: { readonly [x: string]: string }
        readonly points: globalThis.ReadonlyArray<{
          readonly timestamp: number
          readonly value: number | null
        }>
        readonly coverage: { readonly returned_points: number; readonly expected_points: number }
      }>
      readonly metric:
        | 'query_in_flight'
        | 'worker_admission_limit'
        | 'worker_admission_active'
        | 'worker_admission_pending'
        | 'worker_admission_occupied'
        | 'admission_rejection_rate'
        | 'assignment_wait_mean'
        | 'assignment_wait_p95'
        | 'activation_rate'
        | 'activation_duration_mean'
        | 'activation_duration_p95'
      readonly unit: 'queries' | 'grants' | 'per_second' | 'seconds'
      readonly aggregation: 'sum' | 'occupied' | 'rate' | 'mean' | 'p95'
      readonly requested: {
        readonly metric:
          | 'query_in_flight'
          | 'worker_admission_limit'
          | 'worker_admission_active'
          | 'worker_admission_pending'
          | 'worker_admission_occupied'
          | 'admission_rejection_rate'
          | 'assignment_wait_mean'
          | 'assignment_wait_p95'
          | 'activation_rate'
          | 'activation_duration_mean'
          | 'activation_duration_p95'
        readonly start: number
        readonly end: number
        readonly step?: number
      }
    }
  }>
}

export type V2WarehouseIngestionStatsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'warehouse_metric'
    readonly id:
      | 'ingestion_events_received_rate'
      | 'ingestion_events_processed_rate'
      | 'ingestion_bytes_received_rate'
      | 'ingestion_bytes_processed_rate'
      | 'replication_wal_lag_bytes'
      | 'replication_receive_wal_lag_bytes'
    readonly attributes: {
      readonly project_ref: string
      readonly definition: string
      readonly effective: {
        readonly start: number
        readonly end: number
        readonly step: number
        readonly rate_window_seconds: number
      }
      readonly scrape_interval_seconds: number
      readonly availability:
        | 'ok'
        | 'partial'
        | 'stale'
        | 'no_data'
        | 'insufficient_data'
        | 'not_provisioned'
        | 'disabled'
        | 'unavailable'
      readonly last_sample_at: number | null
      readonly series: globalThis.ReadonlyArray<{
        readonly labels: { readonly [x: string]: string }
        readonly points: globalThis.ReadonlyArray<{
          readonly timestamp: number
          readonly value: number | null
        }>
        readonly coverage: { readonly returned_points: number; readonly expected_points: number }
      }>
      readonly metric:
        | 'ingestion_events_received_rate'
        | 'ingestion_events_processed_rate'
        | 'ingestion_bytes_received_rate'
        | 'ingestion_bytes_processed_rate'
        | 'replication_wal_lag_bytes'
        | 'replication_receive_wal_lag_bytes'
      readonly unit: 'per_second' | 'bytes_per_second' | 'bytes'
      readonly aggregation: 'rate' | 'max'
      readonly requested: {
        readonly metric:
          | 'ingestion_events_received_rate'
          | 'ingestion_events_processed_rate'
          | 'ingestion_bytes_received_rate'
          | 'ingestion_bytes_processed_rate'
          | 'replication_wal_lag_bytes'
          | 'replication_receive_wal_lag_bytes'
        readonly start: number
        readonly end: number
        readonly step?: number
      }
    }
  }>
}

export type V2WarehouseStorageStatsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'warehouse_metric'
    readonly id:
      | 'maintenance_request_rate'
      | 'maintenance_pause_active'
      | 'maintenance_pause_duration_mean'
      | 'maintenance_run_rate'
      | 'maintenance_results_available'
      | 'maintenance_merge_adjacent_files_created_rate'
      | 'maintenance_rewrite_data_files_created_rate'
      | 'maintenance_expired_snapshots_rate'
      | 'maintenance_cleaned_up_files_rate'
      | 'inline_flush_rows_rate'
      | 'inline_flush_rows_mean'
      | 'inline_flush_duration_mean'
      | 'table_active_data_files_mean'
      | 'table_active_data_bytes_mean'
      | 'table_active_data_file_avg_size_bytes_mean'
      | 'table_small_file_ratio_mean'
      | 'table_active_delete_files_mean'
      | 'table_active_delete_bytes_mean'
      | 'table_deleted_row_ratio_mean'
      | 'table_inlined_data_bytes'
      | 'catalog_active_data_files'
      | 'catalog_snapshots'
      | 'catalog_oldest_snapshot_age'
      | 'catalog_deletion_backlog_files'
      | 'catalog_deletion_backlog_bytes'
      | 'catalog_oldest_deletion_age'
    readonly attributes: {
      readonly project_ref: string
      readonly definition: string
      readonly effective: {
        readonly start: number
        readonly end: number
        readonly step: number
        readonly rate_window_seconds: number
      }
      readonly scrape_interval_seconds: number
      readonly availability:
        | 'ok'
        | 'partial'
        | 'stale'
        | 'no_data'
        | 'insufficient_data'
        | 'not_provisioned'
        | 'disabled'
        | 'unavailable'
      readonly last_sample_at: number | null
      readonly series: globalThis.ReadonlyArray<{
        readonly labels: { readonly [x: string]: string }
        readonly points: globalThis.ReadonlyArray<{
          readonly timestamp: number
          readonly value: number | null
        }>
        readonly coverage: { readonly returned_points: number; readonly expected_points: number }
      }>
      readonly metric:
        | 'maintenance_request_rate'
        | 'maintenance_pause_active'
        | 'maintenance_pause_duration_mean'
        | 'maintenance_run_rate'
        | 'maintenance_results_available'
        | 'maintenance_merge_adjacent_files_created_rate'
        | 'maintenance_rewrite_data_files_created_rate'
        | 'maintenance_expired_snapshots_rate'
        | 'maintenance_cleaned_up_files_rate'
        | 'inline_flush_rows_rate'
        | 'inline_flush_rows_mean'
        | 'inline_flush_duration_mean'
        | 'table_active_data_files_mean'
        | 'table_active_data_bytes_mean'
        | 'table_active_data_file_avg_size_bytes_mean'
        | 'table_small_file_ratio_mean'
        | 'table_active_delete_files_mean'
        | 'table_active_delete_bytes_mean'
        | 'table_deleted_row_ratio_mean'
        | 'table_inlined_data_bytes'
        | 'catalog_active_data_files'
        | 'catalog_snapshots'
        | 'catalog_oldest_snapshot_age'
        | 'catalog_deletion_backlog_files'
        | 'catalog_deletion_backlog_bytes'
        | 'catalog_oldest_deletion_age'
      readonly unit:
        | 'per_second'
        | 'boolean'
        | 'seconds'
        | 'rows'
        | 'files'
        | 'bytes'
        | 'ratio'
        | 'snapshots'
      readonly aggregation: 'rate' | 'max' | 'mean'
      readonly requested: {
        readonly metric:
          | 'maintenance_request_rate'
          | 'maintenance_pause_active'
          | 'maintenance_pause_duration_mean'
          | 'maintenance_run_rate'
          | 'maintenance_results_available'
          | 'maintenance_merge_adjacent_files_created_rate'
          | 'maintenance_rewrite_data_files_created_rate'
          | 'maintenance_expired_snapshots_rate'
          | 'maintenance_cleaned_up_files_rate'
          | 'inline_flush_rows_rate'
          | 'inline_flush_rows_mean'
          | 'inline_flush_duration_mean'
          | 'table_active_data_files_mean'
          | 'table_active_data_bytes_mean'
          | 'table_active_data_file_avg_size_bytes_mean'
          | 'table_small_file_ratio_mean'
          | 'table_active_delete_files_mean'
          | 'table_active_delete_bytes_mean'
          | 'table_deleted_row_ratio_mean'
          | 'table_inlined_data_bytes'
          | 'catalog_active_data_files'
          | 'catalog_snapshots'
          | 'catalog_oldest_snapshot_age'
          | 'catalog_deletion_backlog_files'
          | 'catalog_deletion_backlog_bytes'
          | 'catalog_oldest_deletion_age'
        readonly start: number
        readonly end: number
        readonly step?: number
      }
      readonly observation_freshness?: 'unknown'
    }
  }>
}

export type V2WarehouseQueryStatsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'warehouse_metric'
    readonly id:
      | 'query_rate'
      | 'query_error_rate'
      | 'query_timeout_rate'
      | 'query_canceled_rate'
      | 'query_duration_mean'
      | 'query_duration_p50'
      | 'query_duration_p95'
      | 'query_duration_p99'
      | 'duckdb_duration_mean'
      | 'rpc_rate'
      | 'rpc_duration_mean'
      | 'rpc_duration_p95'
    readonly attributes: {
      readonly project_ref: string
      readonly definition: string
      readonly effective: {
        readonly start: number
        readonly end: number
        readonly step: number
        readonly rate_window_seconds: number
      }
      readonly scrape_interval_seconds: number
      readonly availability:
        | 'ok'
        | 'partial'
        | 'stale'
        | 'no_data'
        | 'insufficient_data'
        | 'not_provisioned'
        | 'disabled'
        | 'unavailable'
      readonly last_sample_at: number | null
      readonly series: globalThis.ReadonlyArray<{
        readonly labels: { readonly [x: string]: string }
        readonly points: globalThis.ReadonlyArray<{
          readonly timestamp: number
          readonly value: number | null
        }>
        readonly coverage: { readonly returned_points: number; readonly expected_points: number }
      }>
      readonly metric:
        | 'query_rate'
        | 'query_error_rate'
        | 'query_timeout_rate'
        | 'query_canceled_rate'
        | 'query_duration_mean'
        | 'query_duration_p50'
        | 'query_duration_p95'
        | 'query_duration_p99'
        | 'duckdb_duration_mean'
        | 'rpc_rate'
        | 'rpc_duration_mean'
        | 'rpc_duration_p95'
      readonly unit: 'per_second' | 'seconds'
      readonly aggregation: 'rate' | 'mean' | 'p50' | 'p95' | 'p99'
      readonly requested: {
        readonly metric:
          | 'query_rate'
          | 'query_error_rate'
          | 'query_timeout_rate'
          | 'query_canceled_rate'
          | 'query_duration_mean'
          | 'query_duration_p50'
          | 'query_duration_p95'
          | 'query_duration_p99'
          | 'duckdb_duration_mean'
          | 'rpc_rate'
          | 'rpc_duration_mean'
          | 'rpc_duration_p95'
        readonly start: number
        readonly end: number
        readonly step?: number
      }
    }
  }>
}

export type V2WarehouseTeardownResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_teardown'
    readonly id: string
    readonly attributes: {
      readonly lifecycle_status: 'disabling' | 'disabled' | 'deletion_failed'
      readonly delete_data: boolean
      readonly updated_at: string
      readonly cleanup_error: string | null
    }
  }
}

export type V2WarehouseEnableRequest = {
  readonly data: {
    readonly type: 'warehouse_setup'
    readonly attributes: {
      readonly warehouse_region?: string
      readonly destination_project_ref?: string
      readonly schema: string
      readonly tables?: globalThis.ReadonlyArray<string>
    }
  }
}

export type V2WarehouseEnableAcceptedResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_setup'
    readonly id: string
    readonly attributes: {
      readonly tables: globalThis.ReadonlyArray<{
        readonly schema: string
        readonly name: string
        readonly state: 'syncing' | 'live' | 'error'
        readonly lag_ms?: number
        readonly last_synced_at?: string
        readonly copy_name: string
        readonly warehouse_size_bytes?: number
      }>
      readonly pipeline_id: string | null
      readonly accepted: true
      readonly selected_tables: globalThis.ReadonlyArray<{
        readonly id: number
        readonly schema: string
        readonly name: string
      }>
      readonly selection_id: string
    }
  }
}

export type V2WarehouseSetupRequest = {
  readonly data: {
    readonly type: 'warehouse_setup'
    readonly attributes: {
      readonly warehouse_region?: string
      readonly destination_project_ref?: string
      readonly targets: globalThis.ReadonlyArray<
        | { readonly type: 'schema'; readonly schema: string }
        | { readonly type: 'table'; readonly schema: string; readonly name: string }
      >
    }
  }
}

export type V2WarehouseSetupAcceptedResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_setup'
    readonly id: string
    readonly attributes: {
      readonly tables: globalThis.ReadonlyArray<{
        readonly schema: string
        readonly name: string
        readonly state: 'syncing' | 'live' | 'error'
        readonly lag_ms?: number
        readonly last_synced_at?: string
        readonly copy_name: string
        readonly warehouse_size_bytes?: number
      }>
      readonly pipeline_id: string | null
      readonly accepted: true
      readonly selected_tables: globalThis.ReadonlyArray<{
        readonly id: number
        readonly schema: string
        readonly name: string
      }>
    }
  }
}

export type V2WarehouseSetupStatusResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_setup'
    readonly id: string
    readonly attributes: {
      readonly dns?: {
        readonly hostname: string
        readonly region: string
        readonly status: 'pending' | 'ready' | 'error' | 'removed'
      }
      readonly delete_data?: boolean
      readonly error?: string
      readonly setup_status:
        | 'not_started'
        | 'setting_up'
        | 'copying'
        | 'complete'
        | 'error'
        | 'disabling'
        | 'disabled'
        | 'deletion_failed'
      readonly pipeline_id?: string
      readonly steps: globalThis.ReadonlyArray<{
        readonly name: 'warehouse_pipeline' | 'warehouse_copy'
        readonly status: 'waiting' | 'running' | 'completed' | 'error'
        readonly message?: string
      }>
      readonly tables: globalThis.ReadonlyArray<{
        readonly schema: string
        readonly name: string
        readonly state: 'syncing' | 'live' | 'error'
        readonly lag_ms?: number
        readonly last_synced_at?: string
        readonly copy_name: string
        readonly warehouse_size_bytes?: number
        readonly id: number
        readonly replication_state: string | null
      }>
      readonly status: 'running' | 'succeeded' | 'failed'
      readonly status_error?: string
      readonly replication_state: string
    }
  }
}

export type V2WarehouseContextResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_context'
    readonly id: string
    readonly attributes: {
      readonly project_ref: string
      readonly observed_at: string
      readonly enabled: boolean | null
      readonly configured_readiness: 'ready' | 'not_ready' | 'unavailable'
      readonly query_connectivity: 'not_checked'
      readonly status:
        | 'not_provisioned'
        | 'disabled'
        | 'disabling'
        | 'starting'
        | 'ready'
        | 'stopped'
        | 'stopping'
        | 'degraded'
        | 'unavailable'
      readonly lifecycle: {
        readonly status: 'disabling' | 'disabled' | 'deletion_failed'
        readonly updated_at: string
        readonly delete_data: boolean
      } | null
      readonly compute: {
        readonly status: 'available' | 'unavailable' | 'not_provisioned'
        readonly region: string | null
        readonly routing_status: 'pending' | 'ready' | 'error' | 'removed' | null
        readonly observed_at: string | null
        readonly unavailable_reason:
          | 'assignment_unavailable'
          | 'observation_unavailable'
          | 'identity_mismatch'
          | 'cleanup_in_progress'
          | 'cleanup_failed'
          | null
      }
      readonly pipeline: {
        readonly id: string
        readonly diagnostic: {
          readonly code:
            | 'out_of_memory'
            | 'process_exited'
            | 'crash_loop'
            | 'image_unavailable'
            | 'configuration_error'
            | 'startup_failed'
            | 'runtime_failed'
          readonly message: string
        } | null
        readonly status:
          | 'stopped'
          | 'starting'
          | 'started'
          | 'stopping'
          | 'unknown'
          | 'failed'
          | 'unavailable'
        readonly observed_at: string | null
        readonly unavailable_reason:
          | 'assignment_unavailable'
          | 'observation_unavailable'
          | 'identity_mismatch'
          | 'cleanup_in_progress'
          | 'cleanup_failed'
          | null
      } | null
      readonly replication: {
        readonly status: 'available' | 'unavailable' | 'not_provisioned' | 'not_started' | 'stopped'
        readonly observed_at: string | null
        readonly apply_lag: {
          readonly active: boolean
          readonly wal_status: 'reserved' | 'extended' | 'unreserved' | 'lost' | 'unknown' | null
          readonly write_lag_ms: number | null
          readonly flush_lag_ms: number | null
          readonly flush_lag_bytes: number | null
          readonly feedback_age_ms: number | null
        } | null
        readonly unavailable_reason:
          | 'assignment_unavailable'
          | 'observation_unavailable'
          | 'identity_mismatch'
          | 'cleanup_in_progress'
          | 'cleanup_failed'
          | null
      }
      readonly tables: {
        readonly status: 'available' | 'unavailable' | 'not_provisioned'
        readonly observed_at: string | null
        readonly unavailable_reason:
          | 'assignment_unavailable'
          | 'observation_unavailable'
          | 'identity_mismatch'
          | 'cleanup_in_progress'
          | 'cleanup_failed'
          | null
        readonly progress: {
          readonly observation: 'current' | 'last_known' | 'unavailable'
          readonly selected: number
          readonly queued: number
          readonly copying_table: number
          readonly copied_table: number
          readonly following_wal: number
          readonly error: number
          readonly unknown: number
        } | null
        readonly items: globalThis.ReadonlyArray<{
          readonly id: number
          readonly schema: string
          readonly name: string
          readonly replication_state:
            | 'queued'
            | 'copying_table'
            | 'copied_table'
            | 'following_wal'
            | 'error'
            | null
          readonly state_observation: 'current' | 'last_known' | 'unavailable'
          readonly error: {
            readonly reason: string
            readonly solution: string | null
            readonly retry_policy:
              | { readonly policy: 'no_retry' }
              | { readonly policy: 'manual_retry' }
              | { readonly policy: 'timed_retry'; readonly next_retry: string }
          } | null
          readonly sync_lag: {
            readonly active: boolean
            readonly wal_status: 'reserved' | 'extended' | 'unreserved' | 'lost' | 'unknown' | null
            readonly write_lag_ms: number | null
            readonly flush_lag_ms: number | null
            readonly flush_lag_bytes: number | null
            readonly feedback_age_ms: number | null
          } | null
        }>
      }
      readonly capabilities: {
        readonly context: boolean
        readonly workload_metrics: boolean
        readonly query_explain: boolean
        readonly table_layout_read: boolean
        readonly table_layout_update: boolean
        readonly replication_add: boolean
        readonly replication_remove: boolean
        readonly table_resync: boolean
        readonly replication_restart: boolean
      }
    }
  }
}

export type V2WarehouseConnectionResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_connection'
    readonly id: string
    readonly attributes: {
      readonly project_ref: string
      readonly observed_at: string
      readonly status:
        | 'available'
        | 'pending'
        | 'not_configured'
        | 'disabling'
        | 'disabled'
        | 'unavailable'
      readonly unavailable_reason:
        | 'assignment_unavailable'
        | 'routing_failed'
        | 'observation_unavailable'
        | 'cleanup_failed'
        | null
      readonly protocol: 'arrow_flight_sql'
      readonly endpoint: string | null
      readonly host: string | null
      readonly port: number | null
      readonly tls_required: true
      readonly region: string | null
      readonly routing_status: 'pending' | 'ready' | 'error' | 'removed' | null
      readonly authentication: {
        readonly method: 'database_username_password'
        readonly credential_source: 'source_project_database'
        readonly default_username: 'postgres'
        readonly password_guidance: string
        readonly required_membership: 'supabase_warehouse_reader'
        readonly membership_guidance: string
      }
      readonly access_mode: 'read_only'
      readonly query_connectivity: 'not_checked'
    }
  }
}

export type V2WarehouseTablesResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'warehouse_table'
    readonly id: string
    readonly attributes: {
      readonly schema: string
      readonly name: string
      readonly warehouse_name: string
      readonly status: 'syncing' | 'live' | 'error' | 'stopped' | 'unknown'
      readonly replication_state:
        | 'queued'
        | 'copying_table'
        | 'copied_table'
        | 'following_wal'
        | 'error'
        | null
      readonly observed_at: string | null
      readonly replication_feedback: {
        readonly active: boolean
        readonly wal_status: 'reserved' | 'extended' | 'unreserved' | 'lost' | 'unknown' | null
        readonly write_lag_ms: number | null
        readonly flush_lag_ms: number | null
        readonly flush_lag_bytes: number | null
        readonly feedback_age_ms: number | null
        readonly source: 'table_sync' | 'pipeline_apply'
      } | null
      readonly lag_ms: number | null
    }
  }>
}

export type V2WarehouseTableResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_table'
    readonly id: string
    readonly attributes: {
      readonly schema: string
      readonly name: string
      readonly warehouse_name: string
      readonly status: 'syncing' | 'live' | 'error' | 'stopped' | 'unknown'
      readonly replication_state:
        | 'queued'
        | 'copying_table'
        | 'copied_table'
        | 'following_wal'
        | 'error'
        | null
      readonly observed_at: string | null
      readonly replication_feedback: {
        readonly active: boolean
        readonly wal_status: 'reserved' | 'extended' | 'unreserved' | 'lost' | 'unknown' | null
        readonly write_lag_ms: number | null
        readonly flush_lag_ms: number | null
        readonly flush_lag_bytes: number | null
        readonly feedback_age_ms: number | null
        readonly source: 'table_sync' | 'pipeline_apply'
      } | null
      readonly lag_ms: number | null
    }
  }
}

export type V2WarehouseTableLayoutResponse_Output = {
  readonly data: {
    readonly type: 'warehouse_table_layout'
    readonly id: string
    readonly attributes: {
      readonly pipeline_id: string
      readonly schema: string
      readonly name: string
      readonly application_status: string
      readonly reset_table: boolean
      readonly desired: {
        readonly sort_by:
          | { readonly kind: 'none' }
          | { readonly kind: 'primary_key' }
          | {
              readonly kind: 'columns'
              readonly columns: globalThis.ReadonlyArray<{
                readonly name: string
                readonly direction: 'asc' | 'desc'
                readonly nulls: 'first' | 'last' | null
              }>
            }
          | null
        readonly partition_by: globalThis.ReadonlyArray<{
          readonly column: string
          readonly transform:
            | { readonly kind: 'identity' }
            | { readonly kind: 'year' }
            | { readonly kind: 'month' }
            | { readonly kind: 'day' }
            | { readonly kind: 'hour' }
            | { readonly kind: 'bucket'; readonly count: number }
        }> | null
      }
      readonly observation_status: 'observed' | 'table_missing' | 'unavailable' | 'not_requested'
      readonly observed: {
        readonly sort_by: globalThis.ReadonlyArray<{
          readonly expression: string
          readonly direction: string
          readonly nulls: string
        }>
        readonly partition_by: globalThis.ReadonlyArray<{
          readonly column: string
          readonly transform: string
        }>
        readonly observed_at: string
      } | null
    }
  }
}

export type V2WarehouseTableLayoutUpdateRequest = {
  readonly data: {
    readonly type: 'warehouse_table_layout'
    readonly attributes:
      | {
          readonly reset_table?: boolean
          readonly sort_by:
            | { readonly kind: 'none' }
            | { readonly kind: 'primary_key' }
            | {
                readonly kind: 'columns'
                readonly columns: globalThis.ReadonlyArray<{
                  readonly name: string
                  readonly direction: 'asc' | 'desc'
                  readonly nulls?: 'first' | 'last' | null
                }>
              }
            | null
          readonly partition_by?: globalThis.ReadonlyArray<{
            readonly column: string
            readonly transform:
              | { readonly kind: 'identity' }
              | { readonly kind: 'year' }
              | { readonly kind: 'month' }
              | { readonly kind: 'day' }
              | { readonly kind: 'hour' }
              | { readonly kind: 'bucket'; readonly count: number }
          }> | null
        }
      | {
          readonly reset_table?: boolean
          readonly sort_by?:
            | { readonly kind: 'none' }
            | { readonly kind: 'primary_key' }
            | {
                readonly kind: 'columns'
                readonly columns: globalThis.ReadonlyArray<{
                  readonly name: string
                  readonly direction: 'asc' | 'desc'
                  readonly nulls?: 'first' | 'last' | null
                }>
              }
            | null
          readonly partition_by: globalThis.ReadonlyArray<{
            readonly column: string
            readonly transform:
              | { readonly kind: 'identity' }
              | { readonly kind: 'year' }
              | { readonly kind: 'month' }
              | { readonly kind: 'day' }
              | { readonly kind: 'hour' }
              | { readonly kind: 'bucket'; readonly count: number }
          }> | null
        }
  }
}

export type ListLogDrainsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'log_drain'
    readonly id: string
    readonly attributes: {
      readonly name: string
      readonly description?: string | null
      readonly config:
        | {
            readonly url?: string
            readonly http?: 'http1' | 'http2'
            readonly gzip?: boolean
            readonly headers?: { readonly [x: string]: string }
          }
        | { readonly api_key?: string; readonly region?: string }
        | {
            readonly url?: string
            readonly username?: string | null
            readonly password?: string | null
            readonly headers?: { readonly [x: string]: string }
          }
        | { readonly dsn?: string }
        | { readonly domain?: string; readonly api_token?: string; readonly dataset_name?: string }
        | {
            readonly host?: string
            readonly port?: number
            readonly tls: boolean
            readonly structured_data?: string
            readonly cipher_key?: string
            readonly ca_cert?: string
            readonly client_cert?: string
            readonly client_key?: string
          }
        | {
            readonly s3_bucket?: string
            readonly storage_region?: string
            readonly access_key_id?: string
            readonly secret_access_key?: string
            readonly batch_timeout?: number
          }
        | { readonly region?: string; readonly username?: string; readonly password?: string }
        | {
            readonly endpoint?: string
            readonly protocol: string
            readonly gzip: boolean
            readonly headers: { readonly [x: string]: string }
          }
      readonly backend_type:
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
  }>
}

export type CreateLogDrainRequestOpenApi = {
  readonly data: {
    readonly type: 'log_drain'
    readonly attributes: {
      readonly name: string
      readonly description?: string
      readonly config:
        | {
            readonly url?: string
            readonly http?: 'http1' | 'http2'
            readonly gzip?: boolean
            readonly headers?: { readonly [x: string]: string }
          }
        | { readonly api_key?: string; readonly region?: string }
        | {
            readonly url?: string
            readonly username?: string | null
            readonly password?: string | null
            readonly headers?: { readonly [x: string]: string }
          }
        | { readonly dsn?: string }
        | { readonly domain?: string; readonly api_token?: string; readonly dataset_name?: string }
        | {
            readonly host?: string
            readonly port?: number
            readonly tls?: boolean
            readonly structured_data?: string
            readonly cipher_key?: string
            readonly ca_cert?: string
            readonly client_cert?: string
            readonly client_key?: string
          }
        | {
            readonly s3_bucket?: string
            readonly storage_region?: string
            readonly access_key_id?: string
            readonly secret_access_key?: string
            readonly batch_timeout?: number
          }
        | { readonly region?: string; readonly username?: string; readonly password?: string }
        | {
            readonly endpoint?: string
            readonly protocol?: string
            readonly gzip?: boolean
            readonly headers?: { readonly [x: string]: string }
          }
      readonly backend_type:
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
    } & { readonly [x: string]: unknown }
  }
}

export type LogDrainResponse_Output = {
  readonly data: {
    readonly type: 'log_drain'
    readonly id: string
    readonly attributes: {
      readonly name: string
      readonly description?: string | null
      readonly config:
        | {
            readonly url?: string
            readonly http?: 'http1' | 'http2'
            readonly gzip?: boolean
            readonly headers?: { readonly [x: string]: string }
          }
        | { readonly api_key?: string; readonly region?: string }
        | {
            readonly url?: string
            readonly username?: string | null
            readonly password?: string | null
            readonly headers?: { readonly [x: string]: string }
          }
        | { readonly dsn?: string }
        | { readonly domain?: string; readonly api_token?: string; readonly dataset_name?: string }
        | {
            readonly host?: string
            readonly port?: number
            readonly tls: boolean
            readonly structured_data?: string
            readonly cipher_key?: string
            readonly ca_cert?: string
            readonly client_cert?: string
            readonly client_key?: string
          }
        | {
            readonly s3_bucket?: string
            readonly storage_region?: string
            readonly access_key_id?: string
            readonly secret_access_key?: string
            readonly batch_timeout?: number
          }
        | { readonly region?: string; readonly username?: string; readonly password?: string }
        | {
            readonly endpoint?: string
            readonly protocol: string
            readonly gzip: boolean
            readonly headers: { readonly [x: string]: string }
          }
      readonly backend_type:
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
  }
}

export type UpdateLogDrainRequestOpenApi = {
  readonly data: {
    readonly type: 'log_drain'
    readonly attributes: {
      readonly name?: string
      readonly description?: string
      readonly config?:
        | {
            readonly url?: string
            readonly http?: 'http1' | 'http2'
            readonly gzip?: boolean
            readonly headers?: { readonly [x: string]: string }
          }
        | { readonly api_key?: string; readonly region?: string }
        | {
            readonly url?: string
            readonly username?: string | null
            readonly password?: string | null
            readonly headers?: { readonly [x: string]: string }
          }
        | { readonly dsn?: string }
        | { readonly domain?: string; readonly api_token?: string; readonly dataset_name?: string }
        | {
            readonly host?: string
            readonly port?: number
            readonly tls?: boolean
            readonly structured_data?: string
            readonly cipher_key?: string
            readonly ca_cert?: string
            readonly client_cert?: string
            readonly client_key?: string
          }
        | {
            readonly s3_bucket?: string
            readonly storage_region?: string
            readonly access_key_id?: string
            readonly secret_access_key?: string
            readonly batch_timeout?: number
          }
        | { readonly region?: string; readonly username?: string; readonly password?: string }
        | {
            readonly endpoint?: string
            readonly protocol?: string
            readonly gzip?: boolean
            readonly headers?: { readonly [x: string]: string }
          }
      readonly backend_type:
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
    } & { readonly [x: string]: unknown }
  }
}

export type V2RunProjectAdvisorsBody = {
  readonly data: {
    readonly type: 'project_advisors'
    readonly attributes: {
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
      }>
    }
  } & { readonly [x: string]: unknown }
}

export type V2ProjectAdvisorsResponse_Output = {
  readonly data: {
    readonly type: 'project_advisors'
    readonly attributes: {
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
  }
}

export type DownloadBackupBody = {
  readonly data: { readonly type: 'project_backup_file_url'; readonly id: number }
}

export type DownloadBackupResponse_Output = {
  readonly data: {
    readonly type: 'project_backup_file_url'
    readonly id: number
    readonly attributes: { readonly file_url: string }
  }
}

export type DownloadableBackupsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'project_downloadable_backup'
    readonly id: number
    readonly attributes: {
      readonly is_physical_backup: boolean
      readonly inserted_at: string
      readonly project_ref: string
      readonly status: 'COMPLETED' | 'FAILED' | 'PENDING' | 'REMOVED' | 'ARCHIVED' | 'CANCELLED'
    }
  }>
}

export type V2CreateBranchRequest = {
  readonly data: {
    readonly type: 'branch'
    readonly attributes: {
      readonly name: string
      readonly git_branch?: string
      readonly region?: string
      readonly persistent?: boolean
      readonly with_data?: boolean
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
      readonly desired_disk_size_gb?: number
      readonly notify_url?: string
    }
  }
}

export type V2BranchResponse_Output = {
  readonly data: {
    readonly type: 'branch'
    readonly id: string
    readonly attributes: {
      readonly name: string
      readonly project_ref: string
      readonly parent_project_ref: string
      readonly is_default: boolean
      readonly persistent: boolean
      readonly with_data: boolean
      readonly git_branch?: string
      readonly notify_url?: string
      readonly created_at: string
      readonly updated_at: string
    }
  }
}

export type V2ProjectConfigResponse_Output = {
  readonly data: {
    readonly type: 'project_config'
    readonly id: string
    readonly attributes: {
      readonly database: {
        readonly major_version: number
        readonly ssl_enforced: boolean
        readonly network_restrictions: {
          readonly entitlement: 'disallowed' | 'allowed'
          readonly status: 'stored' | 'applied'
          readonly allowed_cidrs: globalThis.ReadonlyArray<{
            readonly address: string
            readonly type: 'v4' | 'v6'
          }>
          readonly pending_allowed_cidrs?: globalThis.ReadonlyArray<{
            readonly address: string
            readonly type: 'v4' | 'v6'
          }>
          readonly pending_requested_at?: string
          readonly updated_at?: string
          readonly applied_at?: string
        }
        readonly postgres_settings: {
          readonly effective_cache_size?: string
          readonly logical_decoding_work_mem?: string
          readonly autovacuum_max_workers?: number
          readonly autovacuum_work_mem?: string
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
          readonly cron_log_statement?: boolean
          readonly pg_net_batch_size?: number
          readonly pg_stat_statements_max?: number
        }
      }
      readonly pooler: {
        readonly pool_mode: 'transaction' | 'session' | 'statement'
        readonly ignore_startup_parameters: string
        readonly server_idle_timeout: number
        readonly server_lifetime: number
        readonly query_wait_timeout: number
        readonly reserve_pool_size: number
        readonly default_pool_size: number
        readonly max_client_conn: number
      }
      readonly auth: { readonly [x: string]: unknown }
      readonly api: {
        readonly db_schema: string
        readonly db_extra_search_path: string
        readonly max_rows: number
        readonly db_pool_acquisition_timeout: number
        readonly db_pool_max_lifetime: number
        readonly db_pool_max_idletime: number
        readonly db_pool: number | null
      }
      readonly realtime: {
        readonly private_only: boolean
        readonly max_concurrent_users: number
        readonly max_events_per_second: number
        readonly max_bytes_per_second: number
        readonly max_channels_per_client: number
        readonly max_joins_per_second: number
        readonly max_presence_events_per_second: number
        readonly max_payload_size_in_kb: number
        readonly presence_enabled: boolean
        readonly suspend: boolean
        readonly connection_pool: number
        readonly postgres_changes_pool: number | null
      }
      readonly storage: {
        readonly file_size_limit: number
        readonly features: {
          readonly image_transformation: { readonly enabled: boolean }
          readonly s3_protocol: { readonly enabled: boolean }
          readonly purge_cache: { readonly enabled: boolean }
          readonly iceberg_catalog: {
            readonly enabled: boolean
            readonly max_namespaces: number
            readonly max_tables: number
            readonly max_catalogs: number
          }
          readonly vector_buckets: {
            readonly enabled: boolean
            readonly max_buckets: number
            readonly max_indexes: number
          }
        }
        readonly capabilities: {
          readonly list_v2: boolean
          readonly iceberg_catalog: boolean
          readonly object_versioning: boolean
        }
        readonly upstream_target: 'main' | 'canary'
        readonly migration_version: string | null
      }
    }
  }
}

export type V2ListNotebooksResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'notebook'
    readonly id: string
    readonly attributes: {
      readonly name: string
      readonly description: string | null
      readonly favorite: boolean
      readonly inserted_at: string
      readonly updated_at: string
      readonly owner: { readonly id: number; readonly username: string } | null
      readonly updated_by: { readonly id: number; readonly username: string } | null
      readonly url: string
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type V2NotebookResponse_Output = {
  readonly data: {
    readonly type: 'notebook'
    readonly id: string
    readonly attributes: {
      readonly name: string
      readonly description: string | null
      readonly favorite: boolean
      readonly inserted_at: string
      readonly updated_at: string
      readonly owner: { readonly id: number; readonly username: string } | null
      readonly updated_by: { readonly id: number; readonly username: string } | null
      readonly url: string
      readonly content: {
        readonly schema_version: number
        readonly cells: globalThis.ReadonlyArray<
          | { readonly id: string; readonly type: 'markdown'; readonly text: string }
          | {
              readonly id: string
              readonly type: 'database'
              readonly sql: string
              readonly row_limit: number
              readonly database_identifier?: string
              readonly title?: string
              readonly view?: 'table' | 'chart'
              readonly chart?: {
                readonly type: 'bar' | 'line'
                readonly x_column: string
                readonly y_series: globalThis.ReadonlyArray<{ readonly column: string }>
                readonly scale: 'linear' | 'log'
                readonly cumulative: boolean
                readonly show_labels: boolean
              }
            }
          | {
              readonly id: string
              readonly type: 'log'
              readonly sql: string
              readonly time_range:
                | { readonly type: 'absolute'; readonly start: string; readonly end: string }
                | {
                    readonly type: 'relative'
                    readonly unit: 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year'
                    readonly amount: number
                  }
              readonly title?: string
              readonly view?: 'table' | 'chart'
              readonly chart?: {
                readonly type: 'bar' | 'line'
                readonly x_column: string
                readonly y_series: globalThis.ReadonlyArray<{ readonly column: string }>
                readonly scale: 'linear' | 'log'
                readonly cumulative: boolean
                readonly show_labels: boolean
              }
            }
        >
      }
    }
  }
}

export type V2CreateNotebookRequest = {
  readonly data: {
    readonly type: 'notebook'
    readonly attributes: {
      readonly name: string
      readonly description?: string
      readonly favorite?: boolean
      readonly content: {
        readonly cells: globalThis.ReadonlyArray<
          | ({ readonly id?: string; readonly type: 'markdown'; readonly text: string } & {
              readonly [x: string]: unknown
            })
          | ({
              readonly id?: string
              readonly type: 'database'
              readonly sql: string
              readonly row_limit?: number
              readonly database_identifier?: string
              readonly title?: string
              readonly view?: 'table' | 'chart'
              readonly chart?: {
                readonly type: 'bar' | 'line'
                readonly x_column: string
                readonly y_series: globalThis.ReadonlyArray<
                  { readonly column: string } & { readonly [x: string]: unknown }
                >
                readonly scale: 'linear' | 'log'
                readonly cumulative: boolean
                readonly show_labels: boolean
              } & { readonly [x: string]: unknown }
            } & { readonly [x: string]: unknown })
          | ({
              readonly id?: string
              readonly type: 'log'
              readonly sql: string
              readonly time_range:
                | ({ readonly type: 'absolute'; readonly start: string; readonly end: string } & {
                    readonly [x: string]: unknown
                  })
                | ({
                    readonly type: 'relative'
                    readonly unit: 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year'
                    readonly amount: number
                  } & { readonly [x: string]: unknown })
              readonly title?: string
              readonly view?: 'table' | 'chart'
              readonly chart?: {
                readonly type: 'bar' | 'line'
                readonly x_column: string
                readonly y_series: globalThis.ReadonlyArray<
                  { readonly column: string } & { readonly [x: string]: unknown }
                >
                readonly scale: 'linear' | 'log'
                readonly cumulative: boolean
                readonly show_labels: boolean
              } & { readonly [x: string]: unknown }
            } & { readonly [x: string]: unknown })
        >
      }
    }
  }
}

export type V2UpdateNotebookRequest = {
  readonly data: {
    readonly type: 'notebook'
    readonly attributes: {
      readonly name?: string
      readonly description?: string
      readonly favorite?: boolean
      readonly content?: {
        readonly cells: globalThis.ReadonlyArray<
          | ({ readonly id?: string; readonly type: 'markdown'; readonly text: string } & {
              readonly [x: string]: unknown
            })
          | ({
              readonly id?: string
              readonly type: 'database'
              readonly sql: string
              readonly row_limit?: number
              readonly database_identifier?: string
              readonly title?: string
              readonly view?: 'table' | 'chart'
              readonly chart?: {
                readonly type: 'bar' | 'line'
                readonly x_column: string
                readonly y_series: globalThis.ReadonlyArray<
                  { readonly column: string } & { readonly [x: string]: unknown }
                >
                readonly scale: 'linear' | 'log'
                readonly cumulative: boolean
                readonly show_labels: boolean
              } & { readonly [x: string]: unknown }
            } & { readonly [x: string]: unknown })
          | ({
              readonly id?: string
              readonly type: 'log'
              readonly sql: string
              readonly time_range:
                | ({ readonly type: 'absolute'; readonly start: string; readonly end: string } & {
                    readonly [x: string]: unknown
                  })
                | ({
                    readonly type: 'relative'
                    readonly unit: 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year'
                    readonly amount: number
                  } & { readonly [x: string]: unknown })
              readonly title?: string
              readonly view?: 'table' | 'chart'
              readonly chart?: {
                readonly type: 'bar' | 'line'
                readonly x_column: string
                readonly y_series: globalThis.ReadonlyArray<
                  { readonly column: string } & { readonly [x: string]: unknown }
                >
                readonly scale: 'linear' | 'log'
                readonly cumulative: boolean
                readonly show_labels: boolean
              } & { readonly [x: string]: unknown }
            } & { readonly [x: string]: unknown })
        >
      }
    }
  }
}

export type V2TransferProjectBody = {
  readonly data: {
    readonly type: 'project_transfer_input'
    readonly attributes: { readonly target_organization_slug: string }
  }
}

export type V2PreviewProjectTransferResponse_Output = {
  readonly data: {
    readonly type: 'project_transfer_result'
    readonly attributes: {
      readonly valid: boolean
      readonly warnings: globalThis.ReadonlyArray<{
        readonly key: string
        readonly message: string
      }>
      readonly errors: globalThis.ReadonlyArray<{ readonly key: string; readonly message: string }>
      readonly info: globalThis.ReadonlyArray<{ readonly key: string; readonly message: string }>
    }
  }
}

export type V2ListPrivateLinkAssociationsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'private_link_association'
    readonly id: string
    readonly attributes: {
      readonly aws_account_id: string
      readonly account_name?: string
      readonly status:
        | 'CREATING'
        | 'READY'
        | 'ASSOCIATION_REQUEST_EXPIRED'
        | 'ASSOCIATION_ACCEPTED'
        | 'CREATION_FAILED'
        | 'DELETING'
      readonly shared_at: string | null
      readonly database_type: 'PRIMARY' | 'READ_REPLICA'
      readonly database_identifier: string
      readonly custom_dns_name: string
      readonly resource_access_manager_resource_config_id?: string
      readonly resource_access_manager_resource_config_arn?: string
      readonly resource_access_manager_share_arn?: string
    }
  }>
}

export type V2CreatePrivateLinkAssociationRequest = {
  readonly data: {
    readonly type: 'private_link_association'
    readonly attributes: {
      readonly aws_account_id: string
      readonly account_name?: string
      readonly database_identifier?: string
    }
  }
}

export type V2PrivateLinkAssociationResponse_Output = {
  readonly data: {
    readonly type: 'private_link_association'
    readonly id: string
    readonly attributes: {
      readonly aws_account_id: string
      readonly account_name?: string
      readonly status:
        | 'CREATING'
        | 'READY'
        | 'ASSOCIATION_REQUEST_EXPIRED'
        | 'ASSOCIATION_ACCEPTED'
        | 'CREATION_FAILED'
        | 'DELETING'
      readonly shared_at: string | null
      readonly database_type: 'PRIMARY' | 'READ_REPLICA'
      readonly database_identifier: string
      readonly custom_dns_name: string
      readonly resource_access_manager_resource_config_id?: string
      readonly resource_access_manager_resource_config_arn?: string
      readonly resource_access_manager_share_arn?: string
    }
  }
}

export type V2ListComputeInstancesResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'project_compute_instance'
    readonly id: string
    readonly attributes: {
      readonly spec: {
        readonly runtime?: string
        readonly size: string
        readonly exposure: string
        readonly instances: number
        readonly secrets_scope?:
          | 'all'
          | 'supabase'
          | 'none'
          | globalThis.ReadonlyArray<{ readonly secret_name: string }>
          | null
      }
      readonly build_state: 'building' | 'active' | 'failed'
      readonly secret_generation: string
      readonly state_reason?: string
      readonly image_version?: string
      readonly deleting?: boolean
      readonly instances?: {
        readonly declared: number
        readonly live: number
        readonly ready: number
        readonly stale: number
      }
      readonly instances_error?: string
    }
  }>
}

export type V2ComputeInstanceResponse_Output = {
  readonly data: {
    readonly type: 'project_compute_instance'
    readonly id: string
    readonly attributes: {
      readonly spec: {
        readonly runtime?: string
        readonly size: string
        readonly exposure: string
        readonly instances: number
        readonly secrets_scope?:
          | 'all'
          | 'supabase'
          | 'none'
          | globalThis.ReadonlyArray<{ readonly secret_name: string }>
          | null
      }
      readonly build_state: 'building' | 'active' | 'failed'
      readonly secret_generation: string
      readonly state_reason?: string
      readonly image_version?: string
      readonly deleting?: boolean
      readonly instances?: {
        readonly declared: number
        readonly live: number
        readonly ready: number
        readonly stale: number
      }
      readonly instances_error?: string
    }
  }
}

export type V2ComputeInstanceUploadResponse_Output = {
  readonly data: {
    readonly type: 'project_compute_instance_upload'
    readonly id: string
    readonly attributes: {
      readonly url: string
      readonly method: string
      readonly expires_at: string
    }
  }
}

export type V2DeployComputeInstanceRequest = {
  readonly data: {
    readonly type: 'project_compute_instance'
    readonly attributes: {
      readonly spec: {
        readonly runtime?: string
        readonly size: string
        readonly exposure: string
        readonly instances: number
        readonly secrets_scope?:
          | 'all'
          | 'supabase'
          | 'none'
          | globalThis.ReadonlyArray<{ readonly secret_name: string }>
          | null
      }
      readonly context_upload_id?: string
    }
  }
}

export type CloneableBackupsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'project_cloneable_backup'
    readonly id: number
    readonly attributes: {
      readonly is_physical_backup: boolean
      readonly inserted_at: string
      readonly project_ref: string
      readonly status: 'COMPLETED' | 'FAILED' | 'PENDING' | 'REMOVED' | 'ARCHIVED' | 'CANCELLED'
    }
  }>
}

export type CloneStatusResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'project_clone_status'
    readonly attributes: {
      readonly inserted_at: string | null
      readonly updated_at: string | null
      readonly target_project: { readonly ref: string; readonly name: string }
      readonly status: 'COMPLETED' | 'IN_PROGRESS' | 'FAILED' | 'REMOVED'
    }
  }>
}

export type ListSpansResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'span'
    readonly id: string
    readonly attributes: {
      readonly parent_span_id: string | null
      readonly service_name: string
      readonly span_name: string
      readonly span_kind: string
      readonly status_code: string
      readonly start_time: string
      readonly duration_ns: number
    }
  }>
  readonly meta: { readonly partial: true }
}

export type V2ListEnvironmentVariablesResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'environment_variable'
    readonly id: string
    readonly attributes: {
      readonly value: string
      readonly created_at: string
      readonly updated_at: string
    }
  }>
}

export type V2SetEnvironmentVariableRequest = {
  readonly data: {
    readonly type: 'environment_variable'
    readonly attributes: { readonly value: string }
  }
}

export type V2EnvironmentVariableResponse_Output = {
  readonly data: {
    readonly type: 'environment_variable'
    readonly id: string
    readonly attributes: {
      readonly value: string
      readonly created_at: string
      readonly updated_at: string
    }
  }
}

export type V2ListEnvironmentSecretsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'environment_secret'
    readonly id: string
    readonly attributes: { readonly created_at: string; readonly updated_at: string }
  }>
}

export type V2SetEnvironmentSecretRequest = {
  readonly data: {
    readonly type: 'environment_secret'
    readonly attributes: { readonly value: string }
  }
}

export type V2EnvironmentSecretResponse_Output = {
  readonly data: {
    readonly type: 'environment_secret'
    readonly id: string
    readonly attributes: { readonly created_at: string; readonly updated_at: string }
  }
}

export type V2DeployEnvironmentResponse_Output = {
  readonly error?: {
    readonly id?: string
    readonly code:
      | 'bad_request'
      | 'conflict'
      | 'forbidden'
      | 'internal_server_error'
      | 'not_found'
      | 'payment_required'
      | 'rate_limit_exceeded'
      | 'request_timeout'
      | 'request_too_large'
      | 'unauthorized'
      | 'validation_failed'
      | 'warehouse_selection_empty'
      | 'warehouse_selection_conflict'
      | 'warehouse_selection_changed'
      | 'warehouse_lifecycle_conflict'
      | 'warehouse_setup_invalid'
      | 'warehouse_not_found'
      | 'warehouse_metrics_unavailable'
      | 'warehouse_setup_unavailable'
      | 'agentic_credential_not_found'
      | 'backup_unsupported'
      | 'branch_admin_required'
      | 'compute_build_context_too_large'
      | 'compute_build_in_progress'
      | 'compute_deploy_rate_limit_exceeded'
      | 'compute_instance_limit_exceeded'
      | 'compute_instance_not_found'
      | 'compute_not_enabled'
      | 'compute_request_rejected'
      | 'compute_unavailable'
      | 'environment_deploy_launch_failed'
      | 'environment_deploy_partially_failed'
      | 'environment_root_project_required'
      | 'environment_secret_not_found'
      | 'environment_variable_already_exists'
      | 'environment_variable_limit_reached'
      | 'environment_variable_not_found'
      | 'notebook_cell_duplicate'
      | 'notebook_cell_unknown'
      | 'notebook_disabled'
      | 'notebook_not_found'
      | 'notebook_sort_invalid'
      | 'organization_invitation_email_delivery_failed'
      | 'organization_invitations_partially_failed'
      | 'organization_inviter_email_missing'
      | 'organization_role_name_invalid'
      | 'organization_role_not_entitled'
      | 'pagination_cursor_invalid'
      | 'project_branch_resync_unsupported'
      | 'project_not_found'
      | 'project_privatelink_disabled'
      | 'project_transfer_disabled'
      | 'usage_meter_variant_invalid'
      | 'usage_time_range_invalid'
      | 'usage_query_too_large'
      | 'usage_time_range_too_long'
      | 'delivery_not_found'
      | 'endpoint_disabled'
      | 'endpoint_event_type_not_subscribed'
      | 'endpoint_not_found'
      | 'endpoint_url_unresolvable'
      | 'webhooks_access_disabled'
    readonly message: string
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<{
      readonly id?: string
      readonly code: string
      readonly message: string
      readonly description?: string
      readonly links?: {
        readonly [x: string]: {
          readonly href: string
          readonly rel?: string
          readonly title?: string
          readonly type?: string
          readonly describedby?: string
          readonly meta?: { readonly [x: string]: unknown }
        }
      }
      readonly meta: { readonly branch_id: string; readonly project_ref: string }
    }>
  }
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'environment_deployment'
    readonly attributes: {
      readonly branch_id: string
      readonly project_ref: string
      readonly branch_name: string
      readonly workflow_run_id?: string
      readonly skipped_reason?: 'deletion_scheduled' | 'project_not_healthy' | 'no_git_connection'
    }
  }>
}

export type V2ListRolesResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'organization_role'
    readonly attributes: { readonly name: string }
  }>
}

export type V2ListInvitationsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'organization_invitation'
    readonly id: string
    readonly attributes: {
      readonly email: string
      readonly role: 'owner' | 'administrator' | 'developer' | 'read-only' | 'no-access' | null
      readonly projects: globalThis.ReadonlyArray<{ readonly ref: string; readonly name: string }>
      readonly require_sso: boolean
      readonly invited_at: string
      readonly expires_at: string
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type V2CreateInvitationsRequest = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'organization_invitation'
    readonly attributes: {
      readonly email: string
      readonly role: 'owner' | 'administrator' | 'developer' | 'read-only' | 'no-access'
      readonly projects?: globalThis.ReadonlyArray<{ readonly ref: string }>
      readonly require_sso?: boolean
    }
  }>
}

export type V2CreateInvitationsResponse_Output = {
  readonly error?: {
    readonly id?: string
    readonly code:
      | 'bad_request'
      | 'conflict'
      | 'forbidden'
      | 'internal_server_error'
      | 'not_found'
      | 'payment_required'
      | 'rate_limit_exceeded'
      | 'request_timeout'
      | 'request_too_large'
      | 'unauthorized'
      | 'validation_failed'
      | 'warehouse_selection_empty'
      | 'warehouse_selection_conflict'
      | 'warehouse_selection_changed'
      | 'warehouse_lifecycle_conflict'
      | 'warehouse_setup_invalid'
      | 'warehouse_not_found'
      | 'warehouse_metrics_unavailable'
      | 'warehouse_setup_unavailable'
      | 'agentic_credential_not_found'
      | 'backup_unsupported'
      | 'branch_admin_required'
      | 'compute_build_context_too_large'
      | 'compute_build_in_progress'
      | 'compute_deploy_rate_limit_exceeded'
      | 'compute_instance_limit_exceeded'
      | 'compute_instance_not_found'
      | 'compute_not_enabled'
      | 'compute_request_rejected'
      | 'compute_unavailable'
      | 'environment_deploy_launch_failed'
      | 'environment_deploy_partially_failed'
      | 'environment_root_project_required'
      | 'environment_secret_not_found'
      | 'environment_variable_already_exists'
      | 'environment_variable_limit_reached'
      | 'environment_variable_not_found'
      | 'notebook_cell_duplicate'
      | 'notebook_cell_unknown'
      | 'notebook_disabled'
      | 'notebook_not_found'
      | 'notebook_sort_invalid'
      | 'organization_invitation_email_delivery_failed'
      | 'organization_invitations_partially_failed'
      | 'organization_inviter_email_missing'
      | 'organization_role_name_invalid'
      | 'organization_role_not_entitled'
      | 'pagination_cursor_invalid'
      | 'project_branch_resync_unsupported'
      | 'project_not_found'
      | 'project_privatelink_disabled'
      | 'project_transfer_disabled'
      | 'usage_meter_variant_invalid'
      | 'usage_time_range_invalid'
      | 'usage_query_too_large'
      | 'usage_time_range_too_long'
      | 'delivery_not_found'
      | 'endpoint_disabled'
      | 'endpoint_event_type_not_subscribed'
      | 'endpoint_not_found'
      | 'endpoint_url_unresolvable'
      | 'webhooks_access_disabled'
    readonly message: string
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<{
      readonly id?: string
      readonly code: string
      readonly message: string
      readonly description?: string
      readonly links?: {
        readonly [x: string]: {
          readonly href: string
          readonly rel?: string
          readonly title?: string
          readonly type?: string
          readonly describedby?: string
          readonly meta?: { readonly [x: string]: unknown }
        }
      }
      readonly meta: { readonly email: string }
    }>
  }
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'organization_invitation'
    readonly attributes: { readonly email: string }
  }>
}

export type V2DeleteInvitationsRequest = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'organization_invitation'
    readonly attributes: { readonly email: string }
  }>
}

export type V2DeleteInvitationsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'organization_invitation'
    readonly attributes: { readonly email: string }
  }>
}

export type V2ListMembersResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'organization_member'
    readonly id: string
    readonly attributes: {
      readonly username: string | null
      readonly primary_email: string | null
      readonly mfa_enabled: boolean
      readonly is_sso_user: boolean
      readonly avatar_url: string | null
      readonly roles: globalThis.ReadonlyArray<{
        readonly name: string
        readonly scope: 'organization' | 'project'
        readonly projects: globalThis.ReadonlyArray<{ readonly ref: string; readonly name: string }>
      }>
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type V2AssignOrganizationMemberRoleRequest = {
  readonly data: {
    readonly type: 'organization_member_role'
    readonly attributes: {
      readonly role: 'owner' | 'administrator' | 'developer' | 'read-only' | 'no-access'
      readonly projects?: globalThis.ReadonlyArray<{ readonly ref: string }>
    }
  }
}

export type OrganizationMemberRoleResponse_Output = {
  readonly data: {
    readonly type: 'organization_member_role'
    readonly attributes: {
      readonly name: string
      readonly scope: 'organization' | 'project'
      readonly projects: globalThis.ReadonlyArray<{ readonly ref: string; readonly name: string }>
    }
  }
}

export type V2ListProjectsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'project'
    readonly id: string
    readonly attributes: {
      readonly name: string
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
      readonly cloud_provider: string
      readonly region: string
      readonly inserted_at: string
      readonly databases: globalThis.ReadonlyArray<{
        readonly cloud_provider: string
        readonly identifier: string
        readonly region: string | null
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
        readonly type: 'PRIMARY' | 'READ_REPLICA'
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
        readonly disk_volume_size_gb?: number
        readonly disk_type?: 'gp3' | 'io2'
        readonly disk_throughput_mbps?: number
        readonly disk_last_modified_at?: string
      }>
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type V2ListGitHubConnectionsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'github_connection'
    readonly id: string
    readonly attributes: {
      readonly inserted_at: string
      readonly updated_at: string
      readonly installation_id: number
      readonly workdir: string
      readonly supabase_changes_only: boolean
      readonly branch_limit: number
      readonly new_branch_per_pr: boolean
      readonly project: { readonly id: number; readonly ref: string; readonly name: string }
      readonly repository: { readonly id: number; readonly name: string }
      readonly user: {
        readonly id: number
        readonly username: string
        readonly primary_email: string | null
      } | null
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type V2ListMaintenanceWindowsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'maintenance_window'
    readonly id: string
    readonly attributes: {
      readonly window: {
        readonly day: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
        readonly start_utc: string
        readonly duration_minutes: number
      }
      readonly current_window: { readonly start_at: string; readonly end_at: string } | null
      readonly next_windows: globalThis.ReadonlyArray<{
        readonly start_at: string
        readonly end_at: string
      }>
    }
  }>
}

export type V2GetBillingSubscriptionResponse_Output = {
  readonly data: {
    readonly type: 'billing_subscription'
    readonly id: string
    readonly attributes: {
      readonly billing_cycle: { readonly start: string; readonly end: string }
      readonly plan: {
        readonly id: 'free' | 'pro' | 'team' | 'enterprise' | 'platform'
        readonly name: string
      }
      readonly billed_via: 'platform' | 'aws_marketplace' | 'vercel_marketplace'
      readonly net_terms: number
      readonly rates: globalThis.ReadonlyArray<{
        readonly meter: string
        readonly variant: string | null
        readonly display_name: string
        readonly unit: { readonly name: string; readonly base_units: number }
        readonly price:
          | { readonly model: 'unit'; readonly unit_price: string }
          | {
              readonly model: 'package'
              readonly package_size: number
              readonly package_price: string
            }
          | {
              readonly model: 'tiered'
              readonly tiers: globalThis.ReadonlyArray<{
                readonly up_to: number | null
                readonly unit_price: string
              }>
            }
          | null
        readonly included: {
          readonly quantity: number
          readonly scope: 'organization' | 'project'
        } | null
        readonly discounts: globalThis.ReadonlyArray<
          | { readonly type: 'amount'; readonly amount: string; readonly interval: 'billing_cycle' }
          | { readonly type: 'percentage'; readonly percent: string }
        >
        readonly overage_behaviour:
          | 'billed'
          | 'billed_in_future'
          | 'fair_use'
          | 'service_restriction'
        readonly effective_to: string | null
      }>
      readonly fees: globalThis.ReadonlyArray<{
        readonly id: string
        readonly type: 'plan' | 'org_addon'
        readonly display_name: string
        readonly amount: string
        readonly quantity: number
        readonly interval: 'month' | 'quarter' | 'year'
        readonly discounts: globalThis.ReadonlyArray<
          | { readonly type: 'amount'; readonly amount: string; readonly interval: 'billing_cycle' }
          | { readonly type: 'percentage'; readonly percent: string }
        >
        readonly effective_to: string | null
      }>
      readonly discounts: globalThis.ReadonlyArray<{
        readonly type: 'amount' | 'percentage' | 'usage'
        readonly amount?: string
        readonly percent?: string
        readonly quantity?: number
        readonly interval?: 'billing_cycle'
        readonly applies_to: {
          readonly all?: true
          readonly charge_types?: globalThis.ReadonlyArray<{ readonly type: 'usage' | 'fee' }>
          readonly meters?: globalThis.ReadonlyArray<{ readonly id: string }>
          readonly rates?: globalThis.ReadonlyArray<{
            readonly meter: string
            readonly variant: string | null
          }>
          readonly fees?: globalThis.ReadonlyArray<{ readonly id: string }>
          readonly exclude?: {
            readonly charge_types?: globalThis.ReadonlyArray<{ readonly type: 'usage' | 'fee' }>
            readonly meters?: globalThis.ReadonlyArray<{ readonly id: string }>
            readonly rates?: globalThis.ReadonlyArray<{
              readonly meter: string
              readonly variant: string | null
            }>
            readonly fees?: globalThis.ReadonlyArray<{ readonly id: string }>
          }
        }
        readonly effective_to: string | null
      }>
      readonly minimums: globalThis.ReadonlyArray<{
        readonly amount: string
        readonly interval: 'billing_cycle'
        readonly level: 'invoice' | 'line'
        readonly applies_to: {
          readonly all?: true
          readonly charge_types?: globalThis.ReadonlyArray<{ readonly type: 'usage' | 'fee' }>
          readonly meters?: globalThis.ReadonlyArray<{ readonly id: string }>
          readonly rates?: globalThis.ReadonlyArray<{
            readonly meter: string
            readonly variant: string | null
          }>
          readonly fees?: globalThis.ReadonlyArray<{ readonly id: string }>
          readonly exclude?: {
            readonly charge_types?: globalThis.ReadonlyArray<{ readonly type: 'usage' | 'fee' }>
            readonly meters?: globalThis.ReadonlyArray<{ readonly id: string }>
            readonly rates?: globalThis.ReadonlyArray<{
              readonly meter: string
              readonly variant: string | null
            }>
            readonly fees?: globalThis.ReadonlyArray<{ readonly id: string }>
          }
        }
        readonly effective_to: string | null
      }>
    }
  }
}

export type V2GetOrganizationUsageMeterResponse_Output = {
  readonly data: {
    readonly type: 'organization_usage_meter'
    readonly id:
      | 'compute_hours'
      | 'replica_compute_hours'
      | 'branching_compute_hours'
      | 'active_compute_minutes'
      | 'disk_size_provisioned'
      | 'disk_iops_provisioned'
      | 'disk_throughput_provisioned'
      | 'database_size'
      | 'storage_size'
      | 'image_transformations'
      | 'egress'
      | 'custom_domains'
      | 'ipv4_addresses'
      | 'realtime_peak_connections'
      | 'realtime_messages'
      | 'function_invocations'
      | 'monthly_active_users'
      | 'auth_mfa_phone'
      | 'auth_mfa_web_authn'
      | 'point_in_time_recovery'
      | 'log_drains'
      | 'log_drain_events'
      | 'logs_ingested'
      | 'logs_queried'
      | 'pipelines'
      | 'pipeline_data_transfer'
    readonly attributes: {
      readonly start_at: string
      readonly end_at: string
      readonly granularity: 'hour' | 'day' | 'week'
      readonly aggregation: 'sum' | 'max' | 'last'
      readonly summary: {
        readonly quantity: number
        readonly breakdown: globalThis.ReadonlyArray<{
          readonly key: string
          readonly quantity: number
        }>
        readonly variants: globalThis.ReadonlyArray<{
          readonly variant: string
          readonly quantity: number
          readonly breakdown: globalThis.ReadonlyArray<{
            readonly key: string
            readonly quantity: number
          }>
        }>
      }
      readonly buckets: globalThis.ReadonlyArray<{
        readonly start_at: string
        readonly end_at: string
        readonly quantity: number
        readonly breakdown: globalThis.ReadonlyArray<{
          readonly key: string
          readonly quantity: number
        }>
        readonly variants: globalThis.ReadonlyArray<{
          readonly variant: string
          readonly quantity: number
          readonly breakdown: globalThis.ReadonlyArray<{
            readonly key: string
            readonly quantity: number
          }>
        }>
      }>
    }
  }
}

export type V2ListOrganizationUsageMeterTopProjectsResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'organization_usage_meter_project'
    readonly id: string
    readonly attributes: {
      readonly name: string | null
      readonly parent_project_ref: string | null
      readonly quantity: number
      readonly breakdown: globalThis.ReadonlyArray<{
        readonly key: string
        readonly quantity: number
      }>
      readonly variants: globalThis.ReadonlyArray<{
        readonly variant: string
        readonly quantity: number
        readonly breakdown: globalThis.ReadonlyArray<{
          readonly key: string
          readonly quantity: number
        }>
      }>
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type UsageMeterCatalogResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'usage_meter'
    readonly id: string
    readonly attributes: {
      readonly display_name: string
      readonly description: string
      readonly service:
        | 'database'
        | 'storage'
        | 'realtime'
        | 'functions'
        | 'auth'
        | 'networking'
        | 'observability'
      readonly kind: 'counter' | 'gauge_max' | 'gauge_last'
      readonly unit:
        | 'hour'
        | 'byte'
        | 'gigabyte'
        | 'iops'
        | 'mbps'
        | 'connection'
        | 'message'
        | 'event'
        | 'invocation'
        | 'minute'
        | 'user'
        | 'image'
      readonly display_unit: string
      readonly display_divisor: number
      readonly cycle_display_unit: string | null
      readonly hour_value: 'max_in_hour' | 'last_in_hour' | null
      readonly cycle_aggregation: 'sum' | 'max' | 'last'
      readonly display_aggregation: 'sum' | 'max' | 'last'
      readonly resource_type: 'database' | 'none'
      readonly variants: globalThis.ReadonlyArray<{
        readonly id: string
        readonly display_name: string
        readonly status: 'active' | 'deprecated'
      }>
      readonly breakdown: {
        readonly name: string
        readonly description: string
        readonly keys: globalThis.ReadonlyArray<{
          readonly key: string
          readonly display_name: string
        }>
      } | null
      readonly price_unit: { readonly unit: string } | null
      readonly replaced_by: string | null
      readonly docs_url: string | null
      readonly status: 'active' | 'deprecated'
    }
  }>
}

export type V2GetOrganizationBillingSubscriptionPath = { readonly slug: string }

export type V2ListOrganizationGithubConnectionsQuery = {
  readonly filter?: { readonly project_ref?: string }
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
}

export type V2ListOrganizationGithubConnectionsPath = { readonly slug: string }

export type V2ListOrganizationMaintenanceWindowsPath = { readonly slug: string }

export type V2ListOrganizationMembersQuery = {
  readonly filter?: { readonly username?: string; readonly primary_email?: string }
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
}

export type V2ListOrganizationMembersPath = { readonly slug: string }

export type V2ListOrganizationInvitationsQuery = {
  readonly filter?: { readonly email?: string }
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
}

export type V2ListOrganizationInvitationsPath = { readonly slug: string }

export type V2CreateOrganizationInvitationsPath = { readonly slug: string }

export type V2DeleteOrganizationInvitationsPath = { readonly slug: string }

export type V2RemoveOrganizationMembersPath = { readonly slug: string; readonly user_id: string }

export type V2AssignOrganizationMemberRolePath = { readonly slug: string; readonly user_id: string }

export type V2ListOrganizationProjectsQuery = {
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
  readonly search?: string
  readonly sort?: 'inserted_at' | '-inserted_at'
}

export type V2ListOrganizationProjectsPath = { readonly slug: string }

export type V2ListOrganizationRolesPath = { readonly slug: string }

export type V2GetOrganizationUsageMeterQuery = {
  readonly end_at: string
  readonly project_refs?: string
  readonly start_at: string
  readonly variants?: string
}

export type V2GetOrganizationUsageMeterPath = {
  readonly meter:
    | 'compute_hours'
    | 'replica_compute_hours'
    | 'branching_compute_hours'
    | 'active_compute_minutes'
    | 'disk_size_provisioned'
    | 'disk_iops_provisioned'
    | 'disk_throughput_provisioned'
    | 'database_size'
    | 'storage_size'
    | 'image_transformations'
    | 'egress'
    | 'custom_domains'
    | 'ipv4_addresses'
    | 'realtime_peak_connections'
    | 'realtime_messages'
    | 'function_invocations'
    | 'monthly_active_users'
    | 'auth_mfa_phone'
    | 'auth_mfa_web_authn'
    | 'point_in_time_recovery'
    | 'log_drains'
    | 'log_drain_events'
    | 'logs_ingested'
    | 'logs_queried'
    | 'pipelines'
    | 'pipeline_data_transfer'
  readonly slug: string
}

export type V2ListOrganizationUsageMeterTopProjectsQuery = {
  readonly end_at: string
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
  readonly project_refs?: string
  readonly start_at: string
  readonly variants?: string
}

export type V2ListOrganizationUsageMeterTopProjectsPath = {
  readonly meter:
    | 'compute_hours'
    | 'replica_compute_hours'
    | 'branching_compute_hours'
    | 'active_compute_minutes'
    | 'disk_size_provisioned'
    | 'disk_iops_provisioned'
    | 'disk_throughput_provisioned'
    | 'database_size'
    | 'storage_size'
    | 'image_transformations'
    | 'egress'
    | 'custom_domains'
    | 'ipv4_addresses'
    | 'realtime_peak_connections'
    | 'realtime_messages'
    | 'function_invocations'
    | 'monthly_active_users'
    | 'auth_mfa_phone'
    | 'auth_mfa_web_authn'
    | 'point_in_time_recovery'
    | 'log_drains'
    | 'log_drain_events'
    | 'logs_ingested'
    | 'logs_queried'
    | 'pipelines'
    | 'pipeline_data_transfer'
  readonly slug: string
}

export type V2OrganizationsSlugWebhooksDeliveriesIdGetPath = {
  readonly id: string
  readonly slug: string
}

export type V2OrganizationsSlugWebhooksDeliveriesIdGet200ApplicationJson = {
  readonly data: {
    readonly type: 'delivery'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly event_id: string
      readonly status: 'pending' | 'success' | 'failure' | 'skipped'
      readonly response_code: number
      readonly response_headers: { readonly [x: string]: string }
      readonly response_body: { readonly [x: string]: string } | string | null
      readonly error_code: string | null
      readonly error_message: string | null
      readonly attempt_timestamp: string
      readonly event: {
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
        readonly payload: {
          readonly organization_slug: string
          readonly project_ref: string | null
        }
        readonly timestamp: string
      }
    }
  }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdGet401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdGet403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdGet404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'delivery_not_found'
    readonly message: 'Webhook delivery not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdGet408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdGet429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdGet500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdRetryPostPath = {
  readonly id: string
  readonly slug: string
}

export type V2OrganizationsSlugWebhooksDeliveriesIdRetryPost201ApplicationJson = {
  readonly data: { readonly type: 'ingress'; readonly id: string }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdRetryPost401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdRetryPost403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdRetryPost404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'delivery_not_found'
    readonly message: 'Webhook delivery not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdRetryPost408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdRetryPost429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksDeliveriesIdRetryPost500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsGetQuery = {
  readonly page?: { readonly offset?: string; readonly limit?: string }
}

export type V2OrganizationsSlugWebhooksEndpointsGetPath = { readonly slug: string }

export type V2OrganizationsSlugWebhooksEndpointsGet200ApplicationJson = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type V2OrganizationsSlugWebhooksEndpointsGet401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsGet403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksEndpointsGet408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsGet429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsGet500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsPostPath = { readonly slug: string }

export type V2OrganizationsSlugWebhooksEndpointsPostRequestApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly attributes: {
      readonly url: string
      readonly enabled?: boolean
      readonly description?: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly signing_secret: string
    }
  }
}

export type V2OrganizationsSlugWebhooksEndpointsPost201ApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }
}

export type V2OrganizationsSlugWebhooksEndpointsPost401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsPost403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksEndpointsPost408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsPost429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsPost500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsDeletePath = { readonly slug: string }

export type V2OrganizationsSlugWebhooksEndpointsDelete200ApplicationJson = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }>
}

export type V2OrganizationsSlugWebhooksEndpointsDelete401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsDelete403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksEndpointsDelete408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsDelete429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsDelete500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdGetPath = {
  readonly id: string
  readonly slug: string
}

export type V2OrganizationsSlugWebhooksEndpointsIdGet200ApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdGet401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdGet403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksEndpointsIdGet404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'endpoint_not_found'
    readonly message: 'Webhook endpoint not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdGet408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdGet429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdGet500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDeletePath = {
  readonly id: string
  readonly slug: string
}

export type V2OrganizationsSlugWebhooksEndpointsIdDelete200ApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDelete401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDelete403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDelete404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'endpoint_not_found'
    readonly message: 'Webhook endpoint not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDelete408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDelete429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDelete500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdPatchPath = {
  readonly id: string
  readonly slug: string
}

export type V2OrganizationsSlugWebhooksEndpointsIdPatchRequestApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly attributes: {
      readonly url?: string
      readonly enabled?: boolean
      readonly description?: string | null
      readonly event_types?: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly signing_secret?: string
    }
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdPatch200ApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdPatch401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdPatch403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksEndpointsIdPatch404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'endpoint_not_found'
    readonly message: 'Webhook endpoint not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdPatch408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdPatch429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdPatch500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGetQuery = {
  readonly filter?: {
    readonly status?: string
    readonly response_code?: string
    readonly attempt_timestamp?: string
    readonly 'event.type'?: string
  }
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGetPath = {
  readonly id: string
  readonly slug: string
}

export type V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet200ApplicationJson = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'delivery'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly event_id: string
      readonly status: 'pending' | 'success' | 'failure' | 'skipped'
      readonly response_code: number
      readonly response_headers: { readonly [x: string]: string }
      readonly response_body: { readonly [x: string]: string } | string | null
      readonly error_code: string | null
      readonly error_message: string | null
      readonly attempt_timestamp: string
      readonly event: {
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
        readonly payload: {
          readonly organization_slug: string
          readonly project_ref: string | null
        }
        readonly timestamp: string
      }
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'endpoint_not_found'
    readonly message: 'Webhook endpoint not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdTestPostPath = {
  readonly id: string
  readonly slug: string
}

export type V2OrganizationsSlugWebhooksEndpointsIdTestPostRequestApplicationJson = {
  readonly data?: {
    readonly type: 'event'
    readonly attributes: {
      readonly type:
        | 'v1.project.paused'
        | 'v1.project.created'
        | 'v1.project.restored'
        | 'v1.project.transferred'
        | 'v1.project.removed'
        | 'v1.project.restarted'
        | 'v1.project.status.changed'
        | 'v1.project.backup.started'
        | 'v1.project.branch.created'
        | 'v1.project.branch.updated'
        | 'v1.project.branch.removed'
        | 'v1.project.secrets.leaked'
        | 'v1.organization.member.invitation.created'
        | 'v1.organization.member.invitation.canceled'
        | 'v1.organization.member.added'
        | 'v1.organization.member.removed'
        | 'v1.organization.member.role.assigned'
        | 'v1.organization.member.role.removed'
        | 'v1.organization.member.role.updated'
        | 'v1.organization.billing.plan.upgraded'
        | 'v1.organization.billing.plan.downgraded'
        | 'v1.organization.secrets.leaked'
    }
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdTestPost201ApplicationJson = {
  readonly data: { readonly type: 'ingress'; readonly id: string }
}

export type V2OrganizationsSlugWebhooksEndpointsIdTestPost400ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'endpoint_disabled'
        readonly message: 'Webhook endpoint is disabled'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'endpoint_event_type_not_subscribed'
        readonly message: 'Webhook endpoint is not subscribed to this event type'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksEndpointsIdTestPost401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdTestPost403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2OrganizationsSlugWebhooksEndpointsIdTestPost404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'endpoint_not_found'
    readonly message: 'Webhook endpoint not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdTestPost408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdTestPost429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2OrganizationsSlugWebhooksEndpointsIdTestPost500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2RunProjectAdvisorsPath = { readonly ref: string }

export type V2ListLogDrainsPath = { readonly ref: string }

export type V2CreateLogDrainPath = { readonly ref: string }

export type V2UpdateLogDrainPath = { readonly id: string; readonly ref: string }

export type V2DeleteLogDrainPath = { readonly id: string; readonly ref: string }

export type V2GetTracePath = { readonly ref: string; readonly trace_id: string }

export type V2DownloadProjectBackupPath = { readonly ref: string }

export type V2ProjectGetDownloadableBackupsPath = { readonly ref: string }

export type V2CreateABranchPath = { readonly ref: string }

export type V2ListAllComputeInstancesPath = { readonly ref: string }

export type V2GetAComputeInstancePath = { readonly name: string; readonly ref: string }

export type V2DeleteAComputeInstancePath = { readonly name: string; readonly ref: string }

export type V2DeployAComputeInstancePath = { readonly name: string; readonly ref: string }

export type V2CreateComputeInstanceUploadPath = { readonly name: string; readonly ref: string }

export type V2GetProjectConfigPath = { readonly ref: string }

export type V2ProjectsDatabaseCloneableBackupsPath = { readonly ref: string }

export type V2ProjectsDatabaseCloneStatusPath = { readonly ref: string }

export type V2DeployEnvironmentPath = {
  readonly environment: 'production' | 'development'
  readonly ref: string
}

export type V2ListEnvironmentSecretsPath = {
  readonly environment: 'production' | 'development'
  readonly ref: string
}

export type V2SetEnvironmentSecretPath = {
  readonly environment: 'production' | 'development'
  readonly name: string
  readonly ref: string
}

export type V2DeleteEnvironmentSecretPath = {
  readonly environment: 'production' | 'development'
  readonly name: string
  readonly ref: string
}

export type V2ListEnvironmentVariablesPath = {
  readonly environment: 'production' | 'development'
  readonly ref: string
}

export type V2SetEnvironmentVariablePath = {
  readonly environment: 'production' | 'development'
  readonly name: string
  readonly ref: string
}

export type V2DeleteEnvironmentVariablePath = {
  readonly environment: 'production' | 'development'
  readonly name: string
  readonly ref: string
}

export type V2DeleteProjectFunctionPath = { readonly ref: string }

export type V2ListNotebooksQuery = {
  readonly filter?: { readonly name?: string }
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
  readonly sort?: 'name' | '-name' | 'inserted_at' | '-inserted_at'
}

export type V2ListNotebooksPath = { readonly ref: string }

export type V2CreateNotebookPath = { readonly ref: string }

export type V2GetNotebookPath = { readonly id: string; readonly ref: string }

export type V2DeleteNotebookPath = { readonly id: string; readonly ref: string }

export type V2UpdateNotebookPath = { readonly id: string; readonly ref: string }

export type V2ListPrivateLinkAssociationsPath = { readonly ref: string }

export type V2CreatePrivateLinkAssociationPath = { readonly ref: string }

export type V2DeletePrivateLinkAssociationPath = {
  readonly aws_account_id: string
  readonly ref: string
}

export type V2DeletePrivateLinkAssociationForDatabasePath = {
  readonly aws_account_id: string
  readonly database_identifier: string
  readonly ref: string
}

export type V2TransferAProjectPath = { readonly ref: string }

export type V2PreviewAProjectTransferPath = { readonly ref: string }

export type V2DisableWarehouseQuery = { readonly delete_data?: boolean }

export type V2DisableWarehousePath = { readonly ref: string }

export type V2GetWarehouseCapacityQuery = {
  readonly attributes?: string
  readonly from?: string
  readonly interval?: '1m' | '5m' | '10m' | '30m' | '1h' | '1d'
  readonly since?: string
  readonly to?: string
}

export type V2GetWarehouseCapacityPath = { readonly ref: string }

export type V2GetWarehouseConnectionPath = { readonly ref: string }

export type V2EnableWarehousePath = { readonly ref: string }

export type V2GetWarehouseIngestionStatsQuery = {
  readonly attributes?: string
  readonly from?: string
  readonly interval?: '1m' | '5m' | '10m' | '30m' | '1h' | '1d'
  readonly since?: string
  readonly to?: string
}

export type V2GetWarehouseIngestionStatsPath = { readonly ref: string }

export type V2GetWarehouseQueryStatsQuery = {
  readonly attributes?: string
  readonly from?: string
  readonly interval?: '1m' | '5m' | '10m' | '30m' | '1h' | '1d'
  readonly since?: string
  readonly to?: string
}

export type V2GetWarehouseQueryStatsPath = { readonly ref: string }

export type V2AddWarehouseReplicationPath = { readonly ref: string }

export type V2RemoveWarehouseReplicationPath = { readonly ref: string }

export type V2RestartWarehouseReplicationPath = { readonly ref: string }

export type V2ResyncWarehouseReplicationPath = { readonly ref: string }

export type V2CreateWarehouseSetupPath = { readonly ref: string }

export type V2GetWarehouseSetupQuery = { readonly selection_id?: string }

export type V2GetWarehouseSetupPath = { readonly ref: string }

export type V2GetWarehouseStatusPath = { readonly ref: string }

export type V2GetWarehouseStorageStatsQuery = {
  readonly attributes?: string
  readonly from?: string
  readonly interval?: '1m' | '5m' | '10m' | '30m' | '1h' | '1d'
  readonly since?: string
  readonly to?: string
}

export type V2GetWarehouseStorageStatsPath = { readonly ref: string }

export type V2ListWarehouseTablesPath = { readonly ref: string }

export type V2GetWarehouseTablePath = { readonly ref: string; readonly table_id: string }

export type V2GetWarehouseTableLayoutPath = { readonly ref: string; readonly table_id: string }

export type V2UpdateWarehouseTableLayoutPath = { readonly ref: string; readonly table_id: string }

export type V2GetWarehouseTeardownQuery = { readonly operation_id?: string }

export type V2GetWarehouseTeardownPath = { readonly ref: string }

export type V2ProjectsRefWebhooksDeliveriesIdGetPath = { readonly id: string; readonly ref: string }

export type V2ProjectsRefWebhooksDeliveriesIdGet200ApplicationJson = {
  readonly data: {
    readonly type: 'delivery'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly event_id: string
      readonly status: 'pending' | 'success' | 'failure' | 'skipped'
      readonly response_code: number
      readonly response_headers: { readonly [x: string]: string }
      readonly response_body: { readonly [x: string]: string } | string | null
      readonly error_code: string | null
      readonly error_message: string | null
      readonly attempt_timestamp: string
      readonly event: {
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
        readonly payload: {
          readonly organization_slug: string
          readonly project_ref: string | null
        }
        readonly timestamp: string
      }
    }
  }
}

export type V2ProjectsRefWebhooksDeliveriesIdGet401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksDeliveriesIdGet403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksDeliveriesIdGet404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'delivery_not_found'
    readonly message: 'Webhook delivery not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksDeliveriesIdGet408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksDeliveriesIdGet429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksDeliveriesIdGet500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksDeliveriesIdRetryPostPath = {
  readonly id: string
  readonly ref: string
}

export type V2ProjectsRefWebhooksDeliveriesIdRetryPost201ApplicationJson = {
  readonly data: { readonly type: 'ingress'; readonly id: string }
}

export type V2ProjectsRefWebhooksDeliveriesIdRetryPost401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksDeliveriesIdRetryPost403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksDeliveriesIdRetryPost404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'delivery_not_found'
    readonly message: 'Webhook delivery not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksDeliveriesIdRetryPost408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksDeliveriesIdRetryPost429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksDeliveriesIdRetryPost500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsGetQuery = {
  readonly page?: { readonly offset?: string; readonly limit?: string }
}

export type V2ProjectsRefWebhooksEndpointsGetPath = { readonly ref: string }

export type V2ProjectsRefWebhooksEndpointsGet200ApplicationJson = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type V2ProjectsRefWebhooksEndpointsGet401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsGet403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksEndpointsGet408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsGet429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsGet500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsPostPath = { readonly ref: string }

export type V2ProjectsRefWebhooksEndpointsPostRequestApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly attributes: {
      readonly url: string
      readonly enabled?: boolean
      readonly description?: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly signing_secret: string
    }
  }
}

export type V2ProjectsRefWebhooksEndpointsPost201ApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }
}

export type V2ProjectsRefWebhooksEndpointsPost401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsPost403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksEndpointsPost408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsPost429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsPost500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsDeletePath = { readonly ref: string }

export type V2ProjectsRefWebhooksEndpointsDelete200ApplicationJson = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }>
}

export type V2ProjectsRefWebhooksEndpointsDelete401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsDelete403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksEndpointsDelete408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsDelete429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsDelete500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdGetPath = { readonly id: string; readonly ref: string }

export type V2ProjectsRefWebhooksEndpointsIdGet200ApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }
}

export type V2ProjectsRefWebhooksEndpointsIdGet401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdGet403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksEndpointsIdGet404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'endpoint_not_found'
    readonly message: 'Webhook endpoint not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdGet408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdGet429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdGet500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDeletePath = {
  readonly id: string
  readonly ref: string
}

export type V2ProjectsRefWebhooksEndpointsIdDelete200ApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDelete401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDelete403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksEndpointsIdDelete404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'endpoint_not_found'
    readonly message: 'Webhook endpoint not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDelete408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDelete429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDelete500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdPatchPath = {
  readonly id: string
  readonly ref: string
}

export type V2ProjectsRefWebhooksEndpointsIdPatchRequestApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly attributes: {
      readonly url?: string
      readonly enabled?: boolean
      readonly description?: string | null
      readonly event_types?: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly signing_secret?: string
    }
  }
}

export type V2ProjectsRefWebhooksEndpointsIdPatch200ApplicationJson = {
  readonly data: {
    readonly type: 'endpoint'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly url: string
      readonly enabled: boolean
      readonly description: string | null
      readonly event_types: globalThis.ReadonlyArray<{
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
          | '*'
      }>
      readonly custom_headers?: { readonly [x: string]: string }
      readonly created_by: string
      readonly created_at: string
    }
  }
}

export type V2ProjectsRefWebhooksEndpointsIdPatch401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdPatch403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksEndpointsIdPatch404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'endpoint_not_found'
    readonly message: 'Webhook endpoint not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdPatch408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdPatch429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdPatch500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDeliveriesGetQuery = {
  readonly filter?: {
    readonly status?: string
    readonly response_code?: string
    readonly attempt_timestamp?: string
    readonly 'event.type'?: string
  }
  readonly page?: { readonly before?: string; readonly after?: string; readonly size?: string }
}

export type V2ProjectsRefWebhooksEndpointsIdDeliveriesGetPath = {
  readonly id: string
  readonly ref: string
}

export type V2ProjectsRefWebhooksEndpointsIdDeliveriesGet200ApplicationJson = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'delivery'
    readonly id: string
    readonly attributes: {
      readonly id: string
      readonly event_id: string
      readonly status: 'pending' | 'success' | 'failure' | 'skipped'
      readonly response_code: number
      readonly response_headers: { readonly [x: string]: string }
      readonly response_body: { readonly [x: string]: string } | string | null
      readonly error_code: string | null
      readonly error_message: string | null
      readonly attempt_timestamp: string
      readonly event: {
        readonly type:
          | 'v1.project.paused'
          | 'v1.project.created'
          | 'v1.project.restored'
          | 'v1.project.transferred'
          | 'v1.project.removed'
          | 'v1.project.restarted'
          | 'v1.project.status.changed'
          | 'v1.project.backup.started'
          | 'v1.project.branch.created'
          | 'v1.project.branch.updated'
          | 'v1.project.branch.removed'
          | 'v1.project.secrets.leaked'
          | 'v1.organization.member.invitation.created'
          | 'v1.organization.member.invitation.canceled'
          | 'v1.organization.member.added'
          | 'v1.organization.member.removed'
          | 'v1.organization.member.role.assigned'
          | 'v1.organization.member.role.removed'
          | 'v1.organization.member.role.updated'
          | 'v1.organization.billing.plan.upgraded'
          | 'v1.organization.billing.plan.downgraded'
          | 'v1.organization.secrets.leaked'
        readonly payload: {
          readonly organization_slug: string
          readonly project_ref: string | null
        }
        readonly timestamp: string
      }
    }
  }>
  readonly links: {
    readonly first?: string | null
    readonly prev: string | null
    readonly next: string | null
    readonly last?: string | null
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDeliveriesGet401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDeliveriesGet403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksEndpointsIdDeliveriesGet404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'endpoint_not_found'
    readonly message: 'Webhook endpoint not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDeliveriesGet408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDeliveriesGet429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdDeliveriesGet500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdTestPostPath = {
  readonly id: string
  readonly ref: string
}

export type V2ProjectsRefWebhooksEndpointsIdTestPostRequestApplicationJson = {
  readonly data?: {
    readonly type: 'event'
    readonly attributes: {
      readonly type:
        | 'v1.project.paused'
        | 'v1.project.created'
        | 'v1.project.restored'
        | 'v1.project.transferred'
        | 'v1.project.removed'
        | 'v1.project.restarted'
        | 'v1.project.status.changed'
        | 'v1.project.backup.started'
        | 'v1.project.branch.created'
        | 'v1.project.branch.updated'
        | 'v1.project.branch.removed'
        | 'v1.project.secrets.leaked'
        | 'v1.organization.member.invitation.created'
        | 'v1.organization.member.invitation.canceled'
        | 'v1.organization.member.added'
        | 'v1.organization.member.removed'
        | 'v1.organization.member.role.assigned'
        | 'v1.organization.member.role.removed'
        | 'v1.organization.member.role.updated'
        | 'v1.organization.billing.plan.upgraded'
        | 'v1.organization.billing.plan.downgraded'
        | 'v1.organization.secrets.leaked'
    }
  }
}

export type V2ProjectsRefWebhooksEndpointsIdTestPost201ApplicationJson = {
  readonly data: { readonly type: 'ingress'; readonly id: string }
}

export type V2ProjectsRefWebhooksEndpointsIdTestPost400ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'endpoint_disabled'
        readonly message: 'Webhook endpoint is disabled'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'endpoint_event_type_not_subscribed'
        readonly message: 'Webhook endpoint is not subscribed to this event type'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksEndpointsIdTestPost401ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'unauthorized'
    readonly message: 'Unauthorized'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdTestPost403ApplicationJson = {
  readonly error:
    | {
        readonly id?: string
        readonly code: 'forbidden'
        readonly message: 'Forbidden'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
    | {
        readonly id?: string
        readonly code: 'webhooks_access_disabled'
        readonly message: 'Webhooks access is disabled for this organization or project'
        readonly description?: string
        readonly links?: {
          readonly [x: string]: {
            readonly href: string
            readonly rel?: string
            readonly title?: string
            readonly type?: string
            readonly describedby?: string
            readonly meta?: { readonly [x: string]: unknown }
          }
        }
        readonly meta?: { readonly [x: string]: unknown }
        readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
      }
}

export type V2ProjectsRefWebhooksEndpointsIdTestPost404ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'endpoint_not_found'
    readonly message: 'Webhook endpoint not found'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdTestPost408ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'request_timeout'
    readonly message: 'Request timed out'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdTestPost429ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'rate_limit_exceeded'
    readonly message: 'Rate limit exceeded'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export type V2ProjectsRefWebhooksEndpointsIdTestPost500ApplicationJson = {
  readonly error: {
    readonly id?: string
    readonly code: 'internal_server_error'
    readonly message: 'Internal Server Error'
    readonly description?: string
    readonly links?: {
      readonly [x: string]: {
        readonly href: string
        readonly rel?: string
        readonly title?: string
        readonly type?: string
        readonly describedby?: string
        readonly meta?: { readonly [x: string]: unknown }
      }
    }
    readonly meta?: { readonly [x: string]: unknown }
    readonly issues?: globalThis.ReadonlyArray<APIErrorObject>
  }
}

export interface paths {
  '/v2/organizations/{slug}/billing/subscription': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-organization-billing-subscription']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/integrations/github/connections': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-organization-github-connections']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/maintenance/windows': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-organization-maintenance-windows']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/members': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-organization-members']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/members/invitations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-organization-invitations']
    put?: never
    post: operations['v2-create-organization-invitations']
    delete: operations['v2-delete-organization-invitations']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/members/{user_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['v2-remove-organization-members']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/members/{user_id}/roles': {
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
    patch: operations['v2-assign-organization-member-role']
    trace?: never
  }
  '/v2/organizations/{slug}/projects': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-organization-projects']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/roles': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-organization-roles']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/usage/meters/{meter}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-organization-usage-meter']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/usage/meters/{meter}/top-projects': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-organization-usage-meter-top-projects']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/webhooks/deliveries/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-organizations-slug-webhooks-deliveries-id-get']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/webhooks/deliveries/{id}/retry': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-organizations-slug-webhooks-deliveries-id-retry-post']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/webhooks/endpoints': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-organizations-slug-webhooks-endpoints-get']
    put?: never
    post: operations['v2-organizations-slug-webhooks-endpoints-post']
    delete: operations['v2-organizations-slug-webhooks-endpoints-delete']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/webhooks/endpoints/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-organizations-slug-webhooks-endpoints-id-get']
    put?: never
    post?: never
    delete: operations['v2-organizations-slug-webhooks-endpoints-id-delete']
    options?: never
    head?: never
    patch: operations['v2-organizations-slug-webhooks-endpoints-id-patch']
    trace?: never
  }
  '/v2/organizations/{slug}/webhooks/endpoints/{id}/deliveries': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-organizations-slug-webhooks-endpoints-id-deliveries-get']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/organizations/{slug}/webhooks/endpoints/{id}/test': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-organizations-slug-webhooks-endpoints-id-test-post']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/advisors/run': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-run-project-advisors']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/analytics/log-drains': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-log-drains']
    put?: never
    post: operations['v2-create-log-drain']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/analytics/log-drains/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['v2-update-log-drain']
    post?: never
    delete: operations['v2-delete-log-drain']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/analytics/traces/{trace_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-trace']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/backups/download': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-download-project-backup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/backups/downloadable-backups': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-project-get-downloadable-backups']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/branches': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-create-a-branch']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/compute': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-all-compute-instances']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/compute/{name}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-a-compute-instance']
    put?: never
    post?: never
    delete: operations['v2-delete-a-compute-instance']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/compute/{name}/deploy': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-deploy-a-compute-instance']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/compute/{name}/uploads': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-create-compute-instance-upload']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/config': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-project-config']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/database/clone/cloneable-backups': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-projects-database-cloneable-backups']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/database/clone/status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-projects-database-clone-status']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/environments/{environment}/deploy': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-deploy-environment']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/environments/{environment}/secrets': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-environment-secrets']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/environments/{environment}/secrets/{name}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['v2-set-environment-secret']
    post?: never
    delete: operations['v2-delete-environment-secret']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/environments/{environment}/variables': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-environment-variables']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/environments/{environment}/variables/{name}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put: operations['v2-set-environment-variable']
    post?: never
    delete: operations['v2-delete-environment-variable']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/functions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['v2-delete-project-function']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/notebooks': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-notebooks']
    put?: never
    post: operations['v2-create-notebook']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/notebooks/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-notebook']
    put?: never
    post?: never
    delete: operations['v2-delete-notebook']
    options?: never
    head?: never
    patch: operations['v2-update-notebook']
    trace?: never
  }
  '/v2/projects/{ref}/private-link/associations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-private-link-associations']
    put?: never
    post: operations['v2-create-private-link-association']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/private-link/associations/aws-account/{aws_account_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['v2-delete-private-link-association']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/private-link/associations/aws-account/{aws_account_id}/database/{database_identifier}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['v2-delete-private-link-association-for-database']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/transfers': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-transfer-a-project']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/transfers/previews': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-preview-a-project-transfer']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete: operations['v2-disable-warehouse']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/capacity': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-warehouse-capacity']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/connection': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-warehouse-connection']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/enable': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-enable-warehouse']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/ingestion-stats': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-warehouse-ingestion-stats']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/query-stats': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-warehouse-query-stats']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/replication/add': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-add-warehouse-replication']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/replication/remove': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-remove-warehouse-replication']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/replication/restart': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-restart-warehouse-replication']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/replication/resync': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-resync-warehouse-replication']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/setups': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-create-warehouse-setup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/setups/current': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-warehouse-setup']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-warehouse-status']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/storage-stats': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-warehouse-storage-stats']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/tables': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-list-warehouse-tables']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/tables/{table_id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-warehouse-table']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/tables/{table_id}/layout': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-warehouse-table-layout']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch: operations['v2-update-warehouse-table-layout']
    trace?: never
  }
  '/v2/projects/{ref}/warehouse/teardowns/current': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-warehouse-teardown']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/webhooks/deliveries/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-projects-ref-webhooks-deliveries-id-get']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/webhooks/deliveries/{id}/retry': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-projects-ref-webhooks-deliveries-id-retry-post']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/webhooks/endpoints': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-projects-ref-webhooks-endpoints-get']
    put?: never
    post: operations['v2-projects-ref-webhooks-endpoints-post']
    delete: operations['v2-projects-ref-webhooks-endpoints-delete']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/webhooks/endpoints/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-projects-ref-webhooks-endpoints-id-get']
    put?: never
    post?: never
    delete: operations['v2-projects-ref-webhooks-endpoints-id-delete']
    options?: never
    head?: never
    patch: operations['v2-projects-ref-webhooks-endpoints-id-patch']
    trace?: never
  }
  '/v2/projects/{ref}/webhooks/endpoints/{id}/deliveries': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-projects-ref-webhooks-endpoints-id-deliveries-get']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/projects/{ref}/webhooks/endpoints/{id}/test': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post: operations['v2-projects-ref-webhooks-endpoints-id-test-post']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/v2/public/usage-meter-catalog': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get: operations['v2-get-usage-meter-catalog']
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
    APIErrorObject: APIErrorObject
    CloneStatusResponse_Output: CloneStatusResponse_Output
    CloneableBackupsResponse_Output: CloneableBackupsResponse_Output
    CreateLogDrainRequestOpenApi: CreateLogDrainRequestOpenApi
    DownloadBackupBody: DownloadBackupBody
    DownloadBackupResponse_Output: DownloadBackupResponse_Output
    DownloadableBackupsResponse_Output: DownloadableBackupsResponse_Output
    ErrorResponseBody: ErrorResponseBody
    ListLogDrainsResponse_Output: ListLogDrainsResponse_Output
    ListSpansResponse_Output: ListSpansResponse_Output
    LogDrainResponse_Output: LogDrainResponse_Output
    OrganizationMemberRoleResponse_Output: OrganizationMemberRoleResponse_Output
    UpdateLogDrainRequestOpenApi: UpdateLogDrainRequestOpenApi
    UsageMeterCatalogResponse_Output: UsageMeterCatalogResponse_Output
    V2AssignOrganizationMemberRoleRequest: V2AssignOrganizationMemberRoleRequest
    V2BranchResponse_Output: V2BranchResponse_Output
    V2ComputeInstanceResponse_Output: V2ComputeInstanceResponse_Output
    V2ComputeInstanceUploadResponse_Output: V2ComputeInstanceUploadResponse_Output
    V2CreateBranchRequest: V2CreateBranchRequest
    V2CreateInvitationsRequest: V2CreateInvitationsRequest
    V2CreateInvitationsResponse_Output: V2CreateInvitationsResponse_Output
    V2CreateNotebookRequest: V2CreateNotebookRequest
    V2CreatePrivateLinkAssociationRequest: V2CreatePrivateLinkAssociationRequest
    V2DeleteInvitationsRequest: V2DeleteInvitationsRequest
    V2DeleteInvitationsResponse_Output: V2DeleteInvitationsResponse_Output
    V2DeployComputeInstanceRequest: V2DeployComputeInstanceRequest
    V2DeployEnvironmentResponse_Output: V2DeployEnvironmentResponse_Output
    V2EnvironmentSecretResponse_Output: V2EnvironmentSecretResponse_Output
    V2EnvironmentVariableResponse_Output: V2EnvironmentVariableResponse_Output
    V2GetBillingSubscriptionResponse_Output: V2GetBillingSubscriptionResponse_Output
    V2GetOrganizationUsageMeterResponse_Output: V2GetOrganizationUsageMeterResponse_Output
    V2ListComputeInstancesResponse_Output: V2ListComputeInstancesResponse_Output
    V2ListEnvironmentSecretsResponse_Output: V2ListEnvironmentSecretsResponse_Output
    V2ListEnvironmentVariablesResponse_Output: V2ListEnvironmentVariablesResponse_Output
    V2ListGitHubConnectionsResponse_Output: V2ListGitHubConnectionsResponse_Output
    V2ListInvitationsResponse_Output: V2ListInvitationsResponse_Output
    V2ListMaintenanceWindowsResponse_Output: V2ListMaintenanceWindowsResponse_Output
    V2ListMembersResponse_Output: V2ListMembersResponse_Output
    V2ListNotebooksResponse_Output: V2ListNotebooksResponse_Output
    V2ListOrganizationUsageMeterTopProjectsResponse_Output: V2ListOrganizationUsageMeterTopProjectsResponse_Output
    V2ListPrivateLinkAssociationsResponse_Output: V2ListPrivateLinkAssociationsResponse_Output
    V2ListProjectsResponse_Output: V2ListProjectsResponse_Output
    V2ListRolesResponse_Output: V2ListRolesResponse_Output
    V2NotebookResponse_Output: V2NotebookResponse_Output
    V2PreviewProjectTransferResponse_Output: V2PreviewProjectTransferResponse_Output
    V2PrivateLinkAssociationResponse_Output: V2PrivateLinkAssociationResponse_Output
    V2ProjectAdvisorsResponse_Output: V2ProjectAdvisorsResponse_Output
    V2ProjectConfigResponse_Output: V2ProjectConfigResponse_Output
    V2RunProjectAdvisorsBody: V2RunProjectAdvisorsBody
    V2SetEnvironmentSecretRequest: V2SetEnvironmentSecretRequest
    V2SetEnvironmentVariableRequest: V2SetEnvironmentVariableRequest
    V2TransferProjectBody: V2TransferProjectBody
    V2UpdateNotebookRequest: V2UpdateNotebookRequest
    V2WarehouseCapacityResponse_Output: V2WarehouseCapacityResponse_Output
    V2WarehouseConnectionResponse_Output: V2WarehouseConnectionResponse_Output
    V2WarehouseContextResponse_Output: V2WarehouseContextResponse_Output
    V2WarehouseEnableAcceptedResponse_Output: V2WarehouseEnableAcceptedResponse_Output
    V2WarehouseEnableRequest: V2WarehouseEnableRequest
    V2WarehouseIngestionStatsResponse_Output: V2WarehouseIngestionStatsResponse_Output
    V2WarehouseQueryStatsResponse_Output: V2WarehouseQueryStatsResponse_Output
    V2WarehouseReplicationRequest: V2WarehouseReplicationRequest
    V2WarehouseReplicationResponse_Output: V2WarehouseReplicationResponse_Output
    V2WarehouseRestartResponse_Output: V2WarehouseRestartResponse_Output
    V2WarehouseResyncRequest: V2WarehouseResyncRequest
    V2WarehouseResyncResponse_Output: V2WarehouseResyncResponse_Output
    V2WarehouseSetupAcceptedResponse_Output: V2WarehouseSetupAcceptedResponse_Output
    V2WarehouseSetupRequest: V2WarehouseSetupRequest
    V2WarehouseSetupStatusResponse_Output: V2WarehouseSetupStatusResponse_Output
    V2WarehouseStorageStatsResponse_Output: V2WarehouseStorageStatsResponse_Output
    V2WarehouseTableLayoutResponse_Output: V2WarehouseTableLayoutResponse_Output
    V2WarehouseTableLayoutUpdateRequest: V2WarehouseTableLayoutUpdateRequest
    V2WarehouseTableResponse_Output: V2WarehouseTableResponse_Output
    V2WarehouseTablesResponse_Output: V2WarehouseTablesResponse_Output
    V2WarehouseTeardownResponse_Output: V2WarehouseTeardownResponse_Output
  }
  responses: never
  parameters: never
  requestBodies: never
  headers: never
  pathItems: never
}

export type $defs = Record<string, never>

export interface operations {
  'v2-get-organization-billing-subscription': {
    parameters: {
      query?: never
      header?: never
      path: V2GetOrganizationBillingSubscriptionPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2GetBillingSubscriptionResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-organization-github-connections': {
    parameters: {
      query?: V2ListOrganizationGithubConnectionsQuery
      header?: never
      path: V2ListOrganizationGithubConnectionsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListGitHubConnectionsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-organization-maintenance-windows': {
    parameters: {
      query?: never
      header?: never
      path: V2ListOrganizationMaintenanceWindowsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListMaintenanceWindowsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-organization-members': {
    parameters: {
      query?: V2ListOrganizationMembersQuery
      header?: never
      path: V2ListOrganizationMembersPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListMembersResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-organization-invitations': {
    parameters: {
      query?: V2ListOrganizationInvitationsQuery
      header?: never
      path: V2ListOrganizationInvitationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListInvitationsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-create-organization-invitations': {
    parameters: {
      query?: never
      header?: never
      path: V2CreateOrganizationInvitationsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2CreateInvitationsRequest
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2CreateInvitationsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-delete-organization-invitations': {
    parameters: {
      query?: never
      header?: never
      path: V2DeleteOrganizationInvitationsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2DeleteInvitationsRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2DeleteInvitationsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-remove-organization-members': {
    parameters: {
      query?: never
      header?: never
      path: V2RemoveOrganizationMembersPath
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
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-assign-organization-member-role': {
    parameters: {
      query?: never
      header?: never
      path: V2AssignOrganizationMemberRolePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2AssignOrganizationMemberRoleRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': OrganizationMemberRoleResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-organization-projects': {
    parameters: {
      query?: V2ListOrganizationProjectsQuery
      header?: never
      path: V2ListOrganizationProjectsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListProjectsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-organization-roles': {
    parameters: {
      query?: never
      header?: never
      path: V2ListOrganizationRolesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListRolesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-organization-usage-meter': {
    parameters: {
      query: V2GetOrganizationUsageMeterQuery
      header?: never
      path: V2GetOrganizationUsageMeterPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2GetOrganizationUsageMeterResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-organization-usage-meter-top-projects': {
    parameters: {
      query: V2ListOrganizationUsageMeterTopProjectsQuery
      header?: never
      path: V2ListOrganizationUsageMeterTopProjectsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListOrganizationUsageMeterTopProjectsResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-organizations-slug-webhooks-deliveries-id-get': {
    parameters: {
      query?: never
      header?: never
      path: V2OrganizationsSlugWebhooksDeliveriesIdGetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet500ApplicationJson
        }
      }
    }
  }
  'v2-organizations-slug-webhooks-deliveries-id-retry-post': {
    parameters: {
      query?: never
      header?: never
      path: V2OrganizationsSlugWebhooksDeliveriesIdRetryPostPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost201ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost500ApplicationJson
        }
      }
    }
  }
  'v2-organizations-slug-webhooks-endpoints-get': {
    parameters: {
      query?: V2OrganizationsSlugWebhooksEndpointsGetQuery
      header?: never
      path: V2OrganizationsSlugWebhooksEndpointsGetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsGet200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsGet401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsGet403ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsGet408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsGet429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsGet500ApplicationJson
        }
      }
    }
  }
  'v2-organizations-slug-webhooks-endpoints-post': {
    parameters: {
      query?: never
      header?: never
      path: V2OrganizationsSlugWebhooksEndpointsPostPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2OrganizationsSlugWebhooksEndpointsPostRequestApplicationJson
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsPost201ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsPost401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsPost403ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsPost408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsPost429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsPost500ApplicationJson
        }
      }
    }
  }
  'v2-organizations-slug-webhooks-endpoints-delete': {
    parameters: {
      query?: never
      header?: never
      path: V2OrganizationsSlugWebhooksEndpointsDeletePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsDelete200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsDelete401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsDelete403ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsDelete408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsDelete429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsDelete500ApplicationJson
        }
      }
    }
  }
  'v2-organizations-slug-webhooks-endpoints-id-get': {
    parameters: {
      query?: never
      header?: never
      path: V2OrganizationsSlugWebhooksEndpointsIdGetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet500ApplicationJson
        }
      }
    }
  }
  'v2-organizations-slug-webhooks-endpoints-id-delete': {
    parameters: {
      query?: never
      header?: never
      path: V2OrganizationsSlugWebhooksEndpointsIdDeletePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete500ApplicationJson
        }
      }
    }
  }
  'v2-organizations-slug-webhooks-endpoints-id-patch': {
    parameters: {
      query?: never
      header?: never
      path: V2OrganizationsSlugWebhooksEndpointsIdPatchPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatchRequestApplicationJson
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch500ApplicationJson
        }
      }
    }
  }
  'v2-organizations-slug-webhooks-endpoints-id-deliveries-get': {
    parameters: {
      query?: V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGetQuery
      header?: never
      path: V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet500ApplicationJson
        }
      }
    }
  }
  'v2-organizations-slug-webhooks-endpoints-id-test-post': {
    parameters: {
      query?: never
      header?: never
      path: V2OrganizationsSlugWebhooksEndpointsIdTestPostPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPostRequestApplicationJson
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost201ApplicationJson
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost400ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost500ApplicationJson
        }
      }
    }
  }
  'v2-run-project-advisors': {
    parameters: {
      query?: never
      header?: never
      path: V2RunProjectAdvisorsPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2RunProjectAdvisorsBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectAdvisorsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-log-drains': {
    parameters: {
      query?: never
      header?: never
      path: V2ListLogDrainsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListLogDrainsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-create-log-drain': {
    parameters: {
      query?: never
      header?: never
      path: V2CreateLogDrainPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': CreateLogDrainRequestOpenApi
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LogDrainResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-update-log-drain': {
    parameters: {
      query?: never
      header?: never
      path: V2UpdateLogDrainPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': UpdateLogDrainRequestOpenApi
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': LogDrainResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-delete-log-drain': {
    parameters: {
      query?: never
      header?: never
      path: V2DeleteLogDrainPath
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
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-trace': {
    parameters: {
      query?: never
      header?: never
      path: V2GetTracePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ListSpansResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-download-project-backup': {
    parameters: {
      query?: never
      header?: never
      path: V2DownloadProjectBackupPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': DownloadBackupBody
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DownloadBackupResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-project-get-downloadable-backups': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectGetDownloadableBackupsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': DownloadableBackupsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-create-a-branch': {
    parameters: {
      query?: never
      header?: never
      path: V2CreateABranchPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2CreateBranchRequest
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2BranchResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-all-compute-instances': {
    parameters: {
      query?: never
      header?: never
      path: V2ListAllComputeInstancesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListComputeInstancesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-a-compute-instance': {
    parameters: {
      query?: never
      header?: never
      path: V2GetAComputeInstancePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ComputeInstanceResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-delete-a-compute-instance': {
    parameters: {
      query?: never
      header?: never
      path: V2DeleteAComputeInstancePath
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
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-deploy-a-compute-instance': {
    parameters: {
      query?: never
      header?: never
      path: V2DeployAComputeInstancePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2DeployComputeInstanceRequest
      }
    }
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ComputeInstanceResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-create-compute-instance-upload': {
    parameters: {
      query?: never
      header?: never
      path: V2CreateComputeInstanceUploadPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ComputeInstanceUploadResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-project-config': {
    parameters: {
      query?: never
      header?: never
      path: V2GetProjectConfigPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectConfigResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-projects-database-cloneable-backups': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectsDatabaseCloneableBackupsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CloneableBackupsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-projects-database-clone-status': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectsDatabaseCloneStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': CloneStatusResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-deploy-environment': {
    parameters: {
      query?: never
      header?: never
      path: V2DeployEnvironmentPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2DeployEnvironmentResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-environment-secrets': {
    parameters: {
      query?: never
      header?: never
      path: V2ListEnvironmentSecretsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListEnvironmentSecretsResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-set-environment-secret': {
    parameters: {
      query?: never
      header?: never
      path: V2SetEnvironmentSecretPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2SetEnvironmentSecretRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2EnvironmentSecretResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-delete-environment-secret': {
    parameters: {
      query?: never
      header?: never
      path: V2DeleteEnvironmentSecretPath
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
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-environment-variables': {
    parameters: {
      query?: never
      header?: never
      path: V2ListEnvironmentVariablesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListEnvironmentVariablesResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-set-environment-variable': {
    parameters: {
      query?: never
      header?: never
      path: V2SetEnvironmentVariablePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2SetEnvironmentVariableRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2EnvironmentVariableResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-delete-environment-variable': {
    parameters: {
      query?: never
      header?: never
      path: V2DeleteEnvironmentVariablePath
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
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-delete-project-function': {
    parameters: {
      query?: never
      header?: never
      path: V2DeleteProjectFunctionPath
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
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-notebooks': {
    parameters: {
      query?: V2ListNotebooksQuery
      header?: never
      path: V2ListNotebooksPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListNotebooksResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-create-notebook': {
    parameters: {
      query?: never
      header?: never
      path: V2CreateNotebookPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2CreateNotebookRequest
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2NotebookResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-notebook': {
    parameters: {
      query?: never
      header?: never
      path: V2GetNotebookPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2NotebookResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-delete-notebook': {
    parameters: {
      query?: never
      header?: never
      path: V2DeleteNotebookPath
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
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-update-notebook': {
    parameters: {
      query?: never
      header?: never
      path: V2UpdateNotebookPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2UpdateNotebookRequest
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2NotebookResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-private-link-associations': {
    parameters: {
      query?: never
      header?: never
      path: V2ListPrivateLinkAssociationsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ListPrivateLinkAssociationsResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-create-private-link-association': {
    parameters: {
      query?: never
      header?: never
      path: V2CreatePrivateLinkAssociationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2CreatePrivateLinkAssociationRequest
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2PrivateLinkAssociationResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-delete-private-link-association': {
    parameters: {
      query?: never
      header?: never
      path: V2DeletePrivateLinkAssociationPath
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
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-delete-private-link-association-for-database': {
    parameters: {
      query?: never
      header?: never
      path: V2DeletePrivateLinkAssociationForDatabasePath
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
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-transfer-a-project': {
    parameters: {
      query?: never
      header?: never
      path: V2TransferAProjectPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2TransferProjectBody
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
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-preview-a-project-transfer': {
    parameters: {
      query?: never
      header?: never
      path: V2PreviewAProjectTransferPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2TransferProjectBody
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2PreviewProjectTransferResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-disable-warehouse': {
    parameters: {
      query?: V2DisableWarehouseQuery
      header?: never
      path: V2DisableWarehousePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseTeardownResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-warehouse-capacity': {
    parameters: {
      query?: V2GetWarehouseCapacityQuery
      header?: never
      path: V2GetWarehouseCapacityPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseCapacityResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-warehouse-connection': {
    parameters: {
      query?: never
      header?: never
      path: V2GetWarehouseConnectionPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseConnectionResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-enable-warehouse': {
    parameters: {
      query?: never
      header?: never
      path: V2EnableWarehousePath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2WarehouseEnableRequest
      }
    }
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseEnableAcceptedResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-warehouse-ingestion-stats': {
    parameters: {
      query?: V2GetWarehouseIngestionStatsQuery
      header?: never
      path: V2GetWarehouseIngestionStatsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseIngestionStatsResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-warehouse-query-stats': {
    parameters: {
      query?: V2GetWarehouseQueryStatsQuery
      header?: never
      path: V2GetWarehouseQueryStatsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseQueryStatsResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-add-warehouse-replication': {
    parameters: {
      query?: never
      header?: never
      path: V2AddWarehouseReplicationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2WarehouseReplicationRequest
      }
    }
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseReplicationResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-remove-warehouse-replication': {
    parameters: {
      query?: never
      header?: never
      path: V2RemoveWarehouseReplicationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2WarehouseReplicationRequest
      }
    }
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseReplicationResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-restart-warehouse-replication': {
    parameters: {
      query?: never
      header?: never
      path: V2RestartWarehouseReplicationPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseRestartResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-resync-warehouse-replication': {
    parameters: {
      query?: never
      header?: never
      path: V2ResyncWarehouseReplicationPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2WarehouseResyncRequest
      }
    }
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseResyncResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-create-warehouse-setup': {
    parameters: {
      query?: never
      header?: never
      path: V2CreateWarehouseSetupPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2WarehouseSetupRequest
      }
    }
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseSetupAcceptedResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-warehouse-setup': {
    parameters: {
      query?: V2GetWarehouseSetupQuery
      header?: never
      path: V2GetWarehouseSetupPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseSetupStatusResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-warehouse-status': {
    parameters: {
      query?: never
      header?: never
      path: V2GetWarehouseStatusPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseContextResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-warehouse-storage-stats': {
    parameters: {
      query?: V2GetWarehouseStorageStatsQuery
      header?: never
      path: V2GetWarehouseStorageStatsPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseStorageStatsResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-list-warehouse-tables': {
    parameters: {
      query?: never
      header?: never
      path: V2ListWarehouseTablesPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseTablesResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-warehouse-table': {
    parameters: {
      query?: never
      header?: never
      path: V2GetWarehouseTablePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseTableResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-warehouse-table-layout': {
    parameters: {
      query?: never
      header?: never
      path: V2GetWarehouseTableLayoutPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseTableLayoutResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-update-warehouse-table-layout': {
    parameters: {
      query?: never
      header?: never
      path: V2UpdateWarehouseTableLayoutPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2WarehouseTableLayoutUpdateRequest
      }
    }
    responses: {
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseTableLayoutResponse_Output
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      402: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-get-warehouse-teardown': {
    parameters: {
      query?: V2GetWarehouseTeardownQuery
      header?: never
      path: V2GetWarehouseTeardownPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2WarehouseTeardownResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      409: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      503: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
  'v2-projects-ref-webhooks-deliveries-id-get': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectsRefWebhooksDeliveriesIdGetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdGet200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdGet401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdGet403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdGet404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdGet408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdGet429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdGet500ApplicationJson
        }
      }
    }
  }
  'v2-projects-ref-webhooks-deliveries-id-retry-post': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectsRefWebhooksDeliveriesIdRetryPostPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost201ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost500ApplicationJson
        }
      }
    }
  }
  'v2-projects-ref-webhooks-endpoints-get': {
    parameters: {
      query?: V2ProjectsRefWebhooksEndpointsGetQuery
      header?: never
      path: V2ProjectsRefWebhooksEndpointsGetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsGet200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsGet401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsGet403ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsGet408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsGet429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsGet500ApplicationJson
        }
      }
    }
  }
  'v2-projects-ref-webhooks-endpoints-post': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectsRefWebhooksEndpointsPostPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2ProjectsRefWebhooksEndpointsPostRequestApplicationJson
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsPost201ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsPost401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsPost403ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsPost408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsPost429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsPost500ApplicationJson
        }
      }
    }
  }
  'v2-projects-ref-webhooks-endpoints-delete': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectsRefWebhooksEndpointsDeletePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsDelete200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsDelete401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsDelete403ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsDelete408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsDelete429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsDelete500ApplicationJson
        }
      }
    }
  }
  'v2-projects-ref-webhooks-endpoints-id-get': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectsRefWebhooksEndpointsIdGetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdGet200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdGet401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdGet403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdGet404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdGet408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdGet429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdGet500ApplicationJson
        }
      }
    }
  }
  'v2-projects-ref-webhooks-endpoints-id-delete': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectsRefWebhooksEndpointsIdDeletePath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDelete200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDelete401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDelete403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDelete404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDelete408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDelete429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDelete500ApplicationJson
        }
      }
    }
  }
  'v2-projects-ref-webhooks-endpoints-id-patch': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectsRefWebhooksEndpointsIdPatchPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2ProjectsRefWebhooksEndpointsIdPatchRequestApplicationJson
      }
    }
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdPatch200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdPatch401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdPatch403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdPatch404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdPatch408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdPatch429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdPatch500ApplicationJson
        }
      }
    }
  }
  'v2-projects-ref-webhooks-endpoints-id-deliveries-get': {
    parameters: {
      query?: V2ProjectsRefWebhooksEndpointsIdDeliveriesGetQuery
      header?: never
      path: V2ProjectsRefWebhooksEndpointsIdDeliveriesGetPath
      cookie?: never
    }
    requestBody?: never
    responses: {
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet200ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet500ApplicationJson
        }
      }
    }
  }
  'v2-projects-ref-webhooks-endpoints-id-test-post': {
    parameters: {
      query?: never
      header?: never
      path: V2ProjectsRefWebhooksEndpointsIdTestPostPath
      cookie?: never
    }
    requestBody: {
      content: {
        'application/json': V2ProjectsRefWebhooksEndpointsIdTestPostRequestApplicationJson
      }
    }
    responses: {
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost201ApplicationJson
        }
      }
      400: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost400ApplicationJson
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost401ApplicationJson
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost403ApplicationJson
        }
      }
      404: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost404ApplicationJson
        }
      }
      408: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost408ApplicationJson
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost429ApplicationJson
        }
      }
      500: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost500ApplicationJson
        }
      }
    }
  }
  'v2-get-usage-meter-catalog': {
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
          'application/json': UsageMeterCatalogResponse_Output
        }
      }
      401: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      403: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
      429: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': ErrorResponseBody
        }
      }
    }
  }
}
