/*
 * Acceptance test: epic MSS-2 Automation, AUTO-01..AUTO-29 (MSS-140..MSS-168), the checks that the
 * Testflow API can observe: automation mode state (the toggle command's checked state), shortcuts,
 * score content, command enabled states, the "needs save" state and the layout (measure positions).
 *
 * The automation lanes themselves (nodes, curves, colours) are QQuickItems with no script API, and
 * Testflow has no mouse API, so node editing is covered by unit tests and code review instead.
 *
 * Results are recorded per check (see steps/Automation1_Checks.js); the last step fails the run
 * listing every check that failed.
 */

var NewScore = require("steps/NewScore.js")
var Score = require("steps/Score.js")
var Home = require("steps/Home.js")
var Project = require("steps/Project.js")
var Commands = require("steps/Commands.js")
var ScoreContent = require("steps/ScoreContent.js")
var Navigation = require("steps/Navigation.js")
var engraving = require("MuseApi.Engraving")
var AT = require("steps/Automation1_Checks.js")

const NOTE_INPUT_COMMAND = Commands.TOGGLE_NOTE_INPUT_BY_NOTE_NAME_COMMAND
const UNDO_COMMAND = "command://notation/undo"
const VIEW_MODE_PAGE_COMMAND = "command://notation/view/mode-page"
const VIEW_MODE_CONTINUOUS_COMMAND = "command://notation/view/mode-continuous"

//! NOTE The note input toolbar's commands (src/notationscene/.../noteinputbarmodel.cpp)
const NOTE_INPUT_BAR_COMMANDS = [
    NOTE_INPUT_COMMAND,
    Commands.SET_DURATION_QUARTER_COMMAND,
    Commands.SET_DURATION_EIGHTH_COMMAND,
    Commands.TOGGLE_DOT_COMMAND,
    Commands.TOGGLE_REST_COMMAND,
    Commands.TOGGLE_SHARP_COMMAND,
    Commands.TOGGLE_FLAT_COMMAND,
    Commands.TOGGLE_TIE_COMMAND,
    Commands.ADD_SLUR_COMMAND,
    Commands.TOGGLE_STACCATO_COMMAND
]

function waitForProject(timeoutMsec)
{
    return AT.waitFor(function() { return Project.isOpened() && engraving.curScore }, timeoutMsec)
}

function setNoteInput(on)
{
    if (api.testflow.isCommandChecked(NOTE_INPUT_COMMAND) !== on) {
        api.dispatcher.dispatch(NOTE_INPUT_COMMAND)
    }
    if (!AT.waitFor(function() { return api.testflow.isCommandChecked(NOTE_INPUT_COMMAND) === on }, 5000)) {
        api.testflow.fatal("set-up: note input is not " + (on ? "on" : "off"))
    }
    api.testflow.sleep(100)
}

//! NOTE Selects the first note of the flute staff (tick 0)
function selectFirstNote()
{
    Score.focusIn()
    ScoreContent.selectAt(0, 0)
    api.testflow.sleep(200)
    return Score.selectedNote()
}

//! NOTE The Automation button of the notation toolbar (the top bar with Parts and Mixer).
//! Keyboard navigation to the button and "trigger" is the keyboard user's route to clicking it.
function triggerAutomationButton()
{
    var names = ["command://notation/toggle-automation", "Automation"]
    for (var i = 0; i < names.length; ++i) {
        if (api.navigation.triggerControl("TopTool", "NotationToolBar", names[i], 2000)) {
            return true
        }
    }
    var controls = api.navigation.controls("TopTool", "NotationToolBar")
    api.log.error("[AT] NotationToolBar controls: " + JSON.stringify(controls))
    return false
}

function contentNow()
{
    return ScoreContent.contentLines(engraving.curScore)
}

var savedContent = null

