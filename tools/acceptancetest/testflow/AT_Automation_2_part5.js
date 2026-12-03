/*
 * MSS-2 Automation, part 2 of the ACs (AUTO-30..AUTO-58), Testflow part 5:
 * keyboard probes in automation mode (AUTO-39, AUTO-41, AUTO-46, AUTO-47).
 * On this build there are no automation shortcuts (no automation scope in shortcuts.json), so each probe presses
 * the AC's key as a user would (through the shortcut system) and records what happened instead:
 * which notation item got selected, and whether the saved automation changed.
 * Every probe is logged as "[testflow] PROBE ..."; the last step fails with the list of checks that were not met,
 * so one run shows all of them.
 * Run: tools/acceptancetest/testflow/Automation2_run.sh AT_Automation_2_part5
 */

var A = require("steps/Automation2_Helpers.js")
var Score = require("steps/Score.js")
var ScoreContent = require("steps/ScoreContent.js")
var engraving = require("MuseApi.Engraving")

var notMet = []

function selectionText()
{
    var sel = engraving.curScore.selection
    if (sel.isRange) {
        return "range " + (sel.startSegment ? sel.startSegment.tick : "?") + "-" + (sel.endSegment ? sel.endSegment.tick : "end")
    }
    var els = sel.elements
    var names = []
    for (var i = 0; i < els.length; ++i) {
        names.push(els[i].name)
    }
    return names.length ? "list: " + names.join(",") : "nothing"
}

function probe(ac, what, result, met)
{
    api.log.info("[testflow] PROBE " + ac + " " + what + ": " + result + (met ? " (met)" : " (NOT MET)"))
    if (!met) {
        notMet.push(ac + " " + what + ": " + result)
    }
}

var testCase = {
    name: "AT_Automation_2_part5",
    description: "Keyboard probes for AUTO-39/41/46/47 in automation mode",
    steps: [
        {name: "Setup – open the prepared score, automation mode on, nothing selected", func: function() {
            A.openData()
            A.setAutomationMode(true)
            Score.focusIn()
            api.shortcuts.activate("Esc")
            api.testflow.sleep(300)
            engraving.curScore.selection.clear()
            api.testflow.sleep(300)
        }},
        {name: "AUTO-39 Keyboard shortcuts select the first point – Alt+Right with nothing selected", func: function() {
            api.shortcuts.activate("Alt+Right")
            api.testflow.sleep(500)
            var sel = selectionText()
            //! NOTE If a notation item is selected, the notation shortcut (select next item) took the key, not automation
            //! NOTE A selected point isn't observable from a script, so AUTO-39 itself is only logged
            api.log.info("[testflow] OBSERVED AUTO-39 Alt+Right with nothing selected: notation selection is now [" + sel + "]")
            probe("AUTO-47", "automation shortcuts take priority (Alt+Right)",
                  sel === "nothing" ? "nothing happened" : "the notation shortcut ran (selection [" + sel + "])", sel === "nothing")
        }},
        {name: "AUTO-41 Add a point with the keyboard – Alt+N adds no point", func: function() {
            Score.focusIn()
            ScoreContent.selectAt(0, 0)
            api.testflow.sleep(300)
            api.shortcuts.activate("Alt+N")
            api.keyboard.key("N", "Alt")
            api.testflow.sleep(500)
            A.save("auto41.mscz")
            var unchanged = A.check("auto41.mscz", "unchanged") === 0
            probe("AUTO-41", "Alt+N creates a node on the next beat", unchanged ? "no new point saved" : "the saved points changed",
                  !unchanged)
        }},
        {name: "AUTO-46 Select multiple points with the keyboard – Ctrl+A", func: function() {
            Score.focusIn()
            api.shortcuts.activate("Ctrl+A")
            api.testflow.sleep(500)
            var sel = selectionText()
            api.log.info("[testflow] OBSERVED AUTO-46 Ctrl+A: notation selection is now [" + sel + "]")
            probe("AUTO-47", "automation shortcuts take priority (Ctrl+A)",
                  sel === "nothing" ? "nothing happened in the notation" : "the notation shortcut ran (selection [" + sel + "])",
                  sel === "nothing")
            api.shortcuts.activate("Esc")
            api.testflow.sleep(300)
        }},
        {name: "AUTO-47 Automation shortcuts don't conflict – Alt+A", func: function() {
            Score.focusIn()
            ScoreContent.selectAt(0, 0)
            api.testflow.sleep(300)
            var before = selectionText()
            api.shortcuts.activate("Alt+A")
            api.testflow.sleep(500)
            var after = selectionText()
            api.log.info("[testflow] PROBE AUTO-47 Alt+A: selection before [" + before + "], after [" + after + "]")
        }},
        {name: "Summary – checks not met by the probes", func: function() {
            if (notMet.length) {
                api.testflow.fatal("NOT MET: " + notMet.join(" ; "))
            }
        }}
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
