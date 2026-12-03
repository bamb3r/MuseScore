/*
 * SPDX-License-Identifier: GPL-3.0-only
 * MuseScore-Studio-CLA-applies
 *
 * Helpers for the MSS-3 Shared staves acceptance tests, part 1 (SHAR-01..23).
 * Scores are opened from tools/acceptancetest/testflow/data/MSS-3_part1 (run with MUSE_TESTFLOW_FILES_PATH set to it).
 */

var engraving = require("MuseApi.Engraving")
var Navigation = require("steps/Navigation.js")
var Instruments = require("steps/Instruments.js")
var Project = require("steps/Project.js")
var Commands = require("steps/Commands.js")

var accessibility = null
try {
    accessibility = require("MuseInternal.Accessibility")
} catch (e) {
    accessibility = null
}

const LEFT = "NavigationLeftPanel"
const HEADER = "InstrumentsHeader"
const TREE = "LayoutPanelTree"
const COMBINE_ALL_TEXT = "Combine instruments onto shared staves"
const COMBINE_GROUP_TEXT = "Combine onto shared staves"

function currentAccessibleName()
{
    try {
        return accessibility ? String(accessibility.currentName()) : ""
    } catch (e) {
        return ""
    }
}

//! Polls `cond` every 50 ms for up to `ms`; true when it held
function waitFor(cond, ms)
{
    for (var t = 0; t < (ms || 5000); t += 50) {
        if (cond()) {
            return true
        }
        api.testflow.sleep(50)
    }
    return cond()
}

var scratchSaves = 0

//! Closing a changed score asks to save; save it under a scratch name first so the close doesn't prompt
function closeAll()
{
    if (Project.isOpened()) {
        api.testflow.saveProject("scratch_" + (++scratchSaves) + ".mscz")
        api.testflow.sleep(1500)
    }
    for (var i = 0; i < 3 && Project.isOpened(); ++i) {
        api.dispatcher.dispatch(Commands.PROJECT_CLOSE_COMMAND)
        waitFor(function() { return !Project.isOpened() }, 5000)
    }
}

//! Opens a test score and waits until it has `nparts` parts
function openScore(file, nparts, timeoutMs)
{
    closeAll()
    if (!api.testflow.openProject(file)) {
        api.testflow.fatal("could not find the test score " + file + " (is MUSE_TESTFLOW_FILES_PATH set?)")
    }
    var ok = waitFor(function() {
        return Project.isOpened() && engraving.curScore && engraving.curScore.parts.length >= nparts
    }, timeoutMs || 20000)
    if (!ok) {
        api.testflow.fatal("the score " + file + " did not open")
    }
    api.testflow.sleep(500)
}

//! [{type, name, show, startTrack, endTrack, nstaves}] for every part (shared parts too)
function parts()
{
    var res = []
    var ps = engraving.curScore.parts
    for (var i = 0; i < ps.length; ++i) {
        var p = ps[i]
        res.push({ type: String(p.name), name: String(p.partName), show: p.show, startTrack: p.startTrack,
                   endTrack: p.endTrack, nstaves: p.staves.length, instrumentId: String(p.instrumentId) })
    }
    return res
}

function sharedParts()
{
    return parts().filter(function(p) { return p.type === "SharedPart" })
}

function originParts()
{
    return parts().filter(function(p) { return p.type !== "SharedPart" })
}

function describeParts()
{
    return parts().map(function(p) {
        return (p.type === "SharedPart" ? "[group] " : "") + p.name + (p.show ? "" : " (hidden)") + " x" + p.nstaves
    }).join("; ")
}

function styleOn()
{
    return Boolean(engraving.curScore.style.value("enableStaveSharing"))
}

function controls(panel)
{
    return api.navigation.controls(LEFT, panel)
}

function dumpControls(panel)
{
    var cs = controls(panel)
    var list = []
    for (var i = 0; i < cs.length; ++i) {
        list.push(cs[i].name + "[" + cs[i].index.row + "," + cs[i].index.column + "]" + (cs[i].enabled ? "" : "(disabled)"))
    }
    return list.join(", ")
}

function openLayoutPanel()
{
    Instruments.openInstrumentsPanel()
    if (!waitFor(function() { return controls(TREE).length > 0 }, 5000)) {
        api.testflow.fatal("Layout panel tree has no controls")
    }
}

