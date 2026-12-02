#!/usr/bin/env python3
"""Render envoy/multitenant.yaml with per-project HS256 keys for apikey validation.

The template contains placeholders for each project's JWKS. The rendered file
contains the JWT secrets, so it is written to envoy/rendered/ (git-ignored).
"""
from __future__ import annotations

import base64
import json
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent.parent
TEMPLATE = PROJECT_DIR / "envoy" / "multitenant.yaml"
OUTPUT = PROJECT_DIR / "envoy" / "rendered" / "multitenant.yaml"
ENV_FILE = PROJECT_DIR / ".env.dev"


def read_env(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip()
    return values


def jwks_for(secret: str) -> str:
    key = base64.urlsafe_b64encode(secret.encode("utf-8")).rstrip(b"=").decode("ascii")
    return json.dumps({"keys": [{"kty": "oct", "alg": "HS256", "k": key}]}, separators=(",", ":"))


def main() -> None:
    env = read_env(ENV_FILE)
    rendered = TEMPLATE.read_text(encoding="utf-8")
    for tenant in ("A", "B"):
        secret = env.get(f"TENANT_{tenant}_JWT_SECRET")
        if not secret:
            raise SystemExit(f"TENANT_{tenant}_JWT_SECRET is missing from .env.dev")
        placeholder = f"__TENANT_{tenant}_JWKS__"
        if placeholder not in rendered:
            raise SystemExit(f"Placeholder {placeholder} not found in template")
        rendered = rendered.replace(placeholder, jwks_for(secret))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(rendered, encoding="utf-8")
    print(f"PASS: rendered {OUTPUT.relative_to(PROJECT_DIR)}")


if __name__ == "__main__":
    main()
