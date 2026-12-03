#!/bin/sh
# For AT_Extensions_part5: run in the tester's terminal (which has the macOS Accessibility permission) while the test runs.
# When the test writes <temp>/at_ext/phase_<X>, records the app's Extensions menu to <out dir>/menu-<X>.txt.
# Usage: menu_watch.sh <out dir> [phases, default "A B C D"]
OUT="$1"; PHASES="${2:-A B C D}"
MARK="${TMPDIR:-/tmp}"; MARK="${MARK%/}/at_ext"; mkdir -p "$OUT"
for ph in $PHASES; do
    until [ -e "$MARK/phase_$ph" ]; do sleep 0.5; done
    pid=$(pgrep -n -f "mscore.app/Contents/MacOS/mscore --user-data-dir .*AT_Extensions_part5")
    sleep 1
    osascript -e "tell application \"System Events\" to tell (first process whose unix id is $pid) to get entire contents of menu 1 of menu bar item \"Extensions\" of menu bar 1" > "$OUT/menu-$ph.txt" 2>&1
    osascript -e "tell application \"System Events\" to tell (first process whose unix id is $pid) to get {name, enabled} of every menu item of entire contents of menu 1 of menu bar item \"Extensions\" of menu bar 1" > "$OUT/menu-$ph-enabled.txt" 2>&1
    echo "phase $ph recorded"
    rm -f "$MARK/phase_$ph"
done
