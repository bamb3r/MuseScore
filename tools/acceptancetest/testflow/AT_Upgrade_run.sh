#!/usr/bin/env bash
# MSS-469: runs AT_Upgrade.js against a fake 4.7 user-data dir (data/MSS-469_userdata47), under the shared GUI lock,
# then reads the file version of the score the test saved and the MCP reply.
# Usage: tools/acceptancetest/testflow/AT_Upgrade_run.sh [timeout sec]
set -u
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
AT="$ROOT/tools/acceptancetest"
TIMEOUT="${1:-400}"
APP="$(find "$ROOT/builds/ninja-relwithdebinfo/install" -type f -path "*Contents/MacOS/mscore*" | head -1)"
OUT="$AT/logs/testflow/AT_Upgrade"
LOCK="$AT/.lock"
while ! mkdir "$LOCK" 2>/dev/null; do
    pid="$(cat "$LOCK/pid" 2>/dev/null || true)"
    if [[ -n "$pid" ]] && ! kill -0 "$pid" 2>/dev/null; then rm -rf "$LOCK"; continue; fi
    sleep 5
done
echo $$ > "$LOCK/pid"
trap 'rm -rf "$LOCK"' EXIT

rm -rf "$OUT" "$AT/logs/testflow/AT_Upgrade_mcp.txt"
mkdir -p "$OUT"
cp -R "$AT/testflow/data/MSS-469_userdata47" "$OUT/userdata"
"$APP" --user-data-dir "$OUT/userdata" --test-case "$AT/testflow/AT_Upgrade.js" --test-case-timeout "$TIMEOUT" > "$OUT/output.log" 2>&1
status=$?
echo "AT_Upgrade exit $status" | tee -a "$OUT/output.log"

echo "--- user shortcut files after the run:" | tee -a "$OUT/output.log"
find "$OUT/userdata/AppData" -maxdepth 2 -name 'shortcuts*' | tee -a "$OUT/output.log"
saved="$(find "$OUT/userdata" -name '*AT_Upgrade.mscz' | head -1)"
echo "--- saved score: $saved" | tee -a "$OUT/output.log"
if [[ -n "$saved" ]]; then
    unzip -p "$saved" '*.mscx' | head -3 | tee -a "$OUT/output.log"
fi
echo "--- MCP reply:" | tee -a "$OUT/output.log"
cat "$AT/logs/testflow/AT_Upgrade_mcp.txt" 2>/dev/null | head -c 1500 | tee -a "$OUT/output.log"; echo
exit $status
