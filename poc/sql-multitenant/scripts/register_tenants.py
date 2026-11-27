#!/usr/bin/env python3
"""Idempotently register both SQL destinations with the Supavisor API."""

from __future__ import annotations

import argparse
import sys
from typing import Any

from common import admin_request, get_tenant, load_env, wait_for_api


TENANTS = (
    {
        "external_id": "poc-a",
        "db_host": "postgres-a",
        "db_port": 5432,
        "db_database": "project_a",
        "db_database_env": "TENANT_A_DB_NAME",
        "db_user": "project_a_user",
        "password_key": "TENANT_A_APP_PASSWORD",
    },
    {
        "external_id": "poc-b",
        "db_host": "postgres-b",
        "db_port": 5432,
        "db_database": "project_b",
        "db_database_env": "TENANT_B_DB_NAME",
        "db_user": "project_b_user",
        "password_key": "TENANT_B_APP_PASSWORD",
    },
)


def tenant_payload(config: dict[str, Any], env: dict[str, str]) -> dict[str, Any]:
    return {
        "tenant": {
            "external_id": config["external_id"],
            "db_host": config["db_host"],
            "db_port": config["db_port"],
            "db_database": config["db_database"],
            "ip_version": "v4",
            "upstream_ssl": False,
            "enforce_ssl": False,
            "require_user": True,
            "default_pool_size": 2,
            "default_max_clients": 2,
            "allow_list": ["0.0.0.0/0", "::/0"],
            "users": [
                {
                    "db_user": config["db_user"],
                    "db_password": env[config["password_key"]],
                    "mode_type": "transaction",
                    "pool_size": 2,
                    "max_clients": 2,
                    "pool_checkout_timeout": 5000,
                    "is_manager": False,
                }
            ],
        }
    }


def validate_tenant(config: dict[str, Any], env: dict[str, str]) -> None:
    tenant = get_tenant(config["external_id"], env["SUPAVISOR_API_JWT_SECRET"])
    expected = {
        "external_id": config["external_id"],
        "db_host": config["db_host"],
        "db_port": config["db_port"],
        "db_database": config["db_database"],
        "require_user": True,
        "default_pool_size": 2,
        "default_max_clients": 2,
    }
    for key, value in expected.items():
        if tenant.get(key) != value:
            raise RuntimeError(f"Tenant {config['external_id']} has unexpected {key}")

    users = tenant.get("users")
    if not isinstance(users, list) or len(users) != 1:
        raise RuntimeError(f"Tenant {config['external_id']} must have exactly one registered DB user")
    user = users[0]
    if user.get("db_user") != config["db_user"] or user.get("is_manager") is not False:
        raise RuntimeError(f"Tenant {config['external_id']} has an unexpected DB user")
    if user.get("pool_size") != 2 or user.get("max_clients") != 2:
        raise RuntimeError(f"Tenant {config['external_id']} has unexpected connection limits")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--repeat",
        action="store_true",
        help="send the same tenant upserts twice and verify no duplicate DB users remain",
    )
    args = parser.parse_args()

    try:
        env = load_env()
        wait_for_api()
        rounds = 2 if args.repeat else 1
        for round_number in range(1, rounds + 1):
            for base_config in TENANTS:
                config = dict(base_config)
                config["db_database"] = env.get(config["db_database_env"], config["db_database"])
                path = f"/api/tenants/{config['external_id']}"
                status, _response = admin_request(
                    "PUT",
                    path,
                    env["SUPAVISOR_API_JWT_SECRET"],
                    tenant_payload(config, env),
                )
                if status not in (200, 201):
                    raise RuntimeError(f"Tenant {config['external_id']} returned HTTP {status}")
                validate_tenant(config, env)
                print(
                    f"PASS: upserted {config['external_id']} "
                    f"(round {round_number}, HTTP {status}; one DB user)"
                )
    except Exception as error:
        print(f"FAIL: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
