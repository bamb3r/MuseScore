#!/bin/sh
# EXTF-22: runs the at_cli extension from the command line, for one file and for a batch job,
# and checks the text it adds is in the output files. Exit 0 = all passed.
# Usage: run_cli_check.sh <work dir>
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../../../.." && pwd)"
APP="$(find "$ROOT/builds/ninja-relwithdebinfo/install" -type f -path "*Contents/MacOS/mscore*" | head -1)"
W="$1"; rm -rf "$W"; mkdir -p "$W/ud" "$W/o0" "$W/o1" "$W/o2" "$W/o3"
"$HERE/install_fixture.sh" at_cli "$W/ud"
cp "$ROOT/vtest/scores/accidental-1.mscx" "$W/in1.mscx"
cp "$ROOT/vtest/scores/accidental-10.mscx" "$W/in2.mscx"
fail=0
check() { if grep -q "AT CLI Title" "$1"; then echo "PASS $2"; else echo "FAIL $2"; fail=1; fi; }
"$APP" --user-data-dir "$W/ud" -o "$W/o0/control.mscx" "$W/in1.mscx" >/dev/null 2>&1
if grep -q "AT CLI Title" "$W/o0/control.mscx"; then echo "FAIL control has the text"; fail=1; else echo "PASS control without --extension has no text"; fi
"$APP" --user-data-dir "$W/ud" -o "$W/o1/one.mscx" --extension "extension://at/cli?action=main" "$W/in1.mscx" > "$W/file.log" 2>&1
echo "file convert exit $?"; check "$W/o1/one.mscx" "file convert"
cat > "$W/job.json" <<J
[ {"in": "$W/in1.mscx", "out": "$W/o2/b1.mscx"}, {"in": "$W/in2.mscx", "out": ["$W/o3/b2.mscx", "$W/o3/b2.pdf"]} ]
J
"$APP" --user-data-dir "$W/ud" -j "$W/job.json" --extension "extension://at/cli?action=main" > "$W/batch.log" 2>&1
echo "batch exit $?"; check "$W/o2/b1.mscx" "batch score 1"; check "$W/o3/b2.mscx" "batch score 2"
[ -s "$W/o3/b2.pdf" ] && echo "PASS batch pdf written" || { echo "FAIL batch pdf"; fail=1; }
exit $fail