var testCase = {
    name: "AT_Automation_1: Automation AUTO-01..AUTO-29",
    description: "Automation mode on/off, the score lock, the note input bar, save state and layout in automation mode",
    steps: [
        {name: "Set-up: close score (if opened) and go to home", func: function() {
            Project.closeIfOpened()
            Home.goToHome()
        }},
        {name: "Set-up: create a score for Flute with four quarter notes", func: function() {
            NewScore.openNewScoreDialog()
            NewScore.chooseInstrument("Woodwinds", "Flute")
            api.testflow.sleep(500)
            NewScore.done()
            if (!waitForProject(5000)) {
                api.testflow.fatal("set-up: the new score did not open")
            }
            Score.focusIn()
            ScoreContent.selectAt(0, 0)
            setNoteInput(true)
            api.dispatcher.dispatch(Commands.SET_DURATION_QUARTER_COMMAND)
            var notes = [Commands.ENTER_NOTE_C_COMMAND, Commands.ENTER_NOTE_D_COMMAND,
                         Commands.ENTER_NOTE_E_COMMAND, Commands.ENTER_NOTE_F_COMMAND]
            for (var i = 0; i < notes.length; ++i) {
                api.dispatcher.dispatch(notes[i])
                api.testflow.sleep(100)
            }
            setNoteInput(false)
            if (!ScoreContent.chordRestAt(0, 0) || !selectFirstNote()) {
                api.testflow.fatal("set-up: no note at tick 0 after note input")
            }
        }},
        {name: "Set-up: save the score so it has no unsaved changes", func: function() {
            api.testflow.saveProject("AT_Automation_1.mscz")
            if (!AT.waitFor(function() { return !AT.needsSave() }, 10000)) {
                api.testflow.fatal("set-up: the score still needs saving after save-at")
            }
        }},

        // AUTO-08 (MSS-147), 3rd check
        {name: "AUTO-08 Undo, redo and save – entering and leaving automation mode without editing doesn't mark the score as changed", func: function() {
            AT.setAutomation(true)
            api.testflow.sleep(300)
            var changedOn = AT.needsSave()
            AT.setAutomation(false)
            api.testflow.sleep(300)
            var changedOff = AT.needsSave()
            AT.record("AUTO-08 #3 entering/leaving automation mode doesn't mark the score as changed",
                      !changedOn && !changedOff,
                      "needs save after turning on: " + changedOn + ", after turning off: " + changedOff)
        }},

        // AUTO-01 (MSS-140)
        {name: "AUTO-01 Switch automation mode on and off – the Automation button turns it on and shows as active", func: function() {
            AT.setAutomation(false)
            var found = triggerAutomationButton()
            var on = found && AT.waitAutomation(true, 3000)
            AT.record("AUTO-01 #1 Automation button turns automation mode on (button checked)", on,
                      found ? "toggle-automation checked = " + AT.isAutomationOn() : "Automation button not found in TopTool/NotationToolBar")
        }},
        {name: "AUTO-01 Switch automation mode on and off – the Automation button again turns it off", func: function() {
            AT.setAutomation(true)
            var found = triggerAutomationButton()
            var off = found && AT.waitAutomation(false, 3000)
            AT.record("AUTO-01 #3a Automation button again turns automation mode off", off,
                      found ? "toggle-automation checked = " + AT.isAutomationOn() : "Automation button not found")
            Score.focusIn()
        }},
        {name: "AUTO-01 Switch automation mode on and off – Alt+A / Option+A turns it on", func: function() {
            AT.setAutomation(false)
            Score.focusIn()
            api.shortcuts.activate("Alt+A")
            var on = AT.waitAutomation(true, 2000)
            AT.record("AUTO-01 #1b Alt+A / Option+A turns automation mode on", on,
                      "toggle-automation checked after Alt+A = " + AT.isAutomationOn())
        }},
        {name: "AUTO-01 Switch automation mode on and off – Alt+A / Option+A again turns it off", func: function() {
            AT.setAutomation(true)
            Score.focusIn()
            api.shortcuts.activate("Alt+A")
            var off = AT.waitAutomation(false, 2000)
            AT.record("AUTO-01 #3b Alt+A / Option+A again turns automation mode off", off,
                      "toggle-automation checked after Alt+A = " + AT.isAutomationOn())
        }},
        {name: "AUTO-01 / AUTO-11 Esc with no nodes selected turns automation mode off", func: function() {
            AT.setAutomation(false)
            Score.focusIn()
            api.shortcuts.activate("Esc") // clear the score selection first
            api.testflow.sleep(200)
            AT.setAutomation(true)
            Score.focusIn()
            api.shortcuts.activate("Esc")
            api.testflow.sleep(200)
            api.shortcuts.activate("Esc")
            var off = AT.waitAutomation(false, 2000)
            AT.record("AUTO-01 #3c / AUTO-11 #2 Esc with nothing selected turns automation mode off", off,
                      "toggle-automation checked after Esc, Esc = " + AT.isAutomationOn())
        }},

        // AUTO-14 (MSS-153)
        {name: "AUTO-14 The note input toolbar is unavailable in automation mode – every control is disabled", func: function() {
            AT.setAutomation(false)
            selectFirstNote()
            AT.setAutomation(true)
            var enabled = []
            for (var i = 0; i < NOTE_INPUT_BAR_COMMANDS.length; ++i) {
                if (api.testflow.isCommandEnabled(NOTE_INPUT_BAR_COMMANDS[i])) {
                    enabled.push(NOTE_INPUT_BAR_COMMANDS[i].replace("command://notation/", ""))
                }
            }
            AT.record("AUTO-14 #1 every note input bar control is disabled in automation mode", enabled.length === 0,
                      enabled.length + " of " + NOTE_INPUT_BAR_COMMANDS.length + " still enabled: " + enabled.join(", "))
        }},
        {name: "AUTO-14 The note input toolbar is unavailable in automation mode – it works again after leaving", func: function() {
            AT.setAutomation(false)
            selectFirstNote()
            var disabled = []
            for (var i = 0; i < NOTE_INPUT_BAR_COMMANDS.length; ++i) {
                if (!api.testflow.isCommandEnabled(NOTE_INPUT_BAR_COMMANDS[i])) {
                    disabled.push(NOTE_INPUT_BAR_COMMANDS[i].replace("command://notation/", ""))
                }
            }
            setNoteInput(true)
            var noteInputOn = api.testflow.isCommandChecked(NOTE_INPUT_COMMAND)
            setNoteInput(false)
            AT.record("AUTO-14 #2 the note input bar works as normal after automation mode is off",
                      disabled.length === 0 && noteInputOn,
                      "disabled: [" + disabled.join(", ") + "], note input turned on: " + noteInputOn)
        }},

        // AUTO-02 (MSS-141)
        {name: "AUTO-02 The score is locked in automation mode – a notation shortcut doesn't change the score", func: function() {
            AT.setAutomation(false)
            var note = selectFirstNote()
            var before = note ? note.pitch : -1
            var contentBefore = contentNow()
            AT.setAutomation(true)
            Score.focusIn()
            api.shortcuts.activate("Up") // raise pitch
            api.testflow.sleep(300)
            var contentAfter = contentNow()
            var same = JSON.stringify(contentBefore) === JSON.stringify(contentAfter)
            AT.record("AUTO-02 #1a a notation shortcut (Up = raise pitch) doesn't change the score in automation mode", same,
                      same ? "content unchanged" : "pitch was " + before + "; content changed: " + AT.firstDiff(contentBefore, contentAfter))
            AT.setAutomation(false)
            if (!same) {
                api.dispatcher.dispatch(UNDO_COMMAND)
                api.testflow.sleep(300)
            }
        }},
        {name: "AUTO-02 The score is locked in automation mode – note input doesn't change the score", func: function() {
            AT.setAutomation(false)
            selectFirstNote()
            var contentBefore = contentNow()
            AT.setAutomation(true)
            Score.focusIn()
            api.shortcuts.activate("N") // start note input
            api.testflow.sleep(300)
            var noteInputOn = api.testflow.isCommandChecked(NOTE_INPUT_COMMAND)
            api.shortcuts.activate("G") // enter a G
            api.testflow.sleep(300)
            var contentAfter = contentNow()
            var same = JSON.stringify(contentBefore) === JSON.stringify(contentAfter)
            AT.record("AUTO-02 #1b note input (N, then G) doesn't change the score in automation mode", same && !noteInputOn,
                      "note input turned on: " + noteInputOn + "; " + (same ? "content unchanged" : "content changed: " + AT.firstDiff(contentBefore, contentAfter)))
            if (api.testflow.isCommandChecked(NOTE_INPUT_COMMAND)) {
                setNoteInput(false)
            }
            AT.setAutomation(false)
            if (!same) {
                api.dispatcher.dispatch(UNDO_COMMAND)
                api.testflow.sleep(300)
            }
        }},

        // AUTO-16 (MSS-155) and AUTO-17 (MSS-156)
        {name: "AUTO-16 The score layout stays the same when automation mode is on – Page view", func: function() {
            AT.setAutomation(false)
            api.dispatcher.dispatch(VIEW_MODE_PAGE_COMMAND)
            api.testflow.sleep(500)
            var before = AT.measurePositions()
            AT.setAutomation(true)
            api.testflow.sleep(500)
            var after = AT.measurePositions()
            var diff = AT.firstDiff(before, after)
            AT.record("AUTO-16 #1a Page view: no measure moves when automation mode turns on", before.length > 0 && diff === "",
                      before.length + " measures compared" + (diff ? "; " + diff : ""))
            AT.setAutomation(false)
            api.testflow.sleep(300)
            var off = AT.measurePositions()
            diff = AT.firstDiff(before, off)
            AT.record("AUTO-01 #4 (layout part) Page view: the layout is the same after automation mode turns off", diff === "",
                      diff ? diff : "unchanged")
        }},
        {name: "AUTO-16 The score layout stays the same when automation mode is on – Continuous view", func: function() {
            AT.setAutomation(false)
            api.dispatcher.dispatch(VIEW_MODE_CONTINUOUS_COMMAND)
            api.testflow.sleep(800)
            var before = AT.measurePositions()
            AT.setAutomation(true)
            api.testflow.sleep(500)
            var on = AT.isAutomationOn()
            var after = AT.measurePositions()
            var diff = AT.firstDiff(before, after)
            AT.record("AUTO-16 #1b Continuous view: no measure moves when automation mode turns on", on && before.length > 0 && diff === "",
                      "automation on: " + on + ", " + before.length + " measures compared" + (diff ? "; " + diff : ""))
            AT.setAutomation(false)
            api.dispatcher.dispatch(VIEW_MODE_PAGE_COMMAND)
            api.testflow.sleep(500)
        }},

        {name: "Summary: fail if any check failed", func: function() {
            var all = AT.results()
            var failed = AT.failures()
            api.log.info("[AT] " + (all.length - failed.length) + " of " + all.length + " checks passed")
            if (failed.length > 0) {
                api.testflow.fatal(failed.length + " check(s) failed: " + failed.map(function(r) { return r.check + " (" + r.detail + ")" }).join(" | "))
            }
        }}
    ]
};

function main()
{
    api.testflow.runTestCase(testCase)
}
