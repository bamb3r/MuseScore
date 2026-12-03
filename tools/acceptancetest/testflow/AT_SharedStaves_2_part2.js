/*
 * SPDX-License-Identifier: GPL-3.0-only
 * MuseScore-Studio-CLA-applies
 *
 * MSS-3 Shared staves, part 2b: stave sharing changes (overrides): SHAR-26, 27, 28, 29, 30, 31, 32.
 * Scores: data/MSS-3_part2/SHAR-33_horns_1-4.mscx (Horn in F 1-4, 12 bars, a line break every 4 bars;
 *         bars 5-8: Hn1 quarters G4, Hn2 halves E4, Hn3 quarters C4/D4, Hn4 wholes G3)
 *         data/MSS-3_part2/SHAR-28_flutes_and_horns.mscx (Flute 1-2, Horn in F 1-4)
 * Run: MUSE_TESTFLOW_FILES_PATH=<repo>/tools/acceptancetest/testflow/data/MSS-3_part2 \
 *      tools/acceptancetest/run_at.sh tools/acceptancetest/testflow/AT_SharedStaves_2_part2.js
 * Every check is logged as "[ATCHECK] PASS|FAIL ..."; the last step fails the run if any check failed.
 */

var S = require("steps/SharedStaves2_Common.js")
var C = require("steps/SharedStaves2_Checks.js")
var Navigation = require("steps/Navigation.js")
var engraving = require("MuseApi.Engraving")

const M = C.MEASURE
const ADD_CHANGE = "Add stave sharing change"
const UNDO = "command://notation/undo"

var horns = null
var autoBars58 = ""
var userBars58 = ""

function hornsPart()
{
    horns = C.sharedPart("Horn")
    if (!horns) {
        api.testflow.fatal("no Horns group after turning combining on: " + S.describeParts())
    }
    return horns
}

function selectHornsBars(first, last)
{
    hornsPart()
    if (!C.selectMeasures(first, last, horns.staffIdx, horns.staffIdx + horns.nstaves)) {
        api.testflow.fatal("could not select bars " + (first + 1) + "-" + (last + 1) + " on the Horns shared staves")
    }
}

function undoAll()
{
    for (var i = 0; i < 6 && C.changeTicks().length > 0; ++i) {
        // NOTE Cmd+Z; dispatched as the command
        api.dispatcher.dispatch(UNDO)
        api.testflow.sleep(300)
    }
}

//! Pitches of the chords on a shared track in bars [first, last] (0-based), as "tick:p1/p2 ..."
function trackPitches(track, first, last)
{
    var cursor = engraving.curScore.newCursor()
    cursor.track = track
    cursor.rewind(0)
    var res = []
    while (cursor.segment) {
        var el = cursor.element
        if (cursor.tick >= first * M && cursor.tick < (last + 1) * M && el && el.type === engraving.Element.CHORD) {
            var ps = []
            for (var n = 0; n < el.notes.length; ++n) {
                ps.push(el.notes[n].pitch)
            }
            res.push(cursor.tick + ":" + ps.sort(function(a, b) { return a - b }).join("/"))
        }
        cursor.next()
    }
    return res.join(" ")
}

//! Pitch sets of every track of the Horns shared part in bars 5-8
function hornsContent()
{
    hornsPart()
    var res = []
    for (var t = horns.startTrack; t < horns.endTrack; ++t) {
        var p = trackPitches(t, 4, 7)
        if (p) {
            res.push("staff" + (Math.floor((t - horns.startTrack) / 4) + 1) + ".v" + ((t % 4) + 1) + "[" + p + "]")
        }
    }
    return res.join(" | ")
}

function pitchesOnStaffVoice(staff, voice)
{
    hornsPart()
    return trackPitches(horns.startTrack + staff * 4 + voice, 4, 7)
}

//! Opens the popup of the change at `tick` by selecting it with the keyboard; returns its navigation section
function openChangePopup(tick)
{
    hornsPart()
    if (!C.selectChangeWithKeyboard(horns.startTrack, tick)) {
        return ""
    }
    var sec = C.waitPanel("StaveSharingChange", 3000)
    if (!sec) {
        //! The popup didn't open on selection (happens after it was closed with Esc): F2 = edit element
        api.log.info("[testflow] NOTE popup did not open when the marker was selected again; pressing F2")
        api.shortcuts.activate("F2")
        sec = C.waitPanel("StaveSharingChange", 3000)
    }
    return sec
}

function closePopup(section)
{
    if (section && C.sectionWithPanel("StaveSharingChange") !== "") {
        api.navigation.escape()
        api.testflow.sleep(300)
    }
}

