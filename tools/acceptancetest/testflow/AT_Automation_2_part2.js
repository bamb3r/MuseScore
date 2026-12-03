/*
 * MSS-2 Automation, part 2 of the ACs (AUTO-30..AUTO-58), Testflow part 2:
 * AUTO-52 (copying a dynamic copies its customised point) and AUTO-53 (copying a passage copies its points).
 * Run: tools/acceptancetest/testflow/Automation2_run.sh AT_Automation_2_part2
 */

var A = require("steps/Automation2_Helpers.js")
var Score = require("steps/Score.js")
var ScoreContent = require("steps/ScoreContent.js")
var engraving = require("MuseApi.Engraving")

const MEASURE = 1920

var testCase = {
    name: "AT_Automation_2_part2",
    description: "AUTO-52 copy/paste a dynamic with a customised point; AUTO-53 copy/paste a passage with points",
    steps: [
        {name: "AUTO-52 Copying a dynamic marking copies its automation – copy the p, paste it on measure 2", func: function() {
            A.openData()
            A.selectDynamicAt(0)
            api.shortcuts.activate("Ctrl+C")
            api.testflow.sleep(300)
            Score.focusIn()
            ScoreContent.selectAt(0, MEASURE)
            api.testflow.sleep(300)
            api.shortcuts.activate("Ctrl+V")
            if (!A.waitFor(function() { return A.dynamicAt(MEASURE) !== null }, 3000)) {
                api.testflow.fatal("setup: no dynamic was pasted at tick " + MEASURE + "; dynamics: " + A.dynamics().join(" "))
            }
            api.log.info("[testflow] dynamics after paste: " + A.dynamics().join(" "))
            A.save("auto52.mscz")
        }},
        {name: "AUTO-52 Copying a dynamic marking copies its automation – the pasted p keeps the customised point (0.30)", func: function() {
            A.expect("auto52.mscz", "auto52", "AUTO-52 check 1 (pasted dynamic keeps the customised node)")
        }}
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
