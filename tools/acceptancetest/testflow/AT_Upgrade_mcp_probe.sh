#!/usr/bin/env bash
# MSS-469 UPG-05: starts the GUI app (throwaway --user-data-dir, under the shared GUI lock), asks the MCP server on
# 127.0.0.1:2212 for initialize + tools/list from outside the app, then quits the app.
set -u
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
AT="$ROOT/tools/acceptancetest"
APP="$(find "$ROOT/builds/ninja-relwithdebinfo/install" -type f -path "*Contents/MacOS/mscore*" | head -1)"
OUT="$AT/logs/testflow/AT_Upgrade_mcp_probe"
LOCK="$AT/.lock"
while ! mkdir "$LOCK" 2>/dev/null; do
    pid="$(cat "$LOCK/pid" 2>/dev/null || true)"
    if [[ -n "$pid" ]] && ! kill -0 "$pid" 2>/dev/null; then rm -rf "$LOCK"; continue; fi
    sleep 5
done
echo $$ > "$LOCK/pid"
rm -rf "$OUT"; mkdir -p "$OUT"
"$APP" --user-data-dir "$OUT/userdata" > "$OUT/app.log" 2>&1 &
APP_PID=$!
trap 'kill $APP_PID 2>/dev/null; sleep 2; kill -9 $APP_PID 2>/dev/null; rm -rf "$LOCK"' EXIT
H=(-H "Content-Type: application/json" -H "Accept: application/json, text/event-stream")
for i in $(seq 1 60); do
    if curl -s -m 3 "${H[@]}" -o "$OUT/initialize.txt" -w '%{http_code}\n' \
        -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"at","version":"1"}}}' \
        http://127.0.0.1:2212/mcp > "$OUT/initialize.code"; then
        break
    fi
    sleep 1
done
echo "initialize http: $(cat "$OUT/initialize.code" 2>/dev/null)"; head -c 600 "$OUT/initialize.txt"; echo
curl -s -m 5 "${H[@]}" -d '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}' http://127.0.0.1:2212/mcp > "$OUT/tools_list.txt"
echo "tools/list bytes: $(wc -c < "$OUT/tools_list.txt")"; head -c 800 "$OUT/tools_list.txt"; echo
grep -o '"name":"[^"]*"' "$OUT/tools_list.txt" | wc -l | xargs echo "tool names:"
grep -i 'HttpTransport' "$OUT/app.log" "$OUT"/userdata/AppData/logs/*.log 2>/dev/null | head -3
