{:ok, _} = Application.ensure_all_started(:supavisor)

{:ok, version} =
  case Supavisor.Repo.query!("select version()") do
    %{rows: [[ver]]} -> Supavisor.Helpers.parse_pg_version(ver)
    _ -> nil
  end

params = %{
  "external_id" => System.get_env("POOLER_TENANT_ID"),
  "db_host" => System.get_env("POSTGRES_HOST") || "db",
  "db_port" => System.get_env("POSTGRES_PORT"),
  "db_database" => System.get_env("POSTGRES_DB"),
  "require_user" => false,
  "auth_query" => "SELECT * FROM pgbouncer.get_auth($1)",
  "default_max_clients" => System.get_env("POOLER_MAX_CLIENT_CONN"),
  "default_pool_size" => System.get_env("POOLER_DEFAULT_POOL_SIZE"),
  "default_parameter_status" => %{"server_version" => version},
  "users" => [%{
    "db_user" => "pgbouncer",
    "db_password" => System.get_env("POSTGRES_PASSWORD"),
    "mode_type" => System.get_env("POOLER_POOL_MODE"),
    "pool_size" => System.get_env("POOLER_DEFAULT_POOL_SIZE"),
    "is_manager" => true
  }]
}

case Supavisor.Tenants.get_tenant_by_external_id(params["external_id"]) do
  nil ->
    {:ok, _} = Supavisor.Tenants.create_tenant(params)

  tenant ->
    # Only apply the settings from .env, and never pass "users" to update_tenant:
    # it deletes every user of the tenant that isn't in the list.
    for user <- tenant.users, user.is_manager do
      {:ok, _} =
        Supavisor.Tenants.update_user(user, %{
          # update_user clears the alias if it isn't passed
          "db_user_alias" => user.db_user_alias,
          "pool_size" => params["default_pool_size"]
        })
    end

    env_settings =
      Map.take(params, ~w(db_host db_port db_database default_max_clients default_pool_size))

    {:ok, _} = Supavisor.Tenants.update_tenant(tenant, env_settings)
end
