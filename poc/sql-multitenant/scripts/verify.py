#!/usr/bin/env python3
"""Exercise Supavisor routing, credentials, pool limits, and restart persistence."""

from __future__ import annotations

import sys
import time
from typing import Any

from common import (
    compose,
    get_tenant,
    load_env,
    psql,
    require_compose_success,
    start_psql,
    wait_for_api,
)


TENANTS: tuple[dict[str, Any], ...] = (
    {
        "id": "poc-a",
        "database": "project_a",
        "user": "project_a_user",
        "password_env": "TENANT_A_APP_PASSWORD",
        "project": "A",
        "marker": "SQL_POC_A_ONLY",
    },
    {
        "id": "poc-b",
        "database": "project_b",
        "user": "project_b_user",
        "password_env": "TENANT_B_APP_PASSWORD",
        "project": "B",
        "marker": "SQL_POC_B_ONLY",
    },
)
MODES = (("session", 5432), ("transaction", 6543))


def report_pass(message: str) -> None:
    print(f"PASS: {message}")


def fail(message: str) -> None:
    raise RuntimeError(message)


def identity_sql() -> str:
    return (
        "SELECT current_database(), current_user, project_id, marker, "
        "rolsuper::text, rolcreatedb::text, rolcreaterole::text, "
        "rolreplication::text, rolbypassrls::text "
        "FROM public.sql_poc_identity "
        "CROSS JOIN pg_roles WHERE rolname = current_user"
    )


def expected_identity(tenant: dict[str, Any]) -> str:
    return "|".join(
        [
            tenant["database"],
            tenant["user"],
            tenant["project"],
            tenant["marker"],
            "false",
            "false",
            "false",
            "false",
            "false",
        ]
    )


def check_tenant_config(tenant: dict[str, Any], secret: str) -> None:
    stored = get_tenant(tenant["id"], secret)
    users = stored.get("users")
    if (
        stored.get("external_id") != tenant["id"]
        or stored.get("db_database") != tenant["database"]
        or stored.get("require_user") is not True
        or not isinstance(users, list)
        or len(users) != 1
        or users[0].get("db_user") != tenant["user"]
        or users[0].get("is_manager") is not False
        or users[0].get("pool_size") != 2
        or users[0].get("max_clients") != 2
    ):
        fail(f"Stored configuration for {tenant['id']} does not match the PoC")


def expect_identity(tenant: dict[str, Any], mode: str, port: int) -> None:
    result = psql(
        port=port,
        username=f"{tenant['user']}.{tenant['id']}",
        database=tenant["database"],
        sql=identity_sql(),
        password_env=tenant["password_env"],
    )
    expected = expected_identity(tenant)
    if result.returncode != 0 or result.stdout.strip() != expected:
        details = (result.stderr or result.stdout).strip()
        fail(f"{tenant['id']} {mode} query did not return its expected identity: {details}")
    report_pass(
        f"{tenant['id']} via {mode} endpoint: database, role, marker, and non-superuser flags"
    )


def expect_rejection(
    label: str,
    *,
    port: int,
    username: str,
    database: str,
    password_env: str | None = None,
    password_literal: str | None = None,
) -> None:
    result = psql(
        port=port,
        username=username,
        database=database,
        sql=identity_sql(),
        password_env=password_env,
        password_literal=password_literal,
    )
    if result.returncode == 0:
        fail(f"{label} unexpectedly connected: {result.stdout.strip()}")
    report_pass(f"rejected {label}")


def check_database_parameter_isolation() -> None:
    result = psql(
        port=6543,
        username="project_a_user.poc-a",
        database="project_b",
        sql=identity_sql(),
        password_env="TENANT_A_APP_PASSWORD",
    )
    if result.returncode == 0:
        output = result.stdout.strip()
        if "SQL_POC_B_ONLY" in output or not output.startswith("project_a|"):
            fail(f"Changing the database parameter escaped A: {output}")
        report_pass("database parameter stayed on A's destination")
    else:
        report_pass("database parameter targeting B was rejected on A's destination")


