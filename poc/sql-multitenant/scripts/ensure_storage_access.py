"""Create one Storage user and one private bucket per project, with RLS membership.

Run with POC_STACK=full after the Auth and Storage services are healthy.
"""

from __future__ import annotations

import json
import secrets
import subprocess
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from common import ENV_FILE, PROJECT_DIR, compose_prefix, load_env


SQL_FILE = PROJECT_DIR / "init" / "storage-access.sql"

TENANTS = [
    {"suffix": "A", "id": "poc-a", "service": "postgres-a", "email": "owner-a@example.test", "bucket": "tenant-a-files", "role": "editor"},
    {"suffix": "B", "id": "poc-b", "service": "postgres-b", "email": "owner-b@example.test", "bucket": "tenant-b-files", "role": "editor"},
    # Read-only member of tenant A's bucket; verify_services.mjs checks it cannot write or delete.
    {"suffix": "A", "id": "poc-a", "service": "postgres-a", "email": "viewer-a@example.test", "bucket": "tenant-a-files", "role": "viewer", "password_key": "TENANT_A_VIEWER_PASSWORD"},
    # Admin of tenant A's bucket; may manage members of that bucket but not its own row.
    {"suffix": "A", "id": "poc-a", "service": "postgres-a", "email": "admin-a@example.test", "bucket": "tenant-a-files", "role": "admin", "password_key": "TENANT_A_ADMIN_STORAGE_PASSWORD"},
    # Same roles on tenant B's bucket, so each role is checked in both projects.
    {"suffix": "B", "id": "poc-b", "service": "postgres-b", "email": "viewer-b@example.test", "bucket": "tenant-b-files", "role": "viewer", "password_key": "TENANT_B_VIEWER_PASSWORD"},
    {"suffix": "B", "id": "poc-b", "service": "postgres-b", "email": "admin-b@example.test", "bucket": "tenant-b-files", "role": "admin", "password_key": "TENANT_B_ADMIN_STORAGE_PASSWORD"},
]

# GoTrue codes for an account that already exists. Any other 422 (weak password, invalid email) is a real error.
EXISTING_USER_CODES = {"email_exists", "user_already_exists"}


def ensure_password(suffix: str, key: str | None = None) -> str:
    key = key or f"TENANT_{suffix}_STORAGE_USER_PASSWORD"
    env = load_env()
    if env.get(key):
        return env[key]
    password = secrets.token_urlsafe(24) + "aA1!"
    with ENV_FILE.open("a", encoding="utf-8") as handle:
        handle.write(f"\n{key}={password}\n")
    return password


def psql(service: str, database: str, sql: str | None = None, script: Path | None = None) -> str:
    command = [
        "docker", "compose", *compose_prefix(),
        "exec", "-i", "-T", service,
        "psql", "-X", "-At", "-U", "supabase_admin", "-d", database, "-v", "ON_ERROR_STOP=1",
    ]
    if script is not None:
        command += ["-f", "-"]
    else:
        command += ["-c", sql or ""]

    handle = script.open("rb") if script is not None else None
    try:
        result = subprocess.run(
            command,
            cwd=PROJECT_DIR,
            stdin=handle,
            capture_output=True,
            text=True,
            timeout=60,
            check=False,
        )
    finally:
        if handle is not None:
            handle.close()
    if result.returncode != 0:
        raise RuntimeError(f"psql failed on {service}: {result.stderr.strip()[:300]}")
    return result.stdout.strip()


def parse_body(raw: bytes) -> dict[str, Any]:
    try:
        body = json.loads(raw.decode("utf-8") or "{}")
    except (UnicodeDecodeError, json.JSONDecodeError):
        return {}
    return body if isinstance(body, dict) else {}


def api(method: str, url: str, key: str, payload: dict[str, Any] | None = None) -> tuple[int, dict[str, Any]]:
    body = None if payload is None else json.dumps(payload).encode("utf-8")
    request = Request(
        url,
        data=body,
        method=method,
        headers={
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
        },
    )
    try:
        with urlopen(request, timeout=15) as response:
            return response.status, parse_body(response.read())
    except HTTPError as error:
        return error.code, parse_body(error.read())
    except URLError as error:
        raise RuntimeError(f"{method} {url} is unreachable: {error.reason}") from None


def ensure_bucket(base: str, key: str, bucket: str) -> None:
    status, _ = api("GET", f"{base}/storage/v1/bucket/{bucket}", key)
    if status == 200:
        return
    status, _ = api("POST", f"{base}/storage/v1/bucket", key, {"id": bucket, "name": bucket, "public": False})
    if status not in (200, 201):
        raise RuntimeError(f"Storage bucket {bucket} could not be created (HTTP {status})")


def ensure_user(base: str, key: str, email: str, password: str) -> None:
    status, body = api("POST", f"{base}/auth/v1/admin/users", key, {
        "email": email,
        "password": password,
        "email_confirm": True,
    })
    if status in (200, 201):
        return
    message = str(body.get("msg") or body.get("message") or "")
    if status == 422 and (body.get("error_code") in EXISTING_USER_CODES or "already registered" in message.lower()):
        return
    code = body.get("error_code") or "no error code"
    raise RuntimeError(f"Auth admin could not create {email} (HTTP {status}, {code}): {message or 'no detail'}")


def sync_password(base: str, key: str, user_id: str, email: str, password: str) -> None:
    # Existing users keep their old password on create, so always push the value from .env.dev.
    status, body = api("PUT", f"{base}/auth/v1/admin/users/{user_id}", key, {"password": password})
    if status != 200:
        code = body.get("error_code") or "no error code"
        raise RuntimeError(f"Auth admin could not update the password of {email} (HTTP {status}, {code})")


def main() -> None:
    env = load_env()
    api_port = env.get("API_GW_PORT", "18000")

    for tenant in TENANTS:
        suffix = tenant["suffix"]
        base = f"http://{tenant['id']}.localhost:{api_port}"
        service_key = env[f"TENANT_{suffix}_SERVICE_ROLE_KEY"]
        database = env.get(f"TENANT_{suffix}_DB_NAME", "postgres")
        password = ensure_password(suffix, tenant.get("password_key"))

        psql(tenant["service"], database, script=SQL_FILE)
        ensure_bucket(base, service_key, tenant["bucket"])
        ensure_user(base, service_key, tenant["email"], password)

        user_id = psql(
            tenant["service"],
            database,
            sql=f"select id from auth.users where email = '{tenant['email']}'",
        )
        if not user_id:
            raise RuntimeError(f"No Auth user exists for {tenant['email']} in {tenant['id']}")
        sync_password(base, service_key, user_id, tenant["email"], password)

        psql(
            tenant["service"],
            database,
            sql=(
                "insert into public.storage_bucket_members (bucket_id, user_id, role) "
                f"values ('{tenant['bucket']}', '{user_id}', '{tenant['role']}') "
                "on conflict (bucket_id, user_id) do update set role = excluded.role"
            ),
        )
        print(f"PASS: {tenant['id']} user {tenant['email']} is {tenant['role']} of bucket {tenant['bucket']}")


if __name__ == "__main__":
    main()
