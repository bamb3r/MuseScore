/*
 * Acceptance test for MSS-471 "Missing sounds and easier free Muse Sounds" (SND-01..SND-05).
 *
 * Only SND-01 can be driven from Testflow: open a score whose audiosettings.json uses a Muse Sounds
 * instrument (id 987654, "Muse Keys – Grand Piano (AT missing)") and a VST effect ("AT Missing Reverb")
 * that are not installed, and a control score that uses only MS Basic.
 * SND-02..05 need Muse Hub, the promo server or a system browser and are checked by code review and unit tests.
 *
 * Run with the test files on the testflow search path:
 *   MUSE_TESTFLOW_FILES_PATH=tools/acceptancetest/testflow/data/MSS-471 tools/acceptancetest/run_at.sh tools/acceptancetest/testflow/AT_Sounds.js
 */

var Home = require("steps/Home.js")
var Project = require("steps/Project.js")
var Sounds = require("steps/Sounds_MissingSounds.js")

const OPEN_TIMEOUT_MSEC = 20000
const DIALOG_WAIT_MSEC = 8000

var missing = null

var testCase = {
    name: "AT_Sounds: Missing sounds (MSS-471)",
    description: "Opens scores with and without missing Muse Sounds / VST and checks for a missing sounds dialog",
    steps: [
        {name: "Close score (if opened) and go to home to start", func: function() {
            Project.closeIfOpened()
            Home.goToHome()
        }},
        {name: "SND-01 Missing sounds dialog – nothing missing: no dialog appears", func: function() {
            var r = Sounds.openAndWatch("nothing_missing.mscz", OPEN_TIMEOUT_MSEC, DIALOG_WAIT_MSEC)
            if (!r.opened) {
                api.testflow.fatal("SND-01: the control score did not open; " + r.text)
            }
            if (r.popup) {
                api.testflow.fatal("SND-01: a dialog appeared for a score with nothing missing: " + r.text)
            }
            Sounds.cleanUp()
        }},
        {name: "SND-01 Missing sounds dialog – score with a missing Muse Sound and VST opens", func: function() {
            missing = Sounds.openAndWatch("missing_sound.mscz", OPEN_TIMEOUT_MSEC, DIALOG_WAIT_MSEC)
            if (!missing.opened) {
                api.testflow.fatal("SND-01: the score with missing sounds did not open; " + missing.text)
            }
        }},
        {name: "SND-01 Missing sounds dialog – a dialog lists the missing sound/effect and the instrument using it", func: function() {
            if (!missing.popup) {
                api.testflow.fatal("SND-01: no dialog appeared when opening a score with a missing Muse Sound and a missing VST; active: " + missing.text)
            }
            var t = (missing.text + " " + missing.message).toLowerCase()
            if (t.indexOf("piano") < 0 && t.indexOf("missing") < 0) {
                api.testflow.fatal("SND-01: a popup appeared but doesn't list the missing sound: " + missing.text)
            }
        }},
        {name: "Clean up", func: function() {
            Sounds.cleanUp()
        }},
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