//! In the open popup, opens the dropdown `control` (e.g. "Stave3") and picks the item `item` (e.g. "1")
function pickInPopup(section, control, item)
{
    if (!api.navigation.goToControl(section, "StaveSharingChange", control, 2000)) {
        api.testflow.fatal("no " + control + " in the stave sharing change popup: " + C.controlNames(section, "StaveSharingChange"))
    }
    api.navigation.trigger()
    var dsec = C.waitPanel("Dropdown", 3000)
    if (!dsec) {
        api.testflow.fatal("the " + control + " dropdown did not open")
    }
    var items = C.controlNames(dsec, "Dropdown")
    if (!api.navigation.goToControl(dsec, "Dropdown", item, 2000)) {
        api.testflow.fatal("no item " + item + " in the " + control + " dropdown: " + items)
    }
    api.navigation.trigger()
    api.testflow.sleep(500)
    return items
}

//! The Horn 4 origin part, from the API
function originPart(name)
{
    var ps = engraving.curScore.parts
    for (var i = 0; i < ps.length; ++i) {
        if (String(ps[i].name) !== "SharedPart" && String(ps[i].partName) === name) {
            return ps[i]
        }
    }
    return null
}

var testCase = {
    name: "AT_SharedStaves_2_part2",
    description: "MSS-3 SHAR-26..32: stave sharing changes",
    steps: [
        {name: "Open Horns 1-4 and turn combining on", func: function() {
            S.openScore("SHAR-33_horns_1-4.mscx", 4)
            S.setCombineAll(true)
            hornsPart()
            api.log.info("[testflow] groups: " + S.describeParts() + "; horns staff " + horns.staffIdx + " x" + horns.nstaves)
            autoBars58 = hornsContent()
            api.log.info("[testflow] automatic bars 5-8: " + autoBars58)
            C.check("SHAR-26 setup – no stave sharing change before adding one", C.changeTicks().length === 0,
                    "changes at " + C.changeTicks())
        }},

        {name: "SHAR-26 Override for a selected passage – change applies to the selected bars only", func: function() {
            selectHornsBars(1, 2) // bars 2-3
            C.applyLayoutPaletteCell(ADD_CHANGE)
            var ticks = C.changeTicks()
            api.log.info("[testflow] change markers after adding a change to bars 2-3: " + ticks)
            C.check("SHAR-26 #1 – a stave sharing change is added at the start of the selection (bar 2)",
                    ticks.indexOf(M) !== -1, "markers at ticks " + ticks)
            C.check("SHAR-26 #3 – the automatic arrangement resumes after the selection (marker at bar 4)",
                    ticks.indexOf(3 * M) !== -1, "markers at ticks " + ticks)
            C.check("SHAR-26 #3 – nothing else is changed (only bars 2 and 4 have markers)",
                    ticks.length === 2, "markers at ticks " + ticks)
        }},

        {name: "SHAR-26/32 The popup lets me choose, for each horn, its staff and voice", func: function() {
            var sec = openChangePopup(M)
            C.check("SHAR-32 #2 – selecting the marker (keyboard: note, then Alt+Right) opens its popup", sec !== "",
                    "selected: " + C.selectedNames())
            if (sec) {
                var names = C.controlNames(sec, "StaveSharingChange")
                api.log.info("[testflow] popup controls: " + names)
                var perHorn = [0, 1, 2, 3].every(function(i) {
                    return names.indexOf("Stave" + i) !== -1 && names.indexOf("Voice" + i) !== -1
                })
                C.check("SHAR-26 #1 – the popup has a staff and a voice choice for each of the 4 horns", perHorn,
                        "controls " + names)
                var voiceItems = pickInPopup(sec, "Voice0", "1") // Horn 1 stays in voice 1: opens the list only
                C.check("SHAR-26 #2 – the voice choices include \"Auto\"", voiceItems.indexOf("Auto") !== -1,
                        "voice choices: " + voiceItems)
                closePopup(C.sectionWithPanel("StaveSharingChange"))
            }
            var markerOnShared = C.staveSharingChanges().some(function(c) { return c.tick === M && c.track === horns.startTrack })
            C.check("SHAR-32 #1 – with invisible elements shown, a marker is on the Horns shared staff at the change",
                    markerOnShared && engraving.curScore.showInvisible, "markers " + JSON.stringify(C.staveSharingChanges())
                    + ", showInvisible " + engraving.curScore.showInvisible)
            undoAll()
        }},

        {name: "SHAR-27 Override from a chosen point – a single bar", func: function() {
            selectHornsBars(1, 1) // bar 2 only
            C.applyLayoutPaletteCell(ADD_CHANGE)
            var ticks = C.changeTicks()
            api.log.info("[testflow] change markers after adding a change to bar 2 alone: " + ticks)
            C.check("SHAR-27 #1 – the change starts at bar 2", ticks.indexOf(M) !== -1, "markers at ticks " + ticks)
            C.check("SHAR-27 #2 – no reset is added automatically (selected one bar)", ticks.length === 1,
                    "markers at ticks " + ticks + " (bar = tick/" + M + " + 1)")
            undoAll()
        }},

        {name: "SHAR-27 Override from a chosen point – a single note", func: function() {
            hornsPart()
            var cursor = engraving.curScore.newCursor()
            cursor.track = horns.startTrack
            cursor.rewind(0)
            while (cursor.segment && cursor.tick < M) {
                cursor.next()
            }
            if (!cursor.element || cursor.element.type !== engraving.Element.CHORD
                || !engraving.curScore.selection.select(cursor.element.notes[0])) {
                api.testflow.fatal("could not select the first note of bar 2 on the Horns shared staff")
            }
            api.testflow.sleep(200)
            C.applyLayoutPaletteCell(ADD_CHANGE)
            var ticks = C.changeTicks()
            api.log.info("[testflow] change markers after adding a change to a note in bar 2: " + ticks)
            C.check("SHAR-27 #1 – (note) the change starts at bar 2", ticks.indexOf(M) !== -1, "markers at ticks " + ticks)
            C.check("SHAR-27 #2 – (note) no reset is added automatically", ticks.length === 1,
                    "markers at ticks " + ticks + " (bar = tick/" + M + " + 1)")
            undoAll()
        }},

        {name: "SHAR-29 An override that doesn't fit is not used; MuseScore's arrangement is used instead", func: function() {
            selectHornsBars(4, 7) // bars 5-8
            C.applyLayoutPaletteCell(ADD_CHANGE)
            var sec = openChangePopup(4 * M)
            if (!sec) {
                api.testflow.fatal("the popup of the change at bar 5 did not open; selected " + C.selectedNames())
            }
            // Horn 2 (half notes) onto staff 1, voice 1, with Horns 1 and 3 (quarter notes): the rhythms differ
            pickInPopup(sec, "Stave1", "1")
            sec = C.sectionWithPanel("StaveSharingChange") || openChangePopup(4 * M)
            var names = C.controlNames(sec, "StaveSharingChange")
            api.log.info("[testflow] popup after the choice: " + names)
            closePopup(C.sectionWithPanel("StaveSharingChange"))
            var now = hornsContent()
            api.log.info("[testflow] bars 5-8 with the invalid override: " + now)
            C.check("SHAR-29 #3 – the automatic arrangement is used instead (bars 5-8 laid out as before)",
                    now === autoBars58, "auto: " + autoBars58 + " ; now: " + now)
        }},

        {name: "SHAR-30 The override comes back once the music allows it", func: function() {
            // NOTE Workaround for "I edit Horn 2's music": Horn 2's bars 5-8 get quarter notes (Horn 1's rhythm)
            // through the plugin API in one undoable command; a user would retype them on Horn 2's staff.
            var h2 = originPart("Horn in F 2")
            if (!h2) {
                api.testflow.fatal("no Horn in F 2 part")
            }
            var score = engraving.curScore
            score.startCmd("SHAR-30 edit Horn 2")
            var cursor = score.newCursor()
            cursor.track = h2.startTrack
            cursor.rewind(0)
            while (cursor.segment && cursor.tick < 4 * M) {
                cursor.next()
            }
            cursor.setDuration(1, 4)
            for (var i = 0; i < 16; ++i) {
                cursor.addNote(64)
            }
            score.endCmd()
            api.testflow.sleep(800)
            userBars58 = hornsContent()
            api.log.info("[testflow] bars 5-8 after the edit: " + userBars58)
            var s1v1 = pitchesOnStaffVoice(0, 0).split(" ").filter(function(x) { return x })
            var threeNotes = s1v1.length === 16 && s1v1.every(function(x) { return x.split(":")[1].split("/").length === 3 })
            var s2 = pitchesOnStaffVoice(1, 0) + pitchesOnStaffVoice(1, 1)
            C.check("SHAR-30 #1 – Horn 2 is on staff 1, voice 1 with Horns 1 and 3 (my choice) without re-entering it",
                    threeNotes && s2 === "", "staff 1 voice 1: " + s1v1.join(" ") + " ; staff 2: " + s2)
        }},

        {name: "SHAR-31 Reset to automatic returns every instrument to Auto in one step", func: function() {
            var sec = openChangePopup(4 * M)
            if (!sec) {
                api.testflow.fatal("the popup of the change at bar 5 did not open; selected " + C.selectedNames())
            }
            var names = C.controlNames(sec, "StaveSharingChange")
            C.check("SHAR-31 #1 – the popup has a reset control", names.indexOf("ResetToDefault") !== -1, "controls " + names)
            if (names.indexOf("ResetToDefault") !== -1) {
                api.navigation.goToControl(sec, "StaveSharingChange", "ResetToDefault", 2000)
                api.navigation.trigger()
                api.testflow.sleep(800)
            }
            closePopup(C.sectionWithPanel("StaveSharingChange"))
            var reset = hornsContent()
            api.log.info("[testflow] bars 5-8 after reset: " + reset)
            C.check("SHAR-31 #2 – the automatic arrangement is used after the reset (layout differs from my choice)",
                    reset !== userBars58, "mine: " + userBars58 + " ; after reset: " + reset)
            api.dispatcher.dispatch(UNDO)
            api.testflow.sleep(800)
            var undone = hornsContent()
            C.check("SHAR-31 #1 – the reset was one undo step (one undo restores my choice)", undone === userBars58,
                    "after one undo: " + undone)
        }},

        {name: "SHAR-28 Open Flutes and Horns", func: function() {
            S.openScore("SHAR-28_flutes_and_horns.mscx", 6)
            S.setCombineAll(true)
            api.log.info("[testflow] groups: " + S.describeParts())
            C.check("SHAR-28 setup – a Flutes group and a Horns group", C.sharedPart("Flute") !== null && C.sharedPart("Horn") !== null,
                    S.describeParts())
        }},

        {name: "SHAR-28 Overrides rearrange within the group only", func: function() {
            var keys = ["instrumentNumeralsOrientation", "instrumentNumeralsTrailingDotSingle", "instrumentNumeralsHyphenThreshold",
                        "textForUnisonLabel", "staveSharingLabelFontSize", "instrumentNamesFormatLong"]
            var before = keys.map(function(k) { return k + "=" + engraving.curScore.style.value(k) }).join(";")
            var before58 = hornsContent()
            selectHornsBars(4, 7)
            C.applyLayoutPaletteCell(ADD_CHANGE)
            var flutes = C.sharedPart("Flute")
            var fluteMarkers = C.staveSharingChanges().filter(function(c) {
                return c.track >= flutes.startTrack && c.track < flutes.endTrack
            })
            C.check("SHAR-28 – the change on the Horns doesn't add one to the Flutes", fluteMarkers.length === 0,
                    JSON.stringify(C.staveSharingChanges()))
            var sec = openChangePopup(4 * M)
            if (!sec) {
                api.testflow.fatal("the popup of the change at bar 5 did not open; selected " + C.selectedNames())
            }
            var names = C.controlNames(sec, "StaveSharingChange")
            var rows = names.filter(function(n) { return n.indexOf("Stave") === 0 }).length
            C.check("SHAR-28 #2 – the popup lists only the 4 horns (no flute can be moved in)", rows === 4, "controls " + names)
            // Automatic bars 5-8: Horns 1+3 on staff 1, Horn 2 on staff 2, Horn 4 on staff 3.
            // Rearrange to Horns 1.3 / 2.4: Horn 4 to staff 2, voice 2 (under Horn 2)
            var staves = pickInPopup(sec, "Stave3", "2")
            C.check("SHAR-28 #2 – staff choices are only the Horns group's shared staves", staves.length === horns.nstaves,
                    "staff choices " + staves + ", horns staves " + horns.nstaves)
            sec = C.sectionWithPanel("StaveSharingChange") || openChangePopup(4 * M)
            pickInPopup(sec, "Voice3", "2")
            closePopup(C.sectionWithPanel("StaveSharingChange"))
            var count = function(staff, voice) {
                return pitchesOnStaffVoice(staff, voice).split(" ").filter(function(x) { return x }).length
            }
            api.log.info("[testflow] bars 5-8 before: " + before58 + " ; after: " + hornsContent())
            // Horn 1/3 quarters: 16 chords; Horn 2 halves: 8; Horn 4 wholes: 4
            C.check("SHAR-28 #1 – horns rearranged across the group's staves (Horns 1.3 on staff 1, 2.4 on staff 2)",
                    count(0, 0) === 16 && count(1, 0) === 8 && count(1, 1) === 4 && count(2, 0) === 0 && count(2, 1) === 0,
                    "chords: s1v1 " + count(0, 0) + ", s2v1 " + count(1, 0) + ", s2v2 " + count(1, 1) + ", s3v1 " + count(2, 0))
            var after = keys.map(function(k) { return k + "=" + engraving.curScore.style.value(k) }).join(";")
            C.check("SHAR-28 #3 – the change doesn't change style settings", before === after, before + " -> " + after)
        }},

        {name: "Result", func: function() {
            C.finish()
        }}
    ]
};

function main()
{
    api.testflow.setInterval(100)
    api.testflow.runTestCase(testCase)
}
