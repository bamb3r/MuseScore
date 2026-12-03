/*
 * MSS-2 Automation, part 2 of the ACs (AUTO-30..AUTO-58), Testflow part 1:
 * control (the prepared user points load and save) and AUTO-32 (points move with their dynamic).
 * Run: tools/acceptancetest/testflow/Automation2_run.sh AT_Automation_2_part1
 */

var A = require("steps/Automation2_Helpers.js")

var testCase = {
    name: "AT_Automation_2_part1",
    description: "Control round trip of user automation points; AUTO-32 moving a dynamic in normal mode",
    steps: [
        {name: "Setup – open the prepared score, automation mode on and off, save (control)", func: function() {
            A.openData()
            if (A.dynamics().join(" ") !== "Piano@0 Forte@3840") {
                api.testflow.fatal("setup: unexpected dynamics " + A.dynamics().join(" "))
            }
            A.setAutomationMode(true)
            A.setAutomationMode(false)
            A.save("control.mscz")
            //! NOTE If this fails, the prepared automation.json is not read the way the checks assume
            A.expect("control.mscz", "control", "Setup control: both prepared user points survive open/save")
        }},
        {name: "AUTO-32 Points move with their dynamic marking – move the p one note right in normal mode", func: function() {
            A.openData()
            A.selectDynamicAt(0)
            //! NOTE Shift+Right on a selected dynamic moves its anchor to the next note (normal mode; plain Right only
            //! nudges it). It's a key event the score view handles itself, not a shortcut, so a real key press is sent
            api.keyboard.key("Right", "Shift")
            if (!A.waitFor(function() { return A.dynamicAt(480) !== null && A.dynamicAt(0) === null }, 3000)) {
                api.testflow.fatal("setup: the p did not move to tick 480; dynamics: " + A.dynamics().join(" "))
            }
            A.save("auto32.mscz")
        }},
        {name: "AUTO-32 Points move with their dynamic marking – the customised point (0.30) is now at the dynamic's new position", func: function() {
            A.expect("auto32.mscz", "auto32_moved", "AUTO-32 check 1+2 (node moves to the dynamic's new position, custom value kept)")
        }},
        {name: "AUTO-32 Points move with their dynamic marking – the customised value is not left at the old position", func: function() {
            A.expect("auto32.mscz", "auto32_not_left_behind", "AUTO-32 check 1 (nothing left behind at the old tick)")
        }}
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
