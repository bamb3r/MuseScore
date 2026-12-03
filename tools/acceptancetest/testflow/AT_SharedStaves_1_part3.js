/*
 * MSS-3 Shared staves, part 1 (file 3): SHAR-23 (instruments added before first use) and SHAR-08 (timing in a large score).
 * Run: MUSE_TESTFLOW_FILES_PATH=<repo>/tools/acceptancetest/testflow/data/MSS-3_part1 \
 *      tools/acceptancetest/run_at.sh tools/acceptancetest/testflow/AT_SharedStaves_1_part3.js
 */

var S = require("steps/SharedStaves1_Common.js")
var C = require("steps/SharedStaves1_Checks.js")
var Instruments = require("steps/Instruments.js")
var engraving = require("MuseApi.Engraving")

//! Presses the n-th "ToggleButton" of the Layout panel header (0 = "Automatically hide all empty staves")
function triggerHeaderToggle(n)
{
    var cs = S.controls(S.HEADER).filter(function(c) { return c.name === "ToggleButton" })
    cs.sort(function(a, b) { return a.index.column - b.index.column })
    api.navigation.goToControl(S.LEFT, S.HEADER, [cs[n].index.row, cs[n].index.column])
    api.testflow.sleep(100)
    api.navigation.trigger()
}

function timeIt(what, action, done)
{
    var t0 = Date.now()
    action()
    var ok = S.waitFor(done, 60000)
    var ms = Date.now() - t0
    C.info("SHAR-08 timing " + what + ": " + ms + " ms" + (ok ? "" : " (did not finish)"))
    return ms
}

var testCase = {
    name: "AT_SharedStaves_1_part3",
    steps: [
        {name: "SHAR-23 Add Trumpet 1 and 2 to a score that never had combining", func: function() {
            S.openScore("SHAR-13_horns.mscx", 4)
            Instruments.openAddInstrumentsDialog()
            Instruments.chooseInstrument("Brass", "Trumpet in B\u266d")
            api.testflow.sleep(500)
            Instruments.chooseInstrument("Brass", "Trumpet in B\u266d")
            api.testflow.sleep(500)
            Instruments.doneAddInstruments()
            S.waitFor(function() { return engraving.curScore.parts.length >= 6 }, 10000)
            C.info("SHAR-23 parts after adding: " + S.describeParts())
            C.check("SHAR-23 precondition: two trumpets added, combining never used", S.originParts().filter(function(p) { return /Trumpet/.test(p.name) }).length === 2
                    && !S.styleOn() && S.sharedParts().length === 0, S.describeParts())
        }},
        {name: "SHAR-23 Turn on combining for the first time", func: function() {
            S.openLayoutPanel()
            S.setCombineAll(true)
            api.testflow.sleep(500)
            var names = S.sharedParts().map(function(p) { return p.name })
            C.check("SHAR-23 c1 Trumpets 1-2 included in the default groups", names.some(function(n) { return /Trumpet/.test(n) }), names.join(", "))
        }},
        {name: "SHAR-08 Timing: combining on/off in a large score", func: function() {
            S.openScore("SHAR-08_large.mscx", 28, 180000)
            S.openLayoutPanel()
            api.testflow.sleep(1000)
            // Baseline: one full relayout ("Automatically hide all empty staves" on and off)
            var base = []
            for (var i = 0; i < 2; ++i) {
                var hide = Boolean(engraving.curScore.style.value("hideEmptyStaves"))
                base.push(timeIt("hide-empty-staves " + (hide ? "off" : "on"), function() { triggerHeaderToggle(0) },
                                 function() { return Boolean(engraving.curScore.style.value("hideEmptyStaves")) !== hide }))
                api.testflow.sleep(500)
            }
            var on = [], off = []
            for (var r = 0; r < 3; ++r) {
                on.push(timeIt("combine on #" + (r + 1), function() { S.triggerCombineAll() }, function() { return S.styleOn() }))
                api.testflow.sleep(500)
                off.push(timeIt("combine off #" + (r + 1), function() { S.triggerCombineAll() }, function() { return !S.styleOn() }))
                api.testflow.sleep(500)
            }
            S.setCombineAll(true)
            C.info("SHAR-08 groups: " + S.sharedParts().map(function(p) { return p.name }).join(", "))
            var med = function(a) { var b = a.slice().sort(function(x, y) { return x - y }); return b[Math.floor(b.length / 2)] }
            C.info("SHAR-08 medians: baseline relayout " + med(base) + " ms, combine on " + med(on) + " ms, off " + med(off) + " ms")
            // One relayout: switching combining shouldn't take much longer than a full relayout (allow 3x for the group building)
            C.check("SHAR-08 c1 combining on/off costs about one relayout, not one per group",
                    med(on) <= 3 * med(base) + 500 && med(off) <= 3 * med(base) + 500,
                    "baseline " + med(base) + " ms, on " + on + ", off " + off)
        }},
        {name: "Result", func: function() {
            C.finish()
        }}
    ]
}

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
