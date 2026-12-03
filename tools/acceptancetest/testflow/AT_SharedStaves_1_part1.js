/*
 * MSS-3 Shared staves, part 1: SHAR-01, 05, 06, 07, 14, 15, 16, 17, 21, 22 through the Layout panel.
 * Score: data/MSS-3_part1/SHAR-01_orchestra.mscx (Flute 1-2, Oboe, Horn in F 1-4, Soprano 1-2, Violin 1-2).
 * Run: MUSE_TESTFLOW_FILES_PATH=<repo>/tools/acceptancetest/testflow/data/MSS-3_part1 \
 *      tools/acceptancetest/run_at.sh tools/acceptancetest/testflow/AT_SharedStaves_1_part1.js
 */

var S = require("steps/SharedStaves1_Common.js")
var C = require("steps/SharedStaves1_Checks.js")
var Navigation = require("steps/Navigation.js")
var Home = require("steps/Home.js")
var Project = require("steps/Project.js")
var Commands = require("steps/Commands.js")
var engraving = require("MuseApi.Engraving")

const FLUTES = "Flute 1–2"
const HORNS = "Horn in F 1–4"
const UNDO = "command://notation/undo"
const REDO = "command://notation/redo"

function byName(list, name)
{
    for (var i = 0; i < list.length; ++i) {
        if (list[i].name === name) {
            return list[i]
        }
    }
    return null
}

function sharedNames()
{
    return S.sharedParts().map(function(p) { return p.name }).sort().join(", ")
}

//! {"Flute 1–2": enabled?} from the score: a combining group shows its shared staves
function groupStates()
{
    var res = {}
    var sp = S.sharedParts()
    for (var i = 0; i < sp.length; ++i) {
        res[sp[i].name] = sp[i].show
    }
    return JSON.stringify(res)
}

function originShown(prefix)
{
    return S.originParts().filter(function(p) { return p.name.indexOf(prefix) === 0 }).map(function(p) { return p.show })
}

function allTrue(a) { return a.length > 0 && a.every(function(x) { return x === true }) }
function allFalse(a) { return a.length > 0 && a.every(function(x) { return x === false }) }

var staleTreeCount = 0

//! Waits for a titled tree row; if the tree still shows untitled cards after 8 s, notes it and reopens the panel
function waitTreeRow(title)
{
    if (S.waitFor(function() { return S.treeRow(title) >= 0 }, 8000)) {
        return true
    }
    staleTreeCount++
    C.info("Layout panel tree had no row \"" + title + "\" after 8 s (untitled cards: " + S.dumpControls(S.TREE).substr(0, 300) + "); reopening the panel")
    Navigation.triggerControl("NavigationLeftPanel", "PanelTabs", "Palettes")
    api.testflow.sleep(500)
    S.openLayoutPanel()
    var ok = S.waitFor(function() { return S.treeRow(title) >= 0 }, 5000)
    C.info("after reopening the Layout panel the row \"" + title + "\" is " + (ok ? "there" : "still missing"))
    return ok
}

function rowControls(title)
{
    var row = S.treeRow(title)
    var names = []
    var cs = S.controls(S.TREE)
    for (var i = 0; i < cs.length; ++i) {
        if (cs[i].index.row === row) {
            names.push(cs[i].name + (cs[i].enabled ? "" : "(disabled)"))
        }
    }
    return names
}

//! The card titles in tree order (column 0), so collapsed rows are visible as missing/disabled
function treeTitles()
{
    var cs = S.controls(S.TREE)
    var rows = []
    for (var i = 0; i < cs.length; ++i) {
        if (cs[i].index.column === 0) {
            rows.push({ row: cs[i].index.row, name: String(cs[i].name), enabled: cs[i].enabled })
        }
    }
    rows.sort(function(a, b) { return a.row - b.row })
    return rows
}

function toggleGroup(title)
{
    S.triggerInRow(title, "ToggleButton")
}

function snapshot()
{
    return { style: S.styleOn(), parts: S.describeParts() }
}

var stateAfterOn, stateAfterHornsOff, savedState

