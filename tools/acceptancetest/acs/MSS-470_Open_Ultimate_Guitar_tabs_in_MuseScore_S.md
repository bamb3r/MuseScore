# Epic MSS-470: Open Ultimate Guitar tabs in MuseScore Studio


---
## MSS-478 — UG-01: Open a UG Guitar Pro tab from a deep link
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-478

```
Given MSS 4.8 is installed
When UG opens musescore://open-file?url=<UG file URL>&token=<t>&source=ug_customize&tab_id=<id>&utm_…
Then MSS opens (or comes to the front if already running)
And downloads the file from UG, sending the token in the Authorization: Bearer header
And imports it as a new, unsaved score with notation + TAB staves, with no manual download or File › Open

Given the url is not https or its host is not on the exact UG allowlist
When MSS receives the link
Then it does not fetch the file
```

Final action and parameter names are up to MSS.

Source: [ECO M4 – R2, Solution](https://alice.mu.se/spaces/SOF/pages/845302911)

---
## MSS-479 — UG-02: No account or sign-in needed to open a UG tab
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-479

```
Given I have no musescore.com account, or am not signed in to one in MSS
When I open a tab from UG via the deep link
Then it opens with no sign-in prompt, account wall or upload step, and no UG sign-in in MSS

Given the tab has opened
When I edit, save locally, print or export
Then none of these need an account (saving to cloud and publishing work as today for users who sign in)
```

Source: [ECO M4 – R3](https://alice.mu.se/spaces/SOF/pages/845302911)

---
## MSS-480 — UG-03: Real UG tabs import cleanly (pre-launch check)
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-480

```
Given a test set of real UG Guitar Pro tabs: popular tabs, each GP version UG serves (GP3, GP4, GP5, GPX, GP7/8) and complex cases (multiple tracks, alternate tunings, bends, slides, drums)
When each is opened via the deep link against the UG prod endpoint, before the 4.8 feature freeze
Then MSS doesn't crash or hang, and tracks, tunings, notes, rhythms, TAB and key techniques match the UG player

Given the check finds problems
When results are reviewed
Then issues are logged with the failing files; blocking ones are fixed, or those GP versions are left out of the UG button for the first iteration
```

Source: [ECO M4 – R7](https://alice.mu.se/spaces/SOF/pages/845302911)

---
## MSS-481 — UG-04: A failed open shows a clear error and never crashes
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-481

```
Given MSS opens from the UG deep link
When the file can't be fetched (incl. 403 bad token / 410 expired token), is malformed, or import fails part-way
Then MSS does not crash and does not open an empty or partial score
And it shows a clear message with a way on (e.g. "Go back to Ultimate Guitar and click Customize again")

Given an import crash does happen
When MSS restarts
Then it recovers normally and the crash report shows it was a deep-link open from UG
```

Source: [ECO M4 – R8](https://alice.mu.se/spaces/SOF/pages/845302911)

---
## MSS-482 — UG-05: Opens and failed opens from UG are counted
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-482

```
Given a user opens a tab from UG
When MSS reads the deep link
Then the open is recorded with the Muse cross-product UTMs in the link (source = UG, placement = Customize button)

Given an open from UG fails (fetch, import or crash)
When it happens
Then it is recorded with source=ug_customize, failure type and GP version where possible (Should)
And devs state what can't be measured with current tooling
```

Open: what an MSS older than 4.8 does with the unknown open-file action (with Elnur).

Source: [ECO M4 – R5, R9](https://alice.mu.se/spaces/SOF/pages/845302911)
