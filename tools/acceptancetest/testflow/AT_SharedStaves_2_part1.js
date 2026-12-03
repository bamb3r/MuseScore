/*
 * SPDX-License-Identifier: GPL-3.0-only
 * MuseScore-Studio-CLA-applies
 *
 * MSS-3 Shared staves, part 2a: Layout panel, numbering and templates: SHAR-24, 25, 40, 46.
 * Scores: data/MSS-3_part2/SHAR-24_nothing_to_combine.mscx (Flute, Violin, Oboe),
 *         data/MSS-3_part2/SHAR-33_horns_1-4.mscx (Horn in F 1-4), data/MSS-3_part2/SHAR-34_flutes_1-2.mscx (Flute 1-2)
 * Run: MUSE_TESTFLOW_FILES_PATH=<repo>/tools/acceptancetest/testflow/data/MSS-3_part2 \
 *      tools/acceptancetest/run_at.sh tools/acceptancetest/testflow/AT_SharedStaves_2_part1.js
 * Every check is logged as "[ATCHECK] PASS|FAIL ..."; the last step fails the run if any check failed.
 */

var S = require("steps/SharedStaves2_Common.js")
var C = require("steps/SharedStaves2_Checks.js")
var Navigation = require("steps/Navigation.js")
var Instruments = require("steps/Instruments.js")
var NewScore = require("steps/NewScore.js")
var Home = require("steps/Home.js")
var Project = require("steps/Project.js")
var engraving = require("MuseApi.Engraving")

const COMBINE_ALL_TEXT = "Combine instruments onto shared staves"

function treeTitles()
{
    return S.controls(S.TREE).filter(function(c) { return c.index.column === 0 }).map(function(c) { return String(c.name) })
}

//! The header switch whose accessible name is the combine text, or null (focuses each switch to read its name)
function findCombineSwitch()
{
    var cs = S.controls(S.HEADER)
    //! NOTE Without an accessible name to read, the combining switch is the last switch in the header (highest column)
    var toggles = cs.filter(function(c) { return c.name === "ToggleButton" })
    toggles.sort(function(a, b) { return a.index.column - b.index.column })
    for (var i = 0; i < cs.length; ++i) {
        if (cs[i].name !== "ToggleButton") {
            continue
        }
        api.navigation.goToControl(S.LEFT, S.HEADER, [cs[i].index.row, cs[i].index.column])
        api.testflow.sleep(100)
        if (S.currentAccessibleName().indexOf(COMBINE_ALL_TEXT) !== -1) {
            return cs[i]
        }
    }
    if (S.currentAccessibleName() === "" && toggles.length === 2) {
        return toggles[1]
    }
    return null
}

function allSectionsAndPanels()
{
    var res = []
    var secs = api.navigation.sections()
    for (var s = 0; s < secs.length; ++s) {
        var ps = api.navigation.panels(secs[s].name)
        for (var p = 0; p < ps.length; ++p) {
            res.push(secs[s].name + "/" + ps[p].name)
        }
    }
    return res
}

function partNames()
{
    return S.originParts().map(function(p) { return p.name })
}

function waitProject(nparts)
{
    return S.waitFor(function() {
        return Project.isOpened() && engraving.curScore && engraving.curScore.parts.length >= nparts
    }, 20000)
}

