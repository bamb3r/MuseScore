#!/usr/bin/env bash
# Takes the combined scores saved by AT_SharedStaves_2_part3.js, converts them to .mscx with the built app,
# writes style variants (as the Style dialog would set them) and renders all of them like vtest does.
set -u
ROOT="$(cd "$(dirname "$0")/../../../../.." && pwd)"
AT="$ROOT/tools/acceptancetest"
APP="$ROOT/builds/ninja-relwithdebinfo/install/mscore.app/Contents/MacOS/mscore"
SAVED="$AT/logs/testflow/AT_SharedStaves_2_part3/userdata"
OUT="$AT/vtest/scores/MSS-3_part2_shared"
rm -rf "$OUT"; mkdir -p "$OUT"

conv() { # saved-name-part, out-name
    local f; f=$(find "$SAVED" -name "*_$1" | sort | tail -1)
    "$APP" -o "$OUT/$2" "$f" >/dev/null 2>&1
}
variant() { # base, new, style tags...
    local base="$1" new="$2"; shift 2
    python3 - "$OUT/$base" "$OUT/$new" "$@" <<'EOF'
import sys
src, dst, tags = sys.argv[1], sys.argv[2], sys.argv[3:]
s = open(src).read()
tags = ["enableStaveSharing=1"] + tags
ins = "".join(f"\n      <{t.split('=')[0]}>{t.split('=', 1)[1]}</{t.split('=')[0]}>" for t in tags)
s = s.replace("<Score>", "<Score>\n    <Style>" + ins + "\n      </Style>", 1)
open(dst, "w").write(s)
EOF
}

conv SHAR-33_horns_1-4_combined.mscz SHAR-33_horns_default_base.mscx
variant SHAR-33_horns_default_base.mscx SHAR-33_horns_default.mscx
variant SHAR-33_horns_default.mscx SHAR-33_horns_hyphen_off.mscx instrumentNumeralsHyphenEnable=0 sharedOnStaffNumeralsHyphenEnable=0
variant SHAR-33_horns_default.mscx SHAR-33_horns_hyphen_threshold2.mscx instrumentNumeralsHyphenThreshold=2
variant SHAR-33_horns_default.mscx SHAR-35_unison_text_custom.mscx "textForUnisonLabel=unis. "
conv SHAR-34_flutes_1-2_combined.mscz SHAR-34_flutes_1-2_horizontal_base.mscx
variant SHAR-34_flutes_1-2_horizontal_base.mscx SHAR-34_flutes_1-2_horizontal.mscx
variant SHAR-34_flutes_1-2_horizontal.mscx SHAR-34_flutes_1-2_vertical.mscx instrumentNumeralsOrientation=vertical
variant SHAR-34_flutes_1-2_horizontal.mscx SHAR-34_flutes_1-2_trailing_dot.mscx instrumentNumeralsTrailingDotSingle=1 instrumentNumeralsTrailingDotMultiple=1
variant SHAR-34_flutes_1-2_horizontal.mscx SHAR-33_flutes_1-2_hyphen_off.mscx instrumentNumeralsHyphenEnable=0
variant SHAR-34_flutes_1-2_horizontal.mscx SHAR-33_flutes_1-2_hyphen_threshold2.mscx instrumentNumeralsHyphenThreshold=2
conv SHAR-34_flutes_1-3_combined.mscz SHAR-34_flutes_1-3_default_base.mscx
variant SHAR-34_flutes_1-3_default_base.mscx SHAR-34_flutes_1-3_default.mscx
variant SHAR-34_flutes_1-3_default.mscx SHAR-34_flutes_1-3_voice.mscx instrumentNumeralsOrientation=voice
variant SHAR-34_flutes_1-3_default.mscx SHAR-34_flutes_1-3_voice_dot.mscx instrumentNumeralsOrientation=voice instrumentNumeralsTrailingDotMultiple=1 instrumentNumeralsTrailingDotSingle=1
conv SHAR-36_clarinets_2-3_to_bass_combined.mscz SHAR-36_clarinets_default_base.mscx
variant SHAR-36_clarinets_default_base.mscx SHAR-36_clarinets_default.mscx
variant SHAR-36_clarinets_default.mscx SHAR-36_clarinets_onstaff_style.mscx sharedOnStaffNumeralsFollowInstrumentNumerals=0 sharedOnStaffNumeralsHyphenEnable=0 sharedOnStaffNumeralsTrailingDotMultiple=1
conv SHAR-37_clarinet_3_to_bass_combined.mscz SHAR-37_clarinets_default_base.mscx
variant SHAR-37_clarinets_default_base.mscx SHAR-37_clarinets_default.mscx
rm -f "$OUT"/*_base.mscx
rm -rf "$OUT/META-INF" "$OUT/Thumbnails" "$OUT"/*.json "$OUT"/*.mss
ls "$OUT"
cd "$ROOT"
bash vtest/vtest-generate-pngs.sh -m "$APP" -s "$OUT" -o "$AT/vtest/renders/MSS-3_part2_shared"
