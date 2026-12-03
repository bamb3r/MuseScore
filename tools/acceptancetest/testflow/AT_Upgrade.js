/*
 * Acceptance test for MSS-469 "Upgrade from 4.7 to 4.8" (and MSS-492 SHC-04).
 *
 * Must be started with AT_Upgrade_run.sh, which copies a fake 4.7 user-data dir
 * (testflow/data/MSS-469_userdata47: AppData/shortcuts.xml written in the 4.7 format, from the 4.7 macOS defaults,
 * with "add-hairpin" (crescendo, Shift+,) cleared and "pad-note-4" (quarter) changed to Ctrl+Alt+Q)
 * and runs the app with --user-data-dir pointing at it.
 *
 * Checks (each step logs what it found; a step fails when the 4.8 AC is not met):
 *   UPG-02 / SHC-04: the cleared crescendo shortcut stays cleared; the changed quarter-note shortcut works
 *   UPG-04: saving writes a file (its version is read from the saved file by AT_Upgrade_run.sh)
 *   UPG-05: is an MCP server listening (http://127.0.0.1:2212/mcp)? Result written by curl to logs.
 */
var NewScore = require("steps/NewScore.js")
var NoteInput = require("steps/NoteInput.js")
var Home = require("steps/Home.js")
var Project = require("steps/Project.js")
var Commands = require("steps/Commands.js")
var Score = require("steps/Score.js")
var engraving = require("MuseApi.Engraving")
var H = require("steps/Shortcuts_Helpers.js")

const MCP_OUT = "/Users/bamber/src/MuseScore-main/tools/acceptancetest/logs/testflow/AT_Upgrade_mcp.txt"

var results = []
var failures = []
function note(line) {
    results.push(line)
    api.log.info("[testflow] " + line)
}

var testCase = {
    name: "AT_Upgrade",
    description: "MSS-469: 4.7 user shortcuts carried over; save version; AI/MCP server present",
    steps: [
        {name: "UPG-05 4.8 says 4.8 and has no AI editing – is an MCP server listening on 127.0.0.1:2212", func: function() {
            var body = '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"at","version":"1"}}}'
            var code = api.process.execute("/usr/bin/curl", ["-s", "-m", "5", "-o", MCP_OUT, "-w", "%{http_code}",
                                                          "-H", "Content-Type: application/json",
                                                          "-H", "Accept: application/json, text/event-stream",
                                                          "-d", body, "http://127.0.0.1:2212/mcp"])
            note("UPG-05 MCP: curl exit code " + code + " (0 = a server answered), reply saved to " + MCP_OUT)
        }},
        {name: "Setup – close score (if opened), create a Flute score with quarter notes", func: function() {
            Project.closeIfOpened()
            Home.goToHome()
            NewScore.openNewScoreDialog()
            NewScore.chooseInstrument("Woodwinds", "Flute")
            api.testflow.sleep(1000)
            NewScore.done()
            if (!H.waitForProject(8000)) {
                api.testflow.fatal("setup: no score")
            }
            Score.focusIn()
            NoteInput.chooseDefaultMode()
            api.dispatcher.dispatch(Commands.SET_DURATION_QUARTER_COMMAND)
            var all = [Commands.ENTER_NOTE_C_COMMAND, Commands.ENTER_NOTE_D_COMMAND, Commands.ENTER_NOTE_E_COMMAND, Commands.ENTER_NOTE_F_COMMAND]
            for (var m = 0; m < 2; ++m) {
                for (var k = 0; k < all.length; ++k) {
                    NoteInput.putNote(all[k])
                }
            }
            NoteInput.turnoffDefaultMode()
        }},
        {name: "UPG-04 Scores save as 4.80 – save the score", func: function() {
            api.testflow.saveProject("AT_Upgrade.mscz")
            api.testflow.sleep(2000)
            note("UPG-04: saved AT_Upgrade.mscz to the testflow saving_files folder")
        }},
        {name: "UPG-02 Custom shortcuts carry over from 4.7 – changed shortcut Ctrl+Alt+Q sets a quarter note", func: function() {
            H.selectNote(0, 0)
            H.setNoteInput("by-note-name", true)
            Score.focusIn()
            api.dispatcher.dispatch(Commands.SET_DURATION_EIGHTH_COMMAND)
            H.waitFor(function() { return api.testflow.isCommandChecked(Commands.SET_DURATION_EIGHTH_COMMAND) }, 2000)
            api.shortcuts.activate("Ctrl+Alt+Q")
            var ok = H.waitFor(function() { return api.testflow.isCommandChecked(Commands.SET_DURATION_QUARTER_COMMAND) }, 2000)
            note("UPG-02 changed shortcut: Ctrl+Alt+Q -> quarter checked = " + ok)
            api.shortcuts.activate("5")
            var def = H.waitFor(function() { return api.testflow.isCommandChecked(Commands.SET_DURATION_QUARTER_COMMAND) }, 2000)
            api.dispatcher.dispatch(Commands.SET_DURATION_EIGHTH_COMMAND)
            api.testflow.sleep(200)
            api.shortcuts.activate("5")
            def = H.waitFor(function() { return api.testflow.isCommandChecked(Commands.SET_DURATION_QUARTER_COMMAND) }, 2000)
            note("UPG-02 changed shortcut: the 4.7 default key 5 still sets a quarter = " + def)
            H.setNoteInput("by-note-name", false)
            if (!ok) {
                failures.push("UPG-02/SHC-04 changed shortcut not carried over: Ctrl+Alt+Q (set in 4.7 for the quarter note) does nothing; the 4.7 default key 5 sets quarter = " + def)
            }
        }},
        {name: "SHC-04 Cleared shortcuts stay cleared after updating – Shift+, adds no crescendo", func: function() {
            var before = engraving.curScore.spanners.length
            H.selectNote(1, 0)
            api.shortcuts.activate("Shift+,")
            var added = H.waitFor(function() { return engraving.curScore.spanners.length > before }, 2000)
            note("SHC-04 cleared shortcut: Shift+, added a hairpin = " + added + " (spanners " + before + " -> " + engraving.curScore.spanners.length + ")")
            if (added) {
                failures.push("SHC-04/UPG-02 cleared shortcut reinstated: Shift+, (crescendo, cleared in 4.7) added a hairpin")
            }
        }},
        {name: "UPG-02 / SHC-04 verdict – 4.7 custom shortcuts honoured", func: function() {
            if (failures.length > 0) {
                api.testflow.fatal(failures.join(" | "))
            }
            note("UPG-02/SHC-04: 4.7 custom shortcuts honoured")
        }}
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
