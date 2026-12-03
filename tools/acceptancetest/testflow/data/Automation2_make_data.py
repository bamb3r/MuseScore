#!/usr/bin/env python3
# Builds Automation2_points.mscz for AT_Automation_2.js (AUTO-30..58).
# One piano staff (header taken from src/engraving/tests/automation/data/dynamics.mscx), 4/4, 4 measures of
# quarter notes, a p dynamic on beat 1 of measure 1 (tick 0) and an f on beat 1 of measure 3 (tick 3840).
# automation.json holds two user (non-generated) Dynamics points on staff id 1:
#   tick 0   outValue 0.30, itemId = the p dynamic  -> "the point attached to the p, customised by the user"
#   tick 960 outValue 0.80, no itemId               -> "a point the user added by hand" (beat 3 of measure 1)
# Generated p = 0.425, f = 0.575, so 0.30 and 0.80 can't come from the score's own dynamics.
import io, json, os, sys, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
SRC = os.path.join(ROOT, "src/engraving/tests/automation/data/dynamics.mscx")

P_EID = "SlLW4SE5BTO_UPdOSG+PuaM"
F_EID = "IaaYvJII46L_IT83+svlSqF"

lines = open(SRC, encoding="utf-8").read().split("\n")
end_part = next(i for i, l in enumerate(lines) if l.strip() == "</Part>")
header = "\n".join(lines[: end_part + 1])
header = header.replace("<metaTag name=\"workTitle\">Untitled score</metaTag>",
                        "<metaTag name=\"workTitle\">AT Automation 2</metaTag>")

def chord(pitch=72, tpc=14):
    return ("          <Chord>\n            <durationType>quarter</durationType>\n"
            "            <Note>\n              <pitch>%d</pitch>\n              <tpc>%d</tpc>\n              </Note>\n"
            "            </Chord>\n") % (pitch, tpc)

def dynamic(sub, eid):
    return ("          <Dynamic>\n            <subtype>%s</subtype>\n            <eid>%s</eid>\n"
            "            </Dynamic>\n") % (sub, eid)

measures = []
for m in range(4):
    body = ""
    if m == 0:
        body += ("          <KeySig>\n            <concertKey>0</concertKey>\n            </KeySig>\n"
                 "          <TimeSig>\n            <sigN>4</sigN>\n            <sigD>4</sigD>\n            </TimeSig>\n")
        body += dynamic("p", P_EID)
    if m == 2:
        body += dynamic("f", F_EID)
    for b in range(4):
        body += chord()
    if m == 3:
        body += "          <BarLine>\n            <subtype>end</subtype>\n            </BarLine>\n"
    measures.append("      <Measure>\n        <voice>\n" + body + "          </voice>\n        </Measure>\n")

mscx = header + "\n    <Staff id=\"1\">\n" + "".join(measures) + "      </Staff>\n    </Score>\n  </museScore>\n"

automation = [{
    "type": "Dynamics",
    "staffId": "1",
    "points": [
        {"tick": 0, "inValueKind": "FromPrevious", "outValue": 0.30, "itemId": P_EID},
        {"tick": 960, "inValue": 0.80, "outValue": 0.80},
    ],
}]

out = os.path.join(HERE, "Automation2_points.mscz")
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("META-INF/container.xml",
               '<?xml version="1.0" encoding="UTF-8"?>\n<container>\n    <rootfiles>\n'
               '        <rootfile full-path="Automation2_points.mscx"/>\n    </rootfiles>\n</container>\n')
    z.writestr("Automation2_points.mscx", mscx)
    z.writestr("automation.json", json.dumps(automation, indent=4))
open(os.path.join(HERE, "Automation2_points.mscx"), "w", encoding="utf-8").write(mscx)
print("wrote", out)
