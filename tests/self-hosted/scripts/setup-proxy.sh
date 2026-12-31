#!/bin/sh
#
# Put Caddy or nginx in front of a test stack, with a certificate from a CA of
# the proxy's own for https://localhost, and copy that CA out. It changes the
# stack's .env, so it is for test stacks only. Needs ports 80 and 443.
#
# Usage:
#   sh tests/self-hosted/scripts/setup-proxy.sh <caddy|nginx> [ca file]
#
# The stack is docker/ of this checkout, or SELF_HOSTED_DIR. It needs a .env
# with keys, and may be running or not. A proxy that the stack already has is
# replaced. The CA goes to a new temporary directory unless a file is named.

set -eu

die() {
    echo "Error: $*" >&2
    exit 1
}

proxy=${1:-}
case $proxy in
    caddy)
        ca_in_container=/data/caddy/pki/authorities/local/root.crt
        ;;
    nginx)
        ca_in_container=/etc/local_ca/caCert.pem
        ;;
    *) die "usage: setup-proxy.sh <caddy|nginx> [ca file]" ;;
esac

stack=${SELF_HOSTED_DIR:-$(dirname "$0")/../../../docker}
ca_file=${2:-}
# A relative path is from where the script was called.
case $ca_file in
    "" | /*) ;;
    *) ca_file=$PWD/$ca_file ;;
esac
cd "$stack" || die "no such directory: $stack"
[ -f .env ] || die "no .env in $PWD"

env_value() {
    sed -n "s/^$1=//p" .env | tail -n 1 | tr -d '\r"'
}
case $(env_value PROXY_DOMAIN) in
    "" | localhost | your-domain.example.com) ;;
    *) die "PROXY_DOMAIN names a domain, so this is not a test stack. Nothing changed." ;;
esac
case $(env_value SUPABASE_PUBLIC_URL) in
    "" | http://localhost | http://localhost:* | https://localhost | http://127.0.0.1:*) ;;
    *) die "SUPABASE_PUBLIC_URL is not a localhost URL, so this is not a test stack. Nothing changed." ;;
esac

[ -n "$ca_file" ] || ca_file=$(mktemp -d)/proxy-ca.crt

# edit_env <sed script>: without a copy of .env next to it, which could replace
# a backup and would hold the keys
edit_env() {
    edited=$(sed "$1" .env)
    printf '%s\n' "$edited" >.env
}
set_env() {
    if grep -q "^$1=" .env; then
        edit_env "s|^$1=.*|$1=$2|"
    else
        printf '%s=%s\n' "$1" "$2" >>.env
    fi
}

set_env PROXY_DOMAIN localhost
set_env SUPABASE_PUBLIC_URL https://localhost
set_env API_EXTERNAL_URL https://localhost/auth/v1

# Only one proxy can have ports 80 and 443. "run.sh start" removes the
# container of the one that is taken out here.
test_override=tests/docker-compose.nginx.test.yml
edit_env '/^COMPOSE_FILE=/{
s|:docker-compose\.caddy\.yml||g
s|:docker-compose\.nginx\.yml||g
s|:tests/docker-compose\.nginx\.test\.yml||g
}'

sh run.sh config add "$proxy"
# config add takes only the override files next to docker-compose.yml.
if [ "$proxy" = nginx ] && ! grep -q "^COMPOSE_FILE=.*$test_override" .env; then
    edit_env "s|^COMPOSE_FILE=.*|&:$test_override|"
fi

sh run.sh start --quiet-pull --wait-timeout 180

# Neither proxy has a health check. nginx first generates its DH parameters and
# its certificate, and only port 80 answers until then.
tries=0
until docker compose cp "$proxy:$ca_in_container" "$ca_file" >/dev/null 2>&1 &&
    curl -s -o /dev/null --max-time 10 --cacert "$ca_file" https://localhost/; do
    tries=$((tries + 1))
    if [ "$tries" -ge 150 ]; then
        docker compose logs --tail 50 "$proxy" >&2
        die "https://localhost did not answer with a trusted certificate"
    fi
    sleep 2
done

echo "$proxy answers at https://localhost. Before you run the tests:"
echo "  export NODE_EXTRA_CA_CERTS='$ca_file'"
echo "For the user check, curl needs the same file in CURL_CA_BUNDLE."
# In a GitHub Actions job the later steps get the variable that adds a CA.
# CURL_CA_BUNDLE would replace curl's trust store for all of them.
if [ -n "${GITHUB_ENV:-}" ]; then
    printf 'NODE_EXTRA_CA_CERTS=%s\n' "$ca_file" >>"$GITHUB_ENV"
fi
