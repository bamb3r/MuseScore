#!/usr/bin/env bash
# Runs one Testflow test case (an AT_*.js file under tools/acceptancetest/testflow, or a TC name from
# share/testflowscripts) the way CI does: through muse/buildscripts/ci/testflow/run_testflow.cmake.
#
# Only one GUI run at a time: several agents share this machine and the app takes keyboard focus,
# so the run waits for a lock (tools/acceptancetest/.lock).
#
# No --scripts_dir is passed, so the app's installed testflowscripts stay the default search path:
# require("steps/X.js") looks next to the test file first (tools/acceptancetest/testflow/steps/),
# then in the installed share/testflowscripts/steps/. Nothing is copied into share/.
#
# Usage: tools/acceptancetest/run_at.sh <test file or TC name> [timeout sec, default 600]
# Results: tools/acceptancetest/logs/testflow/<name>/output.log, result.cmake, userdata/

set -u
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
AT="$ROOT/tools/acceptancetest"
CASE="$1"
TIMEOUT="${2:-600}"

if [[ -f "$CASE" ]]; then
    CASE="$(cd "$(dirname "$CASE")" && pwd)/$(basename "$CASE")"
fi

APP="$(find "$ROOT/builds/ninja-relwithdebinfo/install" -type f -path "*Contents/MacOS/mscore*" 2>/dev/null | head -1)"
if [[ -z "$APP" ]]; then
    echo "run_at: no installed app under builds/ninja-relwithdebinfo/install (is the build finished?)" >&2
    exit 2
fi

LOCK="$AT/.lock"
while ! mkdir "$LOCK" 2>/dev/null; do
    pid="$(cat "$LOCK/pid" 2>/dev/null || true)"
    if [[ -n "$pid" ]] && ! kill -0 "$pid" 2>/dev/null; then
        rm -rf "$LOCK"   # stale lock from a run that died
        continue
    fi
    sleep 5
done
echo $$ > "$LOCK/pid"

# Keep the app's windows on the VS Code display (or AT_SCREEN), not another monitor
"$AT/keep_on_screen.sh" $$ &
KEEPER=$!
trap 'kill $KEEPER 2>/dev/null; rm -rf "$LOCK"' EXIT

mkdir -p "$AT/logs/testflow"
cmake -P "$ROOT/muse/buildscripts/ci/testflow/run_testflow.cmake" \
    --app "$APP" \
    --test_case "$CASE" \
    --timeout "$TIMEOUT" \
    --output_dir "$AT/logs/testflow"
status=$?

name="$(basename "$CASE" .js)"
echo "run_at: $name exit $status; log: $AT/logs/testflow/$name/output.log"
exit $status
