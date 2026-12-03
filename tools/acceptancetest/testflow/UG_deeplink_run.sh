#!/usr/bin/env bash
# MSS-470 UG-01/UG-05: start the app the way the OS hands it a UG deep link (the url as the first argument,
# as on Windows/Linux; macOS sends the same url through QFileOpenEvent -> the same project/open command),
# with a throwaway user data dir, and record what the app does with it. Offline: the url is never fetched by this script.
# Takes the shared GUI lock (tools/acceptancetest/.lock) like run_at.sh.
#
# Usage: tools/acceptancetest/testflow/UG_deeplink_run.sh [seconds to watch, default 25]
# Result: tools/acceptancetest/logs/ug-deeplink/{app.log,stdout.log,summary.txt}

set -u
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
AT="$ROOT/tools/acceptancetest"
WATCH="${1:-25}"
OUT="$AT/logs/ug-deeplink"
URL='musescore://open-file?url=https%3A%2F%2Ftabs.ultimate-guitar.com%2Fdownload%2Fpublic%2F123456&token=at-test-token&source=ug_customize&tab_id=123456&utm_source=ug&utm_medium=customize'

APP="$(find "$ROOT/builds/ninja-relwithdebinfo/install" -type f -path "*Contents/MacOS/mscore*" 2>/dev/null | head -1)"
[[ -z "$APP" ]] && { echo "no app" >&2; exit 2; }

LOCK="$AT/.lock"
while ! mkdir "$LOCK" 2>/dev/null; do
    pid="$(cat "$LOCK/pid" 2>/dev/null || true)"
    if [[ -n "$pid" ]] && ! kill -0 "$pid" 2>/dev/null; then rm -rf "$LOCK"; continue; fi
    sleep 5
done
echo $$ > "$LOCK/pid"
trap 'rm -rf "$LOCK"' EXIT

mkdir -p "$OUT"
UD="$(mktemp -d "${TMPDIR:-/tmp}/ug-deeplink-ud.XXXXXX")"
"$APP" --user-data-dir "$UD" "$URL" > "$OUT/stdout.log" 2>&1 &
APP_PID=$!
sleep "$WATCH"
if kill -0 "$APP_PID" 2>/dev/null; then state="running after ${WATCH}s"; kill "$APP_PID"; sleep 3; kill -9 "$APP_PID" 2>/dev/null; else wait "$APP_PID"; state="exited with $?"; fi

LOGF="$(ls -t "$UD"/AppData/logs/*.log 2>/dev/null | head -1)"
[[ -n "$LOGF" ]] && cp "$LOGF" "$OUT/app.log"
{
    echo "url: $URL"
    echo "app: $state"
    echo "--- open attempts / errors:"
    grep -E "Try open project|UnsupportedUrl|Unsupported|open-file|ultimate|openProject|ERROR .*Project" "$OUT/app.log" | cut -c1-300
    echo "--- network requests to ultimate-guitar in the log:"
    grep -ci "ultimate-guitar.com/download" "$OUT/app.log" || true
} > "$OUT/summary.txt"
cat "$OUT/summary.txt"
