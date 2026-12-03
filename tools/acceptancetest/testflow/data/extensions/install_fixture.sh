#!/bin/sh
# Copies a fixture into a run's user data folder, filling in the paths the fixture scripts use.
# Usage: install_fixture.sh <fixture> <userdata dir> [<dest folder name>]
#   fixtures at_*: copied to <userdata>/AppData/extensions/<dest>
#   legacy:        its .qml files are copied to <userdata>/UserData/Plugins
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
FIX="$1"; UD="$2"; DEST="${3:-$1}"
ROOT="$(cd "$HERE/../../../../.." && pwd)"
MARK="${TMPDIR:-/tmp}"; MARK="${MARK%/}/at_ext"
OUTSIDE="$ROOT/tools/acceptancetest/logs/at_ext_outside"
mkdir -p "$MARK" "$OUTSIDE" "$UD/AppData/extensions" "$UD/UserData/Plugins"
if [ "$FIX" = "legacy" ]; then
    cp "$HERE/legacy/"*.qml "$UD/UserData/Plugins/"
    exit 0
fi
OWN="$UD/AppData/extensions/$DEST"
rm -rf "$OWN"; mkdir -p "$OWN"
cp -R "$HERE/$FIX/." "$OWN/"
for f in "$OWN"/*.js "$OWN"/*.qml "$OWN"/*.json; do
    [ -f "$f" ] || continue
    sed -i '' -e "s|__MARK__|$MARK|g" -e "s|__OWN__|$OWN|g" -e "s|__EXT__|$UD/AppData/extensions|g" \
        -e "s|__PLUGINS__|$UD/UserData/Plugins|g" -e "s|__USERDATA__|$UD/UserData|g" -e "s|__OUTSIDE__|$OUTSIDE|g" "$f"
done
