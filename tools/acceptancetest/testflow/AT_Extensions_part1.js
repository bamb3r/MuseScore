/*
 * MSS-4 Extensions framework, part 1: an installed extension on the Plugins/Extensions page, turning it on and off,
 * its menu items, toolbar buttons, availability without a score, several parts, forms and macros.
 * EXTF-01, 04, 05, 06, 07, 08, 09, 12
 */

var Ext = require("steps/Extensions_Helpers.js")
var Page = require("steps/Extensions_Page.js")
var Navigation = require("steps/Navigation.js")
var NewScore = require("steps/NewScore.js")
var Project = require("steps/Project.js")
var Home = require("steps/Home.js")
var engraving = require("MuseApi.Engraving")

const MACRO_RUN = "command://extension/at/macro/run"
const MULTI_CONFIGURE = "command://extension/at/multi/configure"
const MULTI_ADD = "command://extension/at/multi/add"
const MULTI_HIDDEN = "command://extension/at/multi/hidden"

function waitForProject(timeoutMsec)
{
    return Ext.waitFor(function() { return Project.isOpened() && engraving.curScore }, timeoutMsec)
}

function goToScore()
{
    Navigation.triggerControl("TopTool", "MainToolBar", "Score")
    api.testflow.sleep(800)
}

//! NOTE The Extensions toolbar buttons that can be used (a hidden toolbar's buttons are not enabled)
function toolbarButtons()
{
    var c = api.navigation.controls("TopTool", "ExtensionsToolBar")
    var names = []
    for (var i = 0; i < c.length; ++i) {
        if (c[i].enabled) {
            names.push(c[i].name)
        }
    }
    return names
}

function waitToolbar(expectButton)
{
    Ext.waitFor(function() { return (toolbarButtons().indexOf(expectButton) !== -1) }, 8000)
    return toolbarButtons()
}

function sectionNames()
{
    var secs = api.navigation.sections()
    var names = []
    for (var i = 0; i < secs.length; ++i) {
        names.push(secs[i].name)
    }
    return names
}

function lines(s)
{
    return s.split(/, |\n/)
}

