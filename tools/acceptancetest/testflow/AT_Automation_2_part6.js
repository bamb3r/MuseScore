/*
 * MSS-2 Automation, part 2 of the ACs (AUTO-30..AUTO-58), Testflow part 6:
 * AUTO-58 (warning before changing a dynamic overwrites the customised value of its point).
 * The p at tick 0 has a customised point (0.30). The p is changed to mp with Alt+. (change-dynamic/increase).
 * A warning would open a dialog: the navigation section changes, and TestflowInteractive logs it in output.log.
 * Run: tools/acceptancetest/testflow/Automation2_run.sh AT_Automation_2_part6
 */

var A = require("steps/Automation2_Helpers.js")
var engraving = require("MuseApi.Engraving")

var sectionBefore = ""
var sectionAfter = ""

var testCase = {
    name: "AT_Automation_2_part6",
    description: "AUTO-58 changing a dynamic whose point was customised",
    steps: [
        {name: "AUTO-58 User warned changing a dynamic overwrites the custom value – change the p to mp", func: function() {
            A.openData()
            A.selectDynamicAt(0)
            sectionBefore = api.navigation.activeSection()
            api.shortcuts.activate("Alt+.")
            api.testflow.sleep(1500)
            sectionAfter = api.navigation.activeSection()
            api.log.info("[testflow] AUTO-58 navigation section before [" + sectionBefore + "], after [" + sectionAfter
                         + "]; dynamics: " + A.dynamics().join(" "))
            if (sectionAfter !== sectionBefore) {
                // a dialog is open: leave it for the next step to report, close it so the score can be saved
                api.navigation.escape()
                api.testflow.sleep(500)
            }
            if (A.dynamics()[0].indexOf("MezzoPiano") === -1) {
                api.testflow.fatal("setup: the p was not changed to mp; dynamics: " + A.dynamics().join(" "))
            }
            A.save("auto58.mscz")
            //! NOTE Logged only: which value the point at tick 0 kept (0.30 = custom kept, else overwritten)
            A.check("auto58.mscz", "auto58_kept")
        }},
        {name: "AUTO-58 User warned changing a dynamic overwrites the custom value – a warning is shown", func: function() {
            if (sectionAfter === sectionBefore) {
                api.testflow.fatal("AUTO-58 check 1: NOT MET, no warning opened (navigation stayed in [" + sectionBefore + "])")
            }
        }}
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
