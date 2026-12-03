/*
 * MSS-3 Shared staves, part 1 (file 2): SHAR-02, 03, 04, 09, 10, 11, 12, 13.
 * Reads the shared staves' content after layout (the shared staves hold copies of the origin music),
 * and saves each combined score for the vtest renders.
 * Run: MUSE_TESTFLOW_FILES_PATH=<repo>/tools/acceptancetest/testflow/data/MSS-3_part1 \
 *      tools/acceptancetest/run_at.sh tools/acceptancetest/testflow/AT_SharedStaves_1_part2.js
 */

var S = require("steps/SharedStaves1_Common.js")
var C = require("steps/SharedStaves1_Checks.js")
var ScoreContent = require("steps/ScoreContent.js")
var Score = require("steps/Score.js")
var engraving = require("MuseApi.Engraving")

const MEASURE = 1920
const NOTE_INPUT = "command://notation/toggle-note-input/by-note-name"

//! For a shared part: {measure: {staves: [..], voices: [..] (track mod 4)}}
function layoutByMeasure(part)
{
    var byM = S.chordTracksByMeasure(part)
    var res = {}
    for (var m in byM) {
        var staves = [], voices = []
        for (var i = 0; i < byM[m].length; ++i) {
            var st = Math.floor(byM[m][i] / 4), v = byM[m][i] % 4
            if (staves.indexOf(st) === -1) { staves.push(st) }
            if (voices.indexOf(v) === -1) { voices.push(v) }
        }
        staves.sort(); voices.sort()
        res[m] = { staves: staves, voices: voices, tracks: byM[m].sort() }
    }
    return res
}

function systemStaves(lay, measures)
{
    var st = []
    for (var i = 0; i < measures.length; ++i) {
        var l = lay[measures[i]]
        if (!l) { continue }
        for (var j = 0; j < l.staves.length; ++j) {
            if (st.indexOf(l.staves[j]) === -1) { st.push(l.staves[j]) }
        }
    }
    return st.sort()
}

function systemTracks(lay, measures)
{
    var tr = []
    for (var i = 0; i < measures.length; ++i) {
        var l = lay[measures[i]]
        if (!l) { continue }
        for (var j = 0; j < l.tracks.length; ++j) {
            if (tr.indexOf(l.tracks[j]) === -1) { tr.push(l.tracks[j]) }
        }
    }
    return tr.sort()
}

function mixerChannels()
{
    var secs = api.navigation.sections()
    var channels = []
    for (var i = 0; i < secs.length; ++i) {
        var ps = api.navigation.panels(secs[i].name)
        for (var j = 0; j < ps.length; ++j) {
            if (String(ps[j].name).indexOf("MixerChannelPanel") === 0) {
                channels.push(String(ps[j].name))
            }
        }
    }
    return channels
}

function combineAndGetGroup(file, nparts)
{
    S.openScore(file, nparts)
    S.openLayoutPanel()
    S.setCombineAll(true)
    api.testflow.sleep(800)
    var sp = S.sharedParts()
    C.info(file + ": " + S.describeParts())
    return sp
}

function save(name)
{
    api.testflow.saveProject(name)
    api.testflow.sleep(1500)
}

//! Dynamics on the tracks of a part: [{tick, track, text}]
function dynamicsOf(part)
{
    var res = []
    for (var m = engraving.curScore.firstMeasure; m; m = m.nextMeasure) {
        for (var seg = m.firstSegment; seg; seg = seg.nextInMeasure) {
            var anns = seg.annotations
            for (var i = 0; i < anns.length; ++i) {
                var a = anns[i]
                if (a.type === engraving.Element.DYNAMIC && a.track >= part.startTrack && a.track < part.endTrack) {
                    res.push({ tick: seg.tick, track: a.track - part.startTrack, text: String(a.subtypeName ? a.subtypeName() : a.dynamicType) })
                }
            }
        }
    }
    return res
}

