"""Shared helpers for the local Supavisor SQL isolation proof of concept."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import shlex
import subprocess
import time
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


PROJECT_DIR = Path(__file__).resolve().parents[1]
ENV_FILE = PROJECT_DIR / (".env.dev" if os.environ.get("POC_STACK") == "full" else ".env")


def compose_prefix() -> list[str]:
    if os.environ.get("POC_STACK") == "full":
        return [
            "--project-name",
            "supabase-multitenant-dev",
            "--env-file",
            str(ENV_FILE),
            "--file",
            "compose.yaml",
            "--file",
            "compose.full.yaml",
        ]
    return []


def admin_api_base() -> str:
    return f"http://127.0.0.1:{load_env().get('SUPAVISOR_ADMIN_PORT', '14000')}"


def load_env() -> dict[str, str]:
    if not ENV_FILE.is_file():
        raise RuntimeError("Missing .env; run python3 scripts/init_env.py first")

    values: dict[str, str] = {}
    for raw_line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        key, separator, value = line.partition("=")
        if not separator:
            continue
        values[key.strip()] = value.strip()

    return values


def _b64url(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode("ascii")


def admin_token(secret: str) -> str:
    header = _b64url(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    claims = _b64url(
        json.dumps(
            {"role": "supavisor_admin", "exp": int(time.time()) + 300},
            separators=(",", ":"),
        ).encode()
    )
    signing_input = f"{header}.{claims}"
    signature = hmac.new(secret.encode(), signing_input.encode(), hashlib.sha256).digest()
    return f"{signing_input}.{_b64url(signature)}"


def admin_request(
    method: str,
    path: str,
    secret: str,
    payload: dict[str, Any] | None = None,
) -> tuple[int, dict[str, Any] | None]:
    body = None if payload is None else json.dumps(payload).encode("utf-8")
    request = Request(
        f"{admin_api_base()}{path}",
        data=body,
        method=method,
        headers={
            "Accept": "application/json",
            "Authorization": f"Bearer {admin_token(secret)}",
            "Content-Type": "application/json",
        },
    )

    try:
        with urlopen(request, timeout=10) as response:
            status = response.status
            raw_body = response.read()
    except HTTPError as error:
        # Do not echo an API response body; it can contain tenant configuration.
        raise RuntimeError(f"Supavisor API returned HTTP {error.code} for {method} {path}") from None
    except URLError as error:
        raise RuntimeError(f"Supavisor API is unreachable for {method} {path}: {error.reason}") from None

    if not raw_body:
        return status, None
    try:
        decoded = json.loads(raw_body)
    except json.JSONDecodeError:
        raise RuntimeError(f"Supavisor API returned invalid JSON for {method} {path}") from None
    if not isinstance(decoded, dict):
        raise RuntimeError(f"Supavisor API returned an unexpected response for {method} {path}")
    return status, decoded


def get_tenant(tenant_id: str, secret: str) -> dict[str, Any]:
    status, response = admin_request("GET", f"/api/tenants/{tenant_id}", secret)
    if status != 200 or response is None:
        raise RuntimeError(f"Could not read tenant {tenant_id} (HTTP {status})")
    tenant = response.get("data")
    if not isinstance(tenant, dict):
        raise RuntimeError(f"Supavisor returned no tenant data for {tenant_id}")
    return tenant


def psql_shell(
    *,
    port: int,
    username: str,
    database: str,
    sql: str,
    password_env: str | None = None,
    password_literal: str | None = None,
    application_name: str | None = None,
) -> str:
    if (password_env is None) == (password_literal is None):
        raise ValueError("Provide exactly one password source")

    if password_env is not None:
        password_assignment = f'PGPASSWORD="${password_env}"'
    else:
        password_assignment = f"PGPASSWORD={shlex.quote(password_literal or '')}"

    parts = [
        password_assignment,
        "PGSSLMODE=disable",
        "PGCONNECT_TIMEOUT=5",
    ]
    if application_name:
        parts.append(f"PGAPPNAME={shlex.quote(application_name)}")
    parts.extend(
        [
            "psql -X -w --set=ON_ERROR_STOP=1",
            "--no-align --tuples-only --field-separator='|'",
            f"--host=supavisor --port={port}",
            f"--username={shlex.quote(username)}",
            f"--dbname={shlex.quote(database)}",
            f"--command={shlex.quote(sql)}",
        ]
    )
    return " ".join(parts)


def psql(
    *,
    port: int,
    username: str,
    database: str,
    sql: str,
    password_env: str | None = None,
    password_literal: str | None = None,
    timeout: int = 12,
) -> subprocess.CompletedProcess[str]:
    command = psql_shell(
        port=port,
        username=username,
        database=database,
        sql=sql,
        password_env=password_env,
        password_literal=password_literal,
    )

    return subprocess.run(
        ["docker", "compose", *compose_prefix(), "exec", "-T", "test-client", "sh", "-ec", command],
        cwd=PROJECT_DIR,
        capture_output=True,
        text=True,
        timeout=timeout,
        check=False,
    )


def start_psql(
    *,
    port: int,
    username: str,
    database: str,
    sql: str,
    password_env: str,
    application_name: str,
) -> subprocess.Popen[str]:
    command = psql_shell(
        port=port,
        username=username,
        database=database,
        sql=sql,
        password_env=password_env,
        application_name=application_name,
    )
    return subprocess.Popen(
        ["docker", "compose", *compose_prefix(), "exec", "-T", "test-client", "sh", "-ec", command],
        cwd=PROJECT_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )


def wait_for_api(timeout_seconds: int = 60) -> None:
    deadline = time.monotonic() + timeout_seconds
    while time.monotonic() < deadline:
        try:
            with urlopen(f"{admin_api_base()}/api/health", timeout=2) as response:
                if response.status == 204:
                    return
        except Exception:
            time.sleep(1)
    raise RuntimeError("Supavisor API health check did not become ready")


def compose(*args: str, timeout: int = 60) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["docker", "compose", *compose_prefix(), *args],
        cwd=PROJECT_DIR,
        capture_output=True,
        text=True,
        timeout=timeout,
        check=False,
    )


def require_compose_success(result: subprocess.CompletedProcess[str], action: str) -> None:
    if result.returncode != 0:
        details = (result.stderr or result.stdout).strip()
        raise RuntimeError(f"{action} failed: {details}")
