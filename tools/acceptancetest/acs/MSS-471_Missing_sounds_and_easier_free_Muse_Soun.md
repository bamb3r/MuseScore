# Epic MSS-471: Missing sounds and easier free Muse Sounds


---
## MSS-483 — SND-01: When a score has missing sounds, effects or VSTs, I'm told and can choose what to do
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-483

```
Given a score uses Muse Sounds, Muse FX or VST instruments/effects I don't have
When I open it
Then a dialog lists each missing sound or effect and the instruments that use it
And for each one I can pick a replacement, or keep it and continue without playback for that instrument
And kept items stay in the score (shown e.g. as "Muse Keys – Grand Piano (missing)") so the original sound comes back when it's installed

Given I closed the dialog
When I want to fix missing sounds later
Then I can reopen it from the app (e.g. "Find missing sounds")

Given nothing is missing
When I open a score
Then no dialog appears
```

Scope: Muse Sounds, Muse FX and VSTs if the estimate is small; otherwise Muse Sounds first. Avoid the word "bypass". Reuse the missing fonts dialog pattern where possible.

Sources: [Install flow options – H](https://alice.mu.se/spaces/SOF/pages/852020481) · [Prototype (#mss-mixer)](https://muse-group.enterprise.slack.com/archives/C0A3YD89FFH/p1795792786521069) · [Mixer improvements – Missing sounds & VST plugins](https://alice.mu.se/spaces/SOF/pages/746542336) · MSS-311

---
## MSS-484 — SND-02: Fix a missing Muse Sound through Muse Hub
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-484

```
Given a Muse Sound in my score is unavailable
When the missing sounds dialog shows it
Then it says why where Muse Hub can tell us (not installed, licence expired, files corrupt)
And offers the matching fix (install, renew or repair), which opens Muse Hub on that library via deep link

Given I don't have Muse Hub
When I choose the fix
Then the Muse Hub website opens on that library (deep link fallback), never a dead end

Given I installed or repaired the sound
When I return to the score
Then it plays with the original sound (with a restart only if Muse Sampler requires one, and I'm told)
```

Depends on what Muse Hub can report about installs and licences.

Source: [Install flow options – H](https://alice.mu.se/spaces/SOF/pages/852020481)

---
## MSS-485 — SND-03: The welcome carousel makes it clear free Muse Sounds are free
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-485

```
Given I open MuseScore Studio and the welcome dialog shows
When the free Muse Sounds slide appears
Then its new image and copy say clearly that Muse Sounds are free and sound better
And its button opens Muse Hub on the free Muse Sounds (Muse Sounds Core) via deep link, or the website if Muse Hub isn't installed

Given the carousel order
When it shows
Then Muse Sounds Pro stays first
```

Source: [Install flow options – B](https://alice.mu.se/spaces/SOF/pages/852020481)

---
## MSS-486 — SND-04: Install free Muse Sounds from the Mixer's Sound menu
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-486

```
Given Muse Hub is installed
When I open Sound › Muse Sounds in the Mixer for a stave
Then the list is filtered to that stave's instrument: installed sounds first (current one ticked), then free sounds not yet installed, greyed with a download icon
When I click a greyed sound
Then Muse Hub opens on that library to install it

When I choose "Show all…"
Then I see every instrument family, the stave's family expanded, with a search box

Given Muse Hub isn't installed
When I open the menu
Then sounds that aren't installed are hidden, and the list ends with "Get Muse Sounds…", which offers the Muse Hub download
```

Nice to have for 4.8 (P3, M): moves to 5.0 if there's no room.

Source: [Install flow options – A](https://alice.mu.se/spaces/SOF/pages/852020481)

---
## MSS-493 — SND-05: Links in the promo dialog open Muse Hub, or the website if Muse Hub isn't installed
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-493

```
Given the promo dialog shows a Muse Sounds offer with a Muse Hub link and a website fallback (set by the server)
When I click it with Muse Hub installed
Then Muse Hub opens on that page

Given Muse Hub isn't installed (Windows, macOS, Linux)
When I click it
Then the website opens instead, with no system "App is not installed" dialog and never nothing at all
```

Left out of 4.7.8 (1 Dec) because the Windows fix touches sensitive areas. The promo link itself is set on the server.

Sources: DM Bamber/Roman, 1 Dec · [#35726](https://github.com/musescore/MuseScore/pull/35726) · [#35858](https://github.com/musescore/MuseScore/pull/35858)
