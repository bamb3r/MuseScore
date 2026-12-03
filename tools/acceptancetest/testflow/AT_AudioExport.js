/*
 * SPDX-License-Identifier: GPL-3.0-only
 * MuseScore-Studio-CLA-applies
 *
 * Acceptance test, epic MSS-501 Export selected bars to audio (AEX-01).
 * Export dialog route as in TC7_UsingExport. The file lengths are measured afterwards with afinfo
 * (the paths are logged as "[testflow] AEX-01 file: <what> = <path>").
 * The last step (expected 🚧 on main: PR #34920 / #35330 not merged) looks for a "selection only" option.
 */

var NewScore = require("steps/NewScore.js")
var NoteInput = require("steps/NoteInput.js")
var Navigation = require("steps/Navigation.js")
var Project = require("steps/Project.js")
var Home = require("steps/Home.js")
var Score = require("steps/Score.js")
var Commands = require("steps/Commands.js")
var ScoreContent = require("steps/ScoreContent.js")
var engraving = require("MuseApi.Engraving")

const TYPES = ["PDF", "PNG", "SVG", "MP3", "WAV", "OGG", "FLAC", "MIDI", "MusicXML"]
const MEASURE_TICKS = 1920
const ADD_NEXT_CHORD_TO_SELECTION_COMMAND = "command://notation/add-to-selection/next-chord"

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

function openExportDialog()
{
    api.testflow.showMainWindowOnFront()
    api.testflow.async(function() {
        api.dispatcher.dispatch(Commands.PROJECT_EXPORT_COMMAND)
    })
}

function selectExportType(type)
{
    var idx = TYPES.indexOf(type)
    Navigation.triggerControl("DialogView", "ExportOptions", "ExportTypeDropdown")
    api.testflow.waitPopup()
    for (var s = 0; s < idx; ++s) {
        Navigation.down()
    }
    api.testflow.seeChanges()
    Navigation.trigger()
    api.testflow.sleep(500)
}

function controlNames(section, panel)
{
    var names = []
    var cs = api.navigation.controls(section, panel) || []
    for (var i = 0; i < cs.length; ++i) {
        names.push(cs[i].name + (cs[i].enabled === false ? " (disabled)" : ""))
    }
    return names
}

function pressExport()
{
    api.log.info("[testflow] AEX-01 ButtonBox: " + JSON.stringify(controlNames("DialogView", "ButtonBox")))
    Navigation.triggerControl("DialogView", "ButtonBox", "Export")
}

var exportedPaths = []

function checkExport(what)
{
    // export runs asynchronously; wait until the file is there and stops growing
    var path = ""
    var last = -1
    for (var waited = 0; waited < 60000; waited += 500) {
        api.testflow.sleep(500)
        path = api.testflow.selectedFilePath()
        var size = path ? api.testflow.fileSize(path) : 0
        if (size > 0 && size === last) {
            break
        }
        last = size
    }
    if (!path || api.testflow.fileSize(path) === 0) {
        api.testflow.fatal("AEX-01 " + what + ": no exported file (path '" + path + "')")
    }
    if (exportedPaths.indexOf(path) >= 0) {
        api.testflow.fatal("AEX-01 " + what + ": same file as an earlier export (" + path + ")")
    }
    exportedPaths.push(path)
    api.log.info("[testflow] AEX-01 file: " + what + " = " + path + " (" + api.testflow.fileSize(path) + " bytes)")
    api.testflow.sleep(1000)
}

function selectMeasures(first, last)
{
    Score.focusIn()
    ScoreContent.selectAt(0, first * MEASURE_TICKS)
    var endTick = (last + 1) * MEASURE_TICKS
    var sel = engraving.curScore.selection
    for (var i = 0; i < 40 && !(sel.isRange && sel.endSegment && sel.endSegment.tick >= endTick); ++i) {
        api.dispatcher.dispatch(ADD_NEXT_CHORD_TO_SELECTION_COMMAND)
        api.testflow.sleep(100)
        sel = engraving.curScore.selection
    }
    if (!sel.isRange || sel.startSegment.tick !== first * MEASURE_TICKS || sel.endSegment.tick !== endTick) {
        api.testflow.fatal("AEX-01: could not select measures " + (first + 1) + "-" + (last + 1))
    }
    api.log.info("[testflow] AEX-01 selected measures " + (first + 1) + "-" + (last + 1))
}

var testCase = {
    name: "AT_AudioExport: MSS-501 Export selected bars to audio",
    description: "AEX-01",
    steps: [
        {name: "Setup: close any score and go home", func: function() {
            Project.closeIfOpened()
            Home.goToHome()
        }},
        {name: "Setup: Flute score, 8 measures of quarter notes, the rest of the score empty", func: function() {
            NewScore.openNewScoreDialog()
            NewScore.chooseInstrument("Woodwinds", "Flute")
            api.testflow.sleep(1000)
            NewScore.done()
            if (!waitForProject(5000)) {
                api.testflow.fatal("setup: score did not open")
            }
            NoteInput.chooseDefaultMode()
            api.dispatcher.dispatch(Commands.SET_DURATION_QUARTER_COMMAND)  // toolbar buttons can be in the overflow on a narrow window
            NoteInput.putNotes(Commands.ENTER_NOTE_C_COMMAND, 32)
            NoteInput.turnoffDefaultMode()
            api.log.info("[testflow] AEX-01 score: " + engraving.curScore.nmeasures + " measures, 4/4, default tempo")
            api.testflow.saveProject("AT_AudioExport.mscz")
        }},
        // NOTE Exporting from the dialog can't be finished here: the export asks for the file name through the
        // async IInteractive::selectSavingFile, which testflow passes to the real (native) save dialog
        // (testflowinteractive.cpp:174); only selectSavingFileSync is automated. So the dialog is only inspected,
        // and the file length is measured from a command-line export (see results/MSS-501.md).
        // As in TC7, the modal dialog is opened in one step and used in the next.
        {name: "AEX-01 Export selected bars to audio – nothing selected: open Export", func: function() {
            engraving.curScore.selection.clear()
            api.testflow.sleep(300)
            openExportDialog()
        }},
        {name: "AEX-01 Export selected bars to audio – nothing selected: WAV options", func: function() {
            selectExportType("WAV")
            api.log.info("[testflow] AEX-01 ExportOptions (nothing selected): " + JSON.stringify(controlNames("DialogView", "ExportOptions")))
            Navigation.triggerControl("DialogView", "ButtonBox", "Cancel")
            api.testflow.sleep(500)
        }},
        {name: "AEX-01 Export selected bars to audio – the dialog offers 'selection only': open Export", func: function() {
            selectMeasures(2, 3)
            openExportDialog()
        }},
        {name: "AEX-01 Export selected bars to audio – the dialog offers 'selection only' (PR #34920/#35330)", func: function() {
            // the dialog remembers WAV from the step before (the type list can't be reset from the top reliably)
            var names = controlNames("DialogView", "ExportOptions")
            var found = names.filter(function(n) { return /select/i.test(n) && !/clear/i.test(n) })
            Navigation.triggerControl("DialogView", "ButtonBox", "Cancel")
            if (found.length === 0) {
                api.testflow.fatal("AEX-01: no 'selection only' option in the Export dialog; controls: " + JSON.stringify(names))
            }
            api.log.info("[testflow] AEX-01 selection option: " + JSON.stringify(found))
        }}
    ]
};

function main()
{
    api.testflow.setInterval(500)
    api.testflow.runTestCase(testCase)
}
