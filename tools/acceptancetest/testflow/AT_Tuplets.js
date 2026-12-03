/*
 * SPDX-License-Identifier: GPL-3.0-only
 * MuseScore-Studio-CLA-applies
 *
 * Acceptance test, epic MSS-472 Tuplets (TUP-01..05).
 * TC13_Tuplets (share/testflowscripts) already covers most of the epic; this file adds only what TC13 lacks:
 * the real keyboard shortcuts Ctrl+3/4/8, a custom 5:3 Subdivision ratio, the waiting (pending) tuplet
 * and Esc in note input, Insert measure / Remove time around tuplets, and (last, known 🚧) the waiting
 * tuplet in Input by note name and Insert mode.
 */

var NewScore = require("steps/NewScore.js")
var NoteInput = require("steps/NoteInput.js")
var Score = require("steps/Score.js")
var Home = require("steps/Home.js")
var Project = require("steps/Project.js")
var Commands = require("steps/Commands.js")
var ScoreContent = require("steps/ScoreContent.js")
var Tuplets = require("steps/Tuplets.js")
var engraving = require("MuseApi.Engraving")

const MEASURE_TICKS = 1920 // 4/4
const QUARTER_TICKS = 480
const EIGHTH_TICKS = 240

// layout of the set-up score (flute, 4/4)
const Q_MEASURES = 3          // measures 0..2: four quarter notes
const E_MEASURE = 3           // measure 3: eight eighth notes
const EDIT_MEASURE = 4        // measure 4: four quarter notes, for the insert/remove-time checks
const EMPTY = 6               // measures 6.. : measure rests, for the note input checks

const ADD_NEXT_CHORD_TO_SELECTION_COMMAND = "command://notation/add-to-selection/next-chord"

function selectAt(measureIndex, tickInMeasure)
{
    Score.focusIn()
    ScoreContent.selectAt(0, measureIndex * MEASURE_TICKS + (tickInMeasure || 0))
    api.testflow.sleep(300)
}

//! NOTE Selects whole measure `measureIndex` of the flute staff as a range (set-up: the API sets the range;
//! remove time works from the range, unlike the commands TC13 notes need the note list for)
function selectMeasureRange(measureIndex)
{
    Score.focusIn()
    var start = measureIndex * MEASURE_TICKS
    engraving.curScore.selection.selectRange(start, start + MEASURE_TICKS, 0, 1)
    api.testflow.sleep(300)
    var sel = engraving.curScore.selection
    if (!sel.isRange || sel.startSegment.tick !== start) {
        api.testflow.fatal("could not select measure " + (measureIndex + 1) + " as a range")
    }
}

//! NOTE Presses a shortcut as the user would (through the shortcut map, so the score's shortcut context
//! applies), and lets the command run. api.keyboard.key() sends raw key events that don't reach the
//! shortcut map, so it can't be used for shortcuts.
function press(key, mod)
{
    var k = key.length === 1 ? key.toUpperCase() : key
    api.shortcuts.activate(mod ? mod + "+" + k : k)
    api.testflow.sleep(600)
}

function setNoteInput(method, on)
{
    var command = "command://notation/toggle-note-input/" + method
    if (api.testflow.isCommandChecked(command) !== on) {
        api.dispatcher.dispatch(command)
    }
    for (var waited = 0; waited < 5000; waited += 50) {
        if (api.testflow.isCommandChecked(command) === on) {
            api.testflow.sleep(100)
            return
        }
        api.testflow.sleep(50)
    }
    api.testflow.fatal("note input " + method + " is not " + (on ? "on" : "off"))
}

function noteInputOn()
{
    return api.testflow.isCommandChecked("command://notation/toggle-note-input/by-note-name")
           || api.testflow.isCommandChecked("command://notation/toggle-note-input/by-duration")
           || api.testflow.isCommandChecked("command://notation/toggle-note-input/rhythm")
}

function waitForProject(timeoutMsec)
{
    for (var waited = 0; waited < timeoutMsec; waited += 100) {
        if (Project.isOpened() && engraving.curScore) {
            return true
        }
        api.testflow.sleep(100)
    }
    return false
}

