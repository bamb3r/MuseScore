/*
 * Acceptance test helpers for epic MSS-2 Automation, AUTO-01..AUTO-29 (AT_Automation_1.js).
 *
 * Checks are recorded instead of stopping the run at the first failure, so one GUI run gives a result
 * for every check. Each result is logged as "[AT] PASS|FAIL <check>: <detail>", and the last step of
 * the test case calls fatal() listing every failed check.
 */

var engraving = require("MuseApi.Engraving")

const TOGGLE_AUTOMATION_COMMAND = "command://notation/toggle-automation"
const SAVE_COMMAND = "command://project/save"

var results = []

function record(check, ok, detail)
{
    results.push({ check: check, ok: ok, detail: detail || "" })
    var line = "[AT] " + (ok ? "PASS " : "FAIL ") + check + (detail ? ": " + detail : "")
    if (ok) {
        api.log.info(line)
    } else {
        api.log.error(line)
    }
}

function failures()
{
    return results.filter(function(r) { return !r.ok })
}

//! NOTE Polls `cond` until it is true or the timeout runs out; returns the last value
function waitFor(cond, timeoutMsec)
{
    for (var waited = 0; waited < timeoutMsec; waited += 50) {
        if (cond()) {
            return true
        }
        api.testflow.sleep(50)
    }
    return cond()
}

function isAutomationOn()
{
    return api.testflow.isCommandChecked(TOGGLE_AUTOMATION_COMMAND)
}

function waitAutomation(on, timeoutMsec)
{
    return waitFor(function() { return isAutomationOn() === on }, timeoutMsec || 2000)
}

//! NOTE Quick set-up (not a check): puts automation mode in the given state with the command
function setAutomation(on)
{
    if (isAutomationOn() !== on) {
        api.dispatcher.dispatch(TOGGLE_AUTOMATION_COMMAND)
    }
    if (!waitAutomation(on, 3000)) {
        api.testflow.fatal("set-up: could not turn automation mode " + (on ? "on" : "off") + " with " + TOGGLE_AUTOMATION_COMMAND)
    }
    api.testflow.sleep(200)
}

function needsSave()
{
    return api.testflow.isCommandEnabled(SAVE_COMMAND)
}

//! NOTE Canvas position of every measure (in spatium), to compare the layout
function measurePositions()
{
    var result = []
    var m = engraving.curScore.firstMeasure
    while (m) {
        var p = m.canvasPos
        result.push(result.length + "@" + p.x.toFixed(3) + "," + p.y.toFixed(3))
        m = m.nextMeasure
    }
    return result
}

function firstDiff(a, b)
{
    var n = Math.max(a.length, b.length)
    for (var i = 0; i < n; ++i) {
        if (a[i] !== b[i]) {
            return "measure " + (i + 1) + ": before " + a[i] + ", after " + b[i]
        }
    }
    return ""
}

module.exports = {
    TOGGLE_AUTOMATION_COMMAND: TOGGLE_AUTOMATION_COMMAND,
    record: record,
    failures: failures,
    results: function() { return results },
    waitFor: waitFor,
    isAutomationOn: isAutomationOn,
    waitAutomation: waitAutomation,
    setAutomation: setAutomation,
    needsSave: needsSave,
    measurePositions: measurePositions,
    firstDiff: firstDiff
}