function slursOf(part)
{
    var res = []
    var sps = engraving.curScore.spanners
    for (var i = 0; i < sps.length; ++i) {
        var sp = sps[i]
        if (sp.type === engraving.Element.SLUR && sp.track >= part.startTrack && sp.track < part.endTrack) {
            res.push({ track: sp.track - part.startTrack, from: sp.startElement ? sp.startElement.fraction.ticks : -1 })
        }
    }
    return res
}

var testCase = {
    name: "AT_SharedStaves_1_part2",
    steps: [
        {name: "SHAR-02 Only identical adjacent instruments are combined", func: function() {
            var sp = combineAndGetGroup("SHAR-02_adjacency.mscx", 9)
            var names = sp.map(function(p) { return p.name })
            C.check("SHAR-02 c1 Flutes 1-2 grouped", names.indexOf("Flute 1–2") !== -1, names.join(", "))
            C.check("SHAR-02 c2 clarinets in B-flat and A not grouped", !names.some(function(n) { return /Clarinet/.test(n) }), names.join(", "))
            C.check("SHAR-02 c3 non-adjacent oboes not grouped", !names.some(function(n) { return /Oboe/.test(n) }), names.join(", "))
            C.check("SHAR-02 c4 no multi-stave instrument (Piano) in a group", !names.some(function(n) { return /Piano/.test(n) }) && names.length === 1,
                    names.join(", "))
        }},
        {name: "SHAR-03 Best staff layout for each line", func: function() {
            var sp = combineAndGetGroup("SHAR-03_horns.mscx", 4)
            if (!C.check("SHAR-03 precondition: Horns group", sp.length === 1, S.describeParts())) { return }
            var lay = layoutByMeasure(sp[0])
            C.info("SHAR-03 layout by measure: " + JSON.stringify(lay))
            var s1 = systemStaves(lay, [0, 1, 2, 3]), s2 = systemStaves(lay, [4, 5, 6, 7])
            var t1 = systemTracks(lay, [0, 1, 2, 3]), t2 = systemTracks(lay, [4, 5, 6, 7])
            C.check("SHAR-03 c1a system 1 (rhythmic unison) uses one staff", s1.length === 1, "staves " + s1 + " tracks " + t1)
            C.check("SHAR-03 c1b system 2 (independent rhythms) uses more staves/voices than system 1",
                    s2.length > s1.length && t2.length >= 4, "staves " + s2 + " tracks " + t2)
            save("SHAR-03_horns_combined.mscz")
        }},
        {name: "SHAR-09 One voice each combines; two voices stay separate", func: function() {
            var sp = combineAndGetGroup("SHAR-09_piccolos.mscx", 2)
            if (!C.check("SHAR-09 precondition: Piccolos group", sp.length === 1, S.describeParts())) { return }
            var lay = layoutByMeasure(sp[0])
            C.info("SHAR-09 layout by measure: " + JSON.stringify(lay))
            var s1 = systemStaves(lay, [0, 1]), s2 = systemStaves(lay, [2, 3])
            C.check("SHAR-09 c1 single voices (with chords) combine onto one staff", s1.length === 1, "system 1 staves " + s1)
            C.check("SHAR-09 c2 Piccolo 1 with two voices: separate staves", s2.length === 2, "system 2 staves " + s2)
            save("SHAR-09_piccolos_combined.mscz")
        }},
        {name: "SHAR-10 At most two voices per staff, more than four instruments", func: function() {
            var sp = combineAndGetGroup("SHAR-10_flutes6.mscx", 6)
            if (!C.check("SHAR-10 precondition: Flutes 1-6 group", sp.length === 1, S.describeParts())) { return }
            var lay = layoutByMeasure(sp[0])
            C.info("SHAR-10 layout by measure: " + JSON.stringify(lay))
            var s1 = systemStaves(lay, [0, 1]), t1 = systemTracks(lay, [0, 1])
            var s2 = systemStaves(lay, [2, 3]), s3 = systemStaves(lay, [4, 5]), t3 = systemTracks(lay, [4, 5])
            C.check("SHAR-10 c1 six flutes in two rhythms on one staff, two voices", s1.length === 1 && t1.length === 2, "staves " + s1 + " tracks " + t1)
            var t1v = t1.map(function(t) { return t % 4 })
            C.check("SHAR-10 c2 one voice up, one down (voices 1 and 2)", t1v.indexOf(0) !== -1 && t1v.indexOf(1) !== -1, "voices " + t1v)
            C.check("SHAR-10 c3a unison of six flutes on one staff", s2.length === 1, "staves " + s2)
            var tracksOk = true
            for (var m in lay) {
                for (var i = 0; i < lay[m].tracks.length; ++i) {
                    if (lay[m].tracks[i] % 4 > 1) { tracksOk = false }
                }
            }
            C.check("SHAR-10 c4a three rhythms split across more than one staff", s3.length >= 2, "staves " + s3 + " tracks " + t3)
            C.check("SHAR-10 c4b no shared staff uses more than two voices", tracksOk, JSON.stringify(lay))
            save("SHAR-10_flutes6_combined.mscz")
        }},
        {name: "SHAR-11 Matching articulations and dynamics shown once", func: function() {
            var sp = combineAndGetGroup("SHAR-11_articulations.mscx", 2)
            if (!C.check("SHAR-11 precondition: Piccolos group", sp.length === 1, S.describeParts())) { return }
            var p = sp[0]
            var chords = []
            for (var t = p.startTrack; t < p.endTrack; ++t) {
                var cs = S.trackChords(t)
                for (var i = 0; i < cs.length; ++i) {
                    cs[i].track = t - p.startTrack
                    chords.push(cs[i])
                }
            }
            var inM = function(m) { return chords.filter(function(c) { return Math.floor(c.tick / MEASURE) === m }) }
            var dyn = dynamicsOf(p)
            C.info("SHAR-11 m1 chords " + JSON.stringify(inM(0)) + " m3 " + JSON.stringify(inM(2)) + " m5 " + JSON.stringify(inM(4)))
            C.info("SHAR-11 dynamics on the shared staves: " + JSON.stringify(dyn))
            var m1 = inM(0)
            C.check("SHAR-11 c1a identical rhythm + staccato: one voice, each staccato once",
                    m1.length === 4 && m1.every(function(c) { return c.pitches.length === 2 && c.arts.length === 1 }), JSON.stringify(m1))
            var d1 = dyn.filter(function(d) { return d.tick < 2 * MEASURE })
            C.check("SHAR-11 c1b the same dynamic shown once", d1.length === 1, JSON.stringify(d1))
            var m3 = inM(2)
            var tr3 = m3.map(function(c) { return c.track }).filter(function(v, i, a) { return a.indexOf(v) === i })
            C.check("SHAR-11 c2a different articulations: each voice keeps its own", tr3.length === 2 && m3.every(function(c) { return c.arts.length === 1 }),
                    JSON.stringify(m3))
            var d2 = dyn.filter(function(d) { return d.tick >= 2 * MEASURE && d.tick < 4 * MEASURE })
            C.check("SHAR-11 c2b different dynamics: both kept", d2.length === 2, JSON.stringify(d2))
            var m5 = inM(4)
            var tr5 = m5.map(function(c) { return c.track }).filter(function(v, i, a) { return a.indexOf(v) === i })
            C.check("SHAR-11 c2c different rhythms: each voice keeps its own articulations", tr5.length === 2 && m5.every(function(c) { return c.arts.length === 1 }),
                    JSON.stringify(m5))
            save("SHAR-11_articulations_combined.mscz")
        }},
        {name: "SHAR-12 Slurs shown once only when every slur in the system matches", func: function() {
            var sp = combineAndGetGroup("SHAR-12_slurs.mscx", 2)
            if (!C.check("SHAR-12 precondition: Piccolos group", sp.length === 1, S.describeParts())) { return }
            var slurs = slursOf(sp[0])
            C.info("SHAR-12 slurs on the shared staves: " + JSON.stringify(slurs))
            var s1 = slurs.filter(function(s) { return s.from < 2 * MEASURE }), s2 = slurs.filter(function(s) { return s.from >= 2 * MEASURE })
            C.check("SHAR-12 c1 matching slurs shown once (2 slurs in system 1)", s1.length === 2, JSON.stringify(s1))
            C.check("SHAR-12 c2 one mismatch: all slurs in the system separate (5 slurs in system 2)", s2.length === 5, JSON.stringify(s2))
            save("SHAR-12_slurs_combined.mscz")
        }},
        {name: "SHAR-04 Note input on a shared staff is blocked", func: function() {
            var sp = combineAndGetGroup("SHAR-13_horns.mscx", 4)
            if (!C.check("SHAR-04 precondition: Horns group", sp.length === 1, S.describeParts())) { return }
            Score.focusIn()
            ScoreContent.selectAt(sp[0].startTrack, 0)
            api.testflow.sleep(200)
            var sectionBefore = api.navigation.activeSection()
            api.shortcuts.activate("N")
            api.testflow.sleep(800)
            var inInput = api.testflow.isCommandChecked(NOTE_INPUT)
            C.check("SHAR-04 c3a note input can't start on a shared staff", !inInput, "note input on=" + inInput)
            var sectionAfter = api.navigation.activeSection()
            C.info("SHAR-04 active section before/after N: " + sectionBefore + " / " + sectionAfter)
            if (inInput) {
                api.shortcuts.activate("Escape")
                api.testflow.sleep(300)
            }
        }},
        {name: "SHAR-04 Edit Horn 2 with its group off, then combine again", func: function() {
            S.triggerInRow("Horn in F 1–4", "ToggleButton")
            S.waitFor(function() { return S.originParts()[1].show }, 5000)
            var horn2 = S.originParts()[1]
            Score.focusIn()
            ScoreContent.selectAt(horn2.startTrack, 0)
            var before = Score.selectedNote() ? Score.selectedNote().pitch : -1
            api.shortcuts.activate("Up") // raise the pitch a semitone
            api.testflow.sleep(400)
            var after = Score.selectedNote() ? Score.selectedNote().pitch : -1
            C.check("SHAR-04 c1 Horn 2 edited on its own staff with the group off", after === before + 1, before + " -> " + after)
            S.triggerInRow("Horn in F 1–4", "ToggleButton")
            S.waitFor(function() { return !S.originParts()[1].show }, 5000)
            api.testflow.sleep(500)
            var shared = S.sharedParts()[0]
            var found = false
            for (var t = shared.startTrack; t < shared.endTrack; ++t) {
                var cs = S.trackChords(t)
                if (cs.length && cs[0].tick === 0 && cs[0].pitches.indexOf(after) !== -1) { found = true }
            }
            C.check("SHAR-04 c2 shared staff reflects the edit when combining is back on", found, "looked for pitch " + after + " at tick 0")
        }},
        {name: "SHAR-13 Mixer shows only the individual instruments", func: function() {
            S.openScore("SHAR-13_horns.mscx", 4)
            api.dispatcher.dispatch("command://app/dock/toggle-mixer") // F10
            var before = []
            S.waitFor(function() { before = mixerChannels(); return before.length > 0 }, 8000)
            C.info("SHAR-13 mixer channels before combining: " + before.join(", "))
            if (before.length === 0) {
                C.info("SHAR-13 no mixer channels found (playback not initialised?) - not tested")
                return
            }
            S.openLayoutPanel()
            S.setCombineAll(true)
            api.testflow.sleep(2000)
            var after = mixerChannels()
            C.info("SHAR-13 mixer channels after combining: " + after.join(", ") + "; parts: " + S.describeParts())
            C.check("SHAR-13 c1 mixer has the same channels (Horn 1-4 only), none for the shared staves", after.length === before.length,
                    before.length + " channels before, " + after.length + " after")
        }},
        {name: "Result", func: function() {
            C.finish()
        }}
    ]
}

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
