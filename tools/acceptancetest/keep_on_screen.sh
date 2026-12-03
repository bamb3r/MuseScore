#!/usr/bin/env bash
# Keeps every window of the installed test app (builds/*/install/mscore.app) on one display while <pid> runs (macOS, needs Accessibility
# permission for the terminal). The display: the one holding the VS Code window when it starts, or the
# main display; override with AT_SCREEN="x y w h" (System Events coordinates: top-left of the main display is 0 0).
#
# Usage: keep_on_screen.sh <pid of run_at.sh>   (run_at.sh starts it in the background)

PID="$1"

if [[ -n "${AT_SCREEN:-}" ]]; then
    read -r SX SY SW SH <<< "$AT_SCREEN"
else
    read -r SX SY SW SH <<< "$(osascript -l JavaScript <<'EOF' 2>/dev/null
ObjC.import("AppKit")
var screens = $.NSScreen.screens
var mainH = screens.objectAtIndex(0).frame.size.height
// NSScreen frames are bottom-left based; System Events uses top-left of the main display
function topLeft(f) { return [f.origin.x, mainH - (f.origin.y + f.size.height), f.size.width, f.size.height] }
var target = topLeft(screens.objectAtIndex(0).frame)
try {
    var se = Application("System Events")
    var code = se.applicationProcesses.whose({name: "Code"})[0]
    var p = code.windows[0].position()
    for (var i = 0; i < screens.count; ++i) {
        var r = topLeft(screens.objectAtIndex(i).frame)
        if (p[0] >= r[0] && p[0] < r[0] + r[2] && p[1] >= r[1] - 40 && p[1] < r[1] + r[3]) { target = r; break }
    }
} catch (e) {}
target.join(" ")
EOF
)"
fi
[[ -z "$SW" ]] && exit 0

while kill -0 "$PID" 2>/dev/null; do
    for APP_PID in $(pgrep -f "install/mscore.app/Contents/MacOS/mscore"); do
    osascript - "$APP_PID" "$SX" "$SY" "$SW" "$SH" <<'EOF' >/dev/null 2>&1
on run argv
    set {pid, sx, sy, sw, sh} to {item 1 of argv as integer, item 2 of argv as integer, item 3 of argv as integer, item 4 of argv as integer, item 5 of argv as integer}
    tell application "System Events"
        set procs to (every application process whose unix id is pid)
        if procs is {} then return
        repeat with w in windows of (item 1 of procs)
            set {x, y} to position of w
            set {ww, wh} to size of w
            if x < sx or y < sy or x + ww > sx + sw + 20 or y > sy + sh - 40 then
                set nx to sx + ((sw - ww) div 2)
                set ny to sy + 30 + ((sh - wh) div 2)
                if nx < sx then set nx to sx
                if ny < sy + 30 then set ny to sy + 30
                set position of w to {nx, ny}
            end if
        end repeat
    end tell
end run
EOF
    done
    sleep 1
done
