#!/usr/bin/env bash
# Runs one AT_Automation_2*.js through run_at.sh with the environment its checks need (see steps/Automation2_Helpers.js).
# Usage: tools/acceptancetest/testflow/Automation2_run.sh AT_Automation_2_part1 [timeout]
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
AT="$(cd "$HERE/.." && pwd)"
NAME="$1"; TIMEOUT="${2:-600}"
export MUSE_TESTFLOW_FILES_PATH="$HERE/data"
export MUSE_TESTFLOW_DATA_PATH="$AT/logs/testflow/$NAME.automation2_data"
export AT_AUTOMATION2_DIR="$HERE"
export AT_AUTOMATION2_LOG="$AT/logs/testflow/$NAME.automation2_check.log"
rm -rf "$MUSE_TESTFLOW_DATA_PATH"; mkdir -p "$MUSE_TESTFLOW_DATA_PATH"
: > "$AT_AUTOMATION2_LOG"
"$AT/run_at.sh" "$HERE/$NAME.js" "$TIMEOUT"
status=$?
echo "checker log: $AT_AUTOMATION2_LOG"
grep -E 'scenario|RESULT|NOT FOUND' "$AT_AUTOMATION2_LOG" | grep -v 'scenario exists' | grep -v 'RESULT exists'
exit $status
