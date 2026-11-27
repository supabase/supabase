#!/usr/bin/env python3
"""Idempotently register A and B with Realtime's actual tenant API."""

from __future__ import annotations

import argparse
import base64
import hashlib
import hmac
import json
import sys
import time
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from common import load_env


TENANTS = (
    {"id": "poc-a", "db": "project_a", "host": "postgres-a", "suffix": "A"},
    {"id": "poc-b", "db": "project_b", "host": "postgres-b", "suffix": "B"},
)


def b64url(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode("ascii")


def api_token(secret: str) -> str:
    header = b64url(b'{"alg":"HS256","typ":"JWT"}')
    claims = b64url(
        json.dumps(
            {"role": "service_role", "iss": "supabase-multitenant-dev", "exp": int(time.time()) + 300},
            separators=(",", ":"),
        ).encode("utf-8")
    )
    signing_input = f"{header}.{claims}"
    signature = hmac.new(secret.encode(), signing_input.encode(), hashlib.sha256).digest()
    return f"{signing_input}.{b64url(signature)}"


def api_request(method: str, path: str, env: dict[str, str], body: dict[str, Any] | None = None) -> tuple[int, Any]:
    payload = None if body is None else json.dumps(body).encode("utf-8")
    request = Request(
        f"http://127.0.0.1:{env.get('REALTIME_ADMIN_PORT', '14001')}{path}",
        data=payload,
        method=method,
        headers={
            "Accept": "application/json",
            "Authorization": f"Bearer {api_token(env['REALTIME_API_JWT_SECRET'])}",
            "Content-Type": "application/json",
        },
    )
    try:
        with urlopen(request, timeout=30) as response:
            raw = response.read()
            return response.status, json.loads(raw) if raw else None
    except HTTPError as error:
        raise RuntimeError(f"Realtime admin API returned HTTP {error.code} for {method} {path}") from None
    except URLError as error:
        raise RuntimeError(f"Realtime admin API is unreachable: {error.reason}") from None


def tenant_payload(tenant: dict[str, str], env: dict[str, str]) -> dict[str, Any]:
    suffix = tenant["suffix"]
    return {
        "tenant": {
            "name": f"Project {suffix}",
            "external_id": tenant["id"],
            "jwt_secret": env[f"TENANT_{suffix}_JWT_SECRET"],
            "max_concurrent_users": 100,
            "max_events_per_second": 1000,
            "extensions": [
                {
                    "type": "postgres_cdc_rls",
                    "settings": {
                        "db_name": env.get(f"TENANT_{suffix}_DB_NAME", tenant["db"]),
                        "db_host": tenant["host"],
                        "db_user": "supabase_admin",
                        "db_password": env[f"TENANT_{suffix}_ADMIN_PASSWORD"],
                        "db_port": "5432",
                        "region": "local",
                        "poll_interval_ms": 100,
                        "poll_max_record_bytes": 1048576,
                        "ssl_enforced": False,
                    },
                }
            ],
        }
    }


def verify_tenant(tenant: dict[str, str], env: dict[str, str]) -> None:
    status, config = api_request("GET", f"/api/tenants/{tenant['id']}", env)
    tenant_config = config.get("data") if isinstance(config, dict) else None
    if status != 200 or not isinstance(tenant_config, dict) or tenant_config.get("external_id") != tenant["id"]:
        raise RuntimeError(f"Realtime has no tenant config for {tenant['id']}")
    health_status, health = api_request("GET", f"/api/tenants/{tenant['id']}/health", env)
    if health_status != 200 or not isinstance(health, dict):
        raise RuntimeError(f"Realtime returned no health result for {tenant['id']}")
    health_data = health.get("data")
    if not isinstance(health_data, dict) or health_data.get("healthy") is not True:
        raise RuntimeError(f"Realtime tenant database is not healthy for {tenant['id']}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repeat", action="store_true", help="create/update both tenant configs twice")
    args = parser.parse_args()
    try:
        env = load_env()
        rounds = 2 if args.repeat else 1
        for round_number in range(1, rounds + 1):
            for tenant in TENANTS:
                status, _ = api_request("POST", "/api/tenants", env, tenant_payload(tenant, env))
                if status not in (200, 201):
                    raise RuntimeError(f"Realtime tenant {tenant['id']} returned HTTP {status}")
                verify_tenant(tenant, env)
                print(f"PASS: Realtime tenant {tenant['id']} registered and healthy (round {round_number})")
        return 0
    except Exception as error:
        print(f"FAIL: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
