#!/usr/bin/env python3
"""Create and verify the shared RustFS bucket using AWS Signature V4."""

from __future__ import annotations

import datetime as dt
import hashlib
import hmac
import sys
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from common import load_env


REGION = "us-east-1"
SERVICE = "s3"


def sign(key: bytes, message: str) -> bytes:
    return hmac.new(key, message.encode("utf-8"), hashlib.sha256).digest()


def signing_key(secret: str, date: str) -> bytes:
    date_key = sign(("AWS4" + secret).encode("utf-8"), date)
    region_key = sign(date_key, REGION)
    service_key = sign(region_key, SERVICE)
    return sign(service_key, "aws4_request")


def request(method: str, url: str, access_key: str, secret_key: str) -> int:
    now = dt.datetime.now(dt.timezone.utc)
    amz_date = now.strftime("%Y%m%dT%H%M%SZ")
    short_date = now.strftime("%Y%m%d")
    payload_hash = hashlib.sha256(b"").hexdigest()
    host = url.split("/", 3)[2]
    canonical_headers = (
        f"host:{host}\n"
        f"x-amz-content-sha256:{payload_hash}\n"
        f"x-amz-date:{amz_date}\n"
    )
    signed_headers = "host;x-amz-content-sha256;x-amz-date"
    path = "/" + url.split("/", 3)[3]
    canonical_request = f"{method}\n{path}\n\n{canonical_headers}\n{signed_headers}\n{payload_hash}"
    scope = f"{short_date}/{REGION}/{SERVICE}/aws4_request"
    string_to_sign = "\n".join(
        [
            "AWS4-HMAC-SHA256",
            amz_date,
            scope,
            hashlib.sha256(canonical_request.encode("utf-8")).hexdigest(),
        ]
    )
    signature = hmac.new(
        signing_key(secret_key, short_date), string_to_sign.encode("utf-8"), hashlib.sha256
    ).hexdigest()
    authorization = (
        f"AWS4-HMAC-SHA256 Credential={access_key}/{scope}, "
        f"SignedHeaders={signed_headers}, Signature={signature}"
    )
    req = Request(
        url,
        method=method,
        headers={
            "Authorization": authorization,
            "x-amz-content-sha256": payload_hash,
            "x-amz-date": amz_date,
        },
    )
    try:
        with urlopen(req, timeout=8) as response:
            return response.status
    except HTTPError as error:
        return error.code
    except URLError as error:
        raise RuntimeError(f"RustFS request failed: {error.reason}") from None


def main() -> int:
    try:
        env = load_env()
        endpoint = f"http://127.0.0.1:{env.get('RUSTFS_API_PORT', '29000')}"
        bucket = env["RUSTFS_BUCKET"]
        credentials = (env["RUSTFS_ACCESS_KEY"], env["RUSTFS_SECRET_KEY"])
        create_status = request("PUT", f"{endpoint}/{bucket}", *credentials)
        if create_status not in (200, 201, 204, 409):
            raise RuntimeError(f"RustFS bucket create returned HTTP {create_status}")
        verify_status = request("HEAD", f"{endpoint}/{bucket}", *credentials)
        if verify_status != 200:
            raise RuntimeError(f"RustFS bucket verification returned HTTP {verify_status}")
        print(f"PASS: shared RustFS bucket {bucket} exists and is reachable")
        return 0
    except Exception as error:
        print(f"FAIL: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
