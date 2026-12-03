# Epic MSS-2: Automation


---
## MSS-140 — AUTO-01: Switch automation mode on and off
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-140

```
Given a score is open
When I click the Automation button in the top bar (next to Mixer and Parts)
  Or I press Alt+A (Win/Linux) / Option+A (macOS)
Then automation mode turns on, the button shows as active, and the score is dimmed
And an automation lane appears with each staff
When I click the Automation button again, press Alt+A / Option+A again, or press Esc with no nodes selected
Then automation mode turns off and the score looks exactly as it did before
And these are the only ways to leave automation mode (there is no separate Exit button)
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-01):** Reopened: checked against upstream main (d84a07ea62). The Automation button, score dimming and per-staff lanes are implemented, but there is no Alt+A / Option+A default shortcut for toggle-automation (it is not in shortcuts\*.xml) and Esc does not exit automation mode.

---
## MSS-141 — AUTO-02: The score is locked while you work on automation (except dynamics and hairpins)
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-141

```
Given automation mode is on
When I click a note, use note input, apply a palette item or use a notation shortcut
Then the score content doesn't change
And dynamics and hairpins are the only score elements that can be selected or edited
```

Slack: [Editing dynamics in automation mode](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769127645376119) · [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Calum Matheson, 2026-10-07):** I have a draft of this prepared. For mouse interactions this is easy enough but there are a lot of other interactions that should probably also be locked (mainly reachable via keyboard, but also thinking about palettes/properties).

---
## MSS-142 — AUTO-03: The dynamics line reflects the dynamics written in the score
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-142

```
Given dynamic markings and hairpins in the score
When I turn automation mode on
Then each dynamic marking has a node attached to it (hairpins and compound dynamics may have more than one)
And static dynamics are drawn as steps and hairpins as ramps
And with no markings, the curve is flat at the default dynamic (mf)
And the curve values match what playback uses
```

Slack: [Points attached to dynamics, stored by tick](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1762175916606259)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-143 — AUTO-04: Play the score and hear your changes while in automation mode
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-143

```
Given automation mode is on
When I start playback
Then the playback cursor moves across the score and the lanes together
And I hear my automation edits straight away
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-04: edits trigger playback re-render (src/playback playbackmodel.cpp:802-806, 1069); PRs [#34302](https://github.com/musescore/MuseScore/pull/34302), [#34507](https://github.com/musescore/MuseScore/pull/34507). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-144 — AUTO-05: Add a point to the line
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-144

```
Given a lane is visible
When I hover over the automation line
Then the cursor changes to an "add" cursor
When I click directly on the line where there's no node
Then a node is created where I clicked
And I must release and click again to drag it
```

Slack: [Line dragging options in the prototype](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1776710445898519) · [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-05: click on line adds a point, cross cursor on hover (polylineplot.cpp:1074-1081, 1340-1352, 1418-1421); PR [#34311](https://github.com/musescore/MuseScore/pull/34311). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-145 — AUTO-06: Drag a point to change its timing and value
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-145

```
When I drag a node
Then its time and value change
And a tooltip shows the value while I drag, above the node in the top half of the staff and below it in the bottom half
When I drag a node horizontally
Then I can place it anywhere within the measure, not only on a beat
When I drag it close enough to a note
Then it snaps to that note's position
When I hold Shift while dragging
Then movement is locked to vertical or horizontal
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-146 — AUTO-07: Delete a point
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-146

```
When I select a node and press Delete, or right-click it and choose Delete
Then the node is removed and the line joins the neighbouring nodes directly
And the previous node is selected
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Calum Matheson, 2026-10-07):** Deletion is possible but it currently uses the audacity polyline default (double-click to delete).

---
## MSS-147 — AUTO-08: Undo, redo and save your automation changes
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-147

```
Given I've made any automation edit
Then Undo and Redo reverse and reapply it one step at a time
And the edit is kept after saving, closing and reopening the score
And entering or leaving automation mode without editing doesn't mark the score as changed
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-08: one undo step per edit, saved to automation.json (mscsaver.cpp:187-192, mscloader.cpp:213); PR [#34284](https://github.com/musescore/MuseScore/pull/34284). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-148 — AUTO-09: Move between points using the keyboard
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-148

```
Given automation mode is on
When I press <win> (Win/Linux) or <mac> (macOS)
Then <result>
Examples:
  | win               | mac               | result                                                          |
  | Alt+Right         | Option+Right      | the next node is selected                                       |
  | Alt+Left          | Option+Left       | the previous node is selected                                   |
  | Alt+Down / Up     | Option+Down / Up  | the closest node on the staff below / above is selected         |
  | Ctrl+Alt+Down     | Cmd+Option+Down   | the closest node on the bottom staff is selected                |
  | Ctrl+Alt+Up       | Cmd+Option+Up     | the closest node on the top staff is selected                   |
  | Alt+K / Alt+J     | Option+K / J      | the segment right / left of the selected node is selected       |
  | Menu or Shift+F10 | Shift+F10         | the context menu for the current staff opens                    |
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Review note: Ben to check against designs

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-149 — AUTO-10: Raise or lower a point using the keyboard
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-149

```
Given a <param> node or curve handle is selected
When I press Up / Down
Then the value changes by <small>
When I press Ctrl+Up / Ctrl+Down (Cmd on macOS)
Then the value changes by <large>
Examples:
  | param                   | small  | large   |
  | Dynamics                | ±1%    | ±10%    |
  | Pan / other MIDI params | ±1     | ±10     |
  | Volume                  | ±1 dB  | ±10 dB  |
  | Boolean                 | on/off | on/off  |
```

Review note: Ben to check against Figma

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-150 — AUTO-11: Pressing Esc clears the selection before leaving automation mode
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-150

```
Given automation mode is on and one or more nodes are selected
When I press Esc
Then all nodes are deselected and automation mode stays on
When I press Esc again with nothing selected
Then automation mode turns off
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-151 — AUTO-12: Your selection carries over when switching automation mode on and off
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-151

```
Given one or more score elements are selected
When I turn automation mode on
Then the nearest node to the selection is selected
When I turn automation mode off with a node selected
Then the score element nearest to that node is selected
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Calum Matheson, 2026-10-07):** Potential implementation trap with this one:

1. Select a hairpin/dynamic
2. Enter automation mode
3. Edit or delete the hairpin/dynamic
4. Exit automation mode

Need to be clever about how we restore the selection at this point.

---
## MSS-152 — AUTO-13: Change or delete dynamics and hairpins without leaving automation mode
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-152

```
Given automation mode is on
Then dynamics and hairpins are drawn at full strength while all other notation is dimmed
And the dimmed notation shows no darker spots where elements overlap
When I select a dynamic marking
Then its associated node is highlighted
When I delete a dynamic marking or hairpin
Then its node is deleted and the line returns to the level of the prevailing dynamic
When I click a dynamic and choose a different one from the dynamics popup
Then its node, and the node after it, update to the default level of the new dynamic
And nodes I created or edited by hand after that point are unaffected
When I try to drag a dynamic marking to a new position
Then it doesn't move
```

Slack: [Editing dynamics in automation mode](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769127645376119) · [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Review note: Warning dialog for overwriting areas of custom automation when changing dynamics (separate AC)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-153 — AUTO-14: The note input toolbar is unavailable in automation mode
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-153

```
Given automation mode is on
Then every control in the note input bar is disabled
When I turn automation mode off
Then the note input bar works as normal
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-154 — AUTO-15: Click off the line to move the playback position
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-154

```
Given a score is open, in normal mode or automation mode
Then the playhead is always visible
Given automation mode is on
When I click inside a staff but not on the automation line
Then the playhead moves to where I clicked and no node is created
When I press and hold off the line and drag
Then the score pans
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Review note: Make playhead persistently visible in regular mode too

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-155 — AUTO-16: The score layout stays the same when automation mode is on
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-155

```
Given a score in Page view or Continuous view
When I turn automation mode on
Then no staves, systems or pages move to make room for the lanes
```

Slack: [Keeping notation frozen](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1762779910374329)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-16: automation lanes are a clipped overlay, no layout change (abstractnotationpaintview.cpp:101-113); PRs [#31895](https://github.com/musescore/MuseScore/pull/31895), [#32779](https://github.com/musescore/MuseScore/pull/32779). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-156 — AUTO-17: Automation works in Page view and Continuous view, including across line breaks
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-156

```
Given automation mode is on in Page view or Continuous view
Then lanes are shown in both views
And a curve that crosses a system break continues from the end of one system to the start of the next with no jump in value
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-157 — AUTO-18: The line does not draw across horizontal frames
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-157

```
Given a score with a horizontal frame
When I turn automation mode on
Then the curve breaks at the frame and continues after it
And I can't create or drag nodes inside the frame
```

Slack: [Horizontal frames](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1776245913498809)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Calum Matheson, 2026-11-18):** Done in <custom data-type="smartlink" data-id="id-0">https://github.com/musescore/MuseScore/pull/34886</custom> 

---
## MSS-158 — AUTO-19: Automation lines are easy to see in light mode, dark mode and on custom backgrounds
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-158

```
Given automation mode is on
Then the area under each line uses the "all voices" colour (purple) by default
And lanes, curves, nodes and labels meet contrast requirements against the dimmed score in light and dark themes
Given the score background is set to a colour close to the line colour
Then the line is still clearly visible
```

Slack: [Line colour vs score background](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1782751993123279) · [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-159 — AUTO-20: Choose Dynamics, Volume or Pan for every instrument, whatever sound library it uses
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-159

```
Given an instrument using Muse Sounds, MS Basic (SoundFont) or a VST
When I open the lane's parameter selector (the widget above the staff or the context menu)
Then I can choose Dynamics, Volume or Pan
And Dynamics is selected by default
And each lane is generated and edited in the same way for every sound type
And Volume and Pan are the Mixer's volume and pan for that instrument, not MIDI parameters
```

Slack: [Volume and Pan ready for testing](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1786368311525389) · [Dynamics curves for all sound types](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1761397748204719) · [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-160 — AUTO-21: Automate a single voice or all voices on an instrument
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-160

```
Given an instrument with notes in more than one voice
When I choose "All voices" or a single voice (in the widget above the staff or the context menu)
Then my edits apply only to that choice
When I write automation for "All voices"
Then it replaces any automation I wrote for individual voices
And "All voices" is selected by default
```

Slack: [Automation and voices](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1765529526216179) · [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-161 — AUTO-22: Linked staves (e.g. notation and tablature) share one automation line
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-161

```
Given an instrument with linked staves (e.g. standard staff + tablature)
When I turn automation mode on
Then a lane appears only on the first staff of the linked set
```

Slack: [Linked staves](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1765494673219179)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-22: lane only on primary staff (notationautomationcontroller.cpp createPolylineForStaff isPrimaryStaff). Closed as Done per the 5.0 rule that merged on main counts as Done.

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#34687](https://github.com/musescore/MuseScore/issues/34687) (P1: Tempo, Pan, Volume points doubling on upper stave)

---
## MSS-162 — AUTO-23: Accents and sforzando markings don't add spikes to the dynamics line
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-162

```
Given notes with accents or an sf / sfz marking
When I turn automation mode on
Then the Dynamics curve shows no extra nodes or spikes for them
```

Slack: [Accents and sf on the curve](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1762177235295269)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-163 — AUTO-24: Fortepiano (fp) markings are shown correctly on the dynamics line
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-163

```
Given a fortepiano (fp) marking
When I turn automation mode on
Then the generated curve shows the loud attack followed by the drop to piano
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-24: fp handled as compound dynamic (dynamicvalues.h FP; scoreautomationcontroller.cpp:752-755, 819-832). Closed as Done per the 5.0 rule that merged on main counts as Done.

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: sf/fp/pf dynamics losing their accent or recovery, and fp/pf not adjusting length with tempo. Fix in open PR [#35405](https://github.com/musescore/MuseScore/pull/35405)

---
## MSS-164 — AUTO-25: For instruments like piano, each note uses the dynamic level at the moment it starts
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-164

```
Given a non-SND instrument (e.g. piano, harp)
When a note plays under a changing curve
Then the note uses the curve value at the moment the note starts
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-25: each note uses curve value at its start tick (playbackcontext.cpp:87-107); PR [#34507](https://github.com/musescore/MuseScore/pull/34507). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-165 — AUTO-26: Dynamics values are sent to Muse Sounds accurately
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-165

```
Given a Dynamics node at 0%, 50% and 100%
Then MuseSampler gets expression values of 0, 5,000 and 10,000
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Roman Pudashkin, 2026-11-13):** Fixed in <custom data-type="smartlink" data-id="id-0">https://github.com/musescore/MuseScore/pull/35503</custom> 

---
## MSS-166 — AUTO-27: Sections you've changed are highlighted
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-166

```
Given I've created or edited nodes on a curve
Then the area under segments with user-created or edited nodes is filled in a different colour from generated segments
And creating a node on its own adds no extra highlight
```

Slack: [Fill under line for edited points](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1786964934822839) · [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-167 — AUTO-28: Repeated sections use the same automation on every pass
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-167

```
Given a score with repeat barlines
Then the curve is drawn once, in written order, and applies to every pass
```

Slack: [Repeats](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1760893307104029)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-168 — AUTO-29: Automation works on single-line and custom-sized staves
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-168

```
Given a 1-line staff or a staff with custom line distance
When I turn automation mode on
Then the lane is shown at a readable height
```

Slack: [Non-5-line staves](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1760893389160049)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-169 — AUTO-30: Dragging a point past its neighbours replaces them
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-169

```
When I drag a node past one or more neighbouring nodes
Then the nodes it passes over are removed
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Review note: Ben to review this one

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-170 — AUTO-31: Move a point without moving the dynamic marking it came from
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-170

```
Given a node attached to a dynamic marking
When I drag the node left or right
Then the node moves and the dynamic marking stays where it is
```

Slack: [Moving generated points left/right](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1765477016441009)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-171 — AUTO-32: Points move with their dynamic marking when it's moved in the score
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-171

```
Given a node within the coupling distance of a dynamic marking (e.g. an 8th note)
When I move the dynamic marking in normal mode
Then the node moves to the dynamic's new position
And any value I customised on that node is kept
And coupling is on by default
```

Slack: [Coupling points to dynamics; segment dragging](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1776166056099379) · [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-172 — AUTO-33: Drag the line between two points to raise or lower both
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-172

```
When I click and drag any segment between two nodes (not just flat ones)
Then both nodes move up or down together by the same amount
And the segment changes colour only while I'm dragging, not on hover
And the segment can't be moved left or right
```

Slack: [Line dragging options in the prototype](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1776710445898519) · [Coupling points to dynamics; segment dragging](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1776166056099379) · [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Review note: Ben to add correct shortcut

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-173 — AUTO-34: Curve the line between two points
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-173

```
When I hold Ctrl (Win/Linux) / Cmd (macOS) over a segment
Then the cursor changes to a bend cursor
When I drag up or down
Then the segment curves
And the curve can't go above the higher node or below the lower node of that segment
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-174 — AUTO-35: Multiple selected points can only move up or down
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-174

```
Given two or more nodes are selected
When I drag them
Then they move up or down only, and keep their time positions
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-175 — AUTO-36: Select several points with Ctrl/Cmd+click or by dragging a box
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-175

```
When I Ctrl/Cmd+click nodes
Then each one is added to the selection
When I Shift+click and drag across a lane
Then all nodes inside the rectangle are selected
```

Slack: [Coupling points to dynamics; segment dragging](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1776166056099379) · [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-176 — AUTO-37: Press Esc to cancel a drag
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-176

```
Given I'm dragging a node or segment
When I press Esc before releasing
Then the drag is cancelled and everything goes back to where it was
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Calum Matheson, 2026-11-03):** Completed in <custom data-type="smartlink" data-id="id-0">https://github.com/musescore/MuseScore/pull/35161</custom> 

---
## MSS-177 — AUTO-38: Right-click for options such as resetting automation
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-177

```
When I right-click with nodes selected
Then I can choose Reset automation, Delete, Choose voice or Choose parameter
When I choose Reset automation
Then only the selected nodes return to the default curve from the score's dynamics
When I right-click a staff with nothing selected and choose Reset automation
Then the whole staff's automation returns to the default
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-178 — AUTO-39: Keyboard shortcuts select the first point when nothing is selected
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-178

```
Given no node is selected
When I press any Alt/Option+Arrow navigation shortcut
Then the first node in the score is selected
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-179 — AUTO-40: Curve the line using the keyboard
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-179

```
Given a segment is selected with Alt/Option+K or J
When I press Up / Down
Then the segment curves up / down, within the range of its two nodes
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Review note: Ben to check shortcut

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-180 — AUTO-41: Add a point and type an exact value using the keyboard
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-180

```
Given a node is selected
When I press Alt+N / Option+N
Then a new node is created on the next beat after the selected node, and it becomes selected
When I press Enter
Then the same value popup used while dragging opens, I can type an exact value, and pressing Enter applies it
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-181 — AUTO-42: Values can't go beyond their minimum or maximum
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-181

```
Given a node is at its highest or lowest value
When I nudge it further in that direction
Then the value stays at the limit
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-182 — AUTO-43: Move a point earlier or later using the keyboard
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-182

```
Given a selection
When I press <win> / <mac>
Then it moves <amount>
And its saved position is always a tick position in the score
Examples:
  | win             | mac              | amount               |
  | Right / Left    | Right / Left     | 1/10 staff space     |
  | Ctrl+Right/Left | Cmd+Right/Left   | 1 staff space        |
  | Ctrl+Alt+Right  | Cmd+Option+Right | to the next beat     |
  | Ctrl+Alt+Left   | Cmd+Option+Left  | to the previous beat |
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Review note: Ben to check shortcuts

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-183 — AUTO-44: Keyboard moves stop at the next point, allowing instant changes
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-183

```
Given a node is selected
When I nudge it left or right until it reaches the time position of its neighbour
Then it stops there, vertically aligned with the neighbour, so I can make an instant (non-sloped) change
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-184 — AUTO-45: Delete a point using the keyboard
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-184

```
Given a node is selected
When I press <win> / <mac>
Then the node is deleted and <next> is selected
Examples:
  | win       | mac       | next              |
  | Backspace | Delete    | the previous node |
  | Delete    | Fn+Delete | the next node     |
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-185 — AUTO-46: Select multiple points using the keyboard
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-185

```
When I press <win> / <mac>
Then <result>
Examples:
  | win                   | mac                     | result                                                                              |
  | Ctrl+A                | Cmd+A                   | all nodes on the current instrument are selected (or the first instrument if none) |
  | Ctrl+Shift+A          | Cmd+Shift+A             | all nodes on all instruments are selected                                           |
  | Shift+Right / Left    | Shift+Right / Left      | the next / previous node is added to the selection                                  |
  | Shift+Down / Up       | Shift+Down / Up         | the staff below / above is added to the selection                                   |
  | Ctrl+Shift+Left/Right | Cmd+Shift+Left/Right    | selects to the start / end of the measure                                           |
  | Shift+Home / End      | Shift+Fn+Left / Right   | selects to the start / end of the line                                              |
  | Ctrl+Shift+Home/End   | Cmd+Shift+Fn+Left/Right | selects to the start / end of the score                                             |
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-186 — AUTO-47: Automation shortcuts don't conflict with existing shortcuts
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-186

```
Given automation mode is on
Then these shortcuts take priority over notation shortcuts
And Alt+A / Option+A doesn't clash with any existing global shortcut
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-187 — AUTO-48: Screen readers announce the selected point
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-187

```
Given a screen reader is running
When the selected node changes
Then the reader announces the parameter, the position (measure and beat) and the value
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-188 — AUTO-49: Points stay in the right place when bars are added, removed or resized
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-188

```
Given a curve with nodes
When I insert or delete measures, or change a measure's length
Then every node stays at the same musical position (measure and beat) relative to the notes around it
```

Slack: [Points attached to dynamics, stored by tick](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1762175916606259)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-49: ScoreAutomationController::insertTime shifts/removes points on measure edits (scoreautomationcontroller.cpp:351-404, InsertTime\_/RemoveTicks\_ tests); PRs [#34125](https://github.com/musescore/MuseScore/pull/34125), [#34284](https://github.com/musescore/MuseScore/pull/34284), [#34506](https://github.com/musescore/MuseScore/pull/34506). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-189 — AUTO-50: Changes to dynamics in the score update the automation line
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-189

```
Given part of a Dynamics curve hasn't been edited
When I change a dynamic marking or hairpin in normal mode and turn automation mode back on
Then that part of the curve shows the change
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-50: generated points regenerate on dynamic/hairpin change (scoreautomationcontroller.cpp:406+, 686-691); PR [#34214](https://github.com/musescore/MuseScore/pull/34214). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-190 — AUTO-51: Changing dynamics in the score keeps your manual edits
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-190

```
Given I've created or edited nodes by hand after a dynamic marking
When I change or delete that dynamic marking
Then the dynamic's own node updates
And the nodes I created or edited by hand are kept
```

Slack: [Editing the automation line (video + feedback)](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1769563274998149)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-51: user/edited points survive rebuilds (scoreautomationcontroller.cpp:686-691, tryAddDynamicPoint :1334-1359). Closed as Done per the 5.0 rule that merged on main counts as Done.

---
## MSS-191 — AUTO-52: Copying a dynamic marking copies its automation
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-191

```
Given a dynamic marking with an attached, customised node
When I copy and paste the dynamic
Then the pasted dynamic keeps the customised node
```

Slack: [Copying a dynamic](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1765477069492959)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-192 — AUTO-53: Copying a passage copies its automation
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-192

```
Given a range selection that contains automation nodes
When I copy and paste the range
Then the automation nodes in that range are pasted too
```

Slack: [Copying a range](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1765477099007599)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-193 — AUTO-54: Mixer volume and pan follow the automation during playback
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-193

```
Given an instrument has Volume or Pan automation
When the score plays
Then that instrument's Mixer fader or pan knob follows the automated value
And I can't move it by hand while the score is playing
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-54: mixer fader/pan show automated values and are locked while automation exists (mixerchannelitem.cpp:274-286, 437-449); PR [#34474](https://github.com/musescore/MuseScore/pull/34474). Closed as Done per the 5.0 rule that merged on main counts as Done.

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#34673](https://github.com/musescore/MuseScore/issues/34673) (P1: manual volume resets to 0 dB after Solo and playback)

---
## MSS-194 — AUTO-55: Scores from earlier versions play back exactly as before
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-194

```
Given a score saved in an earlier version
When I open it in 5.0
Then it plays back exactly as it did before
And the generated lanes reflect that existing playback
```

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-195 — AUTO-56: Score tempo can be automated
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-195

```
Given Automation mode is on
When I select automation type
Then I can choose Tempo and edit the tempo curve on the score, with tempo appearing only on one staff
```

Slack: [Tempo line mock-up](https://muse-group.enterprise.slack.com/archives/C05M119SRN3/p1761310342197479)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

**Comment (Bamber Haworth, 2026-10-05):** Verified against upstream/main @ 7462f07d7c (2026-10-05): acceptance criterion met in code merged on main. Evidence: AUTO-56: tempo automation type, global curve, playback via TempoTimeline (notationactioncontroller.cpp:3275-3288); PR [#34620](https://github.com/musescore/MuseScore/pull/34620) (QA PASS DmitryArefiev 2026-08-24). Closed as Done per the 5.0 rule that merged on main counts as Done.

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#35008](https://github.com/musescore/MuseScore/issues/35008) (P1: tempo affected by a later tempo indication), [#34687](https://github.com/musescore/MuseScore/issues/34687) (P1: tempo points doubling)

---
## MSS-196 — AUTO-57: Dynamics automation on VST instruments works alongside note velocity
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-196

```
Given a VST instrument whose notes use the default velocity
When I edit its Dynamics line
Then each note plays at the velocity taken from the Dynamics line at the moment the note starts
Given a note where I've set a custom velocity in the Properties panel
Then that note keeps my custom velocity, whatever the Dynamics line says
And editing automation never changes the velocity stored on a note
And resetting a note's velocity returns it to "use the default" (following the Dynamics line), not to a fixed value of 64
```

Proposal: The velocity property currently shows the default as 64 when it is stored as "use the default", so resetting it can change playback. This AC keeps custom velocities as manual overrides and makes the Dynamics line the source of velocity for everything else.

Sources: [Ben's comment](https://alice.mu.se/spaces/SOF/pages/838623342?focusedCommentId=838624281#comment-838624281) · [GitHub #24538: velocity property](https://github.com/musescore/MuseScore/issues/24538)

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)

---
## MSS-197 — AUTO-58: User warned changing a dynamic overwrites the custom value of its point
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-197

```
Given I've customised the point attached to a dynamic marking
When I change that dynamic marking
Then I'm warned that my custom value for that point will be overwritten
And I can choose to continue or cancel
And I can choose to overwrite automatically in future without being asked again
```

Source: team review note on AC-13

Source: [Acceptance Criteria - Automation](https://alice.mu.se/spaces/SOF/pages/838623342)
