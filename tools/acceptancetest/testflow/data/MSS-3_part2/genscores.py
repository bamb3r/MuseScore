#!/usr/bin/env python3
"""Writes the small MSS-3 part 2 (SHAR-24..46) test scores as plain .mscx files.

Scores are written without shared parts: the Testflow script turns combining on the way a user does,
then saves the result for rendering.
"""
import os, sys

OUT = sys.argv[1]

INSTR = {
    "flute": dict(id="flute", long="Flute", short="Fl.", minP=59, maxP=98, iid="wind.flutes.flute", prog=73),
    "horn": dict(id="horn", long="Horn", short="Hn.", transp="F", td=-4, tc=-7, minP=31, maxP=77,
                 iid="brass.french-horn", prog=60),
    "clarinet": dict(id="bb-clarinet", long="Clarinet", short="Cl.", transp="B♭", td=-1, tc=-2, minP=50, maxP=94,
                     iid="wind.reed.clarinet.bflat", prog=71),
    "bass-clarinet": dict(id="bass-clarinet", long="Bass Clarinet", short="B. Cl.", transp="B♭", td=-8, tc=-14,
                          minP=34, maxP=77, iid="wind.reed.clarinet.bass", prog=71),
    "violin": dict(id="violin", long="Violin", short="Vln.", minP=55, maxP=103, iid="strings.violin", prog=40),
    "oboe": dict(id="oboe", long="Oboe", short="Ob.", minP=58, maxP=93, iid="wind.reed.oboe", prog=68),
}

DUR = {1920: "whole", 960: "half", 480: "quarter", 240: "eighth"}


def instrument_xml(key, number=0, indent="      ", custom=None):
    d = INSTR[key]
    s = [f'{indent}<Instrument id="{d["id"]}">', f'{indent}  <InstrumentLabel>',
         f'{indent}    <longName>{d["long"]}</longName>', f'{indent}    <shortName>{d["short"]}</shortName>']
    if d.get("transp"):
        s.append(f'{indent}    <transposition>{d["transp"]}</transposition>')
    if number:
        s.append(f'{indent}    <number>{number}</number>')
    if custom:
        s += [f'{indent}    <useCustomName>1</useCustomName>',
              f'{indent}    <customNameLong>{custom[0]}</customNameLong>',
              f'{indent}    <customNameShort>{custom[1]}</customNameShort>']
    s.append(f'{indent}    </InstrumentLabel>')
    s.append(f'{indent}  <trackName>{d["long"]}</trackName>')
    s.append(f'{indent}  <minPitchP>{d["minP"]}</minPitchP>')
    s.append(f'{indent}  <maxPitchP>{d["maxP"]}</maxPitchP>')
    if d.get("td"):
        s.append(f'{indent}  <transposeDiatonic>{d["td"]}</transposeDiatonic>')
        s.append(f'{indent}  <transposeChromatic>{d["tc"]}</transposeChromatic>')
    s.append(f'{indent}  <instrumentId>{d["iid"]}</instrumentId>')
    s.append(f'{indent}  <Channel>')
    s.append(f'{indent}    <program value="{d["prog"]}"/>')
    s.append(f'{indent}    <synti>Fluid</synti>')
    s.append(f'{indent}    </Channel>')
    s.append(f'{indent}  </Instrument>')
    return "\n".join(s)


TPC = {0: 14, 1: 21, 2: 16, 3: 11, 4: 18, 5: 13, 6: 20, 7: 15, 8: 10, 9: 17, 10: 12, 11: 19}


