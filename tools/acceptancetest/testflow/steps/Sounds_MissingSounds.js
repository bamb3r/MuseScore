/*
 * Acceptance test helpers for MSS-471 (Missing sounds and easier free Muse Sounds).
 *
 * Opens a score and waits for it, then reports whether a popup (e.g. a "missing sounds" dialog)
 * took the focus and what it contains.
 *
 * Test files are found through MUSE_TESTFLOW_FILES_PATH (set it to tools/acceptancetest/testflow/data/MSS-471).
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

function describeActive()
{
    var section = api.navigation.activeSection()
    var panels = api.navigation.panels(section)
    var parts = []
    for (var p = 0; p < panels.length; p++) {
        parts.push(panels[p].name + "[" + names(api.navigation.controls(section, panels[p].name)).join(", ") + "]")
    }
    return { section: section, text: "section '" + section + "': " + parts.join(" ") }
}

//! NOTE Testflow turns every app message (error/warning box) into a JS exception in the running script,
//! so a message shown while we wait is caught and recorded
function waitCatching(func)
{
    try {
        func()
        return ""
    } catch (e) {
        return String(e)
    }
}

//! NOTE Opens the score, waits for it, then gives a dialog or message `settleMsec` to appear
function openAndWatch(name, timeoutMsec, settleMsec)
{
    if (!api.testflow.openProject(name)) {
        api.testflow.fatal("test file not found: " + name + " (is MUSE_TESTFLOW_FILES_PATH set?)")
    }
    var notationSection = ""
    var popup = false
    var message = waitCatching(function() {
        for (var t = 0; t < timeoutMsec; t += POLL_MSEC) {
            if (Project.isOpened() && engraving.curScore) {
                break
            }
            api.testflow.sleep(POLL_MSEC)
        }
        notationSection = api.navigation.activeSection()
        for (var w = 0; w < settleMsec; w += POLL_MSEC) {
            var now = api.navigation.activeSection()
            if (now !== notationSection && now !== "" && now.indexOf("Notation") < 0) {
                popup = true
                break
            }
            api.testflow.sleep(POLL_MSEC)
        }
    })
    var opened = Project.isOpened() && engraving.curScore ? true : false
    var active = describeActive()
    var result = { name: name, opened: opened, popup: popup || message !== "", message: message, text: active.text }
    api.log.info("[testflow] open " + name + ": opened=" + opened + " popup=" + popup + " message='" + message + "' " + active.text)
    return result
}

var cleanUpCount = 0

//! NOTE Closing a score that was migrated on open asks "save changes?", which Testflow can't answer: save first
function cleanUp()
{
    waitCatching(function() {
        for (var i = 0; i < 3; i++) {
            var section = api.navigation.activeSection()
            if (section.indexOf("Notation") >= 0 || section.indexOf("Home") >= 0 || section === "") {
                break
            }
            api.navigation.escape()
            api.testflow.sleep(500)
        }
        if (Project.isOpened()) {
            api.testflow.saveProject("AT_Sounds_cleanup_" + (++cleanUpCount) + ".mscz")
            api.testflow.sleep(1500)
            Project.closeIfOpened()
            api.testflow.sleep(1000)
        }
    })
}

module.exports = {
    openAndWatch: openAndWatch,
    cleanUp: cleanUp,
    describeActive: describeActive
}
