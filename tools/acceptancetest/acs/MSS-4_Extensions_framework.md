# Epic MSS-4: Extensions framework


---
## MSS-198 — EXTF-01: Install an extension from a single file
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-198

```
Given I have an extension file (.mext)
When I drag it onto MuseScore Studio
Then the extension is installed and appears on the Extensions page in the Home tab, turned off
When I turn it on
Then its menu items and toolbar buttons become available

Given an older version of the extension is installed
When I drag the new version onto MuseScore Studio
Then I am asked whether to replace the installed version
When I confirm
Then the new version replaces the old one

Given the same version of the extension is already installed
When I drag it onto MuseScore Studio
Then I'm told it is already installed
```

Sources: [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts) · [2024 requirements](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [Enabling comment](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30?focusedCommentId=425848777#comment-425848777) · [#23188](https://github.com/musescore/MuseScore/pull/23188) · [#27768](https://github.com/musescore/MuseScore/pull/27768)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-199 — EXTF-02: The Plugins page becomes the Extensions page
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-199

```
Given I open the Home tab
Then there is an "Extensions" page instead of "Plugins"
And each extension shows its thumbnail, title, description and whether it is on or off
And extensions without their own thumbnail show a placeholder image
And I can search the list of extensions
And the page has a "Get more extensions" button (AC-11)
```

Sources: [2024 requirements](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [2026 epic](https://alice.mu.se/spaces/SOF/pages/773663547/2026-03-13+Surface+proprietary+AI+features+as+extensions+add-ons+for+MuseScore+Studio+2026-XX-XX) · [framework #261](https://github.com/musescore/muse_framework/pull/261)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-200 — EXTF-03: Uninstall an extension completely
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-200

```
Given an extension is installed
When I choose to uninstall it from the Extensions page
Then it is removed from my computer, not just turned off
And its menu items and toolbar buttons disappear

Given an extension comes bundled with MuseScore Studio
Then I can turn it off, but not uninstall it
```

Sources: [2024 requirements](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [2024 current status table](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts) · [#27768](https://github.com/musescore/MuseScore/pull/27768)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-201 — EXTF-04: Turn an extension off and on without uninstalling it
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-201

```
Given an extension is installed and on
When I turn it off on the Extensions page
Then its menu items and toolbar buttons are no longer available
When I turn it back on
Then they return, with the extension's settings unchanged
```

Sources: [2024 requirements](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#35521](https://github.com/musescore/MuseScore/issues/35521) (Enable button no longer changes to Disable)

---
## MSS-202 — EXTF-05: An extension's commands appear in the menu
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-202

```
Given an extension offers one command
Then it appears as a single item in the Extensions menu
Given an extension offers several commands
Then they appear as sub-items under the extension's name
And commands the extension marks as hidden don't appear in the menu
```

Sources: [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts) · [#34665](https://github.com/musescore/MuseScore/pull/34665) · [ADR-00104](https://github.com/musescore/muse_framework/blob/main/docs/adr/00104-Command-first.md)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-203 — EXTF-06: An extension can add buttons to the toolbar
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-203

```
Given an extension declares commands to show on the toolbar
When a score is open
Then those buttons appear on the Extensions toolbar
And clicking one runs the extension's command

Given at least one extension that is turned on has toolbar buttons
Then the Extensions toolbar is shown automatically
Given no extension that is turned on has toolbar buttons
Then the Extensions toolbar is hidden
```

Sources: [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts) · [2024 current status table](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [#24833](https://github.com/musescore/MuseScore/pull/24833) · [#34190](https://github.com/musescore/MuseScore/pull/34190)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-204 — EXTF-07: An extension made of several parts appears as one extension
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-204

```
Given an extension with several parts (e.g. Courtesy Accidentals: Configure, Add, Remove)
Then it appears once on the Extensions page and is turned on or off as one
And its parts appear as sub-items of one menu item
```

Sources: [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-205 — EXTF-08: Extensions with a window open a dialog; others just run
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-205

```
Given an extension has its own interface
When I run it
Then its window opens as a dialog
Given an extension has no interface (a macro)
When I run it
Then it does its job without opening a window
```

Sources: [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts) · [2024 current status table](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [#22150](https://github.com/musescore/MuseScore/pull/22150)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#35128](https://github.com/musescore/MuseScore/issues/35128) (P1: crash closing a plugin window after switching to Home)

---
## MSS-206 — EXTF-09: Extensions are only available when they can work
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-206

```
Given an extension declares that it needs an open score
When no score is open
Then its menu items and toolbar buttons are unavailable
Given an extension works without a score
Then it is available at any time
```

Sources: [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts) · [#23212](https://github.com/musescore/MuseScore/pull/23212)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-207 — EXTF-10: Find more extensions online
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-207

```
Given I'm on the Extensions page
When I click "Get more extensions"
Then the musescore.org plugins page opens in my browser
When I download an extension there and open it in MuseScore Studio
Then it is installed (AC-01)
```

Sources: [2026 epic](https://alice.mu.se/spaces/SOF/pages/773663547/2026-03-13+Surface+proprietary+AI+features+as+extensions+add-ons+for+MuseScore+Studio+2026-XX-XX) · [2024 requirements](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [musescore.org plugins](https://musescore.org/en/plugins)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-208 — EXTF-11: Extensions can only access files in permitted folders
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-208

```
Given an extension uses the file system API
When it reads or writes files in its own folder, the extensions or plugins folders, the MuseScore user data folder or the temporary folder
Then the action succeeds
When it tries to read or write files anywhere else
Then the action is blocked
And the extension is told it doesn't have permission
```

Sources: [2024 current status table](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts) · [framework #315](https://github.com/musescore/muse_framework/pull/315)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-209 — EXTF-12: Extension information is read from its manifest
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-209

```
Given an extension includes a manifest with its title, description, thumbnail, category, version and API version
When MuseScore Studio lists installed extensions
Then it shows this information without running the extension
And the Extensions page stays quick to open with many extensions installed
```

Sources: [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-210 — EXTF-13: Developers have documentation, a quick start and examples
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-210

```
Given I want to write an extension
When I open the extensions API documentation
Then every API area (e.g. engraving, interactive, file system, network) is described
And there is a quick-start guide and example extensions

Given I write extensions in an editor that supports TypeScript
Then type definitions for the extensions API are available
```

Sources: [2024 current status table](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [2024 requirements](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [#34210](https://github.com/musescore/MuseScore/issues/34210) · [#33353](https://github.com/musescore/MuseScore/issues/33353) · [#35023](https://github.com/musescore/MuseScore/pull/35023)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-211 — EXTF-14: An open-source reference extension is available
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-211

```
Given the extensions API is released
Then at least one free, open-source extension is available that uses a large part of the API
And developers can use it as a reference
```

Sources: [GPL comment](https://alice.mu.se/spaces/SOF/pages/773663547/2026-03-13+Surface+proprietary+AI+features+as+extensions+add-ons+for+MuseScore+Studio+2026-XX-XX?focusedCommentId=796429228#comment-796429228) · [5.0 page](https://alice.mu.se/pages/viewpage.action?pageId=788625366)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-212 — EXTF-15: Existing plugins keep working
Status: Reopened · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-212

```
Given I have plugins made for MuseScore Studio 3.x (old plugin API)
When I update to the version with the new extensions framework
Then those plugins still appear and work
And they are listed on the Extensions page
```

Sources: [2024 requirements](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30) · [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts) · [#34893](https://github.com/musescore/MuseScore/pull/34893) · [#34864](https://github.com/musescore/MuseScore/issues/34864) · [#31315](https://github.com/musescore/MuseScore/issues/31315)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

**Comment (Bamber Haworth, 2026-12-02):** Reopened due to bug: [#35666](https://github.com/musescore/MuseScore/issues/35666) (Plugin API: Cursor.addNote() writes one note late in the last bar)

---
## MSS-213 — EXTF-16: Existing plugin files are moved to the new system
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-213

```
Given I had plugins installed in my MuseScore documents folder
When I first open the new version
Then those plugins are still available without reinstalling them
```

Sources: [Technical concepts](https://alice.mu.se/spaces/SOF/pages/551510875/Muse+Extensions+-+Technical+aspects+and+concepts) · [2024 requirements](https://alice.mu.se/spaces/SOF/pages/425845443/2024-04-01+MuseScore+Studio+Extensions+Framework+2024-06-30)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-214 — EXTF-17: Assign keyboard shortcuts to extension commands
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-214

```
Given an extension adds commands
When I open Preferences > Shortcuts
Then I can find each extension command and give it a shortcut
And the shortcut still works after I restart
```

Sources: [ADR-00104](https://github.com/musescore/muse_framework/blob/main/docs/adr/00104-Command-first.md) · [Reshape V5](https://alice.mu.se/pages/viewpage.action?pageId=838619202) · [#26872](https://github.com/musescore/MuseScore/issues/26872)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-215 — EXTF-18: Extensions declare the MuseScore Studio version they need
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-215

```
Given an extension's manifest says it needs a newer version of MuseScore Studio
When I try to install it
Then I'm told which version it needs
And it isn't installed in a broken state
```

Sources: [Technical concepts comment](https://alice.mu.se/pages/viewpage.action?pageId=551510875&focusedCommentId=551511288#comment-551511288)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-216 — EXTF-19: Developers can see errors and log output
Status: To Do · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-216

```
Given I'm developing an extension
When it fails to load or throws an error
Then I see the error message with the file and line
And I can see its console.log output inside MuseScore Studio
```

Sources: [#34864](https://github.com/musescore/MuseScore/issues/34864) · [#34266](https://github.com/musescore/MuseScore/issues/34266)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-217 — EXTF-20: Extensions declare which API version they use
Status: Done · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-217

```
Given an extension declares API version 1 in its manifest (a plugin made for MuseScore Studio 3.x)
Then it runs with the old plugin API
Given an extension declares API version 2
Then it runs with the new extensions API
When users update to a later 5.x version
Then extensions made for API version 2 keep working
```

Sources: Slack: #mss-community-prs API stability · [Technical concepts](https://alice.mu.se/pages/viewpage.action?pageId=551510875)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-218 — EXTF-21: Package an extension and share it with the community
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-218

```
Given I have an extension folder
When I follow the documented steps
Then I get a single .mext file
And I can upload it to the musescore.org plugins area for others to download and install (AC-01)
```

Sources: [#33255](https://github.com/musescore/MuseScore/issues/33255) · [musescore.org plugins](https://musescore.org/en/plugins)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)

---
## MSS-219 — EXTF-22: Run an extension from the command line
Status: In Progress · Priority: Medium · https://mu--se.atlassian.net/browse/MSS-219

```
Given I convert a score from the command line, or run a batch conversion job
When I pass an extension with --extension
Then the extension processes each score without the app window opening
And the results are saved to the output file
```

Sources: [#24187](https://github.com/musescore/MuseScore/issues/24187)

Source: [Acceptance Criteria - Extensions Framework](https://alice.mu.se/spaces/SOF/pages/838628049)