def measure_xml(events, first, brk, change=None, nmeas_rest=False):
    s = ["      <Measure>"]
    if brk:
        s.append("        <LayoutBreak>\n          <subtype>line</subtype>\n          </LayoutBreak>")
    s.append("        <voice>")
    if first:
        s.append("          <KeySig>\n            <concertKey>0</concertKey>\n            </KeySig>")
        s.append("          <TimeSig>\n            <sigN>4</sigN>\n            <sigD>4</sigD>\n            </TimeSig>")
    if change:
        s.append("          <InstrumentChange>")
        s.append(instrument_xml(change, indent="            "))
        s.append("            <init>1</init>")
        s.append(f"            <text>To {INSTR[change]['long']}</text>")
        s.append("            </InstrumentChange>")
    if events == "R":
        s.append("          <Rest>\n            <durationType>measure</durationType>\n            <duration>4/4</duration>\n            </Rest>")
    else:
        for dur, pitch in events:
            if pitch is None:
                s.append(f"          <Rest>\n            <durationType>{DUR[dur]}</durationType>\n            </Rest>")
            else:
                s.append(f"          <Chord>\n            <durationType>{DUR[dur]}</durationType>\n            <Note>\n"
                         f"              <pitch>{pitch}</pitch>\n              <tpc>{TPC[pitch % 12]}</tpc>\n"
                         f"              </Note>\n            </Chord>")
    s.append("          </voice>")
    s.append("        </Measure>")
    return "\n".join(s)


def score_xml(parts, style=None, breaks_every=4, title=None):
    """parts: list of dict(instr, number, measures=[events...], changes={measureIdx: instrKey}, custom=(long, short))"""
    s = ['<?xml version="1.0" encoding="UTF-8"?>', '<museScore version="5.00">', '  <programVersion>5.0.0</programVersion>',
         '  <Score>', '    <Division>480</Division>']
    s.append('    <Style>')
    s.append('      <pageWidth>8.27</pageWidth>\n      <pageHeight>11.69</pageHeight>')
    for k, v in (style or {}).items():
        s.append(f'      <{k}>{v}</{k}>')
    s.append('      </Style>')
    s.append('    <showInvisible>1</showInvisible>\n    <showUnprintable>1</showUnprintable>\n    <showFrames>1</showFrames>')
    if title:
        s.append(f'    <metaTag name="workTitle">{title}</metaTag>')
    for i, p in enumerate(parts):
        s.append(f'    <Part id="{i + 1}">')
        s.append('      <Staff>\n        <StaffType group="pitched">\n          <name>stdNormal</name>\n          </StaffType>')
        if i == 0:
            s.append(f'        <BracketItem>\n          <type>Normal</type>\n          <bracketSpan>{len(parts)}</bracketSpan>\n'
                     '          <level>0</level>\n          </BracketItem>')
        s.append('        </Staff>')
        s.append(instrument_xml(p["instr"], p.get("number", 0), custom=p.get("custom")))
        s.append('      </Part>')
    for i, p in enumerate(parts):
        s.append(f'    <Staff id="{i + 1}">')
        if i == 0 and title:
            s.append(f'      <VBox>\n        <height>6</height>\n        <Text>\n          <style>title</style>\n'
                     f'          <text>{title}</text>\n          </Text>\n        </VBox>')
        for m, ev in enumerate(p["measures"]):
            brk = i == 0 and breaks_every and (m + 1) % breaks_every == 0 and m + 1 < len(p["measures"])
            s.append(measure_xml(ev, m == 0, brk, p.get("changes", {}).get(m)))
        s.append('      </Staff>')
    s.append('  </Score>\n</museScore>\n')
    return "\n".join(s)


Q = 480; H = 960; W = 1920


def quarters(*pitches):
    return [(Q, p) for p in pitches]


def unison(p=60):
    return quarters(p, p + 2, p + 4, p + 5)


def write(name, xml):
    with open(os.path.join(OUT, name), "w") as f:
        f.write(xml)
    print("wrote", name)


# SHAR-24: nothing can be combined (flute + violin + oboe: no identical neighbours)
write("SHAR-24_nothing_to_combine.mscx", score_xml([
    dict(instr="flute", measures=[unison(72)] * 4),
    dict(instr="violin", measures=[unison(67)] * 4),
    dict(instr="oboe", measures=[unison(65)] * 4),
], title="SHAR-24 nothing to combine"))

