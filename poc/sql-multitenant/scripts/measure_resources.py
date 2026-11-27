#!/usr/bin/env python3
"""Sample the local PoC's CPU, memory, and database-volume use under light load."""

from __future__ import annotations

import re
import subprocess
import sys
import time
from collections import defaultdict

from common import compose, require_compose_success, start_psql


PREFIX = "supavisor-sql-multitenant-poc-"
WORKLOAD = (
    ("poc-a", "project_a", "project_a_user.poc-a", "TENANT_A_APP_PASSWORD"),
    ("poc-b", "project_b", "project_b_user.poc-b", "TENANT_B_APP_PASSWORD"),
)
SERVICES = ("metadata-db", "postgres-a", "postgres-b", "supavisor", "test-client")


def memory_bytes(value: str) -> int:
    match = re.fullmatch(r"\s*([0-9.]+)\s*([KMGT]?i?B)\s*", value)
    if not match:
        raise ValueError(f"Unrecognized Docker memory value: {value}")
    magnitude = float(match.group(1))
    unit = match.group(2)
    powers = {"B": 0, "KB": 1, "MB": 2, "GB": 3, "TB": 4,
             "KiB": 1, "MiB": 2, "GiB": 3, "TiB": 4}
    base = 1000 if unit.endswith("B") and "i" not in unit else 1024
    return int(magnitude * (base ** powers[unit]))


def stats_snapshot() -> dict[str, tuple[float, int]]:
    result = subprocess.run(
        ["docker", "stats", "--no-stream", "--format", "{{.Name}}|{{.CPUPerc}}|{{.MemUsage}}"],
        capture_output=True,
        text=True,
        timeout=20,
        check=False,
    )
    if result.returncode != 0:
        raise RuntimeError(f"docker stats failed: {(result.stderr or result.stdout).strip()}")

    snapshot: dict[str, tuple[float, int]] = {}
    for line in result.stdout.splitlines():
        name, cpu, memory = line.split("|", maxsplit=2)
        if not name.startswith(PREFIX):
            continue
        used = memory.split("/", maxsplit=1)[0].strip()
        snapshot[name.removeprefix(PREFIX)] = (float(cpu.rstrip("%")), memory_bytes(used))
    return snapshot


def docker_resources() -> tuple[int, int]:
    result = subprocess.run(
        ["docker", "info", "--format", "{{.NCPU}}|{{.MemTotal}}"],
        capture_output=True,
        text=True,
        timeout=10,
        check=False,
    )
    if result.returncode != 0:
        raise RuntimeError(f"docker info failed: {(result.stderr or result.stdout).strip()}")
    cpus, memory = result.stdout.strip().split("|", maxsplit=1)
    return int(cpus), int(memory)


def volume_size_kib(service: str) -> int:
    result = compose("exec", "-T", service, "du", "-sk", "/var/lib/postgresql/data")
    require_compose_success(result, f"measuring {service} database volume")
    return int(result.stdout.split()[0])


def main() -> int:
    holders = []
    try:
        for tenant_id, database, username, password_env in WORKLOAD:
            holders.append(
                start_psql(
                    port=6543,
                    username=username,
                    database=database,
                    sql="SELECT pg_sleep(8)",
                    password_env=password_env,
                    application_name=f"sql-poc-resource-{tenant_id}",
                )
            )

        time.sleep(0.75)
        if any(process.poll() is not None for process in holders):
            raise RuntimeError("Could not establish both light-load SQL connections")

        max_cpu: dict[str, float] = defaultdict(float)
        max_memory: dict[str, int] = defaultdict(int)
        aggregate_cpu = 0.0
        sample_count = 0
        for _sample in range(6):
            snapshot = stats_snapshot()
            sample_count += 1
            aggregate_cpu = max(aggregate_cpu, sum(cpu for cpu, _memory in snapshot.values()))
            for name, (cpu, memory) in snapshot.items():
                max_cpu[name] = max(max_cpu[name], cpu)
                max_memory[name] = max(max_memory[name], memory)
            time.sleep(0.75)

        for process in holders:
            stdout, stderr = process.communicate(timeout=10)
            if process.returncode != 0:
                raise RuntimeError(f"Load query failed: {(stderr or stdout).strip()}")

        cpu_count, memory_total = docker_resources()
        print(f"Docker VM allocation: {cpu_count} vCPU, {memory_total / (1024 ** 3):.2f} GiB RAM")
        print("Compose service limits: none set; services shared the Docker VM allocation")
        print("Load: two simultaneous transaction-mode clients, one per destination, running pg_sleep(8)")
        print(f"Samples: {sample_count}; peak aggregate PoC CPU: {aggregate_cpu:.2f}%")
        for service in SERVICES:
            key = f"{service}-1"
            print(
                f"{service}: peak CPU {max_cpu[key]:.2f}%, "
                f"peak memory {max_memory[key] / (1024 ** 2):.1f} MiB"
            )

        sizes = {service: volume_size_kib(service) for service in ("metadata-db", "postgres-a", "postgres-b")}
        total_kib = sum(sizes.values())
        print("PostgreSQL data directories (du -sk):")
        for service, size in sizes.items():
            print(f"{service}: {size / 1024:.1f} MiB")
        print(f"total database data: {total_kib / 1024:.1f} MiB")
    except Exception as error:
        print(f"FAIL: {error}", file=sys.stderr)
        return 1
    finally:
        for process in holders:
            if process.poll() is None:
                process.terminate()
                try:
                    process.wait(timeout=3)
                except Exception:
                    process.kill()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
