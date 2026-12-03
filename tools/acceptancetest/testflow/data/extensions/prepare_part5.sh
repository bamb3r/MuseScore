#!/bin/sh
# Prepares the user data folder of AT_Extensions_part5: AT Macro, AT Multi and the 3.x plugin AT Legacy installed and on.
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../../../../.." && pwd)"
UD="$ROOT/tools/acceptancetest/logs/testflow/AT_Extensions_part5/userdata"
rm -rf "$ROOT/tools/acceptancetest/logs/testflow/AT_Extensions_part5"
"$HERE/install_fixture.sh" at_macro_v10 "$UD" at_macro
"$HERE/install_fixture.sh" at_multi "$UD"
"$HERE/install_fixture.sh" legacy "$UD"
cat > "$UD/AppData/extensions/config.json" <<J
[ {"uri": "extension://at/macro", "enabled": true}, {"uri": "extension://at/multi", "enabled": true},
  {"uri": "extension://plugin/v1/at_legacy-qml", "enabled": true} ]
J
