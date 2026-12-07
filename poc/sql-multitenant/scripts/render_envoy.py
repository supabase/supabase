#!/usr/bin/env python3
"""Render envoy/multitenant.yaml with per-project HS256 keys for apikey validation.

The template contains placeholders for each project's JWKS. The rendered file
contains the JWT secrets, so it is written to envoy/rendered/ (git-ignored).
"""
from __future__ import annotations

import base64
import json
import re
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


TENANT_KEY = re.compile(r"^TENANT_([A-Z0-9]+)_JWT_SECRET$")
ALLOW_HEADERS = [
    "authorization", "apikey", "content-type", "x-client-info", "x-supabase-api-version",
    "x-upsert", "tus-resumable", "upload-length", "upload-metadata", "upload-offset",
    "upload-concat", "upload-defer-length", "cache-control", "x-signature", "x-source",
]
EXPOSE_HEADERS = [
    "content-range", "location", "range", "server-timing", "tus-resumable",
    "upload-offset", "upload-length", "upload-metadata",
]
ALLOW_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"]


def cors_for() -> str:
    """Build the per-project CORS block as a flow-style YAML mapping.

    Only the origin-independent settings live here; the allowed origin is a
    catch-all regex, as in the original template. Header lists are shared by
    every project, so editing them is a single change in this file.
    """
    block = {
        "allow_origin_string_match": [{"safe_regex": {"regex": ".*"}}],
        "allow_methods": ",".join(ALLOW_METHODS),
        "allow_headers": ",".join(ALLOW_HEADERS),
        "expose_headers": ",".join(EXPOSE_HEADERS),
        "max_age": "3600",
    }
    return json.dumps(block, separators=(",", ":"))


def main() -> None:
    env = read_env(ENV_FILE)
    rendered = TEMPLATE.read_text(encoding="utf-8")
    tenants = sorted(
        m.group(1) for key in env if (m := TENANT_KEY.match(key)) and env[key]
    )
    if not tenants:
        raise SystemExit("No TENANT_<ID>_JWT_SECRET entries found in .env.dev")
    for tenant in tenants:
        secret = env[f"TENANT_{tenant}_JWT_SECRET"]
        jwks_placeholder = f"__TENANT_{tenant}_JWKS__"
        if jwks_placeholder not in rendered:
            raise SystemExit(f"Placeholder {jwks_placeholder} not found in template")
        rendered = rendered.replace(jwks_placeholder, jwks_for(secret))
        cors_placeholder = f"__TENANT_{tenant}_CORS__"
        if cors_placeholder not in rendered:
            raise SystemExit(f"Placeholder {cors_placeholder} not found in template")
        rendered = rendered.replace(cors_placeholder, cors_for())
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(rendered, encoding="utf-8")
    print(f"PASS: rendered {OUTPUT.relative_to(PROJECT_DIR)}")


if __name__ == "__main__":
    main()
