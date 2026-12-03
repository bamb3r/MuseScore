/*
 * SPDX-License-Identifier: GPL-3.0-only
 * MuseScore-Studio-CLA-applies
 *
 * MSS-3 Shared staves, part 2c: views and parts (SHAR-41, 42, 43), an old score (SHAR-45),
 * and the combined scores saved for the engraving renders (SHAR-33..37).
 * Scores: data/MSS-3_part2/*.mscx (see genscores.py there)
 * Run: MUSE_TESTFLOW_FILES_PATH=<repo>/tools/acceptancetest/testflow/data/MSS-3_part2 \
 *      tools/acceptancetest/run_at.sh tools/acceptancetest/testflow/AT_SharedStaves_2_part3.js
 * Every check is logged as "[ATCHECK] PASS|FAIL ..."; the last step fails the run if any check failed.
 */

var S = require("steps/SharedStaves2_Common.js")
var C = require("steps/SharedStaves2_Checks.js")
var Navigation = require("steps/Navigation.js")
var Parts = require("steps/Parts.js")
var engraving = require("MuseApi.Engraving")

const COMBINE_ALL_TEXT = "Combine instruments onto shared staves"
// NOTE A user picks the view from the view-mode dropdown in the status bar; there's no default shortcut
const VIEW_PAGE = "command://notation/view/mode-page"
const VIEW_HORIZONTAL = "command://notation/view/mode-continuous"
const VIEW_VERTICAL = "command://notation/view/mode-single"

