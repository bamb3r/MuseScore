/*
 * Acceptance test for MSS-470 "Open Ultimate Guitar tabs in MuseScore Studio" (UG-01..UG-05).
 *
 * There is no UG deep link handler in the app (musescore://open-file is not a supported url, see
 * OpenProjectScenario::isUrlSupported), so these steps open local Guitar Pro files through the same
 * project-open path a deep link would end in. That covers the import side of UG-01/UG-03/UG-04 and the
 * "no account needed" side of UG-02. The deep link itself, the download with the token and analytics are not tested here.
 *
 * Run with the test files on the testflow search path:
 *   MUSE_TESTFLOW_FILES_PATH=tools/acceptancetest/testflow/data/MSS-470 tools/acceptancetest/run_at.sh tools/acceptancetest/testflow/AT_UG.js
 *
 * This file: UG-04 broken files that don't crash. Files that crash or hang the app are in AT_UG_crash_*.js / AT_UG_hang_*.js (one per file, a crash ends the run).
 */

var Home = require("steps/Home.js")
var Project = require("steps/Project.js")
var Navigation = require("steps/Navigation.js")
var Commands = require("steps/Commands.js")
var UG = require("steps/UG_Import.js")

const OPEN_TIMEOUT_MSEC = 20000

// One file of each GP version UG serves, plus multi-track and drums
const GOOD_FILES = [
    "good/bend.gp3", "good/bend.gp4", "good/bend.gp5", "good/bend.gpx", "good/bend.gp",
    "good/fret-diagram_2instruments.gpx", "good/all-percussion.gpx"
]

// Broken files that don't crash the app (see the converter run in logs/conv-MSS-470.log)
const BAD_FILES = [
    "bad/empty.gp5", "bad/html_403.gp", "bad/random.gp",
    "bad/trunc_40b_bend.gp3", "bad/trunc_half_bend.gp3", "bad/trunc_half_bend.gp4",
    "bad/trunc_40b_bend.gpx", "bad/trunc_half_all-percussion.gpx"
]

var badResults = []
var firstOpen = null

var testCase = {
    name: "AT_UG_broken: Broken Guitar Pro files (MSS-470 UG-04)",
    description: "Opens broken GP files that don't crash the app; checks no score is opened and a message is shown",
    steps: [
        {name: "Close score (if opened) and go to home to start", func: function() {
            Project.closeIfOpened()
            Home.goToHome()
        }},
        {name: "UG-04 A failed open never crashes – open broken GP files (empty, HTML error page, random bytes, truncated)", func: function() {
            for (var i = 0; i < BAD_FILES.length; i++) {
                var r = UG.open(BAD_FILES[i], OPEN_TIMEOUT_MSEC)
                badResults.push(r)
                UG.cleanUp()
            }
            // reaching this line means the app is still running
            api.log.info("[testflow] UG-04: app still running after " + BAD_FILES.length + " broken files")
        }},
        {name: "UG-04 A failed open does not open an empty or partial score", func: function() {
            var opened = []
            for (var i = 0; i < badResults.length; i++) {
                if (badResults[i].opened) {
                    opened.push(badResults[i].name + ": " + badResults[i].score.text)
                }
            }
            if (opened.length > 0) {
                api.testflow.fatal("UG-04: a score was opened from a broken file: " + opened.join(" | "))
            }
        }},
        {name: "UG-04 A failed open shows a clear error – a message is shown for each broken file", func: function() {
            var silent = []
            for (var i = 0; i < badResults.length; i++) {
                if (!badResults[i].dialog) {
                    silent.push(badResults[i].name + (badResults[i].opened ? " (opened: " + badResults[i].score.text + ")" : " (nothing)"))
                }
            }
            if (silent.length > 0) {
                api.testflow.fatal("UG-04: no error message for: " + silent.join(" | "))
            }
        }},
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
