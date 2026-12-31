#!/bin/sh
#
# Test an update of an existing stack: start the previous release, write data,
# update it with its own update.sh to another docker/ directory, and check the
# result with the suite and the user check.
#
# Usage:
#   sh tests/self-hosted/scripts/test-upgrade.sh [options]
#
#   --from <ref>      release to start from (default: the newest self-hosted/v* tag)
#   --to <dir>        docker/ directory to update to (default: docker/ of this checkout)
#   --to-tag <tag>    name under which update.sh sees it (default: the next release)
#   --config <name>   add an override to the stack, as 'sh run.sh config add' does,
#                     for example logs or kong. Can be given more than once
#   --slow            run the suite with its slow cases after the update
#   --keep            leave the stack running, with its directory and the data from
#                     before the update
#
# It needs Docker, git, jq, openssl, the Node.js version in .nvmrc, pnpm and an
# installed workspace. The stack is a new one in a temporary directory, under a
# compose project of its own. Container names and host ports are fixed, so no
# other self-hosted stack can exist on the host while it runs.

set -eu

die() {
    echo "Error: $*" >&2
    exit 1
}

root=$(cd "$(dirname "$0")/../../.." && pwd)
from='' to=$root/docker to_tag='' configs='' slow=0 keep=0

while [ $# -gt 0 ]; do
    case $1 in
        --from | --to | --to-tag | --config)
            [ $# -ge 2 ] || die "$1 needs a value"
            case $1 in
                --from) from=$2 ;;
                --to) to=$2 ;;
                --to-tag) to_tag=$2 ;;
                --config)
                    case $2 in
                        *caddy* | *nginx*) die "the reverse proxy overrides are not supported here" ;;
                    esac
                    configs="$configs $2"
                    ;;
            esac
            shift 2
            ;;
        --slow) slow=1 && shift ;;
        --keep) keep=1 && shift ;;
        *) die "unknown option: $1" ;;
    esac
done

[ -f "$to/docker-compose.yml" ] || die "no docker-compose.yml in $to"
to=$(cd "$to" && pwd)
for tool in docker git jq openssl pnpm; do
    command -v "$tool" >/dev/null || die "$tool is not on PATH"
done
docker info >/dev/null 2>&1 || die "Docker does not answer"
[ -d "$root/tests/self-hosted/node_modules" ] || die "run pnpm install in $root first"

# The suite and Docker Compose must only ever see the stack made here.
unset COMPOSE_FILE COMPOSE_PROJECT_NAME SUPABASE_REPO_URL \
    SELF_HOSTED_DIR SELF_HOSTED_BASE_URL SELF_HOSTED_DB_HOST SELF_HOSTED_DOCKER \
    SELF_HOSTED_DISRUPTIVE SELF_HOSTED_SLOW SELF_HOSTED_STATE_DIR \
    SELF_HOSTED_EXPECT_CONFIG SELF_HOSTED_REALTIME_SOAK_MINUTES

# --- the release to start from -----------------------------------------------

if [ -z "$from" ]; then
    # The tags of this clone count too: the ones of origin can be behind, as in a fork.
    from=$({
        git -C "$root" ls-remote --tags --refs origin 'self-hosted/v*' 2>/dev/null |
            sed 's#^.*refs/tags/##'
        git -C "$root" tag -l 'self-hosted/v*'
    } | sort -V | tail -n 1)
    [ -n "$from" ] || die "no self-hosted/v* tag found (name one with --from)"
fi
if ! git -C "$root" rev-parse -q --verify "$from^{commit}" >/dev/null; then
    # A shallow clone stays shallow. A full one must not become shallow.
    depth=
    [ "$(git -C "$root" rev-parse --is-shallow-repository)" = false ] || depth=--depth=1
    git -C "$root" fetch -q $depth origin "refs/tags/$from:refs/tags/$from" ||
        die "could not fetch $from"
fi

# --- scratch directory and teardown ------------------------------------------

work=$(mktemp -d "${TMPDIR:-/tmp}/self-hosted-upgrade.XXXXXX")
work=$(cd "$work" && pwd -P)
stack=$work/docker
project=sh-upgrade-$(date +%Y%m%d%H%M%S)-$$
started=$(date +%s)
up=0

teardown() {
    status=$?
    trap - EXIT
    echo
    echo "elapsed: $(($(date +%s) - started))s"
    # down.yml is the config as it was started. The compose files of the stack
    # may no longer parse, for example with conflict markers in them.
    if [ "$keep" = 1 ] && [ "$up" = 1 ]; then
        echo "stack kept. Directory: $stack"
        echo "state of the data: $work/state"
        echo "remove it with: docker compose -p $project -f $work/down.yml down -v --remove-orphans"
        exit "$status"
    fi
    if [ "$up" = 1 ]; then
        docker compose -p "$project" -f "$work/down.yml" down -v --remove-orphans >"$work/down.log" 2>&1 || {
            echo "Error: could not remove the stack, see $work/down.log" >&2
            exit 1
        }
    fi
    # Database files can belong to the user of the container.
    if ! rm -rf "$work" 2>/dev/null; then
        docker run --rm -v "$work:/w" alpine sh -c 'rm -rf /w/docker' >/dev/null 2>&1 || true
        rm -rf "$work" || echo "Warning: could not remove $work" >&2
    fi
    exit "$status"
}
trap teardown EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