var testCase = {
    name: "AT_SharedStaves_1_part1",
    steps: [
        {name: "Given the orchestra score is open with the Layout panel", func: function() {
            S.openScore("SHAR-01_orchestra.mscx", 11)
            S.openLayoutPanel()
            C.info("parts before: " + S.describeParts())
            C.check("SHAR-01 precondition: combining is off and no groups", !S.styleOn() && S.sharedParts().length === 0, S.describeParts())
        }},
        {name: "SHAR-01 Combine for the whole score – default groups created", func: function() {
            var t0 = Date.now()
            S.setCombineAll(true)
            C.info("switch on took " + (Date.now() - t0) + " ms")
            stateAfterOn = snapshot()
            C.check("SHAR-01 c1 default groups for Flutes 1-2 and Horns 1-4", sharedNames() === [FLUTES, HORNS].sort().join(", "), "groups: " + sharedNames())
        }},
        {name: "SHAR-01 – music shown on shared staves", func: function() {
            var sp = S.sharedParts()
            var ok = sp.length === 2
            var det = []
            for (var i = 0; i < sp.length; ++i) {
                var chords = S.chordTracksByMeasure(sp[i])
                var measures = Object.keys(chords).length
                det.push(sp[i].name + " shown=" + sp[i].show + " measures with notes=" + measures)
                ok = ok && sp[i].show && measures === 4
            }
            C.check("SHAR-01 c2 music of each group is shown on its shared staves", ok, det.join("; "))
        }},
        {name: "SHAR-01 – origin staves hidden", func: function() {
            var fl = originShown("Flute"), hn = originShown("Horn")
            C.check("SHAR-01 c3 origin staves of the grouped instruments are hidden", allFalse(fl) && allFalse(hn), "flutes " + fl + ", horns " + hn)
        }},
        {name: "SHAR-01 – strings, vocals and single instruments not combined", func: function() {
            var ob = originShown("Oboe"), sop = originShown("Soprano"), vln = originShown("Violin")
            var noOtherGroups = S.sharedParts().every(function(p) { return p.name === FLUTES || p.name === HORNS })
            C.check("SHAR-01 c4 Oboe, Soprano 1-2, Violin 1-2 are not combined", allTrue(ob) && allTrue(sop) && allTrue(vln) && noOtherGroups,
                    "oboe " + ob + ", sopranos " + sop + ", violins " + vln)
        }},
        {name: "SHAR-01 – the switch and the Style setting match", func: function() {
            C.check("SHAR-01 c5a style setting enableStaveSharing is on after the panel switch", S.styleOn() === true, "style=" + S.styleOn())
        }},
        {name: "SHAR-14 Layout panel shows groups as folders", func: function() {
            C.check("SHAR-14 c1a group rows appear in the Layout panel", waitTreeRow(FLUTES) && waitTreeRow(HORNS), "tree: " + S.dumpControls(S.TREE))
            var titles = treeTitles()
            C.info("tree rows: " + JSON.stringify(titles))
            var order = titles.map(function(r) { return r.name })
            C.info("collapsed tree order: " + order.join(" / ") + " (rows: " + titles.map(function(r) { return r.row }).join(",") + ")")
            var fc = rowControls(FLUTES)
            C.info("Flutes group row controls: " + fc.join(", "))
            var hasToggle = fc.indexOf("ToggleButton") !== -1
            var hasEye = fc.indexOf("FlatButton") !== -1 || fc.indexOf("VisibleBtn") !== -1
            var hasCog = fc.indexOf("SettingsBtn") !== -1
            C.check("SHAR-14 c2 group row has its own combining switch, eye and cog", hasToggle && hasEye && hasCog, fc.join(", "))
            // Collapsed: the member rows are given height 0 and their controls can't be reached
            var memberRow = S.treeRow("Flute 1")
            var memberCtrls = memberRow >= 0 ? rowControls("Flute 1") : []
            var collapsed = memberRow < 0 || memberCtrls.every(function(n) { return n.indexOf("(disabled)") !== -1 })
            C.info("Flute 1 row controls while group combined: " + memberCtrls.join(", "))
            C.check("SHAR-14 c3 groups collapsed by default when combining turns on (member rows hidden)", collapsed,
                    "Flute 1 row " + memberRow + ": " + memberCtrls.join(", "))
            C.check("SHAR-14 c4a groups named after their instruments", S.treeRow(HORNS) >= 0, "Horns group title \"" + HORNS + "\" (AC example: \"Horns 1-4\")")
        }},
        {name: "SHAR-17 Flute 1 settings unavailable while its group combines", func: function() {
            var row = S.treeRow("Flute 1")
            var cog = row >= 0 ? S.treeControlInRow(row, "SettingsBtn") : null
            C.info("Flute 1 cog: " + (cog ? JSON.stringify(cog) : "not reachable"))
            C.info("SHAR-17 collapsed group: Flute 1 cog " + (cog ? "enabled=" + cog.enabled : "not reachable"))
            // Expand the combining Flutes group (its expand arrow), then try Flute 1's settings
            S.triggerInRow(FLUTES, "ExpandBtn")
            S.waitFor(function() { return S.treeRow("Flute 1") >= 0 }, 3000)
            api.testflow.sleep(500)
            var fr = S.treeRow("Flute 1")
            var cog2 = fr >= 0 ? S.treeControlInRow(fr, "SettingsBtn") : null
            C.info("SHAR-17 expanded group: Flute 1 row " + (fr >= 0 ? rowControls("Flute 1").join(", ") : "missing"))
            var opened = false, sec = ""
            if (cog2 && cog2.enabled) {
                var before = api.navigation.activeSection()
                S.triggerInRow("Flute 1", "SettingsBtn")
                api.testflow.sleep(1200)
                sec = api.navigation.activeSection()
                opened = sec !== before && sec !== S.LEFT
                if (opened) {
                    api.navigation.escape()
                    api.testflow.sleep(500)
                }
            }
            C.check("SHAR-17 c1 Flute 1 settings unavailable while the group combines", !(cog2 && cog2.enabled && opened),
                    cog2 ? "cog enabled=" + cog2.enabled + ", settings popup opened=" + opened + " (" + sec + ")" : "Flute 1 row not reachable")
            S.triggerInRow(FLUTES, "ExpandBtn") // collapse again
            api.testflow.sleep(500)
        }},
        {name: "SHAR-15 Turn off combining for the Horns group only", func: function() {
            toggleGroup(HORNS)
            var ok = S.waitFor(function() { return allTrue(originShown("Horn")) }, 5000)
            C.check("SHAR-15 c1 only the horns go back to their origin staves", ok && allFalse(originShown("Flute")) && S.styleOn(),
                    S.describeParts())
            api.testflow.sleep(500)
            var hc = rowControls("Horn in F 1")
            C.info("Horn in F 1 row after group off: " + hc.join(", "))
            var expanded = S.treeRow("Horn in F 1") >= 0 && hc.some(function(n) { return n.indexOf("(disabled)") === -1 })
            C.check("SHAR-15 c2 the Horns group expands when turned off", expanded, hc.join(", "))
            stateAfterHornsOff = snapshot()
            // Expanded group: its instruments are listed right after the group row, in score order
            var order = treeTitles().map(function(r) { return r.name })
            var hi = order.indexOf(HORNS)
            var ok2 = hi >= 0
            for (var k = 1; k <= 4; ++k) {
                ok2 = ok2 && order[hi + k] === "Horn in F " + k
            }
            C.check("SHAR-14 c1b group row is followed by its instruments, in score order (expanded group)", ok2 && order[hi + 5] === "Soprano 1",
                    "order: " + order.join(" / "))
        }},
        {name: "SHAR-06 Whole-score off and on keeps each group's setting", func: function() {
            S.setCombineAll(false)
            S.setCombineAll(true)
            var sp = S.sharedParts()
            var fl = byName(sp, FLUTES), hn = byName(sp, HORNS)
            C.check("SHAR-06 c1 Flutes group combining again", fl && fl.show && allFalse(originShown("Flute")), groupStates())
            C.check("SHAR-06 c2 Horns group still not combining", hn && !hn.show && allTrue(originShown("Horn")), groupStates())
        }},
        {name: "SHAR-15 Turn the Horns group back on", func: function() {
            toggleGroup(HORNS)
            var ok = S.waitFor(function() { return allFalse(originShown("Horn")) }, 5000)
            C.check("SHAR-15 c3 horns combine again", ok && byName(S.sharedParts(), HORNS).show, S.describeParts())
            api.testflow.sleep(500)
            var hc = S.treeRow("Horn in F 1") >= 0 ? rowControls("Horn in F 1") : []
            var collapsed = hc.every(function(n) { return n.indexOf("(disabled)") !== -1 })
            C.info("SHAR-15 c4 (navigation can't tell a 0-height row from a shown one; treat as indicative only)")
            C.check("SHAR-15 c4 group returns to collapsed (it was collapsed before)", collapsed, hc.join(", "))
        }},
        {name: "SHAR-16 Hide the Horns group with its eye icon", func: function() {
            var row = S.treeRow(HORNS)
            var eye = S.treeControlInRow(row, "FlatButton") || S.treeControlInRow(row, "VisibleBtn")
            if (!eye) {
                C.check("SHAR-16 c1 group has an eye icon", false, rowControls(HORNS).join(", "))
                return
            }
            api.navigation.goToControl(S.LEFT, S.TREE, [eye.index.row, eye.index.column])
            api.testflow.sleep(100)
            api.navigation.trigger()
            var ok = S.waitFor(function() { return !byName(S.sharedParts(), HORNS).show }, 5000)
            C.check("SHAR-16 c1a all horns hidden in the score while combined", ok && allFalse(originShown("Horn")), S.describeParts())
            C.check("SHAR-16 c2 combining switch unaffected", S.styleOn() && byName(S.sharedParts(), HORNS) !== null, "style=" + S.styleOn())
            // "whether combined or not": turn the group's combining off; the horns should stay hidden
            var t = S.treeControlInRow(S.treeRow(HORNS), "ToggleButton")
            C.info("Horns group row while hidden: " + rowControls(HORNS).join(", "))
            if (t && t.enabled) {
                toggleGroup(HORNS)
                api.testflow.sleep(800)
                C.check("SHAR-16 c1b horns stay hidden when the hidden group stops combining", allFalse(originShown("Horn")),
                        S.describeParts())
                toggleGroup(HORNS)
                api.testflow.sleep(500)
            } else {
                C.info("group switch not reachable while hidden; c1b not tested")
            }
            // show again
            api.navigation.goToControl(S.LEFT, S.TREE, [eye.index.row, eye.index.column])
            api.testflow.sleep(100)
            api.navigation.trigger()
            S.waitFor(function() { return byName(S.sharedParts(), HORNS).show }, 5000)
            C.info("after showing the horns again: " + S.describeParts())
        }},
        {name: "SHAR-05 Turn combining off keeps the setup", func: function() {
            toggleGroup(HORNS) // customise: horns not combining
            S.waitFor(function() { return allTrue(originShown("Horn")) }, 5000)
            var before = groupStates()
            S.setCombineAll(false)
            var sp = S.sharedParts()
            C.check("SHAR-05 c1 shared staves hidden and every origin staff shown",
                    sp.every(function(p) { return !p.show }) && S.originParts().every(function(p) { return p.show }), S.describeParts())
            api.testflow.sleep(500)
            var rowsOk = S.treeRow(FLUTES) >= 0 && S.treeRow(HORNS) >= 0
            C.info("Flutes group row while switched off: " + (rowsOk ? rowControls(FLUTES).join(", ") : "none"))
            C.check("SHAR-05 c2 groups remain in the Layout panel in a turned-off state", rowsOk && sp.length === 2, S.dumpControls(S.TREE).substr(0, 400))
            S.setCombineAll(true)
            C.check("SHAR-05 c3 the same groups come back exactly as left", groupStates() === before && sharedNames() === [FLUTES, HORNS].sort().join(", "),
                    "before " + before + " after " + groupStates())
        }},
        {name: "SHAR-07 Undo and redo each step", func: function() {
            // Steps so far, newest first: combine-all on, combine-all off, horns off, ... Undo three, compare, redo three.
            var states = [snapshot()]
            for (var i = 0; i < 3; ++i) {
                api.dispatcher.dispatch(UNDO) // Cmd+Z
                api.testflow.sleep(400)
                states.push(snapshot())
            }
            C.info("undo states: " + JSON.stringify(states))
            for (var j = 0; j < 3; ++j) {
                api.dispatcher.dispatch(REDO) // Cmd+Shift+Z
                api.testflow.sleep(400)
            }
            var redone = snapshot()
            C.check("SHAR-07 c1a undo changes the state step by step", states[1].style === false && states[2].style === true,
                    "style after undo 1,2: " + states[1].style + "," + states[2].style)
            C.check("SHAR-07 c1b redo returns to the same state", JSON.stringify(redone) === JSON.stringify(states[0]),
                    "before " + JSON.stringify(states[0]) + " after redo " + JSON.stringify(redone))
            // Panel follows: group rows present again
            C.check("SHAR-07 c1c Layout panel matches after redo", S.waitFor(function() { return S.treeRow(FLUTES) >= 0 && S.treeRow(HORNS) >= 0 }, 3000),
                    S.dumpControls(S.TREE).substr(0, 300))
        }},
        {name: "SHAR-07 Save, close and reopen", func: function() {
            savedState = snapshot()
            api.testflow.saveProject("SHAR-07_saved.mscz")
            api.testflow.sleep(1500)
            api.dispatcher.dispatch(Commands.PROJECT_CLOSE_COMMAND)
            S.waitFor(function() { return !Project.isOpened() }, 5000)
            Home.goToHome()
            api.testflow.sleep(800)
            Home.openLastProject()
            if (!S.waitFor(function() { return Project.isOpened() && engraving.curScore && engraving.curScore.parts.length >= 11 }, 15000)) {
                C.check("SHAR-07 c2 reopened", false, "the score did not reopen")
                return
            }
            api.testflow.sleep(1000)
            var after = snapshot()
            C.check("SHAR-07 c2 groups and their on/off states unchanged after save and reopen", JSON.stringify(after) === JSON.stringify(savedState),
                    "saved " + JSON.stringify(savedState) + " reopened " + JSON.stringify(after))
        }},
        {name: "SHAR-21 Delete the Flutes group", func: function() {
            S.openLayoutPanel()
            waitTreeRow(FLUTES)
            if (!S.styleOn()) {
                S.setCombineAll(true)
            }
            S.triggerInRow(FLUTES, "SettingsBtn")
            api.testflow.sleep(500)
            var sec = api.navigation.activeSection()
            var menuItems = api.navigation.controls(sec, "StyledMenu").map(function(c) { return String(c.name) })
            C.info("group cog menu (" + sec + "): " + menuItems.join(", "))
            C.check("SHAR-22 c1 cog menu offers \"Reset to default groups\"", menuItems.some(function(n) { return /reset/i.test(n) }), menuItems.join(", "))
            C.check("SHAR-22 c2 cog menu offers \"Delete all groups\"", menuItems.some(function(n) { return /all/i.test(n) }), menuItems.join(", "))
            Navigation.triggerControlInPopup("StyledMenu", "ungroup-instruments")
            var ok = S.waitFor(function() { return byName(S.sharedParts(), FLUTES) === null }, 5000)
            C.check("SHAR-21 c1a the flutes are shown on their own staves", ok && allTrue(originShown("Flute")), S.describeParts())
            S.setCombineAll(false)
            S.setCombineAll(true)
            C.check("SHAR-21 c1b the Flutes group isn't recreated after off and on", byName(S.sharedParts(), FLUTES) === null && allTrue(originShown("Flute")),
                    S.describeParts())
        }},
        {name: "SHAR-21 Delete the last group", func: function() {
            if (!waitTreeRow(HORNS)) {
                C.check("SHAR-21 c2 Horns group row reachable", false, S.dumpControls(S.TREE).substr(0, 300))
                return
            }
            S.triggerInRow(HORNS, "SettingsBtn")
            api.testflow.sleep(500)
            Navigation.triggerControlInPopup("StyledMenu", "ungroup-instruments")
            var ok = S.waitFor(function() { return S.sharedParts().length === 0 }, 5000)
            C.check("SHAR-21 c2a last group deleted", ok, S.describeParts())
            C.check("SHAR-21 c2b \"Combine instruments onto shared staves\" turns off", S.waitFor(function() { return !S.styleOn() }, 2000),
                    "style=" + S.styleOn())
            S.setCombineAll(true)
            C.check("SHAR-21 c3 turning it on again recreates the default groups", sharedNames() === [FLUTES, HORNS].sort().join(", "),
                    "groups: " + sharedNames())
        }},
        {name: "Result", func: function() {
            C.info("stale Layout panel trees seen: " + staleTreeCount)
            C.finish()
        }}
    ]
}

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
