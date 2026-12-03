/*
 * Acceptance test for MSS-492 "Shortcuts with scopes".
 * Covers SHC-02 (MSS-495): same key in different scopes runs the command of the current state
 *   - Ctrl+2: duplet in notation, advance 1/32 in text (chord symbol) editing
 *   - Alt+Up / Alt+Down: note above/below in a single selection, move bars between systems in a range selection
 *
 * Keys are pressed through api.shortcuts.activate(), the same entry point the app's QML Shortcut objects call
 * (ShortcutsInstanceModel::activate -> ShortcutsController::activate), so the scope resolution is the real one.
 * OS key events and keyboard layouts are not exercised (that part of SHC-03 is manual).
 */
var NewScore = require("steps/NewScore.js")
var NoteInput = require("steps/NoteInput.js")
var Home = require("steps/Home.js")
var Project = require("steps/Project.js")
var Commands = require("steps/Commands.js")
var Score = require("steps/Score.js")
var engraving = require("MuseApi.Engraving")
var H = require("steps/Shortcuts_Helpers.js")

const FLUTE_C = 72
const FLUTE_E = 76

var testCase = {
    name: "AT_Shortcuts",
    description: "MSS-492 SHC-02: shortcut scopes resolve to the command for the current state",
    steps: [
        {name: "Setup – close score (if opened) and go to home", func: function() {
            Project.closeIfOpened()
            Home.goToHome()
        }},
        {name: "Setup – create a Flute score", func: function() {
            NewScore.openNewScoreDialog()
            NewScore.chooseInstrument("Woodwinds", "Flute")
            api.testflow.sleep(1000)
            NewScore.done()
            if (!H.waitForProject(8000) || engraving.curScore.parts.length !== 1) {
                api.testflow.fatal("setup: expected a score with 1 instrument")
            }
        }},
        {name: "Setup – enter a C+E chord and quarter notes in measures 1-6", func: function() {
            Score.focusIn()
            NoteInput.chooseDefaultMode()
            // dispatched: the toolbar may hide the duration buttons when the window is narrow
            api.dispatcher.dispatch(Commands.SET_DURATION_QUARTER_COMMAND)
            NoteInput.putNote(Commands.ENTER_NOTE_C_COMMAND)
            // Given-setup, so dispatched directly: add E to the current chord (Shift+E; focus is on the note input toolbar here)
            api.dispatcher.dispatch("command://notation/add-note/current-chord/e")
            api.testflow.sleep(200)
            var quarters = [Commands.ENTER_NOTE_D_COMMAND, Commands.ENTER_NOTE_E_COMMAND, Commands.ENTER_NOTE_F_COMMAND]
            for (var q = 0; q < quarters.length; ++q) {
                NoteInput.putNote(quarters[q])
            }
            var all = [Commands.ENTER_NOTE_C_COMMAND, Commands.ENTER_NOTE_D_COMMAND, Commands.ENTER_NOTE_E_COMMAND, Commands.ENTER_NOTE_F_COMMAND]
            for (var m = 1; m < 6; ++m) {
                for (var k = 0; k < all.length; ++k) {
                    NoteInput.putNote(all[k])
                }
            }
            NoteInput.turnoffDefaultMode()
            var chord = H.chordRestAt(0, 0)
            if (!chord || chord.type !== engraving.Element.CHORD || chord.notes.length !== 2) {
                api.testflow.fatal("setup: expected a 2-note chord at the start, got "
                                   + (chord ? chord.notes ? chord.notes.length + " notes" : chord.name : "nothing"))
            }
            api.log.info("[testflow] setup: chord pitches " + chord.notes[0].pitch + "," + chord.notes[1].pitch
                         + "; system starts " + JSON.stringify(H.systemStarts()))
        }},

        {name: "SHC-02 Conflicts only within a scope – Alt+Up on a single note selects the note above", func: function() {
            var note = H.selectNote(0, 0, 0)
            if (note.pitch !== FLUTE_C) {
                api.testflow.fatal("SHC-02 Alt+Up single: expected the lower note C (" + FLUTE_C + ") selected, got " + note.pitch)
            }
            api.shortcuts.activate("Alt+Up")
            if (!H.waitFor(function() { return H.selectedNotePitch() === FLUTE_E }, 3000)) {
                api.testflow.fatal("SHC-02 Alt+Up single: expected the note above (pitch " + FLUTE_E + ") selected, got "
                                   + H.selectedNotePitch() + "; system starts " + JSON.stringify(H.systemStarts()))
            }
            api.log.info("[testflow] SHC-02 Alt+Up single: OK, selected pitch " + H.selectedNotePitch())
        }},
        {name: "SHC-02 Conflicts only within a scope – Alt+Down on a single note selects the note below", func: function() {
            api.shortcuts.activate("Alt+Down")
            if (!H.waitFor(function() { return H.selectedNotePitch() === FLUTE_C }, 3000)) {
                api.testflow.fatal("SHC-02 Alt+Down single: expected the note below (pitch " + FLUTE_C + ") selected, got "
                                   + H.selectedNotePitch())
            }
            api.log.info("[testflow] SHC-02 Alt+Down single: OK")
        }},
        {name: "SHC-02 Conflicts only within a scope – Alt+Down on a range moves the bar to the next system", func: function() {
            var before = H.systemStarts()
            H.selectMeasureRange(1)
            api.shortcuts.activate("Alt+Down")
            var m2 = H.tickOf(1, 0)
            if (!H.waitFor(function() { return H.systemStarts().indexOf(m2) > 0 }, 3000)) {
                api.testflow.fatal("SHC-02 Alt+Down range: expected measure 2 to start a system, system starts before "
                                   + JSON.stringify(before) + " after " + JSON.stringify(H.systemStarts())
                                   + "; selected pitch " + H.selectedNotePitch())
            }
            api.log.info("[testflow] SHC-02 Alt+Down range: OK, system starts " + JSON.stringify(H.systemStarts()))
        }},
        {name: "SHC-02 Conflicts only within a scope – Alt+Up on a range moves the bar to the previous system", func: function() {
            H.selectMeasureRange(1)
            var m2 = H.tickOf(1, 0)
            api.shortcuts.activate("Alt+Up")
            if (!H.waitFor(function() { return H.systemStarts().indexOf(m2) === -1 }, 3000)) {
                api.testflow.fatal("SHC-02 Alt+Up range: expected measure 2 back on the first system, system starts "
                                   + JSON.stringify(H.systemStarts()))
            }
            api.log.info("[testflow] SHC-02 Alt+Up range: OK, system starts " + JSON.stringify(H.systemStarts()))
        }},

        {name: "SHC-02 Conflicts only within a scope – Ctrl+2 on a note makes a duplet (notation scope)", func: function() {
            var before = H.tupletCount()
            H.selectNote(2, 0)
            api.shortcuts.activate("Ctrl+2")
            if (!H.waitFor(function() { return H.tupletCount() > before }, 3000)) {
                api.testflow.fatal("SHC-02 Ctrl+2 notation: expected a duplet, tuplet count stayed " + before)
            }
            var el = H.chordRestAt(0, H.tickOf(2, 0))
            if (!el.tuplet || el.tuplet.actualNotes !== 2) {
                api.testflow.fatal("SHC-02 Ctrl+2 notation: expected a duplet (2 notes) at measure 3, got "
                                   + (el.tuplet ? el.tuplet.actualNotes : "no tuplet"))
            }
            api.log.info("[testflow] SHC-02 Ctrl+2 notation: OK, duplet created")
        }},
        {name: "SHC-02 Conflicts only within a scope – Ctrl+2 while typing a chord symbol advances 1/32 (text editing scope)", func: function() {
            var tuplets = H.tupletCount()
            H.selectNote(4, 0)
            api.shortcuts.activate("Ctrl+K")
            api.testflow.sleep(500)
            api.keyboard.text("C")
            api.testflow.sleep(200)
            api.shortcuts.activate("Ctrl+2")
            api.testflow.sleep(500)
            api.keyboard.text("D")
            api.testflow.sleep(200)
            api.shortcuts.activate("Esc")
            api.testflow.sleep(500)
            var h = H.harmonies()
            api.log.info("[testflow] SHC-02 Ctrl+2 text: chord symbols " + JSON.stringify(h) + ", tuplets " + H.tupletCount())
            if (H.tupletCount() !== tuplets) {
                api.testflow.fatal("SHC-02 Ctrl+2 text: a tuplet was created while editing text (notation command ran), count "
                                   + tuplets + " -> " + H.tupletCount())
            }
            var t = H.tickOf(4, 0)
            if (h.indexOf("C@" + t) === -1) {
                api.testflow.fatal("SHC-02 Ctrl+2 text: chord symbol C not found at tick " + t + ": " + JSON.stringify(h))
            }
            if (h.indexOf("D@" + (t + 60)) === -1) {
                api.testflow.fatal("SHC-02 Ctrl+2 text: expected the cursor to advance 1/32 (tick " + (t + 60)
                                   + ") and D to be there: " + JSON.stringify(h))
            }
            api.log.info("[testflow] SHC-02 Ctrl+2 text: OK")
        }}
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
