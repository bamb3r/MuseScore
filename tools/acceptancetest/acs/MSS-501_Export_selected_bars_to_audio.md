# Epic MSS-501: Export selected bars to audio


---
## MSS-506 — AEX-01: Export only the selected bars to audio
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-506

```
Given I have selected a range of bars
When I open File › Export and choose an audio format (MP3, WAV, FLAC, OGG)
Then I can choose to export the selection only
And the file contains just those bars for all instruments, with the same sounds, dynamics, automation and tempo as in playback

Given nothing is selected
When I export audio
Then the whole score is exported, as today
```

Sources: [#19345](https://github.com/musescore/MuseScore/issues/19345) · [PR #34920](https://github.com/musescore/MuseScore/pull/34920) · [PR #35330](https://github.com/musescore/MuseScore/pull/35330)
