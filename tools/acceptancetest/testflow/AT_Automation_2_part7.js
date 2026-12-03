/*
 * MSS-2 Automation, part 2 of the ACs (AUTO-30..AUTO-58), Testflow part 7:
 * AUTO-49 (points keep their musical position when measures are inserted or removed).
 * Run: tools/acceptancetest/testflow/Automation2_run.sh AT_Automation_2_part7
 */

var A = require("steps/Automation2_Helpers.js")
var Score = require("steps/Score.js")
var ScoreContent = require("steps/ScoreContent.js")
var engraving = require("MuseApi.Engraving")

const MEASURE = 1920

var testCase = {
    name: "AT_Automation_2_part7",
    description: "AUTO-49 insert a measure before the points, then remove it",
    steps: [
        {name: "AUTO-49 Points stay in the right place – insert a measure before measure 1", func: function() {
            A.openData()
            Score.focusIn()
            ScoreContent.selectAt(0, 0)
            api.testflow.sleep(300)
            api.shortcuts.activate("Ins")
            if (!A.waitFor(function() { return engraving.curScore.nmeasures === 5 }, 3000)) {
                api.testflow.fatal("setup: no measure was inserted (" + engraving.curScore.nmeasures + " measures)")
            }
            A.save("auto49_insert.mscz")
            A.expect("auto49_insert.mscz", "auto49_insert", "AUTO-49 check 1 (insert measure: nodes keep their musical position)")
        }},
        {name: "AUTO-49 Points stay in the right place – remove the inserted measure again", func: function() {
            Score.focusIn()
            //! NOTE The inserted measure as a range, the way a click on an empty part of the measure selects it
            engraving.curScore.selection.selectRange(0, MEASURE, 0, 1)
            api.testflow.sleep(300)
            var sel = engraving.curScore.selection
            if (!sel.isRange || sel.startSegment.tick !== 0 || !sel.endSegment || sel.endSegment.tick !== MEASURE) {
                api.testflow.fatal("setup: the inserted measure is not exactly selected")
            }
            api.shortcuts.activate("Ctrl+Del")
            if (!A.waitFor(function() { return engraving.curScore.nmeasures === 4 }, 3000)) {
                api.testflow.fatal("setup: the measure was not removed (" + engraving.curScore.nmeasures + " measures)")
            }
            A.save("auto49_delete.mscz")
            A.expect("auto49_delete.mscz", "auto49_delete", "AUTO-49 check 1 (delete measure: nodes keep their musical position)")
        }}
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
