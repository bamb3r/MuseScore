/*
 * Acceptance test helpers for MSS-470 (Open Ultimate Guitar tabs).
 *
 * Opens Guitar Pro files through the same import path a UG deep link would end in
 * (command://project/open with a local file url) and reports what the user ends up with:
 * an opened score, an error message, or nothing.
 *
 * Test files are found through MUSE_TESTFLOW_FILES_PATH (set it to tools/acceptancetest/testflow/data/MSS-470).
 */

var engraving = require("MuseApi.Engraving")
var Project = require("steps/Project.js")

const POLL_MSEC = 100

function names(arr)
{
    var list = []
    for (var i = 0; i < arr.length; i++) {
        list.push(arr[i].name)
    }
    return list
}

//! NOTE What is on screen now: active section, its panels and the controls of each panel
function describeActive()
{
    var section = api.navigation.activeSection()
    var panels = api.navigation.panels(section)
    var parts = []
    for (var p = 0; p < panels.length; p++) {
        var controls = api.navigation.controls(section, panels[p].name)
        parts.push(panels[p].name + "[" + names(controls).join(", ") + "]")
    }
    return { section: section, text: "section '" + section + "': " + parts.join(" ") }
}

function scoreSummary()
{
    var score = engraving.curScore
    if (!score) {
        return { parts: 0, measures: 0, tab: false, pitched: false, text: "no score" }
    }
    var tab = false
    var pitched = false
    var drums = false
    var names = []
    for (var i = 0; i < score.parts.length; i++) {
        var part = score.parts[i]
        tab = tab || part.hasTabStaff
        pitched = pitched || part.hasPitchedStaff
        drums = drums || part.hasDrumStaff
        names.push(part.partName + (part.hasTabStaff ? "(TAB)" : "") + (part.hasDrumStaff ? "(drums)" : ""))
    }
    return {
        parts: score.parts.length, measures: score.nmeasures, tab: tab, pitched: pitched, drums: drums,
        text: score.parts.length + " parts, " + score.nmeasures + " measures, staves: " + score.nstaves
              + ", parts: " + names.join(" / ")
    }
}

//! NOTE Testflow turns every app message (error/warning box) into a JS exception thrown into the running script,
//! so a message shown while we wait is caught here and recorded as the outcome
function waitCatching(func)
{
    try {
        func()
        return ""
    } catch (e) {
        return String(e)
    }
}

//! NOTE Opens a test file and waits until either a score is opened or the app shows a message
function open(name, timeoutMsec)
{
    if (!api.testflow.openProject(name)) {
        api.testflow.fatal("test file not found: " + name + " (is MUSE_TESTFLOW_FILES_PATH set?)")
    }

    var outcome = { name: name, opened: false, dialog: false, dialogText: "", score: null }
    var msg = waitCatching(function() {
        for (var t = 0; t < timeoutMsec; t += POLL_MSEC) {
            if (Project.isOpened() && engraving.curScore) {
                break
            }
            api.testflow.sleep(POLL_MSEC)
        }
        // a message may also come after the score is opened (e.g. import warnings)
        api.testflow.sleep(1500)
    })
    if (msg !== "") {
        outcome.dialog = true
        outcome.dialogText = msg
    }
    outcome.opened = Project.isOpened() && engraving.curScore ? true : false
    if (outcome.opened) {
        outcome.score = scoreSummary()
    }
    api.log.info("[testflow] open " + name + ": opened=" + outcome.opened
                 + (outcome.score ? " (" + outcome.score.text + ")" : "")
                 + " message=" + outcome.dialog + (outcome.dialog ? " " + outcome.dialogText : ""))
    return outcome
}

var cleanUpCount = 0

//! NOTE Closes the score (if any). An imported score is unsaved, and closing it asks "save changes?",
//! which Testflow can't answer, so save it to the testflow saving folder first
function cleanUp()
{
    if (!Project.isOpened()) {
        return
    }
    var msg = waitCatching(function() {
        api.testflow.saveProject("AT_UG_cleanup_" + (++cleanUpCount) + ".mscz")
        api.testflow.sleep(1500)
        Project.closeIfOpened()
        for (var t = 0; t < 5000 && Project.isOpened(); t += POLL_MSEC) {
            api.testflow.sleep(POLL_MSEC)
        }
    })
    if (msg !== "") {
        api.log.info("[testflow] clean up message: " + msg)
    }
}

module.exports = {
    open: open,
    cleanUp: cleanUp,
    describeActive: describeActive,
    scoreSummary: scoreSummary
}
