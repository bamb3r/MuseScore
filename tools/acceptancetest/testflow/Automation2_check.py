#!/usr/bin/env python3
# Checks the automation.json inside a score saved by AT_Automation_2*.js (api.testflow.saveProject).
# Called from the Testflow step through api.process.execute; the exit code is the result:
#   0 = expectation holds, 1 = it doesn't (product behaviour), 2 = file not found / unreadable (tooling).
# Every call prints what it found, so the log ($AT_AUTOMATION2_LOG) shows the evidence.
#
# Usage: Automation2_check.py <saved file suffix, e.g. auto32.mscz> <scenario>
# Saved files are looked up in $MUSE_TESTFLOW_DATA_PATH/saving_files/*_<suffix> (the newest one).
#
# The prepared score (testflow/data/Automation2_points.mscz) starts with two user Dynamics points on staff 1:
#   tick 0   value 0.30, attached to the p dynamic (itemId)  -- "customised point of the p"
#   tick 960 value 0.80, not attached                        -- "point added by hand"
import glob, json, os, sys, zipfile

P_EID = "SlLW4SE5BTO_UPdOSG+PuaM"
CUSTOM = 0.30
HAND = 0.80


def close(a, b):
    return abs(a - b) < 1e-6


def load(suffix):
    d = os.path.join(os.environ.get("MUSE_TESTFLOW_DATA_PATH", ""), "saving_files")
    files = sorted(glob.glob(os.path.join(d, "*_" + suffix)), key=os.path.getmtime)
    if not files:
        print("NOT FOUND: no saved file *_%s in %s" % (suffix, d))
        sys.exit(2)
    path = files[-1]
    with zipfile.ZipFile(path) as z:
        names = z.namelist()
        data = json.loads(z.read("automation.json")) if "automation.json" in names else []
        mscx = next((n for n in names if n.endswith(".mscx") and "/" not in n), None)
        score = z.read(mscx).decode("utf-8") if mscx else ""
    print("file:", path)
    return data, score


def user_points(data):
    pts = {}
    for curve in data:
        if curve.get("type") != "Dynamics" or str(curve.get("staffId")) != "1" or "voiceId" in curve:
            continue
        for p in curve.get("points", []):
            if not p.get("generated"):
                pts[int(p["tick"])] = p
    return pts


def describe(pts):
    return ", ".join("%d: %.3f%s" % (t, p.get("outValue", -1), " item " + p["itemId"] if "itemId" in p else "")
                     for t, p in sorted(pts.items())) or "none"


def has(pts, tick, value):
    return tick in pts and close(pts[tick].get("outValue", -1), value)


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(2)
    suffix, scenario = sys.argv[1], sys.argv[2]
    data, score = load(suffix)
    pts = user_points(data)
    print("scenario %s: user Dynamics points on staff 1 = [%s]" % (scenario, describe(pts)))

    ok = False
    if scenario == "exists":
        ok = True
    elif scenario == "control":
        # Open, automation mode on and off, save: both user points must survive unchanged
        ok = has(pts, 0, CUSTOM) and pts[0].get("itemId") == P_EID and has(pts, 960, HAND)
    elif scenario == "auto32_moved":
        # p moved from tick 0 to tick 480 in normal mode: its customised point (0.30) is at 480 now
        ok = has(pts, 480, CUSTOM)
    elif scenario == "auto32_not_left_behind":
        # ... and the customised value no longer sits at the dynamic's old tick 0
        ok = not has(pts, 0, CUSTOM)
    elif scenario == "auto52":
        # p copied from tick 0 and pasted on beat 1 of measure 2 (tick 1920): the pasted p keeps the 0.30 point
        ok = has(pts, 1920, CUSTOM)
    elif scenario == "auto53_attached":
        # measure 1 copied and pasted onto measure 4 (tick 5760): the p's customised point comes along
        ok = has(pts, 5760, CUSTOM)
    elif scenario == "auto53_hand":
        # ... and the hand-added point on beat 3 (960 -> 5760 + 960)
        ok = has(pts, 6720, HAND)
    elif scenario == "auto58_kept":
        # p changed to mp without a warning: did the customised 0.30 survive (old behaviour) or get overwritten?
        ok = has(pts, 0, CUSTOM)
    elif scenario == "auto49_insert":
        # an empty measure inserted before measure 1: both points move one measure later (1920 ticks)
        ok = has(pts, 1920, CUSTOM) and has(pts, 2880, HAND) and len(pts) == 2
    elif scenario == "auto49_delete":
        # that empty measure removed again: both points are back at 0 and 960
        ok = has(pts, 0, CUSTOM) and has(pts, 960, HAND) and len(pts) == 2
    elif scenario == "unchanged":
        ok = has(pts, 0, CUSTOM) and has(pts, 960, HAND) and len(pts) == 2
    else:
        print("unknown scenario", scenario)
        sys.exit(2)

    print("RESULT %s: %s" % (scenario, "PASS" if ok else "FAIL"))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