function findCombineSwitch()
{
    S.openLayoutPanel()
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

function setView(cmd, mode)
{
    api.dispatcher.dispatch(cmd)
    S.waitFor(function() { return engraving.curScore.layoutMode === mode }, 3000)
    api.testflow.sleep(800)
}

function groupShown(prefix)
{
    var g = C.sharedPart(prefix)
    return g ? g.part.show : false
}

function originsShown()
{
    return S.originParts().map(function(p) { return p.show })
}

function allTrue(a) { return a.length > 0 && a.every(function(x) { return x === true }) }
function allFalse(a) { return a.length > 0 && a.every(function(x) { return x === false }) }

function saveCombined(file, nparts, outName)
{
    S.openScore(file, nparts)
    S.setCombineAll(true)
    api.testflow.sleep(500)
    api.log.info("[testflow] " + file + " combined: " + S.describeParts())
    api.testflow.saveProject(outName)
    api.testflow.sleep(2000)
}

var pageMode = -1

var testCase = {
    name: "AT_SharedStaves_2_part3",
    description: "MSS-3 SHAR-41, 42, 43, 45 and saved combined scores",
    steps: [
        {name: "Save combined scores for the renders (SHAR-33..37)", func: function() {
            saveCombined("SHAR-33_horns_1-4.mscx", 4, "SHAR-33_horns_1-4_combined.mscz")
            saveCombined("SHAR-34_flutes_1-2.mscx", 2, "SHAR-34_flutes_1-2_combined.mscz")
            saveCombined("SHAR-34_flutes_1-3.mscx", 3, "SHAR-34_flutes_1-3_combined.mscz")
            saveCombined("SHAR-36_clarinets_2-3_to_bass.mscx", 3, "SHAR-36_clarinets_2-3_to_bass_combined.mscz")
            saveCombined("SHAR-37_clarinet_3_to_bass.mscx", 3, "SHAR-37_clarinet_3_to_bass_combined.mscz")
            var cl = C.sharedPart("Clarinet")
            C.check("SHAR-37 #1 – Clarinet 3 (changes to Bass Clarinet) is in the Clarinets group",
                    cl !== null && S.sharedParts().length === 1, S.describeParts())
        }},

        {name: "SHAR-41 Horizontal continuous view shows every instrument on its own staff", func: function() {
            S.openScore("SHAR-33_horns_1-4.mscx", 4)
            S.setCombineAll(true)
            pageMode = engraving.curScore.layoutMode
            C.check("SHAR-41 setup – page view, Horns combined", groupShown("Horn") && allFalse(originsShown()),
                    S.describeParts())
            setView(VIEW_HORIZONTAL, 2)
            api.log.info("[testflow] horizontal: layoutMode " + engraving.curScore.layoutMode + "; " + S.describeParts())
            C.check("SHAR-41 #1 – every origin staff is shown in horizontal continuous view", allTrue(originsShown())
                    && !groupShown("Horn"), S.describeParts())
            var sw = findCombineSwitch()
            C.check("SHAR-41 #2 – the combining switch is shown off", sw !== null && !S.styleOn(),
                    "enableStaveSharing " + S.styleOn())
            C.check("SHAR-41 #2 – the combining switch is disabled", sw !== null && !sw.enabled,
                    sw ? "enabled " + sw.enabled : "no switch: " + S.dumpControls(S.HEADER))
            setView(VIEW_PAGE, pageMode)
            C.check("SHAR-41 #3 – back in page view the shared staves are shown", groupShown("Horn") && allFalse(originsShown()),
                    S.describeParts())
        }},

        {name: "SHAR-42 Vertical continuous view has its own combining setting", func: function() {
            setView(VIEW_VERTICAL, 3)
            api.log.info("[testflow] vertical: layoutMode " + engraving.curScore.layoutMode + "; " + S.describeParts())
            C.check("SHAR-42 #1 – shared staves appear in vertical continuous view as in page view",
                    groupShown("Horn") && allFalse(originsShown()), S.describeParts())
            S.setCombineAll(false)
            C.check("SHAR-42 #2 – turning combining off in vertical view shows every instrument there",
                    allTrue(originsShown()) && !groupShown("Horn"), S.describeParts())
            setView(VIEW_PAGE, pageMode)
            C.check("SHAR-42 #3 – page view still shows the shared staves", groupShown("Horn") && allFalse(originsShown()),
                    "enableStaveSharing " + S.styleOn() + "; " + S.describeParts())
        }},

        {name: "SHAR-43 Parts don't copy the full score's combined staves", func: function() {
            S.openScore("SHAR-34_flutes_1-2.mscx", 2)
            S.setCombineAll(true)
            var scoreParts = S.describeParts()
            Parts.openAll()
            api.testflow.sleep(1500)
            Parts.goToMainScore()
            var list = Parts.list()
            api.log.info("[testflow] parts created by Open all: " + list.map(function(p) { return p.title }))
            var withGroups = []
            for (var i = 0; i < list.length; ++i) {
                var ps = list[i].score ? list[i].score.parts : []
                for (var j = 0; j < ps.length; ++j) {
                    if (String(ps[j].name) === "SharedPart") {
                        withGroups.push(list[i].title)
                    }
                }
            }
            C.check("SHAR-43 #1 – parts have no shared staves by default", withGroups.length === 0,
                    "parts with groups: " + withGroups + "; parts " + list.map(function(p) { return p.title }))
            C.check("SHAR-43 #1 – no part is made for the group itself", list.length === 2,
                    list.length + " parts: " + list.map(function(p) { return p.title }))
            // Open the first part's tab and look for the combining switch in its Layout panel
            Navigation.triggerControl("NotationView", "NotationViewTabs", "NotationTab1")
            api.testflow.sleep(800)
            var sw = findCombineSwitch()
            // NOTE The switch is the header's column-6 control; in a part it is hidden (navigation reports it disabled)
            C.check("SHAR-43 #2 – combining can be turned on in a part (the switch is usable in the part's Layout panel)",
                    sw !== null && sw.enabled,
                    "header controls in the part: " + S.dumpControls(S.HEADER))
            Parts.goToMainScore()
            C.check("SHAR-43 #2 – the full score is unaffected", S.describeParts() === scoreParts, S.describeParts())
        }},

        {name: "SHAR-45 A 4.6 score opens with combining off and its names", func: function() {
            S.openScore("SHAR-45_v460_names.mscx", 8)
            var names = S.originParts().map(function(p) { return p.name })
            api.log.info("[testflow] 4.6 score parts: " + names)
            C.check("SHAR-45 #2 – combining is off until I turn it on", !S.styleOn() && S.sharedParts().length === 0,
                    "enableStaveSharing " + S.styleOn() + "; " + S.describeParts())
            S.openLayoutPanel()
            var titles = S.controls(S.TREE).filter(function(c) { return c.index.column === 0 }).map(function(c) { return String(c.name) })
            api.log.info("[testflow] Layout panel rows: " + titles)
            C.check("SHAR-45 #1 – the custom names are kept (Layout panel)", titles.indexOf("Flauto I") !== -1
                    && titles.indexOf("Violin II") !== -1, "rows " + titles)
        }},

        {name: "SHAR-44 Locked systems stay the same whether combining is on or off", func: function() {
            S.openScore("SHAR-44_horns_long.mscx", 4)
            var score = engraving.curScore
            // Given: bars 1-4 locked into one system (a user selects them and uses "Create system from selection")
            score.startCmd("SHAR-44 lock bars 1-4")
            var first = score.firstMeasure
            var last = first
            for (var i = 0; i < 3; ++i) {
                last = last.nextMeasure
            }
            score.makeIntoSystem(first, last)
            score.endCmd()
            api.testflow.sleep(800)
            var layoutOf = function() {
                var res = []
                var systems = engraving.curScore.systems
                for (var s = 0; s < systems.length; ++s) {
                    var f = systems[s].firstMeasure
                    var l = systems[s].lastMeasure
                    res.push((f ? f.firstSegment.tick / C.MEASURE + 1 : "?") + "-" + (l ? l.firstSegment.tick / C.MEASURE + 1 : "?")
                             + (systems[s].isLocked ? "L" : ""))
                }
                return res.join(" ")
            }
            var off = layoutOf()
            S.setCombineAll(true)
            api.testflow.sleep(800)
            var on = layoutOf()
            S.setCombineAll(false)
            api.testflow.sleep(800)
            var offAgain = layoutOf()
            api.log.info("[testflow] systems (bars) off: " + off + " | on: " + on + " | off again: " + offAgain)
            C.check("SHAR-44 #1 – bars 1-4 stay in one system with combining off and on",
                    off.indexOf(" 1-4L ") !== -1 && on.indexOf(" 1-4L ") !== -1 && offAgain.indexOf(" 1-4L ") !== -1,
                    "off: " + off + " | on: " + on + " | off again: " + offAgain)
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