# Horns 1-4: m1-4 unison (a4), m5-8 four different parts (two staves 1.2 / 3.4), m9-12 unison again, m13-16 rests then unison
horn_m = {
    1: [unison(60)] * 4 + [quarters(67, 67, 67, 67)] * 4 + [unison(60)] * 4,
    2: [unison(60)] * 4 + [[(H, 64), (H, 64)]] * 4 + [unison(60)] * 4,
    3: [unison(60)] * 4 + [quarters(60, 62, 60, 62)] * 4 + [unison(60)] * 4,
    4: [unison(60)] * 4 + [[(W, 55)]] * 4 + [unison(60)] * 4,
}
write("SHAR-33_horns_1-4.mscx", score_xml([dict(instr="horn", number=n, measures=horn_m[n]) for n in (1, 2, 3, 4)],
                                           title="SHAR-33 Horns 1-4"))

# Flutes 1-2 (two voices on one staff) and 3 flutes, for numeral layout and trailing dot
fl2 = {1: [quarters(76, 76, 76, 76)] * 4 + [unison(72)] * 4, 2: [[(H, 72), (H, 72)]] * 4 + [unison(72)] * 4}
write("SHAR-34_flutes_1-2.mscx", score_xml([dict(instr="flute", number=n, measures=fl2[n]) for n in (1, 2)],
                                           title="SHAR-34 Flutes 1-2"))
fl3 = {1: [quarters(76, 76, 76, 76)] * 4, 2: [quarters(76, 76, 76, 76)] * 4, 3: [[(H, 72), (H, 72)]] * 4}
write("SHAR-34_flutes_1-3.mscx", score_xml([dict(instr="flute", number=n, measures=fl3[n]) for n in (1, 2, 3)],
                                           title="SHAR-34 Flutes 1-3"))

# Clarinets 1-3: 2 and 3 change to Bass Clarinet at m5 and back at m9
cl = {n: [unison(67)] * 4 + [quarters(55, 57, 59, 60)] * 4 + [unison(67)] * 4 for n in (1, 2, 3)}
cl[1] = [unison(67)] * 4 + [[(W, 72)]] * 4 + [unison(67)] * 4
parts = []
for n in (1, 2, 3):
    p = dict(instr="clarinet", number=n, measures=cl[n])
    if n in (2, 3):
        p["changes"] = {4: "bass-clarinet", 8: "clarinet"}
    parts.append(p)
write("SHAR-36_clarinets_2-3_to_bass.mscx", score_xml(parts, title="SHAR-36 Cl 2,3 to Bass Clarinet"))

# Clarinets 1-3: only 3 changes at m5 and back at m9
cl = {1: [unison(67)] * 12, 2: [unison(67)] * 12,
      3: [unison(67)] * 4 + [quarters(55, 57, 59, 60)] * 4 + [unison(67)] * 4}
parts = []
for n in (1, 2, 3):
    p = dict(instr="clarinet", number=n, measures=cl[n])
    if n == 3:
        p["changes"] = {4: "bass-clarinet", 8: "clarinet"}
    parts.append(p)
write("SHAR-37_clarinet_3_to_bass.mscx", score_xml(parts, title="SHAR-37 Cl 3 to Bass Clarinet"))

# Instrument names: horns, flutes, violins, solo violins (no combining needed)
def names_parts():
    return [
        dict(instr="flute", number=1, measures=[unison(72)] * 2),
        dict(instr="flute", number=2, measures=[unison(72)] * 2),
        dict(instr="horn", number=1, measures=[unison(60)] * 2),
        dict(instr="horn", number=2, measures=[unison(60)] * 2),
        dict(instr="violin", number=1, measures=[unison(67)] * 2),
        dict(instr="violin", number=2, measures=[unison(67)] * 2),
    ]

for fmt in ("name-in-transp-num", "name-num-in-transp", "transp-name-num"):
    write(f"SHAR-38_names_{fmt}.mscx", score_xml(names_parts(), style={"instrumentNamesFormatLong": fmt},
                                                 breaks_every=0, title=f"SHAR-38 {fmt}"))
write("SHAR-38_names_custom_num_first.mscx", score_xml(
    names_parts(), style={"instrumentNamesFormatLong": "custom",
                          "instrumentNamesCustomFormatLong": "$number $name in $transposition"},
    breaks_every=0, title="SHAR-38 custom $number $name in $transposition"))
write("SHAR-38_names_custom_num_transp_name.mscx", score_xml(
    names_parts(), style={"instrumentNamesFormatLong": "custom",
                          "instrumentNamesCustomFormatLong": "$number $transposition $name"},
    breaks_every=0, title="SHAR-38 custom $number $transposition $name"))
