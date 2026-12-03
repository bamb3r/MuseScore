# Epic MSS-492: Shortcuts with scopes (command system refactor)


---
## MSS-494 — SHC-01: The Shortcuts page shows when each shortcut works, with every shortcut listed once
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-494

```
Given I open Preferences › Shortcuts
Then each shortcut shows its scope (when it works, e.g. "Note input", "Text editing", "Range selection")
And each command appears once, with no duplicates under different names or categories
And shortcuts that can't be changed (e.g. Tab between grab handles, Ctrl+Shift+Del full-bar rest) are listed, with Define, Clear and Reset greyed out
```

Scope names and categories need design sign-off (MSS-334).

Sources: #mss-shortcuts (6 Aug) · [#34600](https://github.com/musescore/MuseScore/issues/34600)

---
## MSS-495 — SHC-02: I'm warned about a conflict only when two shortcuts clash in the same scope
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-495

```
Given I assign a key already used by a command in the same scope
When I confirm
Then I get "This shortcut is already assigned" and choose to reassign or cancel

Given the key is used by a command in a different scope (e.g. Ctrl+2: Duplet in notation, Advance cursor in text editing)
When I assign it
Then there's no warning, and the command for the current state runs (the higher-priority scope wins)

Given a single selection and a range selection
When I press Alt+Up
Then a single note selects the note above, and a range moves bars to the previous system
```

Open: whether range selection falls back to selection-scope shortcuts (e.g. Copy), and whether some commands can never be overridden.

Sources: [Conflict rules thread](https://mu--se.slack.com/archives/C0BNDGVKY0Z/p1793091617797319) · [#35413](https://github.com/musescore/MuseScore/pull/35413) · [#35344](https://github.com/musescore/MuseScore/issues/35344)

---
## MSS-496 — SHC-03: Every default shortcut works on Windows, macOS and Linux, and on common keyboard layouts
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-496

```
Given the default shortcuts
When I use each one on Windows, macOS and Linux
Then it runs its command in every scope where it applies (no regressions from 4.7)

Given a shortcut uses Shift+number, punctuation or symbols (e.g. :, _, comma, period, [ ])
When I press it, including on non-US layouts (e.g. Italian, German, AZERTY)
Then the intended command runs

Given I press Esc
When a dialog, popup or edit mode is open
Then it closes or cancels as expected, without crashing
```

Open regressions to clear: [#34180](https://github.com/musescore/MuseScore/issues/34180) P0, [#35202](https://github.com/musescore/MuseScore/issues/35202) P0, [#34183](https://github.com/musescore/MuseScore/issues/34183), [#35204](https://github.com/musescore/MuseScore/issues/35204), [#35205](https://github.com/musescore/MuseScore/issues/35205), [#35206](https://github.com/musescore/MuseScore/issues/35206), [#14195](https://github.com/musescore/MuseScore/issues/14195), [#31105](https://github.com/musescore/MuseScore/issues/31105), [#13586](https://github.com/musescore/MuseScore/issues/13586), [#24177](https://github.com/musescore/MuseScore/issues/24177), [#19389](https://github.com/musescore/MuseScore/issues/19389)

Source: [GitHub label: shortcuts](https://github.com/musescore/MuseScore/issues?q=is%3Aopen+label%3Ashortcuts) · #mss-dev bug list (26 Oct)

---
## MSS-497 — SHC-04: Shortcuts I cleared or changed stay that way after updating
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-497

```
Given I cleared or changed a default shortcut
When I update MuseScore Studio (including 4.7 to 4.8)
Then it stays cleared or changed, and only new commands get their defaults
```

Sources: [#33473](https://github.com/musescore/MuseScore/issues/33473) · see also UPG-02 (MSS-474)

---
## MSS-498 — SHC-05: Switch to a shortcut preset (keyboard layout or another notation app)
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-498

```
Given I open Preferences › Shortcuts
When I choose a preset (e.g. macOS, AZERTY, German, Sibelius)
Then all default shortcuts switch to that preset, and my own changes are kept or I'm asked first
```

Could for 4.8: the preset base is merged (#34547) but the UI needs design (import/export, custom presets). Likely 5.0.

Sources: [#34547](https://github.com/musescore/MuseScore/pull/34547) · #mss-shortcuts (6 and 12 Aug)
