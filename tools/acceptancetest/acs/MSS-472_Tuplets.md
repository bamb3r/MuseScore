# Epic MSS-472: Tuplets


---
## MSS-487 — TUP-01: Tuplet commands use the selected duration for each note
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-487

```
Given a quarter note duration is selected
When I press Ctrl+3
Then I get three quarter notes in the time of two (each tuplet note is the selected duration)
And Ctrl+4 and Ctrl+8 use 3 and 6 as the denominator, since 4:2 and 8:4 aren't tuplets

Given I prefer the old behaviour
When I change the new Note input preference
Then the tuplet commands divide the selected duration as before, and the Other… dialog defaults to that preference
```

Sources: [#35510](https://github.com/musescore/MuseScore/pull/35510) · #mss-tuplets

---
## MSS-488 — TUP-02: Create any custom tuplet ratio from the Other… dialog
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-488

```
Given a duration is selected
When I open Add › Tuplets › Other… and choose Subdivision
Then I can set a ratio such as 5 quarters in the time of 3, and both numbers of the ratio are used

Given I used the dialog in this score
When I open it again
Then it remembers my last choices for this score
```

Ben's redesign of the dialog follows in a later PR.

Sources: [#35458](https://github.com/musescore/MuseScore/pull/35458) · [#35713](https://github.com/musescore/MuseScore/issues/35713) · [#35626](https://github.com/musescore/MuseScore/pull/35626)

---
## MSS-489 — TUP-03: In note input, a tuplet waits for the next note I enter
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-489

```
Given I'm in note input (any mode: by note name, by duration, rhythm only, insert)
When I press a tuplet command before entering notes
Then the tuplet waits, and its number is shown at the input position
When I enter the next note or duration
Then the tuplet is created from it

Given a tuplet is waiting
When I press Esc or leave note input
Then nothing is added
```

Sources: [#35617](https://github.com/musescore/MuseScore/pull/35617) (duration, rhythm only — merged) · [#35780](https://github.com/musescore/MuseScore/pull/35780) (note name, insert — draft)

---
## MSS-490 — TUP-04: Keep entering tuplets until I turn it off (continuing tuplets)
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-490

```
Given I turned on continuing tuplets (name TBD) in note input
When I fill one tuplet
Then the next one starts automatically with the same ratio, until I turn the mode off
And the tuplet button shows the mode is on without changing its icon
```

Planned for a later PR; may move to 5.0.

Source: #mss-tuplets, #mss-design (29 Oct)

---
## MSS-491 — TUP-05: Editing around tuplets keeps them intact, and nested tuplets lay out and import correctly
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-491

```
Given a score with tuplets
When I select, delete, insert bars or remove time around them
Then the tuplets move with their notes, the selection is what I expect, and the score isn't corrupted

Given nested tuplets
When the layout changes
Then the inner and outer brackets stay in place

Given a MusicXML file with nested tuplets
When I import it
Then the nested tuplets are kept
```

Sources: [#35267](https://github.com/musescore/MuseScore/pull/35267) · [#35282](https://github.com/musescore/MuseScore/pull/35282) · [#35631](https://github.com/musescore/MuseScore/pull/35631) · [#30869](https://github.com/musescore/MuseScore/pull/30869) · [Testflow TC13](https://github.com/musescore/MuseScore/pull/35724)
