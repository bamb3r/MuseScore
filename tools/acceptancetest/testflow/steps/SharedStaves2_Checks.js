/*
 * SPDX-License-Identifier: GPL-3.0-only
 * MuseScore-Studio-CLA-applies
 *
 * Helpers for the MSS-3 Shared staves acceptance tests, part 2 (SHAR-24..46):
 * check recording, stave sharing changes, palette, element popups.
 */

var engraving = require("MuseApi.Engraving")
var Navigation = require("steps/Navigation.js")
var Palette = require("steps/Palette.js")
var S = require("SharedStaves2_Common.js")

const MEASURE = 1920

//! Every check is logged as "[ATCHECK] PASS|FAIL <name> :: <detail>", so one run reports all checks.
//! A failed check doesn't stop the run; finish() fails the test case if any check failed.
var failures = []

function check(name, ok, detail)
{
    var line = "[ATCHECK] " + (ok ? "PASS " : "FAIL ") + name + " :: " + (detail || "")
    if (ok) {
        api.log.info(line)
    } else {
        api.log.error(line)
        failures.push(name + " :: " + (detail || ""))
    }
    return ok
}

function finish()
{
    if (failures.length > 0) {
        api.testflow.fatal(failures.length + " check(s) failed:\n" + failures.join("\n"))
    }
}

//! The shared part whose name starts with `prefix` (e.g. "Horn"), from the API: {part, staffIdx, startTrack, nstaves}
function sharedPart(prefix)
{
    var ps = engraving.curScore.parts
    for (var i = 0; i < ps.length; ++i) {
        var p = ps[i]
        if (String(p.name) === "SharedPart" && String(p.partName).indexOf(prefix) === 0) {
            return { part: p, name: String(p.partName), staffIdx: p.startTrack / 4, startTrack: p.startTrack,
                     endTrack: p.endTrack, nstaves: p.staves.length }
        }
    }
    return null
}

//! [{tick, track}] of the StaveSharingChange markers in the score
function staveSharingChanges()
{
    var res = []
    var seg = engraving.curScore.firstSegment()
    while (seg) {
        var anns = seg.annotations
        for (var i = 0; i < anns.length; ++i) {
            if (String(anns[i].name) === "StaveSharingChange") {
                res.push({ tick: seg.tick, track: anns[i].track })
            }
        }
        seg = seg.next
    }
    return res
}

function changeTicks()
{
    return staveSharingChanges().map(function(c) { return c.tick })
}

//! Range-selects measures [first, last] (0-based) on the staves [staffStart, staffEnd)
//! NOTE A user drags or shift+clicks; the API is the quickest way to make the same range selection
function selectMeasures(first, last, staffStart, staffEnd)
{
    var ok = engraving.curScore.selection.selectRange(first * MEASURE, (last + 1) * MEASURE, staffStart, staffEnd)
    api.testflow.sleep(200)
    return ok
}

//! Opens the Layout palette and applies the cell to the selection, with the keyboard (palette tree + Enter)
function applyLayoutPaletteCell(cellName)
{
    Palette.goToPalette("Layout")
    var controls = api.navigation.controls(S.LEFT, "PalettesTree")
    var found = false
    for (var i = 0; i < controls.length; ++i) {
        if (controls[i].name === cellName) {
            found = true
        }
    }
    if (!found) {
        //! the palette is collapsed: expand it
        api.navigation.trigger()
        api.testflow.sleep(300)
    }
    if (!api.navigation.goToControl(S.LEFT, "PalettesTree", cellName, 3000)) {
        api.testflow.fatal("no palette cell \"" + cellName + "\" in the Layout palette")
    }
    api.navigation.trigger()
    api.testflow.sleep(500)
}

//! The section that has a panel with this name, or ""
function sectionWithPanel(panel)
{
    var secs = api.navigation.sections()
    for (var s = 0; s < secs.length; ++s) {
        var ps = api.navigation.panels(secs[s].name)
        for (var p = 0; p < ps.length; ++p) {
            if (ps[p].name === panel) {
                return secs[s].name
            }
        }
    }
    return ""
}

function waitPanel(panel, ms)
{
    var sec = ""
    S.waitFor(function() { sec = sectionWithPanel(panel); return sec !== "" }, ms || 3000)
    return sec
}

function controlNames(section, panel)
{
    return api.navigation.controls(section, panel).map(function(c) { return c.name })
}

function selectedNames()
{
    var els = engraving.curScore.selection.elements
    var res = []
    for (var i = 0; i < els.length; ++i) {
        res.push(String(els[i].name))
    }
    return res
}

//! Selects the first note at `tick` on `track` (a staff that is shown), then walks with Alt+Right (next element)
//! until a StaveSharingChange is selected, as a keyboard user does. True if it got there.
function selectChangeWithKeyboard(track, tick)
{
    var cursor = engraving.curScore.newCursor()
    cursor.track = track
    cursor.rewind(0)
    while (cursor.segment && cursor.tick < tick) {
        cursor.next()
    }
    var el = cursor.element
    if (!el || el.type !== engraving.Element.CHORD) {
        return false
    }
    if (!engraving.curScore.selection.select(el.notes[0])) {
        return false
    }
    api.testflow.sleep(200)
    for (var i = 0; i < 8; ++i) {
        if (selectedNames().indexOf("StaveSharingChange") !== -1) {
            return true
        }
        api.shortcuts.activate("Alt+Right")
        api.testflow.sleep(250)
    }
    return selectedNames().indexOf("StaveSharingChange") !== -1
}

//! For each track of a part: does it hold a chord in measure m? -> "0:x,1:-,..."
function trackUse(part, m)
{
    var cursor = engraving.curScore.newCursor()
    var res = []
    for (var t = part.startTrack; t < part.endTrack; ++t) {
        cursor.track = t
        cursor.rewind(0)
        var has = false
        while (cursor.segment) {
            if (cursor.tick >= m * MEASURE && cursor.tick < (m + 1) * MEASURE && cursor.element
                && cursor.element.type === engraving.Element.CHORD) {
                has = true
            }
            cursor.next()
        }
        res.push((t - part.startTrack) + ":" + (has ? "x" : "-"))
    }
    return res.join(",")
}

module.exports = {
    MEASURE: MEASURE,
    check: check,
    finish: finish,
    sharedPart: sharedPart,
    staveSharingChanges: staveSharingChanges,
    changeTicks: changeTicks,
    selectMeasures: selectMeasures,
    applyLayoutPaletteCell: applyLayoutPaletteCell,
    sectionWithPanel: sectionWithPanel,
    waitPanel: waitPanel,
    controlNames: controlNames,
    selectedNames: selectedNames,
    selectChangeWithKeyboard: selectChangeWithKeyboard,
    trackUse: trackUse
}
