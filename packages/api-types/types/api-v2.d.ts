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
      readonly region: string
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

export type V2ListOrganizationInvoicesResponse_Output = {
  readonly data: globalThis.ReadonlyArray<{
    readonly type: 'invoice'
    readonly id: string
    readonly attributes: {
      readonly invoice_number: string
      readonly status: 'open' | 'issued' | 'paid' | 'uncollectible' | 'void'
      readonly invoice_date: string
      readonly due_date: string | null
      readonly subtotal: string
      readonly total: string
      readonly amount_due: string
      readonly prepaid_credits_applied: string
      readonly amount_refunded: string
      readonly credit_notes_applied: string
      readonly payment_attempted: boolean
      readonly payment_is_processing: boolean
      readonly payment_details: {
        readonly type: 'card'
        readonly card: {
          readonly brand: string
          readonly exp_month: number
          readonly exp_year: number
          readonly last4: string
          readonly funding: string
          readonly fingerprint: string | null
          readonly country: string | null
        }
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

export type V2ListOrganizationInvoicesQuery = {
  readonly end_at?: string
  readonly page?: { readonly offset?: string; readonly limit?: string }
  readonly start_at?: string
}

export type V2ListOrganizationInvoicesPath = { readonly slug: string }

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
  readonly '/v2/organizations/{slug}/billing/invoices': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-organization-invoices']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/billing/subscription': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-organization-billing-subscription']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/integrations/github/connections': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-organization-github-connections']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/maintenance/windows': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-organization-maintenance-windows']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/members': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-organization-members']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/members/invitations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-organization-invitations']
    readonly put?: never
    readonly post: operations['v2-create-organization-invitations']
    readonly delete: operations['v2-delete-organization-invitations']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/members/{user_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v2-remove-organization-members']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/members/{user_id}/roles': {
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
    readonly patch: operations['v2-assign-organization-member-role']
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/projects': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-organization-projects']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/roles': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-organization-roles']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/usage/meters/{meter}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-organization-usage-meter']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/usage/meters/{meter}/top-projects': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-organization-usage-meter-top-projects']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/webhooks/deliveries/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-organizations-slug-webhooks-deliveries-id-get']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/webhooks/deliveries/{id}/retry': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-organizations-slug-webhooks-deliveries-id-retry-post']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/webhooks/endpoints': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-organizations-slug-webhooks-endpoints-get']
    readonly put?: never
    readonly post: operations['v2-organizations-slug-webhooks-endpoints-post']
    readonly delete: operations['v2-organizations-slug-webhooks-endpoints-delete']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/webhooks/endpoints/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-organizations-slug-webhooks-endpoints-id-get']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v2-organizations-slug-webhooks-endpoints-id-delete']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v2-organizations-slug-webhooks-endpoints-id-patch']
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/webhooks/endpoints/{id}/deliveries': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-organizations-slug-webhooks-endpoints-id-deliveries-get']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/organizations/{slug}/webhooks/endpoints/{id}/test': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-organizations-slug-webhooks-endpoints-id-test-post']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/advisors/run': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-run-project-advisors']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/analytics/log-drains': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-log-drains']
    readonly put?: never
    readonly post: operations['v2-create-log-drain']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/analytics/log-drains/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['v2-update-log-drain']
    readonly post?: never
    readonly delete: operations['v2-delete-log-drain']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/analytics/traces/{trace_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-trace']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/backups/download': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-download-project-backup']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/backups/downloadable-backups': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-project-get-downloadable-backups']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/branches': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-create-a-branch']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/compute': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-all-compute-instances']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/compute/{name}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-a-compute-instance']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v2-delete-a-compute-instance']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/compute/{name}/deploy': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-deploy-a-compute-instance']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/compute/{name}/uploads': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-create-compute-instance-upload']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-project-config']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/database/clone/cloneable-backups': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-projects-database-cloneable-backups']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/database/clone/status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-projects-database-clone-status']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/environments/{environment}/deploy': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-deploy-environment']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/environments/{environment}/secrets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-environment-secrets']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/environments/{environment}/secrets/{name}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['v2-set-environment-secret']
    readonly post?: never
    readonly delete: operations['v2-delete-environment-secret']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/environments/{environment}/variables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-environment-variables']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/environments/{environment}/variables/{name}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put: operations['v2-set-environment-variable']
    readonly post?: never
    readonly delete: operations['v2-delete-environment-variable']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/functions': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v2-delete-project-function']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/notebooks': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-notebooks']
    readonly put?: never
    readonly post: operations['v2-create-notebook']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/notebooks/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-notebook']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v2-delete-notebook']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v2-update-notebook']
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/private-link/associations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-private-link-associations']
    readonly put?: never
    readonly post: operations['v2-create-private-link-association']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/private-link/associations/aws-account/{aws_account_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v2-delete-private-link-association']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/private-link/associations/aws-account/{aws_account_id}/database/{database_identifier}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v2-delete-private-link-association-for-database']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/transfers': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-transfer-a-project']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/transfers/previews': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-preview-a-project-transfer']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v2-disable-warehouse']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/capacity': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-warehouse-capacity']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/connection': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-warehouse-connection']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/enable': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-enable-warehouse']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/ingestion-stats': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-warehouse-ingestion-stats']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/query-stats': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-warehouse-query-stats']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/replication/add': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-add-warehouse-replication']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/replication/remove': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-remove-warehouse-replication']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/replication/restart': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-restart-warehouse-replication']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/replication/resync': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-resync-warehouse-replication']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/setups': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-create-warehouse-setup']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/setups/current': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-warehouse-setup']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-warehouse-status']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/storage-stats': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-warehouse-storage-stats']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/tables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-list-warehouse-tables']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/tables/{table_id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-warehouse-table']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/tables/{table_id}/layout': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-warehouse-table-layout']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v2-update-warehouse-table-layout']
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/warehouse/teardowns/current': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-warehouse-teardown']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/webhooks/deliveries/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-projects-ref-webhooks-deliveries-id-get']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/webhooks/deliveries/{id}/retry': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-projects-ref-webhooks-deliveries-id-retry-post']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/webhooks/endpoints': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-projects-ref-webhooks-endpoints-get']
    readonly put?: never
    readonly post: operations['v2-projects-ref-webhooks-endpoints-post']
    readonly delete: operations['v2-projects-ref-webhooks-endpoints-delete']
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/webhooks/endpoints/{id}': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-projects-ref-webhooks-endpoints-id-get']
    readonly put?: never
    readonly post?: never
    readonly delete: operations['v2-projects-ref-webhooks-endpoints-id-delete']
    readonly options?: never
    readonly head?: never
    readonly patch: operations['v2-projects-ref-webhooks-endpoints-id-patch']
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/webhooks/endpoints/{id}/deliveries': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-projects-ref-webhooks-endpoints-id-deliveries-get']
    readonly put?: never
    readonly post?: never
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/projects/{ref}/webhooks/endpoints/{id}/test': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get?: never
    readonly put?: never
    readonly post: operations['v2-projects-ref-webhooks-endpoints-id-test-post']
    readonly delete?: never
    readonly options?: never
    readonly head?: never
    readonly patch?: never
    readonly trace?: never
  }
  readonly '/v2/public/usage-meter-catalog': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path?: never
      readonly cookie?: never
    }
    readonly get: operations['v2-get-usage-meter-catalog']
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
    readonly APIErrorObject: APIErrorObject
    readonly CloneStatusResponse_Output: CloneStatusResponse_Output
    readonly CloneableBackupsResponse_Output: CloneableBackupsResponse_Output
    readonly CreateLogDrainRequestOpenApi: CreateLogDrainRequestOpenApi
    readonly DownloadBackupBody: DownloadBackupBody
    readonly DownloadBackupResponse_Output: DownloadBackupResponse_Output
    readonly DownloadableBackupsResponse_Output: DownloadableBackupsResponse_Output
    readonly ErrorResponseBody: ErrorResponseBody
    readonly ListLogDrainsResponse_Output: ListLogDrainsResponse_Output
    readonly ListSpansResponse_Output: ListSpansResponse_Output
    readonly LogDrainResponse_Output: LogDrainResponse_Output
    readonly OrganizationMemberRoleResponse_Output: OrganizationMemberRoleResponse_Output
    readonly UpdateLogDrainRequestOpenApi: UpdateLogDrainRequestOpenApi
    readonly UsageMeterCatalogResponse_Output: UsageMeterCatalogResponse_Output
    readonly V2AssignOrganizationMemberRoleRequest: V2AssignOrganizationMemberRoleRequest
    readonly V2BranchResponse_Output: V2BranchResponse_Output
    readonly V2ComputeInstanceResponse_Output: V2ComputeInstanceResponse_Output
    readonly V2ComputeInstanceUploadResponse_Output: V2ComputeInstanceUploadResponse_Output
    readonly V2CreateBranchRequest: V2CreateBranchRequest
    readonly V2CreateInvitationsRequest: V2CreateInvitationsRequest
    readonly V2CreateInvitationsResponse_Output: V2CreateInvitationsResponse_Output
    readonly V2CreateNotebookRequest: V2CreateNotebookRequest
    readonly V2CreatePrivateLinkAssociationRequest: V2CreatePrivateLinkAssociationRequest
    readonly V2DeleteInvitationsRequest: V2DeleteInvitationsRequest
    readonly V2DeleteInvitationsResponse_Output: V2DeleteInvitationsResponse_Output
    readonly V2DeployComputeInstanceRequest: V2DeployComputeInstanceRequest
    readonly V2DeployEnvironmentResponse_Output: V2DeployEnvironmentResponse_Output
    readonly V2EnvironmentSecretResponse_Output: V2EnvironmentSecretResponse_Output
    readonly V2EnvironmentVariableResponse_Output: V2EnvironmentVariableResponse_Output
    readonly V2GetBillingSubscriptionResponse_Output: V2GetBillingSubscriptionResponse_Output
    readonly V2GetOrganizationUsageMeterResponse_Output: V2GetOrganizationUsageMeterResponse_Output
    readonly V2ListComputeInstancesResponse_Output: V2ListComputeInstancesResponse_Output
    readonly V2ListEnvironmentSecretsResponse_Output: V2ListEnvironmentSecretsResponse_Output
    readonly V2ListEnvironmentVariablesResponse_Output: V2ListEnvironmentVariablesResponse_Output
    readonly V2ListGitHubConnectionsResponse_Output: V2ListGitHubConnectionsResponse_Output
    readonly V2ListInvitationsResponse_Output: V2ListInvitationsResponse_Output
    readonly V2ListMaintenanceWindowsResponse_Output: V2ListMaintenanceWindowsResponse_Output
    readonly V2ListMembersResponse_Output: V2ListMembersResponse_Output
    readonly V2ListNotebooksResponse_Output: V2ListNotebooksResponse_Output
    readonly V2ListOrganizationInvoicesResponse_Output: V2ListOrganizationInvoicesResponse_Output
    readonly V2ListOrganizationUsageMeterTopProjectsResponse_Output: V2ListOrganizationUsageMeterTopProjectsResponse_Output
    readonly V2ListPrivateLinkAssociationsResponse_Output: V2ListPrivateLinkAssociationsResponse_Output
    readonly V2ListProjectsResponse_Output: V2ListProjectsResponse_Output
    readonly V2ListRolesResponse_Output: V2ListRolesResponse_Output
    readonly V2NotebookResponse_Output: V2NotebookResponse_Output
    readonly V2PreviewProjectTransferResponse_Output: V2PreviewProjectTransferResponse_Output
    readonly V2PrivateLinkAssociationResponse_Output: V2PrivateLinkAssociationResponse_Output
    readonly V2ProjectAdvisorsResponse_Output: V2ProjectAdvisorsResponse_Output
    readonly V2ProjectConfigResponse_Output: V2ProjectConfigResponse_Output
    readonly V2RunProjectAdvisorsBody: V2RunProjectAdvisorsBody
    readonly V2SetEnvironmentSecretRequest: V2SetEnvironmentSecretRequest
    readonly V2SetEnvironmentVariableRequest: V2SetEnvironmentVariableRequest
    readonly V2TransferProjectBody: V2TransferProjectBody
    readonly V2UpdateNotebookRequest: V2UpdateNotebookRequest
    readonly V2WarehouseCapacityResponse_Output: V2WarehouseCapacityResponse_Output
    readonly V2WarehouseConnectionResponse_Output: V2WarehouseConnectionResponse_Output
    readonly V2WarehouseContextResponse_Output: V2WarehouseContextResponse_Output
    readonly V2WarehouseEnableAcceptedResponse_Output: V2WarehouseEnableAcceptedResponse_Output
    readonly V2WarehouseEnableRequest: V2WarehouseEnableRequest
    readonly V2WarehouseIngestionStatsResponse_Output: V2WarehouseIngestionStatsResponse_Output
    readonly V2WarehouseQueryStatsResponse_Output: V2WarehouseQueryStatsResponse_Output
    readonly V2WarehouseReplicationRequest: V2WarehouseReplicationRequest
    readonly V2WarehouseReplicationResponse_Output: V2WarehouseReplicationResponse_Output
    readonly V2WarehouseRestartResponse_Output: V2WarehouseRestartResponse_Output
    readonly V2WarehouseResyncRequest: V2WarehouseResyncRequest
    readonly V2WarehouseResyncResponse_Output: V2WarehouseResyncResponse_Output
    readonly V2WarehouseSetupAcceptedResponse_Output: V2WarehouseSetupAcceptedResponse_Output
    readonly V2WarehouseSetupRequest: V2WarehouseSetupRequest
    readonly V2WarehouseSetupStatusResponse_Output: V2WarehouseSetupStatusResponse_Output
    readonly V2WarehouseStorageStatsResponse_Output: V2WarehouseStorageStatsResponse_Output
    readonly V2WarehouseTableLayoutResponse_Output: V2WarehouseTableLayoutResponse_Output
    readonly V2WarehouseTableLayoutUpdateRequest: V2WarehouseTableLayoutUpdateRequest
    readonly V2WarehouseTableResponse_Output: V2WarehouseTableResponse_Output
    readonly V2WarehouseTablesResponse_Output: V2WarehouseTablesResponse_Output
    readonly V2WarehouseTeardownResponse_Output: V2WarehouseTeardownResponse_Output
  }
  readonly responses: never
  readonly parameters: never
  readonly requestBodies: never
  readonly headers: never
  readonly pathItems: never
}