section() {
    echo
    echo "=== $1 ($(($(date +%s) - started))s)"
}

# --- start the previous release ----------------------------------------------

section "start $from"
mkdir "$work/from"
# Through a file, not a pipe: a failure of git then stops the script. In a
# partial clone, git fetches the files of the release here.
git -C "$root" archive -o "$work/from.tar" "$from" docker || die "could not read docker/ of $from"
tar -x -f "$work/from.tar" -C "$work/from"
rm -f "$work/from.tar"
[ -f "$work/from/docker/docker-compose.yml" ] || die "$from has no docker/"
cp -R "$work/from/docker" "$stack"
mkdir -p "$stack/volumes/storage"

names=$(grep -hoE 'container_name: *[^ ]+' "$stack"/docker-compose*.yml | awk '{print $2}' | sort -u)
existing=$(docker ps -a --format '{{.Names}}' | grep -xF "$names" || true)
[ -z "$existing" ] || die "containers of a stack already exist: $(echo "$existing" | tr '\n' ' ')"

# The key generators print the keys they make, so their output is not shown.
(
    cd "$stack" &&
        cp .env.example .env &&
        sh utils/generate-keys.sh --update-env &&
        sh utils/add-new-auth-keys.sh --update-env
) >/dev/null 2>&1 || die "could not generate the keys"

set_env() {
    grep -v "^$1=" "$stack/.env" >"$stack/.env.tmp" || true
    echo "$1=$2" >>"$stack/.env.tmp"
    mv "$stack/.env.tmp" "$stack/.env"
}
set_env COMPOSE_PROJECT_NAME "$project"
export COMPOSE_PROJECT_NAME="$project"

# Supavisor raises its limit of open files at start, which fails on a host with
# a lower hard limit, such as a CI runner. A file of its own, which update.sh
# does not touch, leaves the compose files of the release as they are.
cat >"$stack/docker-compose.upgrade-test.yml" <<'EOF'
services:
  supavisor:
    environment:
      RLIMIT_NOFILE: 1024
EOF
set_env COMPOSE_FILE docker-compose.yml:docker-compose.upgrade-test.yml
for name in $configs; do
    (cd "$stack" && sh run.sh config add "$name") >/dev/null || die "no override named $name in $from"
done

# save_config: keep what teardown needs. It holds the keys, as .env does.
save_config() {
    (cd "$stack" && docker compose config) >"$work/down.yml" || die "docker compose config failed"
}
# list_images: what each service of the stack runs
list_images() {
    echo "images: $( (cd "$stack" && docker compose ps --format '{{.Service}}={{.Image}}') | sort | tr '\n' ' ')"
}

save_config
up=1
(cd "$stack" && docker compose up -d --quiet-pull --wait --wait-timeout 300) || {
    (cd "$stack" && docker compose ps -a)
    die "$from did not start"
}
list_images

# --- run the suite -----------------------------------------------------------

# run_suite <pnpm script> <slow: 0 or 1> [vitest arguments]
run_suite() {
    script=$1 slow_cases=$2
    shift 2
    (
        cd "$root" &&
            SELF_HOSTED_DIR=$stack SELF_HOSTED_DISPOSABLE=1 SELF_HOSTED_DOCKER=1 SELF_HOSTED_DISRUPTIVE=1 \
                SELF_HOSTED_SLOW=$slow_cases SELF_HOSTED_STATE_DIR=$work/state \
                pnpm "$script" "$@"
    )
}

# The suite is the one of the new version, so it can expect behavior that the
# previous release doesn't have. The result is for comparison with the run
# after the update, and fails nothing. With the reporter named, a failure
# here is not also reported as an error of a GitHub Actions job.
section "baseline suite on $from"
if run_suite test:self-hosted:smoke 0 --reporter=tree; then
    baseline="passed"
else
    baseline="FAILED (reported only)"
fi

section "seed"
run_suite test:self-hosted:upgrade 0 upgrade/seed || die "could not write the data"

# --- update, as a user does --------------------------------------------------

# update.sh reads both versions from a git repository. Release-style tag names
# make it apply the entries of upgrades.json as for a real release.
case $from in
    self-hosted/v*) from_tag=$from ;;
    *) from_tag=self-hosted/v0.0.0 ;;