def check_client_limit(tenant: dict[str, Any], mode: str, port: int) -> None:
    holders = []
    try:
        for index in range(2):
            holders.append(
                start_psql(
                    port=port,
                    username=f"{tenant['user']}.{tenant['id']}",
                    database=tenant["database"],
                    sql="SELECT pg_sleep(8)",
                    password_env=tenant["password_env"],
                    application_name=f"sql-poc-limit-{mode}-{index}",
                )
            )

        time.sleep(1.5)
        if any(process.poll() is not None for process in holders):
            fail(f"Could not hold two {mode} connections for the limit check")

        third = psql(
            port=port,
            username=f"{tenant['user']}.{tenant['id']}",
            database=tenant["database"],
            sql="SELECT 1",
            password_env=tenant["password_env"],
            timeout=10,
        )
        if third.returncode == 0:
            fail(f"{mode} mode accepted a third connection above the configured limit of 2")
        report_pass(f"{mode} mode rejected a third client at the configured limit of 2")

        for process in holders:
            stdout, stderr = process.communicate(timeout=10)
            if process.returncode != 0:
                fail(f"A held {mode} connection failed: {(stderr or stdout).strip()}")
    finally:
        for process in holders:
            if process.poll() is None:
                process.terminate()
                try:
                    process.wait(timeout=3)
                except Exception:
                    process.kill()


def verify_published_ports(env: dict[str, str]) -> None:
    expected = {
        "5432": env["SUPAVISOR_SESSION_PORT"],
        "6543": env["SUPAVISOR_TRANSACTION_PORT"],
        "4000": env["SUPAVISOR_ADMIN_PORT"],
    }
    for container_port, host_port in expected.items():
        result = compose("port", "supavisor", container_port)
        require_compose_success(result, f"checking published port {container_port}")
        address = result.stdout.strip()
        if not address.startswith("127.0.0.1:") or not address.endswith(f":{host_port}"):
            fail(f"Port {container_port} is not bound to the expected loopback port {host_port}")
        report_pass(f"Supavisor port {container_port} is loopback-only at {address}")


def main() -> int:
    global TENANTS
    try:
        env = load_env()
        TENANTS = tuple(
            {
                **tenant,
                "database": env.get(
                    "TENANT_A_DB_NAME" if tenant["id"] == "poc-a" else "TENANT_B_DB_NAME",
                    tenant["database"],
                ),
            }
            for tenant in TENANTS
        )
        secret = env["SUPAVISOR_API_JWT_SECRET"]
        wait_for_api()
        verify_published_ports(env)

        for tenant in TENANTS:
            check_tenant_config(tenant, secret)
            for mode, port in MODES:
                expect_identity(tenant, mode, port)

        expect_rejection(
            "an incorrect password",
            port=6543,
            username="project_a_user.poc-a",
            database="project_a",
            password_literal="definitely-wrong-local-poc-password",
        )
        expect_rejection(
            "A credentials against tenant B",
            port=6543,
            username="project_a_user.poc-b",
            database="project_b",
            password_env="TENANT_A_APP_PASSWORD",
        )
        expect_rejection(
            "B credentials against tenant A",
            port=5432,
            username="project_b_user.poc-a",
            database="project_a",
            password_env="TENANT_B_APP_PASSWORD",
        )
        expect_rejection(
            "a changed username under tenant A",
            port=6543,
            username="project_b_user.poc-a",
            database="project_a",
            password_env="TENANT_B_APP_PASSWORD",
        )
        expect_rejection(
            "a nonexistent tenant",
            port=5432,
            username="project_a_user.no-such-tenant",
            database="project_a",
            password_env="TENANT_A_APP_PASSWORD",
        )
        report_pass("credentials and tenant IDs cannot be crossed")

        check_database_parameter_isolation()
        check_client_limit(TENANTS[0], "session", 5432)
        check_client_limit(TENANTS[0], "transaction", 6543)

        require_compose_success(compose("restart", "supavisor", timeout=90), "restarting Supavisor")
        wait_for_api()
        report_pass("Supavisor API recovered after restart")
        for tenant in TENANTS:
            check_tenant_config(tenant, secret)
            expect_identity(tenant, "session after restart", 5432)
            expect_identity(tenant, "transaction after restart", 6543)
        report_pass("tenant metadata persisted and both modes reconnected after restart")
    except Exception as error:
        print(f"FAIL: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
