# Epic MSS-499: Box around a staff or any items


---
## MSS-503 — BOX-01: Add a box around a selection
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-503

```
Given I select a range of bars on one or more staves, or a list of items
When I add a box (from the palette, menu or a command)
Then a rectangle is drawn around the selection, sized to fit it
And it stays around the same music when the layout changes, and breaks cleanly across systems
And it appears in parts where the music appears
```

Sources: [#34655](https://github.com/musescore/MuseScore/issues/34655) · [PR #35609](https://github.com/musescore/MuseScore/pull/35609)

---
## MSS-504 — BOX-02: Resize and style a box
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-504

```
Given a box is selected
When I drag its handles or change its properties
Then I can change its size and padding, line thickness and style, and add optional text (e.g. "Fill")
And the box saves, reloads and exports (PDF, MusicXML where supported) as shown
```

Design (Jessica) to confirm the property set.

Sources: [#34655](https://github.com/musescore/MuseScore/issues/34655) · [PR #35609](https://github.com/musescore/MuseScore/pull/35609)
