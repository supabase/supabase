#!/bin/sh

set -e

auto_confirm=0

confirm () {
    if [ "$auto_confirm" = "1" ]; then
        return 0
    fi

    printf "Are you sure you want to proceed? (y/N) "
    read -r REPLY
    case "$REPLY" in
        [Yy])
            ;;
        *)
            echo "Script canceled."
            exit 1
            ;;
    esac
}

# Compose files to tear down: docker-compose.yml, the override files enabled
# in .env (COMPOSE_FILE), and the dev override. Without the enabled overrides,
# "down -v" leaves their named volumes behind.
compose_files () {
    files="docker-compose.yml"
    enabled=$(grep '^[[:space:]]*COMPOSE_FILE[[:space:]]*=' .env | head -n1 | cut -d= -f2- | tr -d "\r" | sed 's/^[[:space:]]*//')
    # Read the value the way Compose does: a quoted value ends at the closing
    # quote, an unquoted one at an inline comment.
    case "$enabled" in
        \"*) enabled="${enabled#\"}"; enabled="${enabled%%\"*}" ;;
        \'*) enabled="${enabled#\'}"; enabled="${enabled%%\'*}" ;;
        *)   enabled=$(printf '%s\n' "$enabled" | sed 's/[[:space:]]#.*$//; s/[[:space:]]*$//') ;;
    esac
    OLD_IFS=$IFS
    IFS=:
    for f in $enabled; do
        f="${f#./}"
        if [ "$f" != "docker-compose.yml" ] && [ -f "$f" ]; then
            files="$files:$f"
        fi
    done
    IFS=$OLD_IFS
    echo "$files:./dev/docker-compose.dev.yml"
}

if [ "$1" = "-y" ]; then
    auto_confirm=1
fi

echo ""
echo "*** WARNING: This will remove all containers and container data, and optionally reset .env ***"
echo ""

confirm

echo "===> Stopping and removing all containers..."

if [ -f ".env" ]; then
    COMPOSE_FILE="$(compose_files)" docker compose down -v --remove-orphans
elif [ -f ".env.example" ]; then
    echo "No .env found, using .env.example for docker compose down..."
    docker compose --env-file .env.example -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v --remove-orphans
else
    echo "Skipping 'docker compose down' because there's no env-file."
fi

echo "===> Cleaning up bind-mounted directories..."
BIND_MOUNTS="./volumes/db/data ./volumes/storage"

for dir in $BIND_MOUNTS; do
    if [ -d "$dir" ]; then
        echo "Removing $dir..."
        confirm
        rm -rf "$dir"
    else
        echo "$dir not found."
    fi
done

mkdir -p ./volumes/storage
touch ./volumes/storage/.gitkeep

echo "===> Resetting .env file (will save backup to .env.old)..."
confirm
if [ -f ".env" ] || [ -L ".env" ]; then
    echo "Renaming existing .env file to .env.old"
    mv .env .env.old
else
    echo "No .env file found."
fi

if [ -f ".env.example" ]; then
    echo "===> Copying .env.example to .env"
    cp .env.example .env
else
    echo "No .env.example found, can't restore .env to default values."
fi

echo "Cleanup complete!"
echo "Re-run 'docker compose pull' to update images."
echo ""
