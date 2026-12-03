# Epic MSS-500: Oversized notehead variants


---
## MSS-505 — NHD-01: Choose ordinary or oversized noteheads, with stems attached correctly
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-505

```
Given my score uses a SMuFL font that has oversized notehead variants
When I choose oversized noteheads in Style
Then noteheads use the oversized glyphs throughout the score

Given any SMuFL font
When stems are drawn
Then they attach at the font's stem anchors (glyphsWithAnchors) for the notehead in use
```

Sources: [#34797](https://github.com/musescore/MuseScore/issues/34797) · [PR #34895](https://github.com/musescore/MuseScore/pull/34895)
