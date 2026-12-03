/*
 * MSS-470 UG-04: one broken Guitar Pro file per run, because a crash or hang ends the run.
 * The headless converter crashed (SIGSEGV) or hung on this file (logs/conv-MSS-470.log); this run checks the GUI open path.
 *   MUSE_TESTFLOW_FILES_PATH=tools/acceptancetest/testflow/data/MSS-470 tools/acceptancetest/run_at.sh tools/acceptancetest/testflow/AT_UG_hang_gp3.js 180
 */

var Home = require("steps/Home.js")
var Project = require("steps/Project.js")
var UG = require("steps/UG_Import.js")

const FILE = "bad/garbled_bend_gp3.gp3"

var testCase = {
    name: "AT_UG_hang_gp3: broken GP file bad/garbled_bend_gp3.gp3 (MSS-470 UG-04)",
    description: "Opens one broken Guitar Pro file; the app must stay up, open no score and show a message",
    steps: [
        {name: "Close score (if opened) and go to home to start", func: function() {
            Project.closeIfOpened()
            Home.goToHome()
        }},
        {name: "UG-04 A failed open never crashes – open " + FILE, func: function() {
            var r = UG.open(FILE, 60000)
            api.log.info("[testflow] UG-04: app still running after opening " + FILE)
            if (r.opened) {
                api.testflow.fatal("UG-04: a score was opened from a broken file: " + FILE + ": " + r.score.text)
            }
            if (!r.dialog) {
                api.testflow.fatal("UG-04: no error message for " + FILE)
            }
        }},
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
