# Epic MSS-469: Upgrade from 4.7 to 4.8 (ship the 5.0 build as 4.8)


---
## MSS-473 — UPG-01: 4.8 installs over 4.7 as a normal update
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-473

```
Given 4.7 is installed (any installer: MSI, portable, DMG, AppImage, Muse Hub, Microsoft Store)
When I install 4.8
Then 4.8 replaces 4.7, there is one entry in installed apps, and About shows 4.8.0
And 4.8 uses the same settings folder as 4.7

Given 4.7 checks for updates
When 4.8 is released
Then 4.7 offers 4.8 as a normal update, and Muse Hub installs it as an update

Given a 5.0 preview build is also installed
When I launch either app
Then both run with separate settings, and .mscz files open in 4.8 by default

When I uninstall 4.8
Then my scores and settings remain
```

Source: [Technical plan – test plan A](https://alice.mu.se/spaces/SOF/pages/852023940)

---
## MSS-474 — UPG-02: Custom shortcuts, MIDI commands, toolbars and audio device carry over from 4.7
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-474

```
Given I customised 4.7 (shortcuts changed, added, removed or multi-key; MIDI commands; note input and playback toolbars; a non-default audio device such as ASIO)
When I first launch 4.8
Then all my custom shortcuts work in every context, with no new conflicts and defaults for unchanged commands
And my MIDI commands, toolbars and audio device are the same as in 4.7

Given a shortcut list exported from 4.7
When I import it in 4.8
Then it imports and works
```

Source: [Technical plan – settings carried over, test plan C1–C5](https://alice.mu.se/spaces/SOF/pages/852023940)

---
## MSS-475 — UPG-03: Panel layout, workspaces, palettes and preferences carry over from 4.7
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-475

```
Given I rearranged panels, edited palettes or made custom workspaces in 4.7
When I first launch 4.8
Then my workspaces and palettes are all present and still correct after restart and after switching workspaces
And my panel layout carries over, or resets once to the default with no broken panels

Given I changed preferences in 4.7 (language, theme, folders, scaling, autosave)
When I first launch 4.8
Then they are unchanged, and my plugins, extensions and known VSTs are listed and work
```

Source: [Technical plan – test plan C6–C9](https://alice.mu.se/spaces/SOF/pages/852023940)

---
## MSS-476 — UPG-04: Scores save as 4.80, and files from 5.0 preview builds open
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-476

```
Given any 3.x or 4.0–4.7 score
When I open it in 4.8
Then it opens and lays out as in 4.7

When I save a score in 4.8
Then its file version is 4.80 and it reopens identically

Given a score, template or style saved in a 5.0 preview build (format 5.00)
When I open it in 4.8
Then it opens without a warning and keeps all data (parts, styles, chord lists, volume automation)

Given a score saved in 4.8
When I open it in 4.7
Then I get the usual "newer version" message
```

Open: file format option A vs B is still with the dev lead; this AC assumes option A.

Source: [Technical plan – files saved in 5.0 preview builds, test plan B](https://alice.mu.se/spaces/SOF/pages/852023940)

---
## MSS-477 — UPG-05: 4.8 says 4.8 everywhere, and AI editing is not in it
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-477

```
Given the 4.8 build
When I search the UI, What's New, help links, installer, store pages and exported file metadata
Then "4.8" is shown and no "5.0" is left

Given the 4.8 build
When I look for AI editing or the MCP server
Then there is no UI, server, setting or string for them

Given 4.8 talks to online services (update checker, Muse Hub, Muse Sounds, MuseScore.com, crash reporting, analytics)
When I use them
Then they report 4.8.0 and work as in 4.7, with no "unsupported version" prompts
```

Source: [Technical plan – test plan D and E](https://alice.mu.se/spaces/SOF/pages/852023940)
