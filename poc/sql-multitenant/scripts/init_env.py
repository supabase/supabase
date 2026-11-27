#!/usr/bin/env python3
"""Create an ignored local .env with fresh, URL-safe test credentials."""

from __future__ import annotations

import os
import secrets
from pathlib import Path


PROJECT_DIR = Path(__file__).resolve().parents[1]
TEMPLATE = PROJECT_DIR / ".env.example"
OUTPUT = PROJECT_DIR / ".env"

SECRET_LENGTHS = {
    "SUPAVISOR_META_DB_PASSWORD": 32,
    "SUPAVISOR_API_JWT_SECRET": 32,
    "SUPAVISOR_METRICS_JWT_SECRET": 32,
    "SUPAVISOR_SECRET_KEY_BASE": 64,
    "SUPAVISOR_VAULT_ENC_KEY": 16,
    "TENANT_A_ADMIN_PASSWORD": 32,
    "TENANT_A_APP_PASSWORD": 32,
    "TENANT_B_ADMIN_PASSWORD": 32,
    "TENANT_B_APP_PASSWORD": 32,
}


def main() -> int:
    if OUTPUT.exists():
        raise SystemExit(".env already exists; it was left unchanged")

    lines = TEMPLATE.read_text(encoding="utf-8").splitlines()
    rendered: list[str] = []
    found: set[str] = set()
    for line in lines:
        key, separator, _value = line.partition("=")
        if separator and key in SECRET_LENGTHS:
            line = f"{key}={secrets.token_hex(SECRET_LENGTHS[key])}"
            found.add(key)
        rendered.append(line)

    missing = set(SECRET_LENGTHS) - found
    if missing:
        raise SystemExit(f"Template is missing secret entries: {', '.join(sorted(missing))}")

    descriptor = os.open(OUTPUT, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(descriptor, "w", encoding="utf-8") as env_file:
        env_file.write("\n".join(rendered) + "\n")
    print("Created ignored .env with fresh local secrets (values were not printed).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
