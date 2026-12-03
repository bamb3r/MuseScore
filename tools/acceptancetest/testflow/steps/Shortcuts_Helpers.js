// Helpers for the MSS-492 (Shortcuts with scopes) and MSS-469 (Upgrade) acceptance tests.
var engraving = require("MuseApi.Engraving")
var Project = require("steps/Project.js")
var Score = require("steps/Score.js")

const MEASURE_TICKS = 1920 // 4/4
const QUARTER_TICKS = 480

//! NOTE Waits until a project is open (loading may take a moment)
function waitForProject(timeoutMsec)
{
    for (var waited = 0; waited < timeoutMsec; waited += 100) {
        if (Project.isOpened() && engraving.curScore) {
            return true
        }
        api.testflow.sleep(100)
    }
    return Project.isOpened() && engraving.curScore
}

//! NOTE Polls `cond` every 50 ms up to `timeoutMsec`; true if it became true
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

//! NOTE Turns note input on or off with an input method, waiting until it's in that state
function setNoteInput(method, on)
{
    var command = "command://notation/toggle-note-input/" + method
    if (api.testflow.isCommandChecked(command) !== on) {
        api.dispatcher.dispatch(command)
    }
    if (!waitFor(function() { return api.testflow.isCommandChecked(command) === on }, 5000)) {
        api.testflow.fatal("note input " + method + " is not " + (on ? "on" : "off"))
    }
    api.testflow.sleep(100)
}

//! NOTE The chord or rest at `tick` on `track`, or null
function chordRestAt(track, tick)
{
    var cursor = engraving.curScore.newCursor()
    cursor.track = track
    cursor.rewind(0)
    while (cursor.segment) {
        if (cursor.tick === tick && cursor.element) {
            return cursor.element
        }
        if (cursor.tick > tick) {
            break
        }
        cursor.next()
    }
    return null
}

function tickOf(measureIndex, beat)
{
    return measureIndex * MEASURE_TICKS + (beat || 0) * QUARTER_TICKS
}

//! NOTE Focuses the score, then selects note `noteIndex` (0 = lowest) of the chord at the beat
function selectNote(measureIndex, beat, noteIndex)
{
    Score.focusIn()
    var el = chordRestAt(0, tickOf(measureIndex, beat))
    if (!el || el.type !== engraving.Element.CHORD) {
        api.testflow.fatal("no chord at measure " + (measureIndex + 1) + " beat " + (beat + 1))
    }
    var n = noteIndex === undefined ? el.notes.length - 1 : noteIndex
    if (!engraving.curScore.selection.select(el.notes[n])) {
        api.testflow.fatal("could not select note " + n + " at measure " + (measureIndex + 1))
    }
    api.testflow.sleep(200)
    return el.notes[n]
}

//! NOTE Selects the whole of measure `measureIndex` as a range, the way a user extends a selection
//! (first note, then Shift+Right through the shortcut system)
function selectMeasureRange(measureIndex)
{
    selectNote(measureIndex, 0)
    var endTick = tickOf(measureIndex + 1, 0)
    var sel = engraving.curScore.selection
    for (var i = 0; i < 8 && !(sel.isRange && sel.endSegment && sel.endSegment.tick >= endTick); ++i) {
        api.shortcuts.activate("Shift+Right")
        api.testflow.sleep(150)
        sel = engraving.curScore.selection
    }
    if (!sel.isRange || sel.startSegment.tick !== tickOf(measureIndex, 0)) {
        api.testflow.fatal("could not select measure " + (measureIndex + 1) + " as a range")
    }
}

//! NOTE The tick of the first measure of every system, in order
function systemStarts()
{
    var result = []
    var systems = engraving.curScore.systems
    for (var i = 0; i < systems.length; ++i) {
        var fm = systems[i].firstMeasure
        result.push(fm ? fm.tick.ticks : -1)
    }
    return result
}

//! NOTE How many tuplets there are on track 0
function tupletCount()
{
    var seen = 0
    var cursor = engraving.curScore.newCursor()
    cursor.track = 0
    cursor.rewind(0)
    while (cursor.segment) {
        if (cursor.element && cursor.element.tuplet) {
            ++seen
        }
        cursor.next()
    }
    return seen
}

//! NOTE Chord symbols as "text@tick"
function harmonies()
{
    var result = []
    for (var m = engraving.curScore.firstMeasure; m; m = m.nextMeasure) {
        for (var seg = m.firstSegment; seg; seg = seg.nextInMeasure) {
            var anns = seg.annotations
            for (var i = 0; i < anns.length; ++i) {
                if (anns[i].type === engraving.Element.HARMONY) {
                    result.push(String(anns[i].plainText !== undefined ? anns[i].plainText : anns[i].text) + "@" + seg.tick)
                }
            }
        }
    }
    return result
}

function selectedNotePitch()
{
    var els = engraving.curScore.selection.elements
    if (els.length !== 1 || els[0].type !== engraving.Element.NOTE) {
        return -1
    }
    return els[0].pitch
}

module.exports = {
    MEASURE_TICKS: MEASURE_TICKS,
    QUARTER_TICKS: QUARTER_TICKS,
    waitForProject: waitForProject,
    waitFor: waitFor,
    setNoteInput: setNoteInput,
    chordRestAt: chordRestAt,
    tickOf: tickOf,
    selectNote: selectNote,
    selectMeasureRange: selectMeasureRange,
    systemStarts: systemStarts,
    tupletCount: tupletCount,
    harmonies: harmonies,
    selectedNotePitch: selectedNotePitch
}