function allRhythms()
{
    var r = []
    for (var m = 0; m < EMPTY + 8; ++m) {
        r.push(Tuplets.rhythm(m, 0))
    }
    return r
}

var before = null

var testCase = {
    name: "AT_Tuplets: MSS-472 Tuplets",
    description: "TUP-01..05 checks not covered by TC13_Tuplets",
    steps: [
        {name: "Setup: close any score and go home", func: function() {
            Project.closeIfOpened()
            Home.goToHome()
        }},
        {name: "Setup: new score with Flute", func: function() {
            NewScore.openNewScoreDialog()
            NewScore.chooseInstrument("Woodwinds", "Flute")
            api.testflow.sleep(1000)
            NewScore.done()
            if (!waitForProject(5000)) {
                api.testflow.fatal("setup: score did not open")
            }
        }},
        {name: "Setup: quarter and eighth notes in the first measures", func: function() {
            NoteInput.chooseDefaultMode()
            api.dispatcher.dispatch(Commands.SET_DURATION_QUARTER_COMMAND)  // toolbar buttons can be in the overflow on a narrow window
            for (var m = 0; m < Q_MEASURES; ++m) {
                NoteInput.putNotes(Commands.ENTER_NOTE_C_COMMAND, 4)
            }
            api.dispatcher.dispatch(Commands.SET_DURATION_EIGHTH_COMMAND)  // toolbar buttons can be in the overflow on a narrow window
            NoteInput.putNotes(Commands.ENTER_NOTE_D_COMMAND, 8)
            api.dispatcher.dispatch(Commands.SET_DURATION_QUARTER_COMMAND)  // toolbar buttons can be in the overflow on a narrow window
            NoteInput.putNotes(Commands.ENTER_NOTE_E_COMMAND, 4)
            NoteInput.turnoffDefaultMode()
            api.testflow.seeChanges()
            Tuplets.expectRhythm(0, "4 4 4 4", "setup")
            Tuplets.expectRhythm(E_MEASURE, "8 8 8 8 8 8 8 8", "setup")
            Tuplets.expectRhythm(EDIT_MEASURE, "4 4 4 4", "setup")
            Tuplets.expectRhythm(EMPTY, "R", "setup")
        }},

        // ---- TUP-01 (MSS-487)
        {name: "TUP-01 Tuplet commands use the selected duration – Ctrl+3 on a quarter gives three quarters in the time of two", func: function() {
            selectAt(0)
            press("3", "Ctrl")
            Tuplets.expectRhythm(0, "3:2[4 r4 r4] 4 4", "TUP-01 Ctrl+3 on a quarter")
        }},
        {name: "TUP-01 Tuplet commands use the selected duration – Ctrl+4 uses 3 as the denominator (4:3)", func: function() {
            selectAt(1)
            press("4", "Ctrl")
            Tuplets.expectRhythm(1, "4:3[4 r4 r4 r4] 4", "TUP-01 Ctrl+4 on a quarter")
        }},
        {name: "TUP-01 Tuplet commands use the selected duration – Ctrl+8 uses 6 as the denominator (8:6)", func: function() {
            selectAt(E_MEASURE)
            press("8", "Ctrl")
            Tuplets.expectRhythm(E_MEASURE, "8:6[8 r8 r8 r8 r8 r8 r8 r8] 8 8", "TUP-01 Ctrl+8 on an eighth")
        }},

        // ---- TUP-02 (MSS-488)
        {name: "TUP-02 Custom tuplet ratio from Other… – Subdivision 5:3 on a quarter uses both numbers", func: function() {
            // the Other… dialog is a QWidget dialog the navigation API can't drive; this sends exactly the
            // command its OK button sends (TupletDialog::apply: autoBaseLen=false + the chosen option)
            selectAt(2)
            Tuplets.send("command://notation/add-tuplet?ratio=5/3&auto-baselen=false&selected-duration-as=subdivision")
            Tuplets.expectRhythm(2, "5:3[4 r4 r4 r4 r4] 4", "TUP-02 custom 5:3, Subdivision")
        }},

        // ---- TUP-03 (MSS-489), the merged part: Input by duration and Rhythm only
        {name: "TUP-03 Tuplet waits for the next note – by duration: Ctrl+3 before any note adds nothing yet", func: function() {
            selectAt(EMPTY)
            press("m")                 // Input by duration
            if (!api.testflow.isCommandChecked("command://notation/toggle-note-input/by-duration")) {
                api.testflow.fatal("TUP-03: M did not start Input by duration")
            }
            press("3", "Ctrl")
            Tuplets.expectRhythm(EMPTY, "R", "TUP-03 by duration, tuplet waiting")
        }},
        {name: "TUP-03 Tuplet waits for the next note – by duration: the next duration creates the tuplet from it", func: function() {
            press("4")                 // eighth
            Tuplets.expectRhythm(EMPTY, "3:2[8 r8 r8] r4 r2", "TUP-03 by duration, first eighth")
            press("4")
            press("4")
            Tuplets.expectRhythm(EMPTY, "3:2[8 8 8] r4 r2", "TUP-03 by duration, tuplet filled")
            press("Esc")
        }},
        {name: "TUP-03 Tuplet waits for the next note – rhythm only: waits, then the next duration creates it", func: function() {
            selectAt(EMPTY + 1)
            setNoteInput("rhythm", true)   // Rhythm only has no default shortcut
            press("3", "Ctrl")
            Tuplets.expectRhythm(EMPTY + 1, "R", "TUP-03 rhythm only, tuplet waiting")
            press("5")                 // quarter
            Tuplets.expectRhythm(EMPTY + 1, "3:2[4 r4 r4] r2", "TUP-03 rhythm only, first quarter")
            press("Esc")
        }},
        {name: "TUP-03 Tuplet waits for the next note – Esc while a tuplet waits adds nothing", func: function() {
            // by design (notationactioncontroller.cpp:544) the first Esc cancels the waiting tuplet and stays in note input
            selectAt(EMPTY + 2)
            press("m")
            press("3", "Ctrl")
            press("Esc")
            Tuplets.expectRhythm(EMPTY + 2, "R", "TUP-03 Esc, nothing added")
            if (!noteInputOn()) {
                api.testflow.fatal("TUP-03: the first Esc should only cancel the waiting tuplet, but it left note input")
            }
            press("4")
            Tuplets.expectRhythm(EMPTY + 2, "8 r8 r4 r2", "TUP-03 after Esc, the tuplet no longer waits: plain eighth")
            press("Esc")
            if (noteInputOn()) {
                api.testflow.fatal("TUP-03: the second Esc did not leave note input")
            }
        }},
        {name: "TUP-03 Tuplet waits for the next note – leaving note input while a tuplet waits adds nothing", func: function() {
            selectAt(EMPTY + 3)
            press("m")
            press("3", "Ctrl")
            press("m")                 // M again turns Input by duration off
            if (noteInputOn()) {
                api.testflow.fatal("TUP-03: M did not leave note input")
            }
            Tuplets.expectRhythm(EMPTY + 3, "R", "TUP-03 leave note input, nothing added")
            selectAt(EMPTY + 3)
            press("m")
            press("4")
            Tuplets.expectRhythm(EMPTY + 3, "8 r8 r4 r2", "TUP-03 after leaving, the tuplet no longer waits: plain eighth")
            press("Esc")
        }},

        // ---- TUP-05 (MSS-491): Insert measure and Remove time around tuplets
        {name: "TUP-05 Editing around tuplets – Ins before tuplets moves them with their notes", func: function() {
            before = allRhythms()
            selectAt(0)
            press("Ins")
            Tuplets.expectRhythm(0, "R", "TUP-05 inserted measure")
            for (var m = 0; m < EMPTY; ++m) {
                Tuplets.expectRhythm(m + 1, before[m], "TUP-05 after Ins, old measure " + (m + 1))
            }
        }},
        {name: "TUP-05 Editing around tuplets – Ctrl+Del (remove time) before tuplets moves them back", func: function() {
            selectMeasureRange(0)
            press("Del", "Ctrl")
            api.log.info("[testflow] TUP-05 after remove time: " + JSON.stringify(allRhythms().slice(0, EMPTY)))
            for (var m = 0; m < EMPTY; ++m) {
                Tuplets.expectRhythm(m, before[m], "TUP-05 after remove time, measure " + (m + 1))
            }
        }},
        {name: "TUP-05 Editing around tuplets – remove time inside the measure before a tuplet", func: function() {
            // measure 5 (EDIT_MEASURE) = 4 4 4 4: make a triplet on beat 3, then remove beat 1's time
            // after remove time leaves nothing selected, a selection made through the API doesn't refresh the
            // commands' enabled state (seen with AT_Tuplets_probe.js); moving the selection with Right, as a user
            // would, does
            selectAt(EDIT_MEASURE, QUARTER_TICKS)
            press("Right")
            var sel = engraving.curScore.selection
            api.log.info("[testflow] TUP-05 before Ctrl+3: range=" + sel.isRange + ", elements=" + sel.elements.length
                         + ", triplet enabled=" + api.testflow.isCommandEnabled("command://notation/add-tuplet/triplet"))
            press("3", "Ctrl")
            if (Tuplets.rhythm(EDIT_MEASURE, 0) === "4 4 4 4") {
                api.log.info("[testflow] TUP-05 Ctrl+3 had no effect, pressing it again")
                api.testflow.seeChanges()
                press("3", "Ctrl")
            }
            Tuplets.expectRhythm(EDIT_MEASURE, "4 4 3:2[4 r4 r4]", "TUP-05 triplet on beat 3")
            selectAt(EDIT_MEASURE, 0)
            press("Del", "Ctrl")
            var r = Tuplets.rhythm(EDIT_MEASURE, 0)
            if (r.indexOf("3:2[4 r4 r4]") !== 0 && r.indexOf("4 3:2[4 r4 r4]") !== 0) {
                api.testflow.fatal("TUP-05 remove time: expected the triplet to move one beat earlier, got " + r)
            }
            api.log.info("[testflow] TUP-05 remove time inside a measure: OK [" + r + "]")
        }},
        {name: "TUP-05 Editing around tuplets – undo all of it gives the earlier score back", func: function() {
            // undo the remove time and the triplet of the step before
            press("z", "Ctrl")
            press("z", "Ctrl")
            for (var m = 0; m < EMPTY; ++m) {
                Tuplets.expectRhythm(m, before[m], "TUP-05 after undo, measure " + (m + 1))
            }
        }},

        // ---- TUP-03, the part in draft PR #35780 (expected to fail on main: kept last because fatal stops the run)
        {name: "TUP-03 Tuplet waits for the next note – by note name and Insert mode (PR #35780, draft)", func: function() {
            var results = []
            selectAt(EMPTY + 5)
            press("n")
            press("4")
            press("3", "Ctrl")
            var nn = Tuplets.rhythm(EMPTY + 5, 0)
            results.push("by note name after Ctrl+3: [" + nn + "] " + (nn === "R" ? "waits" : "tuplet added at once"))
            press("Esc")
            var afterEsc = Tuplets.rhythm(EMPTY + 5, 0)
            results.push("by note name after Esc: [" + afterEsc + "]")

            selectAt(EMPTY + 7)
            press("n")
            press("i", "Ctrl")         // Insert mode
            press("4")
            press("3", "Ctrl")
            var ins = Tuplets.rhythm(EMPTY + 7, 0)
            results.push("insert mode after Ctrl+3: [" + ins + "] " + (ins === "R" ? "waits" : "tuplet added at once"))
            press("Esc")
            api.log.info("[testflow] TUP-03 note name/insert: " + results.join("; "))
            if (nn !== "R" || ins !== "R") {
                api.testflow.fatal("TUP-03 by note name / Insert: the tuplet does not wait – " + results.join("; "))
            }
        }}
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
