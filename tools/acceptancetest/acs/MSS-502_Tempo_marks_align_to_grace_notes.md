# Epic MSS-502: Tempo marks align to grace notes


---
## MSS-507 — TMP-01: A tempo mark lines up with the grace notes before its note
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-507

```
Given a tempo mark is attached to a note that has grace notes before it
When the layout is reset (Reset shapes and positions)
Then the tempo mark aligns with the first grace note, not the main note

Given the note has no grace notes
Then the tempo mark aligns as today
```

Sources: [#33949](https://github.com/musescore/MuseScore/issues/33949) · [PR #34905](https://github.com/musescore/MuseScore/pull/34905)