esac
if [ -z "$to_tag" ]; then
    version=${from_tag#self-hosted/v}
    next=${version%.*}.$((${version##*.} + 1))
    # A change can announce a later version than the next patch.
    listed=$(jq -r 'keys[] | select(test("^[0-9]"))' "$to/upgrades.json" 2>/dev/null || true)
    next=$(printf '%s\n%s\n' "$next" "$listed" | sort -V | tail -n 1)
    to_tag=self-hosted/v$next
fi

section "update.sh from $from_tag to $to_tag"
repo=$work/repo
(
    # The scratch repository must not pick up the settings of this host.
    export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
    export GIT_AUTHOR_NAME=upgrade-test GIT_AUTHOR_EMAIL=upgrade-test@localhost
    export GIT_COMMITTER_NAME=upgrade-test GIT_COMMITTER_EMAIL=upgrade-test@localhost

    git init -q "$repo"
    git -C "$repo" config uploadpack.allowFilter true
    cp -R "$work/from/docker" "$repo/docker"
    git -C "$repo" add -A
    git -C "$repo" commit -qm from
    git -C "$repo" tag "$from_tag"

    rm -rf "$repo/docker"
    mkdir "$repo/docker"
    (cd "$to" && tar -cf - --exclude ./.env --exclude ./volumes/db/data --exclude ./volumes/storage .) |
        (cd "$repo/docker" && tar -xf -)
    git -C "$repo" add -A
    git -C "$repo" commit -qm to --allow-empty
    git -C "$repo" tag "$to_tag"
)
# Not in the block above: a || after it would switch off set -e inside it.
(
    cd "$stack" &&
        GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 SUPABASE_REPO_URL=file://$repo \
            sh update.sh --from "$from_tag" --to "$to_tag" --yes
) || die "update.sh failed"

# update.sh exits with an error for a conflict. This also covers a version of
# it that would not.
markers=$(
    cd "$stack" &&
        find . \( -path ./volumes/db/data -o -path ./volumes/storage -o -path ./backups \) -prune -o \
            -type f \( -name 'docker-compose*.yml' -o -path './volumes/*' \) \
            -exec grep -lE '^(<<<<<<< yours \(|>>>>>>> new \()' {} +
) || true
[ -z "$markers" ] || die "update.sh left conflict markers in: $(echo "$markers" | tr '\n' ' ')"

# As in update.sh: a release tag is recorded by name, anything else by commit.
case ${to_tag#self-hosted/} in
    v[0-9]*.[0-9]* | [0-9]*.[0-9]*) stamp=$to_tag ;;
    *) stamp=$(git -C "$repo" rev-parse "$to_tag^{commit}") ;;
esac
recorded=$(sed -n 's/^ref=//p' "$stack/.supabase-version")
[ "$recorded" = "$stamp" ] || die "update.sh recorded the version '$recorded', not '$stamp'"

# --- recreate and check ------------------------------------------------------

section "recreate"
(cd "$stack" && sh run.sh pull --quiet && sh run.sh recreate) || {
    (cd "$stack" && docker compose ps -a)
    die "the updated stack did not start"
}
save_config
list_images

# The previous release passes most of the checks below too, so they don't show
# that the update arrived. The images to expect come from the files of the
# target, not from the ones that update.sh merged.
cp "$stack/.env" "$stack/docker-compose.upgrade-test.yml" "$repo/docker/"
(cd "$repo/docker" && docker compose config --format json) >"$work/target.json" ||
    die "docker compose config failed for the target"
jq -r '.services | to_entries[] | "\(.key)=\(.value.image)"' "$work/target.json" |
    sort >"$work/images.expected"
# -a: a one-shot service, such as a bucket setup job, has exited by now.
(cd "$stack" && docker compose ps -a --format '{{.Service}}={{.Image}}') | sort >"$work/images.actual"
[ -s "$work/images.expected" ] || die "the target has no services"
diff "$work/images.expected" "$work/images.actual" ||
    die "the containers don't run the images of the target (<: expected, >: running)"
echo "every container runs the image of the target"

failed=''
# check <label> <command...>: run it and note a failure, then go on
check() {
    label=$1
    shift
    section "$label"
    "$@" || failed="$failed
  $label"
}
in_stack() { (cd "$stack" && "$@"); }

# The health group waits until the gateway reaches every service.
check "gateway ready" run_suite test:self-hosted:smoke 0 smoke/health
check "data from before the update" run_suite test:self-hosted:upgrade 0 upgrade/verify
check "suite after the update" run_suite test:self-hosted:smoke "$slow"
check "container logs" in_stack sh tests/test-container-logs.sh
check "user check" in_stack sh tests/test-self-hosted.sh

# Also a check: data from before the update can be deleted. It stays after a
# failure and with --keep, so that the stack can be checked again.
if [ -z "$failed" ] && [ "$keep" = 0 ]; then
    check "delete the data from before the update" run_suite test:self-hosted:upgrade 0 upgrade/cleanup
fi

section "result: $from_tag to $to_tag"
echo "baseline suite: $baseline"
if [ -n "$failed" ]; then
    echo "failed:$failed"
    exit 1
fi
echo "passed"