var testCase = {
    name: "AT_SharedStaves_2_part1",
    description: "MSS-3 SHAR-24, 25, 40, 46",
    steps: [
        {name: "SHAR-24 Before combining is first turned on, the Layout panel looks as it does today", func: function() {
            S.openScore("SHAR-24_nothing_to_combine.mscx", 3)
            S.openLayoutPanel()
            var titles = treeTitles()
            api.log.info("[testflow] Layout panel rows: " + S.dumpControls(S.TREE))
            C.check("SHAR-24 #1 – instruments listed as today, no groups", S.sharedParts().length === 0
                    && titles.indexOf("Flute") !== -1 && titles.indexOf("Violin") !== -1 && titles.indexOf("Oboe") !== -1,
                    "rows " + titles + "; parts " + S.describeParts())
            var sw = findCombineSwitch()
            C.check("SHAR-24 #2 – the \"" + COMBINE_ALL_TEXT + "\" switch is at the top of the Layout panel", sw !== null,
                    "header controls " + S.dumpControls(S.HEADER))
            C.check("SHAR-24 #2 – the switch is available (enabled)", sw !== null && sw.enabled, sw ? "enabled " + sw.enabled : "no switch")
        }},

        {name: "SHAR-24 Turning it on when nothing can be combined", func: function() {
            var before = allSectionsAndPanels()
            S.setCombineAll(true)
            api.testflow.sleep(800)
            C.check("SHAR-24 #3 – no groups are created", S.sharedParts().length === 0, S.describeParts())
            var after = allSectionsAndPanels().filter(function(x) { return before.indexOf(x) === -1 })
            api.log.info("[testflow] new navigation panels after turning combining on: " + after)
            api.log.info("[testflow] Layout panel rows after: " + S.dumpControls(S.TREE) + " ; header " + S.dumpControls(S.HEADER))
        }},

        {name: "SHAR-25 The Horns group's cog offers hiding its shared staves when empty", func: function() {
            S.openScore("SHAR-33_horns_1-4.mscx", 4)
            S.setCombineAll(true)
            var group = C.sharedPart("Horn")
            if (!group) {
                api.testflow.fatal("no Horns group: " + S.describeParts())
            }
            S.waitFor(function() { return S.treeRow(group.name) >= 0 }, 5000)
            var row = S.treeRow(group.name)
            var rowControls = S.controls(S.TREE).filter(function(c) { return c.index.row === row }).map(function(c) { return c.name })
            api.log.info("[testflow] group row \"" + group.name + "\": " + rowControls)
            var cog = S.treeControlInRow(row, "SettingsBtn")
            C.check("SHAR-25 #1 – the group row has a cog (settings button)", cog !== null && cog.enabled,
                    "row controls " + rowControls + (cog ? ", enabled " + cog.enabled : ""))
            var opened = false
            if (cog) {
                var before = allSectionsAndPanels()
                api.navigation.goToControl(S.LEFT, S.TREE, [cog.index.row, cog.index.column])
                api.testflow.sleep(100)
                api.navigation.trigger()
                api.testflow.sleep(1500)
                var after = allSectionsAndPanels().filter(function(x) { return before.indexOf(x) === -1 })
                api.log.info("[testflow] panels that appeared after pressing the group's cog: " + after)
                opened = false
                for (var a = 0; a < after.length; ++a) {
                    var sp = after[a].split("/")
                    var items = C.controlNames(sp[0], sp[1])
                    api.log.info("[testflow] " + after[a] + " items: " + items)
                    if (items.some(function(n) { return String(n).toLowerCase().indexOf("empty") !== -1 || String(n).toLowerCase().indexOf("hide") !== -1 })) {
                        opened = true
                    }
                }
                if (after.length > 0) {
                    api.navigation.escape()
                    api.testflow.sleep(300)
                }
            }
            C.check("SHAR-25 #1 – the group's cog offers \"hide when empty\" for its shared staves", opened, "see the logged popup items")
        }},

        {name: "SHAR-40 Delete Flute 1 and add another flute", func: function() {
            S.openScore("SHAR-34_flutes_1-2.mscx", 2)
            S.openLayoutPanel()
            api.log.info("[testflow] before: " + partNames())
            Instruments.removeInstrument("Flute 1")
            S.waitFor(function() { return engraving.curScore.parts.length === 1 }, 5000)
            api.log.info("[testflow] after removing Flute 1: " + partNames())
            Instruments.openAddInstrumentsDialog()
            Instruments.chooseInstrument("Woodwinds", "Flute")
            Instruments.doneAddInstruments()
            S.waitFor(function() { return engraving.curScore.parts.length === 2 }, 10000)
            api.testflow.sleep(500)
            var names = partNames().sort()
            C.check("SHAR-40 #1 – the flutes are numbered 1 and 2, no duplicates or zeros",
                    JSON.stringify(names) === JSON.stringify(["Flute 1", "Flute 2"]), "parts " + partNames())
        }},

        {name: "SHAR-40 Add a second flute to a score that had one", func: function() {
            S.openScore("SHAR-24_nothing_to_combine.mscx", 3)
            S.openLayoutPanel()
            Instruments.openAddInstrumentsDialog()
            var before = C.controlNames("DialogView", "ListView").length
            Instruments.chooseInstrument("Woodwinds", "Flute")
            S.waitFor(function() { return C.controlNames("DialogView", "ListView").length > before }, 5000)
            api.log.info("[testflow] add dialog selected list: " + C.controlNames("DialogView", "ListView"))
            Instruments.doneAddInstruments()
            S.waitFor(function() { return engraving.curScore.parts.length === 4 }, 10000)
            api.testflow.sleep(500)
            var flutes = partNames().filter(function(n) { return n.indexOf("Flute") === 0 }).sort()
            C.check("SHAR-40 #2 – they're numbered 1 and 2", JSON.stringify(flutes) === JSON.stringify(["Flute 1", "Flute 2"]),
                    "parts " + partNames())
        }},

        {name: "SHAR-46 Create a score from the Symphony Orchestra template", func: function() {
            S.closeAll()
            Home.goToHome()
            NewScore.openNewScoreDialog()
            NewScore.selectTab("templates")
            Navigation.triggerControl("NewScoreDialog", "Category", "Orchestral")
            api.testflow.sleep(500)
            api.log.info("[testflow] templates: " + C.controlNames("NewScoreDialog", "Template"))
            Navigation.goToControl("NewScoreDialog", "Template", "Symphony Orchestra")
            api.testflow.sleep(300)
            api.navigation.trigger()
            api.testflow.sleep(1000)
            NewScore.done()
            if (!waitProject(10)) {
                api.testflow.fatal("the Symphony Orchestra score did not open")
            }
            api.testflow.sleep(1000)
            var all = S.parts()
            var horns = all.filter(function(p) { return p.instrumentId.indexOf("horn") !== -1 })
            api.log.info("[testflow] template parts: " + all.map(function(p) { return p.name + " (" + p.instrumentId + ")" }).join("; "))
            C.check("SHAR-46 #1 – four separate Horn instruments, each on its own staff", horns.length === 4
                    && horns.every(function(h) { return h.nstaves === 1 }),
                    horns.length + " horn parts: " + horns.map(function(h) { return h.name }))
            C.check("SHAR-46 #2 – combining is off until I turn it on", !S.styleOn() && S.sharedParts().length === 0,
                    "enableStaveSharing " + S.styleOn() + ", groups " + S.sharedParts().length)
        }},

        {name: "Result", func: function() {
            C.finish()
        }}
    ]
};

function main()
{
    api.testflow.setInterval(100)
    api.testflow.runTestCase(testCase)
}