var testCase = {
    name: "AT_Extensions_part1",
    description: "MSS-4 extensions: page, on/off, menu, toolbar, context, parts, forms and macros",
    steps: [
        {name: "Setup: install the AT Macro 1.0 and AT Multi fixtures (copied to the extensions folder, then Reload plugins)", func: function() {
            Ext.init("AT_Extensions_part1")
            Ext.install("at_macro_v10", "at_macro")
            Ext.install("at_multi")
            //! NOTE Installing by drag and drop can't be automated; the page's Reload plugins button picks up the copied folders
            Ext.reload()
        }},
        {name: "EXTF-01 Install an extension from a single file – it appears on the page, turned off", func: function() {
            var f = Page.found("AT Macro")
            var none = Page.found("AT Nothing-such")
            api.log.info("AT_RESULT EXTF-01 page: AT Macro off " + f.off + " on " + f.on + "; control search " + JSON.stringify(none))
            if (f.off !== 1 || f.on !== 0 || none.off + none.on !== 0) {
                api.testflow.fatal("EXTF-01: expected AT Macro once in the Disabled list, found off " + f.off + " on " + f.on)
            }
        }},
        {name: "EXTF-12 Extension information is read from its manifest – listed without running it", func: function() {
            if (Ext.marker("macro_run.txt") !== null) {
                api.testflow.fatal("EXTF-12: the extension ran when it was listed")
            }
            var f = Page.found("AT Multi")
            if (f.off !== 1) {
                api.testflow.fatal("EXTF-12: expected one extension titled 'AT Multi' (title from the manifest), found off " + f.off + " on " + f.on)
            }
        }},
        {name: "EXTF-01 Install – turning it on (Enable button) moves it to the Enabled list", func: function() {
            api.log.info("AT_RESULT EXTF-04 command state of an extension that is off (macro, context Any): enabled=" + api.testflow.isCommandEnabled(MACRO_RUN))
            if (!Page.setEnabled("AT Macro", true)) {
                api.testflow.fatal("EXTF-01: AT Macro is not in the Enabled list after pressing Enable")
            }
        }},
        {name: "EXTF-04 Turn on/off – the Enable button changes to Disable after pressing it (#35521)", func: function() {
            // turn off again with the panel left open, then press the same button again
            Page.setEnabled("AT Macro", false)
            Page.openInfo("AT Macro")
            Navigation.triggerControl("PopupPanel", "InfoPanel", "EnableDisableButton")
            api.testflow.sleep(500)
            var afterFirst = Ext.waitFor(function() { return Page.count(Page.ENABLED) === 1 }, 2000)
            // the button now should say Disable: pressing it again turns the extension off
            Navigation.triggerControl("PopupPanel", "InfoPanel", "EnableDisableButton")
            api.testflow.sleep(500)
            Page.closeInfo()
            var onAfterSecond = Page.isEnabled("AT Macro")
            api.log.info("AT_RESULT EXTF-04 #35521: on after 1st press=" + afterFirst + ", on after 2nd press=" + onAfterSecond)
            api.context.setGlobalVal("bug35521", onAfterSecond ? "reproduced" : "not reproduced")
            // leave it on for the next steps
            Page.setEnabled("AT Macro", true)
        }},
        {name: "EXTF-09 Only available when they can work – without a score: Any-context command enabled, score-only command not", func: function() {
            Page.setEnabled("AT Multi", true)
            var macro = api.testflow.isCommandEnabled(MACRO_RUN)
            var add = api.testflow.isCommandEnabled(MULTI_ADD)
            api.log.info("AT_RESULT EXTF-09 no score: macro(Any)=" + macro + ", multi add(ProjectOpened)=" + add)
            if (!macro || add) {
                api.testflow.fatal("EXTF-09 no score: expected macro (Any) enabled and multi add (needs a score) disabled, found " + macro + ", " + add)
            }
        }},
        {name: "EXTF-07 Several parts – shown once on the page, turned on/off as one", func: function() {
            Page.search("AT Multi")
            var n = Page.count(Page.ENABLED) + Page.count(Page.DISABLED)
            if (n !== 1) api.testflow.fatal("EXTF-07: AT Multi appears " + n + " times on the page")
            if (Page.setEnabled("AT Multi", false)) api.testflow.fatal("EXTF-07: AT Multi could not be turned off")
            if (!Page.setEnabled("AT Multi", true)) api.testflow.fatal("EXTF-07: AT Multi could not be turned on")
            Page.search("")
        }},
        {name: "Setup: create a score (Flute)", func: function() {
            Home.goToHome()
            Navigation.triggerControl("HomeMenuSection", "HomeMenuPanel", "Scores")
            api.testflow.sleep(500)
            NewScore.openNewScoreDialog()
            NewScore.chooseInstrument("Woodwinds", "Flute")
            api.testflow.sleep(1000)
            NewScore.done()
            if (!waitForProject(10000)) api.testflow.fatal("could not create a score")
        }},
        {name: "EXTF-09 – with a score open the score-only command is enabled", func: function() {
            var add = Ext.waitFor(function() { return api.testflow.isCommandEnabled(MULTI_ADD) }, 3000)
            if (!add || !api.testflow.isCommandEnabled(MACRO_RUN)) api.testflow.fatal("EXTF-09 with score: multi add=" + add + ", macro=" + api.testflow.isCommandEnabled(MACRO_RUN))
        }},
        {name: "EXTF-06 Toolbar – the extension's button is on the Extensions toolbar, shown automatically", func: function() {
            goToScore()
            var b = waitToolbar(MACRO_RUN)
            api.log.info("AT_RESULT EXTF-06 toolbar buttons: " + b)
            if (b.indexOf(MACRO_RUN) === -1) api.testflow.fatal("EXTF-06: no usable " + MACRO_RUN + " on the Extensions toolbar, found [" + b + "]")
            if (b.indexOf(MULTI_ADD) !== -1) api.testflow.fatal("EXTF-06: AT Multi Add is on the toolbar but is not declared for it")
        }},
        {name: "EXTF-06 Toolbar – clicking the button runs the command; EXTF-08 a macro runs without a window", func: function() {
            Ext.clearMarkers()
            var before = api.navigation.sections().length
            Navigation.triggerControl("TopTool", "ExtensionsToolBar", MACRO_RUN)
            var m = Ext.waitMarker("macro_run.txt", 5000)
            if (m !== "1.0") api.testflow.fatal("EXTF-06: the toolbar button did not run AT Macro (marker: " + m + ")")
            api.testflow.sleep(500)
            var after = api.navigation.sections().length
            api.log.info("AT_RESULT EXTF-08 macro: sections before " + before + ", after " + after + ", active " + api.navigation.activeSection())
            if (after > before) api.testflow.fatal("EXTF-08: running a macro opened something (navigation sections " + before + " -> " + after + ")")
        }},
        {name: "EXTF-08 Forms open a dialog – AT Multi Configure opens a window", func: function() {
            var before = sectionNames()
            // no keyboard route to a menu item on macOS here: the command the menu item sends
            api.dispatcher.dispatch(MULTI_CONFIGURE)
            Ext.waitFor(function() { return sectionNames().length > before.length }, 3000)
            var after = sectionNames()
            var added = after.filter(function(n) { return before.indexOf(n) === -1 })
            api.log.info("AT_RESULT EXTF-08 form: new navigation sections [" + added + "], active " + api.navigation.activeSection())
            if (added.length === 0) api.testflow.fatal("EXTF-08: no dialog opened for the form (sections " + before + " -> " + after + ")")
            api.navigation.escape()
            Ext.waitFor(function() { return sectionNames().length <= before.length }, 3000)
        }},
        {name: "EXTF-04 Turn off – its menu item and toolbar button are no longer available, the toolbar hides", func: function() {
            Home.goToHome()
            Ext.reload()
            Page.setEnabled("AT Macro", false)
            goToScore()
            api.testflow.sleep(1000)
            var b = toolbarButtons()
            api.log.info("AT_RESULT EXTF-04 off: toolbar [" + b + "]")
            if (b.indexOf(MACRO_RUN) !== -1) api.testflow.fatal("EXTF-04/06: the toolbar button is still usable after turning AT Macro off: [" + b + "]")
        }},
        {name: "EXTF-04 Turn back on – menu item and toolbar button return", func: function() {
            Home.goToHome()
            Ext.openPluginsPage()
            var on = Page.setEnabled("AT Macro", true)
            goToScore()
            var b = waitToolbar(MACRO_RUN)
            api.log.info("AT_RESULT EXTF-04 back on: listed as on=" + on + ", toolbar controls " + JSON.stringify(api.navigation.controls("TopTool", "ExtensionsToolBar"))
                         + ", command enabled " + api.testflow.isCommandEnabled(MACRO_RUN))
            if (!on) api.testflow.fatal("EXTF-04: AT Macro not in the Enabled list after pressing Enable")
            var again = b
            if (b.indexOf(MACRO_RUN) === -1) {
                // a second chance: switch pages, then wait longer
                Home.goToHome()
                goToScore()
                again = waitToolbar(MACRO_RUN)
            }
            api.log.info("AT_RESULT EXTF-04 toolbar after turning back on: at once [" + b + "], after Home/Score again [" + again + "]")
            api.context.setGlobalVal("toolbarBack", b.indexOf(MACRO_RUN) !== -1 ? "yes" : (again.indexOf(MACRO_RUN) !== -1 ? "only after switching pages" : "no"))
            Ext.clearMarkers()
            // the toolbar button may be hidden (checked in Report): the command the button sends
            api.dispatcher.dispatch(MACRO_RUN)
            if (Ext.waitMarker("macro_run.txt", 5000) !== "1.0") api.testflow.fatal("EXTF-04: the command does not run after turning it back on")
        }},
        {name: "Report", func: function() {
            api.log.info("AT_RESULT #35521: " + api.context.globalVal("bug35521") + "; toolbar back: " + api.context.globalVal("toolbarBack"))
            var errs = []
            if (api.context.globalVal("bug35521") === "reproduced") errs.push("EXTF-04 #35521: the Enable button does not change to Disable (2nd press does not turn the extension off)")
            if (api.context.globalVal("toolbarBack") !== "yes") errs.push("EXTF-04/06: after turning AT Macro off and on again (on the Home page), the Extensions toolbar stays hidden: " + api.context.globalVal("toolbarBack"))
            if (errs.length) api.testflow.fatal(errs.join(" || "))
        }},
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