//! Moves keyboard focus to the "Combine instruments onto shared staves" switch at the top of the Layout panel
//! and presses it (Space/Enter = navigation trigger), as a keyboard user does.
function triggerCombineAll()
{
    openLayoutPanel()
    var cs = controls(HEADER)
    var toggles = []
    for (var i = 0; i < cs.length; ++i) {
        if (cs[i].name === "ToggleButton") {
            toggles.push(cs[i])
        }
    }
    if (toggles.length === 0) {
        api.testflow.fatal("no switches in the Layout panel header: " + dumpControls(HEADER))
    }
    //! The controls list isn't ordered; the combining switch is the last one in the header (highest column)
    toggles.sort(function(a, b) { return a.index.column - b.index.column })
    var target = toggles[toggles.length - 1]
    for (var t = 0; t < toggles.length; ++t) {
        api.navigation.goToControl(LEFT, HEADER, [toggles[t].index.row, toggles[t].index.column])
        api.testflow.sleep(100)
        if (currentAccessibleName().indexOf(COMBINE_ALL_TEXT) !== -1) {
            target = toggles[t]
            break
        }
    }
    api.navigation.goToControl(LEFT, HEADER, [target.index.row, target.index.column])
    api.testflow.sleep(100)
    var name = currentAccessibleName()
    if (name && name.indexOf(COMBINE_ALL_TEXT) === -1) {
        api.testflow.fatal("the focused switch is \"" + name + "\", not \"" + COMBINE_ALL_TEXT + "\"")
    }
    api.navigation.trigger()
}

function setCombineAll(on)
{
    if (styleOn() === on) {
        return
    }
    triggerCombineAll()
    if (!waitFor(function() { return styleOn() === on }, 5000)) {
        api.log.info("[testflow] INFO combining switch press had no effect, retrying once; header: " + dumpControls(HEADER)
                     + "; hideEmptyStaves=" + engraving.curScore.style.value("hideEmptyStaves"))
        triggerCombineAll()
    }
    if (!waitFor(function() { return styleOn() === on }, 5000)) {
        api.testflow.fatal("combining did not turn " + (on ? "on" : "off") + " from the Layout panel switch")
    }
    api.testflow.sleep(300)
}

//! The navigation row of the tree card with this title, or -1
function treeRow(title)
{
    var cs = controls(TREE)
    for (var i = 0; i < cs.length; ++i) {
        if (String(cs[i].name) === title && cs[i].index.column === 0) {
            return cs[i].index.row
        }
    }
    return -1
}

function treeControlInRow(row, name)
{
    var cs = controls(TREE)
    for (var i = 0; i < cs.length; ++i) {
        if (cs[i].index.row === row && String(cs[i].name) === name) {
            return cs[i]
        }
    }
    return null
}

function triggerInRow(title, controlName)
{
    var row = treeRow(title)
    if (row < 0) {
        api.testflow.fatal("no Layout panel row \"" + title + "\"; rows: " + dumpControls(TREE))
    }
    var c = treeControlInRow(row, controlName)
    if (!c) {
        api.testflow.fatal("no " + controlName + " in the row \"" + title + "\"; rows: " + dumpControls(TREE))
    }
    api.navigation.goToControl(LEFT, TREE, [c.index.row, c.index.column])
    api.testflow.sleep(100)
    api.navigation.trigger()
    api.testflow.sleep(300)
}

//! The ticks/tracks that have chords on the staves of a part, by measure: {measureIdx: [relative staff idx with chords]}
function chordTracksByMeasure(part, nmeasures)
{
    var score = engraving.curScore
    var cursor = score.newCursor()
    var result = {}
    for (var t = part.startTrack; t < part.endTrack; ++t) {
        cursor.track = t
        cursor.rewind(0)
        while (cursor.segment) {
            var el = cursor.element
            if (el && el.type === engraving.Element.CHORD) {
                var m = Math.floor(cursor.tick / 1920)
                if (!result[m]) {
                    result[m] = []
                }
                if (result[m].indexOf(t - part.startTrack) === -1) {
                    result[m].push(t - part.startTrack)
                }
            }
            cursor.next()
        }
    }
    return result
}

//! Chords (with notes and articulations) of a track of a part, as lines
function trackChords(track)
{
    var score = engraving.curScore
    var cursor = score.newCursor()
    cursor.track = track
    cursor.rewind(0)
    var lines = []
    while (cursor.segment) {
        var el = cursor.element
        if (el && el.type === engraving.Element.CHORD) {
            var pitches = []
            for (var n = 0; n < el.notes.length; ++n) {
                pitches.push(el.notes[n].pitch)
            }
            var arts = []
            for (var a = 0; a < el.articulations.length; ++a) {
                arts.push(String(el.articulations[a].symbol))
            }
            lines.push({ tick: cursor.tick, len: el.actualDuration.ticks, pitches: pitches, arts: arts })
        }
        cursor.next()
    }
    return lines
}

module.exports = {
    LEFT: LEFT, HEADER: HEADER, TREE: TREE,
    waitFor: waitFor,
    openScore: openScore,
    closeAll: closeAll,
    parts: parts,
    sharedParts: sharedParts,
    originParts: originParts,
    describeParts: describeParts,
    styleOn: styleOn,
    controls: controls,
    dumpControls: dumpControls,
    openLayoutPanel: openLayoutPanel,
    triggerCombineAll: triggerCombineAll,
    setCombineAll: setCombineAll,
    treeRow: treeRow,
    treeControlInRow: treeControlInRow,
    triggerInRow: triggerInRow,
    currentAccessibleName: currentAccessibleName,
    chordTracksByMeasure: chordTracksByMeasure,
    trackChords: trackChords
}
