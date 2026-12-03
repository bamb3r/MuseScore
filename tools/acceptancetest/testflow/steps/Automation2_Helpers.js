/*
 * Helpers for AT_Automation_2*.js (MSS-2 Automation, AUTO-30..AUTO-58).
 *
 * There is no script API for automation points, so the checks work on what the app saves:
 * a step saves the score (api.testflow.saveProject) and runs Automation2_check.py on the saved
 * automation.json through api.process. The exit code is the result (0 pass, 1 product fail, 2 tooling).
 * Run with tools/acceptancetest/testflow/Automation2_run.sh, which sets the environment the check needs:
 *   MUSE_TESTFLOW_FILES_PATH  -> tools/acceptancetest/testflow/data (holds Automation2_points.mscz)
 *   MUSE_TESTFLOW_DATA_PATH   -> where saved files go
 *   AT_AUTOMATION2_DIR / AT_AUTOMATION2_LOG -> checker location and its log
 */

var engraving = require("MuseApi.Engraving")
var Project = require("steps/Project.js")
var Commands = require("steps/Commands.js")
var Score = require("steps/Score.js")

const DATA_FILE = "Automation2_points.mscz"
const TOGGLE_AUTOMATION_COMMAND = "command://notation/toggle-automation"

function waitFor(cond, timeoutMsec)
{
    for (var waited = 0; waited < timeoutMsec; waited += 100) {
        if (cond()) {
            return true
        }
        api.testflow.sleep(100)
    }
    return cond()
}

//! NOTE Closes whatever is open and opens the prepared score fresh
function openData()
{
    Project.closeIfOpened()
    api.testflow.sleep(500)
    if (!api.testflow.openProject(DATA_FILE)) {
        api.testflow.fatal("setup: " + DATA_FILE + " not found (MUSE_TESTFLOW_FILES_PATH set by Automation2_run.sh?)")
    }
    if (!waitFor(function() { return Project.isOpened() && engraving.curScore && engraving.curScore.nmeasures === 4 }, 15000)) {
        api.testflow.fatal("setup: the prepared score did not open")
    }
    api.testflow.sleep(500)
}

//! NOTE Automation mode on/off. Users switch it with the toolbar button (no default shortcut),
//! so the command is dispatched as the button does
function setAutomationMode(on)
{
    if (api.testflow.isCommandChecked(TOGGLE_AUTOMATION_COMMAND) !== on) {
        api.dispatcher.dispatch(TOGGLE_AUTOMATION_COMMAND)
    }
    if (!waitFor(function() { return api.testflow.isCommandChecked(TOGGLE_AUTOMATION_COMMAND) === on }, 5000)) {
        api.testflow.fatal("setup: automation mode is not " + (on ? "on" : "off"))
    }
    api.testflow.sleep(300)
}

//! NOTE The dynamics on staff 0 as "name@tick" strings, e.g. ["Piano@0", "Forte@3840"]
function dynamics()
{
    var result = []
    for (var m = engraving.curScore.firstMeasure; m; m = m.nextMeasure) {
        for (var seg = m.firstSegment; seg; seg = seg.nextInMeasure) {
            var anns = seg.annotations
            for (var i = 0; i < anns.length; ++i) {
                if (anns[i].type === engraving.Element.DYNAMIC) {
                    //! NOTE The text is SMuFL tags, e.g. "<sym>dynamicPiano</sym>" -> "Piano"
                    var text = String(anns[i].text || anns[i].plainText).replace(/<sym>dynamic(\w+)<\/sym>/g, "$1")
                    result.push(text + "@" + seg.tick)
                }
            }
        }
    }
    return result
}

function dynamicAt(tick)
{
    for (var m = engraving.curScore.firstMeasure; m; m = m.nextMeasure) {
        for (var seg = m.firstSegment; seg; seg = seg.nextInMeasure) {
            if (seg.tick !== tick) {
                continue
            }
            var anns = seg.annotations
            for (var i = 0; i < anns.length; ++i) {
                if (anns[i].type === engraving.Element.DYNAMIC) {
                    return anns[i]
                }
            }
        }
    }
    return null
}

//! NOTE Focuses the score and selects the dynamic at `tick` (a click on it, for a user)
function selectDynamicAt(tick)
{
    Score.focusIn()
    var dyn = dynamicAt(tick)
    if (!dyn) {
        api.testflow.fatal("setup: no dynamic at tick " + tick + "; dynamics: " + dynamics().join(" "))
    }
    if (!engraving.curScore.selection.select(dyn)) {
        api.testflow.fatal("setup: could not select the dynamic at tick " + tick)
    }
    api.testflow.sleep(300)
}

//! NOTE Runs the checker on the newest saved *_<suffix>; returns its exit code
function check(suffix, scenario)
{
    var cmd = "python3 \"$AT_AUTOMATION2_DIR/Automation2_check.py\" '" + suffix + "' '" + scenario
              + "' >> \"$AT_AUTOMATION2_LOG\" 2>&1"
    var code = api.process.execute("/bin/sh", ["-c", cmd])
    api.log.info("[testflow] check " + scenario + " on " + suffix + ": exit " + code)
    return code
}

//! NOTE Saves the current score as <timestamp>_<suffix> and waits until the file is there
function save(suffix)
{
    api.testflow.saveProject(suffix)
    var ok = waitFor(function() { return check(suffix, "exists") === 0 }, 15000)
    if (!ok) {
        api.testflow.fatal("setup: saving " + suffix + " failed (see AT_AUTOMATION2_LOG)")
    }
    api.testflow.sleep(500)
}

//! NOTE Fails the step with `what` unless the checker passes; tooling problems are named as such
function expect(suffix, scenario, what)
{
    var code = check(suffix, scenario)
    if (code === 2) {
        api.testflow.fatal("TOOLING " + what + ": the saved file could not be read")
    }
    if (code !== 0) {
        api.testflow.fatal(what + ": NOT MET (" + scenario + "), see the checker log for the saved points")
    }
    api.log.info("[testflow] " + what + ": OK")
}

//! NOTE The names of the controls in the active navigation panel (e.g. an open menu)
function activeControls()
{
    var sec = api.navigation.activeSection()
    var pan = api.navigation.activePanel()
    var ctrls = api.navigation.controls(sec, pan)
    var names = []
    for (var i = 0; ctrls && i < ctrls.length; ++i) {
        names.push(typeof ctrls[i] === "string" ? ctrls[i] : (ctrls[i].name || JSON.stringify(ctrls[i])))
    }
    return { section: sec, panel: pan, names: names }
}

module.exports = {
    DATA_FILE: DATA_FILE,
    TOGGLE_AUTOMATION_COMMAND: TOGGLE_AUTOMATION_COMMAND,
    waitFor: waitFor,
    openData: openData,
    setAutomationMode: setAutomationMode,
    dynamics: dynamics,
    dynamicAt: dynamicAt,
    selectDynamicAt: selectDynamicAt,
    check: check,
    save: save,
    expect: expect,
    activeControls: activeControls
}
