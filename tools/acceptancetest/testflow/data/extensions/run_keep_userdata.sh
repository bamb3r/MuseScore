#!/usr/bin/env bash
# Like tools/acceptancetest/run_at.sh (same lock), but keeps and reuses the user data folder, so a test can
# prepare it before the app starts or check what is left after a restart.
# Usage: run_keep_userdata.sh <test file> [timeout sec]
#   user data: tools/acceptancetest/logs/testflow/<name>/userdata (not cleaned), log: <name>/output-<n>.log
set -u
ROOT="$(cd "$(dirname "$0")/../../../../.." && pwd)"
AT="$ROOT/tools/acceptancetest"
CASE="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
TIMEOUT="${2:-300}"
APP="$(find "$ROOT/builds/ninja-relwithdebinfo/install" -type f -path "*Contents/MacOS/mscore*" | head -1)"
NAME="$(basename "$CASE" .js)"
DIR="$AT/logs/testflow/$NAME"; mkdir -p "$DIR/userdata"
LOCK="$AT/.lock"
while ! mkdir "$LOCK" 2>/dev/null; do
    pid="$(cat "$LOCK/pid" 2>/dev/null || true)"
    if [[ -n "$pid" ]] && ! kill -0 "$pid" 2>/dev/null; then rm -rf "$LOCK"; continue; fi
    sleep 5
done
echo $$ > "$LOCK/pid"; trap 'rm -rf "$LOCK"' EXIT
n=1; while [[ -e "$DIR/output-$n.log" ]]; do n=$((n+1)); done
ln -sf "output-$n.log" "$DIR/output.log"
"$APP" --user-data-dir "$DIR/userdata" --test-case "$CASE" --test-case-timeout "$TIMEOUT" > "$DIR/output-$n.log" 2>&1
status=$?
echo "run_keep_userdata: $NAME exit $status; log: $DIR/output-$n.log"
exit $status
