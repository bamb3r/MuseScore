/*
 * MSS-2 Automation, part 2 of the ACs (AUTO-30..AUTO-58), Testflow part 3:
 * AUTO-53 (copying a passage copies its automation points).
 * Run: tools/acceptancetest/testflow/Automation2_run.sh AT_Automation_2_part3
 */

var A = require("steps/Automation2_Helpers.js")
var Score = require("steps/Score.js")
var ScoreContent = require("steps/ScoreContent.js")
var engraving = require("MuseApi.Engraving")

const MEASURE = 1920

var testCase = {
    name: "AT_Automation_2_part3",
    description: "AUTO-53 copy/paste measure 1 (p + two user points) onto measure 4",
    steps: [
        {name: "AUTO-53 Copying a passage copies its automation – copy measure 1, paste it onto measure 4", func: function() {
            A.openData()
            Score.focusIn()
            ScoreContent.selectAt(0, 0)
            api.testflow.sleep(300)
            //! NOTE Shift+Ctrl+Right extends the selection to the end of the measure, as a user selects a bar
            api.shortcuts.activate("Ctrl+Shift+Right")
            var sel = engraving.curScore.selection
            if (!A.waitFor(function() { sel = engraving.curScore.selection; return sel.isRange && sel.endSegment
                                         && sel.endSegment.tick >= MEASURE }, 3000)) {
                api.testflow.fatal("setup: measure 1 is not range-selected")
            }
            api.shortcuts.activate("Ctrl+C")
            api.testflow.sleep(300)
            ScoreContent.selectAt(0, 3 * MEASURE)
            api.testflow.sleep(300)
            api.shortcuts.activate("Ctrl+V")
            if (!A.waitFor(function() { return A.dynamicAt(3 * MEASURE) !== null }, 3000)) {
                api.testflow.fatal("setup: the passage was not pasted (no p at tick " + 3 * MEASURE + "); dynamics: "
                                   + A.dynamics().join(" "))
            }
            api.log.info("[testflow] dynamics after paste: " + A.dynamics().join(" "))
            A.save("auto53.mscz")
        }},
        {name: "AUTO-53 Copying a passage copies its automation – the hand-added point (0.80) is pasted", func: function() {
            A.check("auto53.mscz", "auto53_attached") // logged for the attached p point too; judged in the next step
            A.expect("auto53.mscz", "auto53_hand", "AUTO-53 check 1 (hand-added node in the range is pasted)")
        }},
        {name: "AUTO-53 Copying a passage copies its automation – the p's customised point (0.30) is pasted", func: function() {
            A.expect("auto53.mscz", "auto53_attached", "AUTO-53 check 1 (customised dynamic node in the range is pasted)")
        }}
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
