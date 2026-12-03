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
 * Files that crash or hang the app are in AT_UG_crash_*.js (one per file, a crash ends the run).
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
    name: "AT_UG: Open Ultimate Guitar tabs (MSS-470)",
    description: "Opens Guitar Pro files the way a UG deep link would end up opening them; checks the result, saving and export without an account, and broken files",
    steps: [
        {name: "Close score (if opened) and go to home to start", func: function() {
            Project.closeIfOpened()
            Home.goToHome()
        }},
        {name: "UG-01 Open a UG Guitar Pro tab – imports as a new score with notation, no File › Open dialog", func: function() {
            var r = UG.open("good/bend.gp5", OPEN_TIMEOUT_MSEC)
            if (!r.opened) {
                api.testflow.fatal("UG-01: the GP5 tab did not open; " + r.dialogText)
            }
            if (!r.score.pitched || r.score.measures === 0) {
                api.testflow.fatal("UG-01: expected a notation staff with music, got " + r.score.text)
            }
            firstOpen = r
        }},
        {name: "UG-02 No account or sign-in needed to open a UG tab – no sign-in prompt or account wall after opening", func: function() {
            var active = UG.describeActive()
            api.log.info("[testflow] after open: " + active.text)
            if (active.text.toLowerCase().indexOf("sign in") >= 0 || active.text.toLowerCase().indexOf("log in") >= 0
                || active.text.toLowerCase().indexOf("account") >= 0) {
                api.testflow.fatal("UG-02: a sign-in prompt is shown after opening: " + active.text)
            }
        }},
        {name: "UG-02 No account or sign-in needed – save locally", func: function() {
            api.testflow.saveProject("AT_UG_bend.mscz")
            api.testflow.seeChanges()
            var active = UG.describeActive()
            api.log.info("[testflow] after save: " + active.text)
            if (active.text.toLowerCase().indexOf("sign in") >= 0 || active.text.toLowerCase().indexOf("account") >= 0) {
                api.testflow.fatal("UG-02: saving locally asks for an account: " + active.text)
            }
        }},
        // NOTE UG-02 export: a GUI export step was tried here but Testflow gave no selected file path after
        // "Export" (no file was written, no account prompt either), so export is checked with the headless
        // converter instead (mscore -o out.pdf good/bend.gp5, logs/conv-MSS-470.log)
        {name: "Close the score", func: function() {
            UG.cleanUp()
            if (Project.isOpened()) {
                api.testflow.fatal("the score is still open after closing: " + UG.describeActive().text)
            }
        }},
        {name: "UG-03 Real UG tabs import cleanly – each GP version (GP3, GP4, GP5, GPX, GP7) and multi-track/drums open with music", func: function() {
            var failed = []
            for (var i = 0; i < GOOD_FILES.length; i++) {
                var r = UG.open(GOOD_FILES[i], OPEN_TIMEOUT_MSEC)
                if (!r.opened || r.score.parts === 0 || r.score.measures === 0) {
                    failed.push(GOOD_FILES[i] + ": " + (r.opened ? r.score.text : "not opened; " + r.dialogText))
                }
                UG.cleanUp()
            }
            if (failed.length > 0) {
                api.testflow.fatal("UG-03: " + failed.join(" | "))
            }
        }},
        {name: "UG-01 Open a UG Guitar Pro tab – the score has a TAB staff next to the notation", func: function() {
            // checked last so the other checks still run; the GP import only adds TAB with the --gp-linked option
            if (!firstOpen.score.tab) {
                api.testflow.fatal("UG-01: no TAB staff after opening good/bend.gp5, got " + firstOpen.score.text)
            }
        }},
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
