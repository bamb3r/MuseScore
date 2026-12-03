# Acceptance test run: shared notes for every epic agent

Repo (worktree): `/Users/bamber/src/MuseScore-main`, branch `test-product-acs`, commit `0e13b27671` (= upstream/main, app version 5.0.0), macOS 27.0 arm64.
Note: the 4.8 release ships from `upstream/4.7`; this run checks the 4.8 ACs against **main**. Say so where it matters.

## Hard rules
- Never change product code, existing tests, `share/testflowscripts/` (including `steps/`), Jira or GitHub. Never commit.
- Every new file goes under `tools/acceptancetest/`. Only write files for your own epic (file names below).
- Don't build. One build is shared: `builds/ninja-relwithdebinfo` (RelWithDebInfo, unit tests ON, installed to `builds/ninja-relwithdebinfo/install`). It's finished when `tools/acceptancetest/logs/build.log` has an `EXIT <code>` line. If it isn't there yet, do the Jira/spec/code-reading work first, then wait with the Monitor tool (until-loop on `grep -q '^EXIT' .../build.log`); no foreground sleep. If the build failed (EXIT not 0), mark the runnable checks 🔒 and report the error.

## The ACs
`tools/acceptancetest/acs/<EPIC>_*.md` has the full description and comments of every AC, taken from Jira (JQL `project = MSS AND component = "Acceptance Criteria" AND fixVersion = "MSS 4.8"`). `acs/all_acs.json` is the raw data. Read the whole text of each AC. Each Then/And line and each Examples row is a separate check. Note Must/Should/Could, review notes and open questions. Follow the linked PRs and issues with `gh` (e.g. `gh pr view 34905 -R musescore/MuseScore`, `gh issue list -R musescore/MuseScore --search "..." --state open`). Read only, never comment.

## Testflow (editing, input, undo/redo, save/reopen, parts, Layout panel, dialogs, settings)
- Model: `share/testflowscripts/TC13_Tuplets.js`. Helpers: `share/testflowscripts/steps/*.js` (NewScore, NoteInput, Score, ScoreContent, ScoreState, Tuplets, UndoRedo, Parts, Project, Home, Commands, Navigation, Palette, PropertiesPanel, Instruments).
- JS API: `api.testflow.*` (see `muse/framework/testflow/internal/api/testflowapi.h`: runTestCase, fatal, sleep, seeChanges, isCommandEnabled/Checked, openProject, saveProject, waitPopup…), `api.dispatcher.dispatch("command://…")`, `api.navigation`, `api.keyboard`, `api.log`, and `require("MuseApi.Engraving")` for score data. Find other APIs under `muse/framework/*/internal/api` and `src/*/api`. Commands are found with `grep -rn '"command://\|ActionCode\|"notation-' src`, and shortcuts in `share/shortcuts/shortcuts*.xml`.
- Your file: `tools/acceptancetest/testflow/AT_<Epic>.js` (the name is given in your brief). New helpers: `tools/acceptancetest/testflow/steps/<Epic>_*.js`. `require("steps/NewScore.js")` finds the shared helpers by itself: it looks next to your file first, then in the installed testflowscripts.
- Use one step per check, named `"<AC id> <AC title> – <check>"`. The `fatal()` message names the check and what was found.
- Do the Given setup the quickest way. Do the When steps as a user would (keyboard shortcuts/navigation). Use commands only where a user has no keyboard route, and say so in a comment.
- Wait for states (poll with a timeout, like TC13's `setNoteInput`/`waitForProject`), not fixed sleeps.
- Run it: `tools/acceptancetest/run_at.sh tools/acceptancetest/testflow/AT_<Epic>.js [timeout]`. It takes a lock, so only one GUI run happens at a time across all agents; expect to wait. Run it with `run_in_background` and wait for the notification. Results: `tools/acceptancetest/logs/testflow/AT_<Epic>/output.log` (look for `[testflow]` lines, step names, FAILED/fatal). A run stops at the first fatal, so while developing, split the work into a few smaller files (`AT_<Epic>_partN.js`) or comment steps out, and finish with files that run green apart from real failures.
- Before writing your own, run any existing TC that covers your area: `tools/acceptancetest/run_at.sh TC13_Tuplets`.
- If a step is flaky, rerun it once. Pass on rerun = 🧪 + pass. Three tooling failures = 🔒.

## Unit tests
Binaries are in the build (`find builds/ninja-relwithdebinfo -name '*_tests' -type f -perm +111`). Run one with `--gtest_filter=…` from the build dir, or `ctest --test-dir builds/ninja-relwithdebinfo -R <name>`. Save output to `tools/acceptancetest/logs/unit-<Epic>-<what>.log`. No lock needed.

## Visual checks (engraving checks only)
- Save a minimal score in `tools/acceptancetest/vtest/scores/<EPIC-ID>_<what>.mscx` (look at `vtest/scores/` for the format; the easiest route is often to make it in a Testflow step and `api.testflow.saveProject`, or hand-write a small .mscx).
- Render it the way vtest does: `vtest/vtest-generate-pngs.sh -m <app binary> -s <dir holding only your scores> -o tools/acceptancetest/vtest/renders/<Epic>`. Use a temp subfolder per epic so you don't re-render other agents' scores. The app binary is the one `run_at.sh` finds.
- Open the PNG with Read and describe what you see for the check.

## Confidence and causes (use exactly these)
Confidence per AC: 🟢 High (every check proven by a passing automated test) · 🟡 Medium (all passed, some only by a render or a workaround test) · 🟠 Low (some untestable, or code review only; also any untested Must check; also 🚧) · 🔴 Not met (a check failed with 🐞/💥) · ⚪ Unknown (nothing tested, or 🧪/🔒/🎧 pending).
Verdicts: MET, NOT MET, PARTLY MET, UNTESTED.
Causes: 🐞 Bug (what happened + matching open GitHub issue, or "no issue found") · 💥 Crash/exception (step, error excerpt, log path) · 🧪 Test exception (script error; did a rerun pass; never NOT MET) · 🚧 Not built (where you looked, any open/draft PR) · ↔️ Differs from spec (what the app does instead + PR/discussion) · 🔒 Blocked (error/dependency) · 🎧 Can't test (what a person must check).
Code review alone is never 🟢. For 🐞 and 💥, search open issues in musescore/MuseScore. Don't create any.

## Your output: `tools/acceptancetest/results/<EPIC-KEY>.md`
Write exactly this shape (the lead agent stitches the files into the final report):

```
## <Epic name> (<EPIC-KEY>)
Counts: 🟢 n · 🟡 n · 🟠 n · 🔴 n · ⚪ n

| AC (plain words) | Verdict | Confidence | Why not met (cause + one line) | Bug |
|---|---|---|---|---|
| [MSS-487](https://mu--se.atlassian.net/browse/MSS-487) TUP-01 Tuplet commands use the selected duration | MET | 🟢 | – | – |

<details><summary>MSS-487 TUP-01 – checks</summary>

| # | Check (Then/And/Example) | Priority | Result | Cause | Evidence |
|---|---|---|---|---|---|
| 1 | … | Must | met / not met / not tested | 🐞… | AT_Tuplets.js step "…" · logs/… · file:line |

Confidence reason: <one line naming what's missing>
</details>

### Exceptions and spec gaps
- 💥/🧪/↔️ <AC id>: <one line> — <log path or PR link>

### Tests worth keeping
- <file> covers <AC ids> — <one line on why it's new coverage>
```
