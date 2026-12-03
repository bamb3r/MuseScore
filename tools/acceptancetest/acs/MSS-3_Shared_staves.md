# Epic MSS-3: Shared staves


---
## MSS-9 — SHAR-01: Combine matching instruments onto shared staves for the whole score
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-9

```
Given a score with Flute 1, Flute 2, Horn 1-4 and Violin I
When I turn on "Combine instruments onto shared staves" at the top of the Layout panel
Then default groups are created for the duplicate woodwind and brass instruments (Flutes 1-2, Horns 1-4)
And their music is shown on shared staves in the score
And the individual (origin) staves in each group are hidden
And strings, vocals and single instruments are not combined
And the same setting is available in the Style dialog, and the two always match
```

Slack: [Top-level switch](https://mu--se.slack.com/archives/C0A26JFH8SV/p1776853103134349) · [Decision log canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777382442578509) · [Layout panel UI updates](https://mu--se.slack.com/archives/C0A26JFH8SV/p1786587206300129)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-01: score-wide combining switch creates default groups (editstavesharing.cpp:97-107, 157, 171; part.cpp:262); PRs [#33080](https://github.com/musescore/MuseScore/pull/33080), [#33421](https://github.com/musescore/MuseScore/pull/33421). Note: UI label reads "Enable stave sharing". Closed as Done per the 5.0 rule that merged on main counts as Done.

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#34875](https://github.com/musescore/MuseScore/issues/34875) (P1: crash clicking "Enable stave sharing" with no score open)

---
## MSS-10 — SHAR-02: By default, only identical instruments that sit next to each other are combined
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-10

```
Given a score where Flute 1 and Flute 2 are adjacent, Clarinet in B♭ 1 and Clarinet in A 2 are adjacent, and Oboe 1 and Oboe 2 are separated by another instrument
When I turn on combining
Then Flutes 1-2 are grouped
And the clarinets are not grouped because their transpositions differ
And the oboes are not grouped because they aren't adjacent
And no multi-stave instrument (e.g. Piano) is placed in a group
```

Slack: [Decision log canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777382442578509) · [Non-adjacent combining](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777036342809669) · [5.0 scope](https://mu--se.slack.com/archives/C0A26JFH8SV/p1782379422636799)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-02: multi-stave parts excluded, same instrument id + adjacency required (editstavesharing.cpp:135, :171). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-11 — SHAR-03: MuseScore picks the best staff layout for each line of music
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-11

```
Given a group Horns 1-4 is combining
When the horns play in rhythmic unison in one system and independently in the next
Then each system uses the most suitable arrangement (e.g. one staff with two voices, or two staves)
And instruments that can't fit on one staff for space reasons are placed on separate staves
```

Slack: [Non-adjacent combining](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777036342809669) · [Note input on shared staves](https://mu--se.slack.com/archives/C0A26JFH8SV/p1765374152076499)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-03: track map recomputed per system (stavesharinglayout.cpp:55-86, computeTrackMap :132-233; systemlayout.cpp:171). Closed as Done per the 5.0 rule that merged on main counts as Done.

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#35230](https://github.com/musescore/MuseScore/issues/35230), [#35220](https://github.com/musescore/MuseScore/issues/35220), [#34735](https://github.com/musescore/MuseScore/issues/34735)

---
## MSS-12 — SHAR-04: Notes are entered on each instrument's own staff, not on the shared staff
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-12

```
Given a group is combining
When I want to add or edit notes for Horn 2
Then I turn off combining for that group (or the whole score) and edit the Horn 2 staff
And when I turn combining back on the shared staff reflects my edits
And I'm told that shared staves can't be edited directly if I try to enter notes on one
```

Slack: [Top-level switch](https://mu--se.slack.com/archives/C0A26JFH8SV/p1776853103134349) · [Note input on shared staves](https://mu--se.slack.com/archives/C0A26JFH8SV/p1765374152076499)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-13 — SHAR-05: Turning combining off shows the separate staves again without losing your setup
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-13

```
Given combining is on and I've customised the groups
When I turn "Combine instruments onto shared staves" off
Then the shared staves are hidden and every origin staff is shown again
And the groups remain in the Layout panel in a turned-off state
When I turn it back on
Then the same groups come back exactly as I left them
```

Slack: [Top-level switch](https://mu--se.slack.com/archives/C0A26JFH8SV/p1776853103134349) · [PR 33080 feedback](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777993429992409) · [Toggled-off prototype](https://mu--se.slack.com/archives/C0A26JFH8SV/p1778160740554659)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-05: turning off keeps groups, turning on reuses them (editstavesharing.cpp:99-103; sharedpart.cpp:214). Closed as Done per the 5.0 rule that merged on main counts as Done.

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#35215](https://github.com/musescore/MuseScore/issues/35215), [#35338](https://github.com/musescore/MuseScore/issues/35338)

---
## MSS-14 — SHAR-06: Switching combining off and on for the whole score keeps each group's own setting
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-14

```
Given combining is on for the score and turned off for the Horns group only
When I turn combining off and back on for the whole score
Then the Flutes group is combining again
And the Horns group is still not combining
```

Slack: [Top-level switch](https://mu--se.slack.com/archives/C0A26JFH8SV/p1776853103134349) · [PR 33080 feedback](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777993429992409)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-06: per-group enabled flag, undoable (sharedpart.cpp:191-211; notationparts.cpp:632-651). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-15 — SHAR-07: Combining setup can be undone, redone and saved
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-15

```
Given I've turned on combining, changed groups and added stave sharing changes
When I undo and redo each step
Then the score and Layout panel return to the matching state each time
When I save, close and reopen the score
Then the groups, their on/off states and stave sharing changes are unchanged
```

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-16 — SHAR-08: Turning combining on or off is quick, even in large scores
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-16

```
Given a large orchestral score
When I turn combining on or off, or hide several selected instruments at once
Then the score is laid out once rather than once per instrument or group
```

Slack: [Single relayout](https://mu--se.slack.com/archives/C0A26JFH8SV/p1787572982369329)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-17 — SHAR-09: When instruments are combined onto one staff (one voice each, or chords)
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-17

```
Given Piccolo 1 and Piccolo 2 each use a single voice (chords allowed) in a system
When combining is on
Then they are combined onto one staff for that system
Given Piccolo 1 uses two voices in a system
Then Piccolo 1 and Piccolo 2 stay on separate staves for that system
```

Sources: [Figma: When to combine staves](https://www.figma.com/design/RDnVxb0TjNqxe1T4kp1A3L/Shared-Staves?node-id=4963-16978)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-18 — SHAR-10: A combined staff uses at most two voices, but can hold more than four instruments
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-18

```
Given Flutes 1-6 are in one group
When they can be written in two voices without extreme voice crossing
Then all six are combined onto one staff, with one voice stems up and one stems down
And labels show which players play each voice (e.g. "a 6", or "1.2.3. a 3" above and "4.5.6. a 3" below)
When the music needs more than two voices
Then the instruments are split across more than one staff
```

Sources: [Figma: Voices](https://www.figma.com/design/RDnVxb0TjNqxe1T4kp1A3L/Shared-Staves?node-id=4963-16978) · [Shared stave labels](https://mu--se.slack.com/archives/C0A26JFH8SV/p1779280317165989)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-10: max 2 voices per shared staff, any number of instruments per voice (stavesharinglayout.cpp:181-230; systemlayout.cpp:599). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-19 — SHAR-11: Matching articulations and dynamics are shown once; different ones are kept
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-19

```
Given Piccolo 1 and Piccolo 2 are combined
When their notes are rhythmically identical and have the same articulations or dynamics
Then each articulation or dynamic is shown once
When their rhythms differ, or their articulations or dynamics differ
Then each voice keeps its own articulations and dynamics (above the staff for the upper voice, below for the lower)
```

Sources: [Figma: Articulations & dynamics](https://www.figma.com/design/RDnVxb0TjNqxe1T4kp1A3L/Shared-Staves?node-id=4963-16978)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-11: articulations/dynamics/text/rhythm must match to share a voice (stavesharinglayout.cpp:383-386, 486-533, 652, 1443-1480); PR [#34421](https://github.com/musescore/MuseScore/pull/34421) (QA PASS davidstephengrant 2026-08-10). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-20 — SHAR-12: Slurs are shown once only when every slur in the system matches
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-20

```
Given Piccolo 1 and Piccolo 2 are combined in a system
When every slur in that system spans the same notes in both instruments
Then each slur is shown once
When even one pair of slurs in that system spans different notes
Then all slurs in that system are shown separately for each voice
```

Sources: [Figma: Slurs](https://www.figma.com/design/RDnVxb0TjNqxe1T4kp1A3L/Shared-Staves?node-id=4963-16978)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-12: spanner mismatch splits voices for the system (stavesharinglayout.cpp checkSpannersForSameVoice :611-650). Closed as Done per the 5.0 rule that merged on main counts as Done.

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#35574](https://github.com/musescore/MuseScore/issues/35574) (P0 crash), [#35412](https://github.com/musescore/MuseScore/issues/35412)

---
## MSS-21 — SHAR-13: Combined staves have no mixer channel of their own
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-21

```
Given Horns 1-4 are combined onto shared staves
When I open the Mixer
Then I see channels only for Horn 1, Horn 2, Horn 3 and Horn 4, not for the shared staves
And playback, sounds and automation come from each individual instrument
```

Sources: [Figma: Sounds, automation & the mixer](https://www.figma.com/design/RDnVxb0TjNqxe1T4kp1A3L/Shared-Staves?node-id=4963-16978)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-22 — SHAR-14: The Layout panel shows each combined group as a folder of instruments
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-22

```
Given combining is on
When I open the Layout panel
Then each group is shown as a folder containing its instruments, in score order
And each group has its own combining switch, eye icon and (on hover) cog
And groups are collapsed by default when combining is turned on
And each group is named after its instruments (e.g. "Horns 1-4"), and groups are called "stave sharing groups" in menus and help
```

**Assumption:** 'Stave sharing group' is taken from the Figma frame names; avoids confusion with group brackets.

Slack: [Layout panel UI updates](https://mu--se.slack.com/archives/C0A26JFH8SV/p1786587206300129) · [Toggled-off prototype](https://mu--se.slack.com/archives/C0A26JFH8SV/p1778160740554659) · [Eye icon vs switch](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777895240173029)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-12-02):** Done per the 5.0 rule (merged on main): [#35669](https://github.com/musescore/MuseScore/pull/35669) (show groups) and [#35679](https://github.com/musescore/MuseScore/pull/35679) (group editing backend). Group editing UI continues in SHAR-18/19 (#35807).

---
## MSS-23 — SHAR-15: Turn combining off for just one group (e.g. only the horns)
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-23

```
Given combining is on
When I turn off the switch on the Horns group
Then only the horns are shown on their origin staves
And the Horns group expands and is shown in its turned-off (outline) state
When I turn it back on
Then the horns combine again and the group returns to collapsed if it was collapsed
```

Slack: [Layout panel UI updates](https://mu--se.slack.com/archives/C0A26JFH8SV/p1786587206300129) · [Toggled-off prototype](https://mu--se.slack.com/archives/C0A26JFH8SV/p1778160740554659) · [Decision log canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777382442578509)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-24 — SHAR-16: Hide a whole group of instruments from the score in one click
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-24

```
Given a Horns group that is combining
When I click the group's eye icon
Then all the horns are hidden in the score, whether combined or not
And the combining switch is unaffected
```

Slack: [Eye icon vs switch](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777895240173029)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-25 — SHAR-17: Instruments in a combined group can only be edited once the group is turned off
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-25

```
Given the Flutes group is combining
When I try to change Flute 1's settings (e.g. its name) in the Layout panel
Then its settings are unavailable while the group is combining
And I'm shown that I need to turn off combining for the group first
```

Slack: [Decision log canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777382442578509)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-26 — SHAR-18: Choose which instruments are combined together
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-26

```
Given a Flutes group and a Horns group
When I drag Flute 2 above Flute 1
Then the order changes within the group
When I drag an instrument into or out of a group
Then a drop indicator shows where it will go
And the group updates to include or exclude that instrument
When I use the right-click or cog menu to move an instrument to a group
Then the same result is achieved without dragging
When I move the Flutes group
Then all its instruments move together, even when combining is off
```

Slack: [Layout panel UI updates](https://mu--se.slack.com/archives/C0A26JFH8SV/p1786587206300129) · [PR 33080 feedback](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777993429992409)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-27 — SHAR-19: Create a new group by hand
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-27

```
Given combining is on
When I choose Add > New group in the Layout panel
Then an empty group appears, showing a hint to drag instruments into it
And it adds nothing to the score until it contains at least two instruments
When I drag instruments into it (or use right-click > Move to group)
Then those instruments are combined onto the group's shared staff
```

**Assumption:** Empty groups don't affect the score; follows Ben's help flow and the 'Manually creating a stave sharing group' Figma frames.

Sources: [Figma: Manually creating a stave sharing group](https://www.figma.com/design/RDnVxb0TjNqxe1T4kp1A3L/Shared-Staves) · [Layout panel UI updates](https://mu--se.slack.com/archives/C0A26JFH8SV/p1786587206300129) · [Naming / help flow](https://mu--se.slack.com/archives/C0A26JFH8SV/p1776894232956959)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-28 — SHAR-20: Instruments with more than one staff (e.g. piano) can't be combined
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-28

```
Given a group of single-stave instruments
When I try to drag a Piano into the group, or add a staff to an instrument in a group
Then it isn't allowed and I can see why
```

Slack: [Decision log canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777382442578509) · [Layout panel UI updates](https://mu--se.slack.com/archives/C0A26JFH8SV/p1786587206300129)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-29 — SHAR-21: Delete a group so its instruments are no longer combined
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-29

```
Given combining is on with Flutes and Horns groups
When I delete the Flutes group
Then the flutes are shown on their own staves and aren't recreated when I turn combining off and on
When I delete the last remaining group
Then "Combine instruments onto shared staves" turns off
And turning it on again recreates the default groups
```

Slack: [Deleting groups & reset](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777897532961089) · [PR 33080 feedback](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777993429992409)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-21: deleting a group disconnects instruments; switch turns off with last group (editstavesharing.cpp:269-285; score.cpp:2084-2086; stavesharing_tests.cpp:130). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-30 — SHAR-22: Go back to MuseScore's suggested groups
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-30

```
Given I've changed or deleted some groups
When I choose "Reset to default groups" (e.g. from a "..." or right-click menu)
Then the default groups are recreated for the current instruments
When I choose "Delete all groups"
Then every group is removed and "Combine instruments onto shared staves" turns off
```

Slack: [Deleting groups & reset](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777897532961089) · [Toggled-off prototype](https://mu--se.slack.com/archives/C0A26JFH8SV/p1778160740554659)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-31 — SHAR-23: Instruments added before combining is first used are still included
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-31

```
Given I add Trumpet 1 and Trumpet 2 to a score that has never had combining turned on
When I turn on combining for the first time
Then Trumpets 1-2 are included in the default groups
```

Slack: [Deleting groups & reset](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777897532961089)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-23: first switch-on computes groups over all parts (editstavesharing.cpp:101-125). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-32 — SHAR-24: Before combining is first turned on, the Layout panel looks as it does today
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-32

```
Given a score where combining has never been turned on
When I open the Layout panel
Then instruments are listed as they are today, with no groups shown
And the "Combine instruments onto shared staves" switch is available at the top
When I turn it on and no instruments can be combined
Then no groups are created and I'm told I can create a group by hand
```

**Assumption:** Groups only appear once combining is first used (matches the agreed 'first switch-on creates the default groups' rule). The switch is never disabled, so manual groups are always possible.

Sources: [Deleting groups & reset](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777897532961089) · [Toggled-off prototype](https://mu--se.slack.com/archives/C0A26JFH8SV/p1778160740554659)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-33 — SHAR-25: Choose whether a combined staff is hidden when it has nothing to play
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-33

```
Given a Horns group that is combining
When I open the group's cog
Then I can set whether its shared staves are hidden when empty, independently of the origin staves
```

Slack: [Decision log canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777382442578509) · [Eye icon vs switch](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777895240173029)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-34 — SHAR-26: Override how instruments share staves for a selected passage
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-34

```
Given a Horns 1-4 group is combining
When I select bars 10-17 and add a stave sharing change
Then a popup lets me choose, for each horn, which shared staff and which voice it goes on
And each voice choice includes "Auto"
And the change applies to bars 10-17 only, after which the automatic arrangement resumes
```

Slack: [Stave sharing changes design](https://mu--se.slack.com/archives/C0A26JFH8SV/p1785451121804889) · [Progress / invalid mappings](https://mu--se.slack.com/archives/C0A26JFH8SV/p1790005538532109)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-35 — SHAR-27: Override how instruments share staves from a chosen point onwards
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-35

```
Given a Horns 1-4 group is combining
When I select a single note or bar at bar 10 and add a stave sharing change
Then the change applies from bar 10 onwards
And it stays in effect until the next stave sharing change (no reset is added automatically)
And the popup states that the change applies until the next stave sharing change
```

**Assumption:** No automatic reset and no first-time prompt; the popup makes the extent clear instead. Chosen because Ben and David both argued against a forced reset.

Slack: [Stave sharing changes design](https://mu--se.slack.com/archives/C0A26JFH8SV/p1785451121804889)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-36 — SHAR-28: Overrides can rearrange instruments within a group, but not move them to another group
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-36

```
Given a Flutes group and a Horns group
When I add a stave sharing change to the Horns group
Then I can rearrange the horns across the group's shared staves (e.g. Horns 1.3 and Horns 2.4)
And I can't move a horn into another group or change the group's members partway through the piece
And a stave sharing change doesn't change style settings (e.g. label style); labels are edited directly instead
```

**Assumption:** Overriding style options from a stave sharing change is left out of 5.0; nobody designed it and Ben only noted it to explore.

Slack: [Non-adjacent combining](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777036342809669) · [Decision log canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777382442578509)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-37 — SHAR-29: You're warned when an override doesn't fit the music, and MuseScore's own layout is used instead
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-37

```
Given a stave sharing change that puts Horn 1 and Horn 2 on one staff in one voice
When their rhythms differ so they can't share a voice
Then the change's marker in the score shows that it isn't being applied
And its popup explains why the arrangement can't be used
And MuseScore's automatic arrangement is used instead
```

Slack: [Progress / invalid mappings](https://mu--se.slack.com/archives/C0A26JFH8SV/p1790005538532109)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-38 — SHAR-30: Your override comes back automatically once the music allows it
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-38

```
Given a stave sharing change that became invalid after I edited Horn 2's music
When I edit the music again so the arrangement works
Then my original choices for that change are applied again without re-entering them
```

Slack: [Progress / invalid mappings](https://mu--se.slack.com/archives/C0A26JFH8SV/p1790005538532109)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-39 — SHAR-31: Clear an override so MuseScore chooses the layout again
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-39

```
Given a stave sharing change with custom staff and voice choices
When I click "Reset to automatic" in its popup
Then every instrument in that change returns to "Auto" in one step
And the automatic arrangement is used
```

**Assumption:** One reset button covers all instruments in the change, so no separate 'Reset all' is needed.

Slack: [Progress / invalid mappings](https://mu--se.slack.com/archives/C0A26JFH8SV/p1790005538532109)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-40 — SHAR-32: Overrides are marked in the score so you can find and edit them
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-40

```
Given a stave sharing change at bar 10
When I view the score with invisible elements shown
Then an indicator appears above the shared staff at bar 10
And selecting it lets me reopen the popup and edit the change
```

Slack: [Progress / invalid mappings](https://mu--se.slack.com/archives/C0A26JFH8SV/p1790005538532109) · [Stave sharing changes design](https://mu--se.slack.com/archives/C0A26JFH8SV/p1785451121804889)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-41 — SHAR-33: Shared staves are labelled with the players on them (e.g. "Horns 1-4", "1.2")
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-41

```
Given Horns 1-4 are combined onto two staves
Then the group is labelled "Horns 1-4" and each staff is labelled with its players (e.g. "1.2" and "3.4")
And more than two consecutive players are shortened with a hyphen by default (e.g. "1-3", not "1.2.3")
And the number of players before hyphenation is a style option
```

Slack: [Shared stave labels](https://mu--se.slack.com/archives/C0A26JFH8SV/p1779280317165989)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-42 — SHAR-34: Choose how player numbers are laid out when two instruments share a staff
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-42

```
Given Flute 1 and Flute 2 share a staff
When I choose "Align vertically" or "Align horizontally" in Style > Stave sharing
Then the "1" and "2" labels are arranged accordingly
And with three or more instruments the labels always show which players are on which voice (e.g. "1.2. / 3.")
And whether a trailing dot is shown ("1.2." or "1.2") is a style option
```

Slack: [Shared stave labels](https://mu--se.slack.com/archives/C0A26JFH8SV/p1779280317165989)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-34: horizontal/vertical/by-voice numbering layouts with thresholds (styledef.cpp:74-78; systemheaderlayout.cpp:1180-1221); PR [#33502](https://github.com/musescore/MuseScore/pull/33502). Note: options live under Style > Instrument names. Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-43 — SHAR-35: A label (e.g. "a2") shows when instruments on a shared staff play the same notes
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-43

```
Given two instruments on a shared staff play the same notes
Then a unison label (e.g. "a2") is shown
When I edit it
Then I can keep the automatic text, enter custom text, or hide it
```

Slack: [Unison label text](https://mu--se.slack.com/archives/C0A26JFH8SV/p1788295844951689)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-44 — SHAR-36: Instrument changes on a shared staff get one combined label (e.g. "2, 3. To Bass Clarinet")
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-44

```
Given Clarinets 2 and 3 are combined on one staff and both change to Bass Clarinet at bar 40
Then one label is shown: "2, 3. To Bass Clarinet"
And its formatting follows Style > Stave sharing > Instrument labels on staff
```

Slack: [Instrument change fixes](https://mu--se.slack.com/archives/C0A26JFH8SV/p1787820054725019)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-45 — SHAR-37: Instruments with instrument changes stay in the group they start the piece in
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-45

```
Given Clarinets 1-3 are grouped and Clarinet 3 changes to Bass Clarinet at bar 40
When combining is on
Then Clarinet 3 stays in the Clarinets group for the whole piece
And from bar 40 Clarinet 3 is shown on its own staff within the group while it plays Bass Clarinet
And it can combine with the other clarinets again after it changes back
And if Clarinets 2 and 3 both change to Bass Clarinet at the same point, they can share a staff with the label "2, 3. To Bass Clarinet"
```

**Assumption:** Group membership is based on the instrument held at the start of the piece (David's suggestion); only instruments playing the same instrument at the same time share a staff.

Sources: [What's left for 5.0](https://mu--se.slack.com/archives/C0A26JFH8SV/p1787143444917399) · [Instrument change fixes](https://mu--se.slack.com/archives/C0A26JFH8SV/p1787820054725019) · [Top-level switch](https://mu--se.slack.com/archives/C0A26JFH8SV/p1776853103134349)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-37: groups use instrument at start of piece; changed instruments kept out of shared voices (editstavesharing.cpp:155,170; stavesharinglayout.cpp:248-263); PR [#34719](https://github.com/musescore/MuseScore/pull/34719) (approved davidstephengrant 2026-08-28). Closed as Done per the 5.0 rule that merged on main counts as Done.

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#35154](https://github.com/musescore/MuseScore/issues/35154), [#35213](https://github.com/musescore/MuseScore/issues/35213), [#35216](https://github.com/musescore/MuseScore/issues/35216)

---
## MSS-46 — SHAR-38: Choose how instrument names are written (e.g. "Horn in F 1" or "1 F Horn")
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-46

```
Given the Instrument names page of the Style dialog
When I choose a format preset (e.g. "Horn in F 1", "1 Horn in F", "1 F Horn") or build a custom order of name, transposition and number
Then every instrument label in the score uses that format, showing only the parts that apply
And a preview shows transposing and non-transposing examples as I change options
And hiding a part removes its punctuation too (no stray dots or brackets)
And I can choose whether transpositions are written as "in F" or "(F)"
```

Slack: [Label components](https://mu--se.slack.com/archives/C0A26JFH8SV/p1788451577902099)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-47 — SHAR-39: Choose Roman or Arabic numerals for each instrument family (e.g. "Violin I" vs "Flute 1")
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-47

```
Given the Instrument names page of the Style dialog
When I choose Roman numerals for Strings and Arabic numerals for Winds and Soloists
Then the score shows "Violin I, Violin II" alongside "Flute 1, 2" and "Solo Violin 1, 2"
```

Slack: [Roman numerals](https://mu--se.slack.com/archives/C0A26JFH8SV/p1788451607245099)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-48 — SHAR-40: Instrument numbers stay correct when instruments are added or removed
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-48

```
Given a score with Flute 1 and Flute 2
When I delete Flute 1 and add another flute
Then the flutes are numbered 1 and 2, with no duplicates or zeros
When I add a second flute to a score that had one
Then they're numbered 1 and 2
```

Slack: [Stave sharing feedback canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1787143444917399) · [Templates](https://mu--se.slack.com/archives/C0A26JFH8SV/p1788277598635129)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-40: part renumbering on add/remove instruments (notationparts.cpp:196-211, 1196-1338); PR [#34719](https://github.com/musescore/MuseScore/pull/34719) (approved davidstephengrant 2026-08-28). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-50 — SHAR-41: Horizontal continuous view (one long line) shows every instrument on its own staff
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-50

```
Given combining is on in page view
When I switch to horizontal continuous view
Then every origin staff is shown and I can enter notes on them
And the combining switch in the Layout panel is shown off and disabled
When I switch back to page view
Then the shared staves are shown again
```

Slack: [Continuous view](https://mu--se.slack.com/archives/C0A26JFH8SV/p1786524668103649)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-51 — SHAR-42: Vertical continuous view (one endless page) has its own combining setting
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-51

```
Given combining is on in page view
When I switch to vertical continuous view
Then shared staves and stave sharing changes appear as they do in page view
When I turn combining off in vertical continuous view
Then every instrument is shown on its own staff there, so I can enter notes
And page view still shows the shared staves
```

Slack: [Continuous view](https://mu--se.slack.com/archives/C0A26JFH8SV/p1786524668103649)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-52 — SHAR-43: Parts don't copy the full score's combined staves
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-52

```
Given combining is on in the full score
When I open or create a part containing Flute 1 and Flute 2
Then the flutes are on separate staves by default
And I can turn on combining in the part independently, without affecting the score
When I move or regroup instruments in the part
Then only the part's groups change, the full score is unaffected, and no warning is shown
```

**Assumption:** Parts keep fully independent groups, so a warning isn't needed.

Slack: [Decision log canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777382442578509) · [Eye icon vs switch](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777895240173029)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-53 — SHAR-44: Locked systems stay the same whether combining is on or off
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-53

```
Given I've locked bars 1-4 into one system
When I turn combining on or off
Then bars 1-4 stay in one system
And systems I haven't locked may break differently in the combined and uncombined layouts
```

Slack: [System locks](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777534641600929)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: SHAR-44: locked systems laid out as a unit with sharing applied (systemlayout.cpp:151-156, 201-286). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-54 — SHAR-45: Scores from earlier versions open unchanged
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-54

```
Given a score saved in an earlier version with custom instrument names
When I open it
Then the instrument labels, layout and playback look exactly as before
And combining is off until I turn it on
And I can reset instrument names to the new defaults if I want to
```

**Assumption:** No 'Convert to 5.0' dialog for 5.0; a reset of instrument names is enough.

Slack: [Stave sharing feedback canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1787143444917399)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)

---
## MSS-55 — SHAR-46: Built-in templates start with every instrument on its own staff
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-55

```
Given I create a score from the Symphony Orchestra template
Then every instrument is on its own staff (e.g. four separate Horn instruments, not "Horns 1.2" and "Horns 3.4")
And combining is off until I turn it on
```

Slack: [Templates](https://mu--se.slack.com/archives/C0A26JFH8SV/p1788277598635129) · [Decision log canvas](https://mu--se.slack.com/archives/C0A26JFH8SV/p1777382442578509)

Source: [Acceptance Criteria - Stave Sharing](https://alice.mu.se/spaces/SOF/pages/838627508)