export type $defs = Record<string, never>

export interface operations {
  readonly 'v2-list-organization-invoices': {
    readonly parameters: {
      readonly query?: V2ListOrganizationInvoicesQuery
      readonly header?: never
      readonly path: V2ListOrganizationInvoicesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListOrganizationInvoicesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-organization-billing-subscription': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2GetOrganizationBillingSubscriptionPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2GetBillingSubscriptionResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-organization-github-connections': {
    readonly parameters: {
      readonly query?: V2ListOrganizationGithubConnectionsQuery
      readonly header?: never
      readonly path: V2ListOrganizationGithubConnectionsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListGitHubConnectionsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-organization-maintenance-windows': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ListOrganizationMaintenanceWindowsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListMaintenanceWindowsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-organization-members': {
    readonly parameters: {
      readonly query?: V2ListOrganizationMembersQuery
      readonly header?: never
      readonly path: V2ListOrganizationMembersPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListMembersResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-organization-invitations': {
    readonly parameters: {
      readonly query?: V2ListOrganizationInvitationsQuery
      readonly header?: never
      readonly path: V2ListOrganizationInvitationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListInvitationsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-create-organization-invitations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2CreateOrganizationInvitationsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2CreateInvitationsRequest
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2CreateInvitationsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-delete-organization-invitations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeleteOrganizationInvitationsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2DeleteInvitationsRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2DeleteInvitationsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-remove-organization-members': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2RemoveOrganizationMembersPath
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
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-assign-organization-member-role': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2AssignOrganizationMemberRolePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2AssignOrganizationMemberRoleRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': OrganizationMemberRoleResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-organization-projects': {
    readonly parameters: {
      readonly query?: V2ListOrganizationProjectsQuery
      readonly header?: never
      readonly path: V2ListOrganizationProjectsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListProjectsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-organization-roles': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ListOrganizationRolesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListRolesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-organization-usage-meter': {
    readonly parameters: {
      readonly query: V2GetOrganizationUsageMeterQuery
      readonly header?: never
      readonly path: V2GetOrganizationUsageMeterPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2GetOrganizationUsageMeterResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-organization-usage-meter-top-projects': {
    readonly parameters: {
      readonly query: V2ListOrganizationUsageMeterTopProjectsQuery
      readonly header?: never
      readonly path: V2ListOrganizationUsageMeterTopProjectsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListOrganizationUsageMeterTopProjectsResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-organizations-slug-webhooks-deliveries-id-get': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2OrganizationsSlugWebhooksDeliveriesIdGetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdGet500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-organizations-slug-webhooks-deliveries-id-retry-post': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2OrganizationsSlugWebhooksDeliveriesIdRetryPostPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost201ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksDeliveriesIdRetryPost500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-organizations-slug-webhooks-endpoints-get': {
    readonly parameters: {
      readonly query?: V2OrganizationsSlugWebhooksEndpointsGetQuery
      readonly header?: never
      readonly path: V2OrganizationsSlugWebhooksEndpointsGetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsGet200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsGet401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsGet403ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsGet408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsGet429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsGet500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-organizations-slug-webhooks-endpoints-post': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2OrganizationsSlugWebhooksEndpointsPostPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsPostRequestApplicationJson
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsPost201ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsPost401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsPost403ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsPost408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsPost429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsPost500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-organizations-slug-webhooks-endpoints-delete': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2OrganizationsSlugWebhooksEndpointsDeletePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsDelete200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsDelete401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsDelete403ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsDelete408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsDelete429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsDelete500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-organizations-slug-webhooks-endpoints-id-get': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2OrganizationsSlugWebhooksEndpointsIdGetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdGet500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-organizations-slug-webhooks-endpoints-id-delete': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2OrganizationsSlugWebhooksEndpointsIdDeletePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDelete500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-organizations-slug-webhooks-endpoints-id-patch': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2OrganizationsSlugWebhooksEndpointsIdPatchPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatchRequestApplicationJson
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdPatch500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-organizations-slug-webhooks-endpoints-id-deliveries-get': {
    readonly parameters: {
      readonly query?: V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGetQuery
      readonly header?: never
      readonly path: V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdDeliveriesGet500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-organizations-slug-webhooks-endpoints-id-test-post': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2OrganizationsSlugWebhooksEndpointsIdTestPostPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPostRequestApplicationJson
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost201ApplicationJson
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost400ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2OrganizationsSlugWebhooksEndpointsIdTestPost500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-run-project-advisors': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2RunProjectAdvisorsPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2RunProjectAdvisorsBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectAdvisorsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-log-drains': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ListLogDrainsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListLogDrainsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-create-log-drain': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2CreateLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': CreateLogDrainRequestOpenApi
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LogDrainResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-update-log-drain': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2UpdateLogDrainPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': UpdateLogDrainRequestOpenApi
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': LogDrainResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-delete-log-drain': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeleteLogDrainPath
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
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-trace': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2GetTracePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ListSpansResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-download-project-backup': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DownloadProjectBackupPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': DownloadBackupBody
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DownloadBackupResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-project-get-downloadable-backups': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectGetDownloadableBackupsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': DownloadableBackupsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-create-a-branch': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2CreateABranchPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2CreateBranchRequest
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2BranchResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-all-compute-instances': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ListAllComputeInstancesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListComputeInstancesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-a-compute-instance': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2GetAComputeInstancePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ComputeInstanceResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-delete-a-compute-instance': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeleteAComputeInstancePath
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
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-deploy-a-compute-instance': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeployAComputeInstancePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2DeployComputeInstanceRequest
      }
    }
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ComputeInstanceResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-create-compute-instance-upload': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2CreateComputeInstanceUploadPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ComputeInstanceUploadResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-project-config': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2GetProjectConfigPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectConfigResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-projects-database-cloneable-backups': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectsDatabaseCloneableBackupsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CloneableBackupsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-projects-database-clone-status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectsDatabaseCloneStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': CloneStatusResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-deploy-environment': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeployEnvironmentPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2DeployEnvironmentResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-environment-secrets': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ListEnvironmentSecretsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListEnvironmentSecretsResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-set-environment-secret': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2SetEnvironmentSecretPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2SetEnvironmentSecretRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2EnvironmentSecretResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-delete-environment-secret': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeleteEnvironmentSecretPath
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
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-environment-variables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ListEnvironmentVariablesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListEnvironmentVariablesResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-set-environment-variable': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2SetEnvironmentVariablePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2SetEnvironmentVariableRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2EnvironmentVariableResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-delete-environment-variable': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeleteEnvironmentVariablePath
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
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-delete-project-function': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeleteProjectFunctionPath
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
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-notebooks': {
    readonly parameters: {
      readonly query?: V2ListNotebooksQuery
      readonly header?: never
      readonly path: V2ListNotebooksPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListNotebooksResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-create-notebook': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2CreateNotebookPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2CreateNotebookRequest
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2NotebookResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-notebook': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2GetNotebookPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2NotebookResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-delete-notebook': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeleteNotebookPath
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
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-update-notebook': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2UpdateNotebookPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2UpdateNotebookRequest
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2NotebookResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-private-link-associations': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ListPrivateLinkAssociationsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ListPrivateLinkAssociationsResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-create-private-link-association': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2CreatePrivateLinkAssociationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2CreatePrivateLinkAssociationRequest
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2PrivateLinkAssociationResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-delete-private-link-association': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeletePrivateLinkAssociationPath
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
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-delete-private-link-association-for-database': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2DeletePrivateLinkAssociationForDatabasePath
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
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-transfer-a-project': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2TransferAProjectPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2TransferProjectBody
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
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-preview-a-project-transfer': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2PreviewAProjectTransferPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2TransferProjectBody
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2PreviewProjectTransferResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-disable-warehouse': {
    readonly parameters: {
      readonly query?: V2DisableWarehouseQuery
      readonly header?: never
      readonly path: V2DisableWarehousePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseTeardownResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-warehouse-capacity': {
    readonly parameters: {
      readonly query?: V2GetWarehouseCapacityQuery
      readonly header?: never
      readonly path: V2GetWarehouseCapacityPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseCapacityResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-warehouse-connection': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2GetWarehouseConnectionPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseConnectionResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-enable-warehouse': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2EnableWarehousePath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2WarehouseEnableRequest
      }
    }
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseEnableAcceptedResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-warehouse-ingestion-stats': {
    readonly parameters: {
      readonly query?: V2GetWarehouseIngestionStatsQuery
      readonly header?: never
      readonly path: V2GetWarehouseIngestionStatsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseIngestionStatsResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-warehouse-query-stats': {
    readonly parameters: {
      readonly query?: V2GetWarehouseQueryStatsQuery
      readonly header?: never
      readonly path: V2GetWarehouseQueryStatsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseQueryStatsResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-add-warehouse-replication': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2AddWarehouseReplicationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2WarehouseReplicationRequest
      }
    }
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseReplicationResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-remove-warehouse-replication': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2RemoveWarehouseReplicationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2WarehouseReplicationRequest
      }
    }
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseReplicationResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-restart-warehouse-replication': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2RestartWarehouseReplicationPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseRestartResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-resync-warehouse-replication': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ResyncWarehouseReplicationPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2WarehouseResyncRequest
      }
    }
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseResyncResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-create-warehouse-setup': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2CreateWarehouseSetupPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2WarehouseSetupRequest
      }
    }
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseSetupAcceptedResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-warehouse-setup': {
    readonly parameters: {
      readonly query?: V2GetWarehouseSetupQuery
      readonly header?: never
      readonly path: V2GetWarehouseSetupPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseSetupStatusResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-warehouse-status': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2GetWarehouseStatusPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseContextResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-warehouse-storage-stats': {
    readonly parameters: {
      readonly query?: V2GetWarehouseStorageStatsQuery
      readonly header?: never
      readonly path: V2GetWarehouseStorageStatsPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseStorageStatsResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-list-warehouse-tables': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ListWarehouseTablesPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseTablesResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-warehouse-table': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2GetWarehouseTablePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseTableResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-warehouse-table-layout': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2GetWarehouseTableLayoutPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseTableLayoutResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-update-warehouse-table-layout': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2UpdateWarehouseTableLayoutPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2WarehouseTableLayoutUpdateRequest
      }
    }
    readonly responses: {
      readonly 202: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseTableLayoutResponse_Output
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 402: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-get-warehouse-teardown': {
    readonly parameters: {
      readonly query?: V2GetWarehouseTeardownQuery
      readonly header?: never
      readonly path: V2GetWarehouseTeardownPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2WarehouseTeardownResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 409: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 503: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
  readonly 'v2-projects-ref-webhooks-deliveries-id-get': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectsRefWebhooksDeliveriesIdGetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdGet200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdGet401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdGet403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdGet404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdGet408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdGet429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdGet500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-projects-ref-webhooks-deliveries-id-retry-post': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectsRefWebhooksDeliveriesIdRetryPostPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost201ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksDeliveriesIdRetryPost500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-projects-ref-webhooks-endpoints-get': {
    readonly parameters: {
      readonly query?: V2ProjectsRefWebhooksEndpointsGetQuery
      readonly header?: never
      readonly path: V2ProjectsRefWebhooksEndpointsGetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsGet200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsGet401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsGet403ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsGet408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsGet429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsGet500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-projects-ref-webhooks-endpoints-post': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectsRefWebhooksEndpointsPostPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2ProjectsRefWebhooksEndpointsPostRequestApplicationJson
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsPost201ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsPost401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsPost403ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsPost408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsPost429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsPost500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-projects-ref-webhooks-endpoints-delete': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectsRefWebhooksEndpointsDeletePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsDelete200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsDelete401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsDelete403ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsDelete408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsDelete429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsDelete500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-projects-ref-webhooks-endpoints-id-get': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectsRefWebhooksEndpointsIdGetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdGet200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdGet401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdGet403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdGet404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdGet408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdGet429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdGet500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-projects-ref-webhooks-endpoints-id-delete': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectsRefWebhooksEndpointsIdDeletePath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDelete200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDelete401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDelete403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDelete404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDelete408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDelete429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDelete500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-projects-ref-webhooks-endpoints-id-patch': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectsRefWebhooksEndpointsIdPatchPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdPatchRequestApplicationJson
      }
    }
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdPatch200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdPatch401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdPatch403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdPatch404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdPatch408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdPatch429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdPatch500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-projects-ref-webhooks-endpoints-id-deliveries-get': {
    readonly parameters: {
      readonly query?: V2ProjectsRefWebhooksEndpointsIdDeliveriesGetQuery
      readonly header?: never
      readonly path: V2ProjectsRefWebhooksEndpointsIdDeliveriesGetPath
      readonly cookie?: never
    }
    readonly requestBody?: never
    readonly responses: {
      readonly 200: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet200ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdDeliveriesGet500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-projects-ref-webhooks-endpoints-id-test-post': {
    readonly parameters: {
      readonly query?: never
      readonly header?: never
      readonly path: V2ProjectsRefWebhooksEndpointsIdTestPostPath
      readonly cookie?: never
    }
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdTestPostRequestApplicationJson
      }
    }
    readonly responses: {
      readonly 201: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost201ApplicationJson
        }
      }
      readonly 400: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost400ApplicationJson
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost401ApplicationJson
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost403ApplicationJson
        }
      }
      readonly 404: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost404ApplicationJson
        }
      }
      readonly 408: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost408ApplicationJson
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost429ApplicationJson
        }
      }
      readonly 500: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': V2ProjectsRefWebhooksEndpointsIdTestPost500ApplicationJson
        }
      }
    }
  }
  readonly 'v2-get-usage-meter-catalog': {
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
          readonly 'application/json': UsageMeterCatalogResponse_Output
        }
      }
      readonly 401: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 403: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
      readonly 429: {
        readonly headers: {
          readonly [name: string]: unknown
        }
        readonly content: {
          readonly 'application/json': ErrorResponseBody
        }
      }
    }
  }
}