write("SHAR-38_names_no_transposition.mscx", score_xml(
    names_parts(), style={"instrumentNamesShowTranspositionLong": 0},
    breaks_every=0, title="SHAR-38 transposition hidden"))

# SHAR-45: a score with custom instrument names (labels must stay)
write("SHAR-45_custom_names.mscx", score_xml([
    dict(instr="flute", number=1, measures=[unison(72)] * 2, custom=("Piccolo Flute I", "Pic. I")),
    dict(instr="flute", number=2, measures=[unison(72)] * 2, custom=("Flauto II", "Fl. II")),
], breaks_every=0, title="SHAR-45 custom names"))

# Same with group names off, so each wind shows its own full label
for fmt, custom in (("custom", "$number $name in $transposition"), ("custom", "$number $transposition $name"), ("name-num-in-transp", None)):
    st = {"instrumentNamesFormatLong": fmt, "windsNameByGroup": 0}
    if custom:
        st["instrumentNamesCustomFormatLong"] = custom
    tag = (custom or fmt).replace("$", "").replace(" ", "_")
    write(f"SHAR-38_names_nogroup_{tag}.mscx", score_xml(names_parts(), style=st, breaks_every=0,
                                                          title=f"SHAR-38 no group names, {custom or fmt}"))

# SHAR-45: a 4.60-format score (old instrument name storage), with names as 4.x wrote them and custom ones
import re
def legacy(xml, names):
    xml = xml.replace('<museScore version="5.00">', '<museScore version="4.60">').replace(
        '<programVersion>5.0.0</programVersion>', '<programVersion>4.6.0</programVersion>')
    blocks = re.findall(r'( *)<InstrumentLabel>.*?</InstrumentLabel>', xml, flags=re.S)
    it = iter(names)
    def rep(m):
        ind = m.group(1)
        ln, sn = next(it)
        return f'{ind}<longName>{ln}</longName>\n{ind}<shortName>{sn}</shortName>'
    return re.sub(r'( *)<InstrumentLabel>.*?</InstrumentLabel>', rep, xml, flags=re.S)

lp = [dict(instr="flute", measures=[unison(72)] * 6), dict(instr="flute", measures=[unison(72)] * 6),
      dict(instr="horn", measures=[unison(60)] * 6), dict(instr="horn", measures=[unison(60)] * 6),
      dict(instr="horn", measures=[unison(60)] * 6), dict(instr="horn", measures=[unison(60)] * 6),
      dict(instr="violin", measures=[unison(67)] * 6), dict(instr="violin", measures=[unison(67)] * 6)]
write("SHAR-45_v460_names.mscx", legacy(score_xml(lp, breaks_every=3, title="SHAR-45 4.6 score"), [
    ("Flauto I", "Fl. I"), ("Flauto II", "Fl. II"),
    ("Horn in F 1", "Hn. 1"), ("Horn in F 2", "Hn. 2"), ("Horn in F 3", "Hn. 3"), ("Horn in F 4", "Hn. 4"),
    ("Violin I", "Vln. I"), ("Violin II", "Vln. II")]))

# SHAR-28: a Flutes group and a Horns group
fh = [dict(instr="flute", number=n, measures=[unison(72)] * 4 + [quarters(76, 76, 76, 76) if n == 1 else [(H, 72), (H, 72)]] * 4)
      for n in (1, 2)]
fh += [dict(instr="horn", number=n, measures=horn_m[n][:8]) for n in (1, 2, 3, 4)]
write("SHAR-28_flutes_and_horns.mscx", score_xml(fh, title="SHAR-28 Flutes and Horns"))

# SHAR-44: 24 bars of Horns 1-4 without line breaks (bars 1-4 get locked into one system in the test)
long_m = {n: (horn_m[n] * 2) for n in (1, 2, 3, 4)}
write("SHAR-44_horns_long.mscx", score_xml([dict(instr="horn", number=n, measures=long_m[n]) for n in (1, 2, 3, 4)],
                                           breaks_every=0, title="SHAR-44 Horns, 24 bars"))
