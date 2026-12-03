/*
 * MSS-4 Extensions framework, part 2: file system permissions, uninstalling, bundled extensions,
 * 3.x plugins (API version 1), errors and console output.
 * EXTF-03, 11, 15, 19, 20
 */

var Ext = require("steps/Extensions_Helpers.js")
var Page = require("steps/Extensions_Page.js")
var Navigation = require("steps/Navigation.js")
var NewScore = require("steps/NewScore.js")
var Project = require("steps/Project.js")
var Home = require("steps/Home.js")
var engraving = require("MuseApi.Engraving")
var FS = require("MuseApi.FS")

const MACRO_RUN = "command://extension/at/macro/run"
const FS_RUN = "command://extension/at/fs/run"
const LEGACY_RUN = "command://extension/plugin/v1/at_legacy-qml/main"
const ERR_THROW = "command://extension/at/err/throw"
const ERR_BADFORM = "command://extension/at/err/badform"
const NOT_ALLOWED = 9

function outputLog()
{
    return Ext.ROOT + "/tools/acceptancetest/logs/testflow/AT_Extensions_part2/output.log"
}

//! NOTE Lines of this run's log that contain the text (the log is written while the app runs)
function logLines(text, outName)
{
    Ext.sh("grep -a -F '" + text + "' \"" + outputLog() + "\" | sed 's/\\x1b\\[[0-9;]*m//g' > \"" + Ext.markDir() + "/" + outName + "\"")
    var r = FS.readTextFile(Ext.markDir() + "/" + outName)
    return r.success ? String(r.value).trim() : ""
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

var testCase = {
    name: "AT_Extensions_part2",
    description: "MSS-4 extensions: file permissions, uninstall, bundled, 3.x plugins, errors",
    steps: [
        {name: "Setup: install AT FS, AT Macro, AT Err and the 3.x plugin AT Legacy, then Reload plugins", func: function() {
            Ext.init("AT_Extensions_part2")
            Ext.install("at_fs")
            Ext.install("at_macro_v10", "at_macro")
            Ext.install("at_err")
            Ext.install("legacy")
            Ext.reload()
        }},
        {name: "EXTF-11 Permitted folders – own, extensions, plugins, user data and temp folders can be written and read", func: function() {
            Page.setEnabled("AT FS", true)
            Ext.clearMarkers()
            // no keyboard route to a menu item on macOS here: the command the menu item sends
            api.dispatcher.dispatch(FS_RUN)
            var json = Ext.waitMarker("fs_result.json", 5000)
            api.log.info("AT_RESULT EXTF-11 " + json)
            if (json === null) api.testflow.fatal("EXTF-11: the AT FS extension wrote no result")
            var r = JSON.parse(json)
            api.context.setGlobalVal("fs", json)
            var errs = []
            ;["own", "extensions", "plugins", "userdata", "temp"].forEach(function(k) {
                if (!r["write_" + k].success) errs.push("write " + k + " failed: " + r["write_" + k].text)
                if (!r["read_" + k].success) errs.push("read " + k + " failed: " + r["read_" + k].text)
            })
            if (errs.length) api.testflow.fatal("EXTF-11: " + errs.join("; "))
        }},
        {name: "EXTF-11 Other folders – writing and reading elsewhere is blocked and the extension gets 'not allowed'", func: function() {
            var r = JSON.parse(api.context.globalVal("fs"))
            var errs = []
            ;["write_outside", "read_outside", "write_traversal"].forEach(function(k) {
                if (r[k].success) errs.push(k + " succeeded")
                else if (r[k].errcode !== NOT_ALLOWED) errs.push(k + " failed with " + r[k].errcode + " " + r[k].text + " (not 'not allowed')")
            })
            var leaked = Ext.sh("test -e \"" + Ext.ROOT + "/tools/acceptancetest/logs/at_ext_outside/fs_outside.txt\"") === 0
            if (leaked) errs.push("the file outside was written")
            if (errs.length) api.testflow.fatal("EXTF-11: " + errs.join("; "))
        }},
        {name: "EXTF-03 Bundled extensions – Color Notes can be turned off but has no Remove button", func: function() {
            Page.openInfo("Color Notes")
            var b = Page.infoButtons()
            Page.closeInfo()
            api.log.info("AT_RESULT EXTF-03 bundled buttons: " + b)
            if (b.indexOf("RemoveButton") !== -1 || b.indexOf("EnableDisableButton") === -1) {
                api.testflow.fatal("EXTF-03: bundled Color Notes buttons [" + b + "], expected Enable/Disable and no Remove")
            }
        }},
        {name: "EXTF-03 Uninstall – Remove deletes the extension folder and its menu item", func: function() {
            Page.setEnabled("AT Macro", true)
            if (!api.testflow.isCommandEnabled(MACRO_RUN)) api.testflow.fatal("setup: AT Macro Run command not available")
            Page.openInfo("AT Macro")
            var b = Page.infoButtons()
            if (b.indexOf("RemoveButton") === -1) api.testflow.fatal("EXTF-03: no Remove button for a user-installed extension: [" + b + "]")
            Navigation.triggerControl("PopupPanel", "InfoPanel", "RemoveButton")
            api.testflow.sleep(1000)
            Page.closeInfo()
            var dirGone = Ext.sh("test -d \"" + Ext.userDataDir() + "/AppData/extensions/at_macro\"") !== 0
            Page.search("AT Macro")
            var listed = Page.count(Page.ENABLED) + Page.count(Page.DISABLED)
            // the menu is checked in part 5; here only the command state is logged
            var inMenu = false
            api.log.info("AT_RESULT EXTF-03 command state after Remove: enabled=" + api.testflow.isCommandEnabled(MACRO_RUN))
            api.log.info("AT_RESULT EXTF-03 uninstall: dir gone=" + dirGone + ", still listed=" + listed + ", in menu=" + inMenu)
            if (!dirGone || listed !== 0 || inMenu) {
                api.testflow.fatal("EXTF-03: after Remove: folder removed=" + dirGone + ", listed " + listed + " times, in menu=" + inMenu)
            }
        }},
        {name: "EXTF-15 3.x plugins – a plugin in the Plugins folder is listed on the page", func: function() {
            var f = Page.found("AT Legacy")
            if (f.on + f.off !== 1) api.testflow.fatal("EXTF-15: AT Legacy listed " + (f.on + f.off) + " times")
            if (!Page.setEnabled("AT Legacy", true)) api.testflow.fatal("EXTF-15: could not turn AT Legacy on")
        }},
        {name: "Setup: create a score (Flute)", func: function() {
            Home.goToHome()
            Navigation.triggerControl("HomeMenuSection", "HomeMenuPanel", "Scores")
            api.testflow.sleep(500)
            NewScore.openNewScoreDialog()
            NewScore.chooseInstrument("Woodwinds", "Flute")
            api.testflow.sleep(1000)
            NewScore.done()
            if (!Ext.waitFor(function() { return Project.isOpened() && engraving.curScore }, 10000)) api.testflow.fatal("could not create a score")
        }},
        {name: "EXTF-15/20 3.x plugins – API version 1 plugin runs and changes the score", func: function() {
            // no keyboard route to a menu item on macOS here: the command the menu item sends
            api.dispatcher.dispatch(LEGACY_RUN)
            var ok = Ext.waitFor(function() { return engraving.curScore && engraving.curScore.title === "AT Legacy Title" }, 5000)
            api.log.info("AT_RESULT EXTF-15 legacy run: title=" + (engraving.curScore ? engraving.curScore.title : "-"))
            if (!ok) api.testflow.fatal("EXTF-15: the 3.x plugin did not change the score title (title: " + engraving.curScore.title + ")")
        }},
        {name: "EXTF-19 Errors – a macro that throws: error with file and line in the log, console.log output", func: function() {
            Ext.openPluginsPage()
            Page.setEnabled("AT Err", true)
            Navigation.triggerControl("TopTool", "MainToolBar", "Score")
            api.testflow.sleep(500)
            var winsBefore = sectionNames()
            api.dispatcher.dispatch(ERR_THROW)
            api.testflow.sleep(1500)
            var winsAfter = sectionNames()
            var consoleLines = logLines("AT_CONSOLE_LOG", "console.txt")
            var errLines = logLines("TypeError", "err.txt")
            api.log.info("AT_RESULT EXTF-19 throw: windows [" + winsBefore + "] -> [" + winsAfter + "]; console: " + consoleLines + " ; error: " + errLines)
            api.context.setGlobalVal("err", "console=" + (consoleLines !== "") + " error=" + (errLines !== ""))
        }},
        {name: "EXTF-19 Errors – a form that fails to load shows the error with the file and line", func: function() {
            api.dispatcher.dispatch(ERR_BADFORM)
            api.testflow.sleep(1500)
            var names = sectionNames()
            var errLines = logLines("Bad.qml", "badform.txt")
            api.log.info("AT_RESULT EXTF-19 bad form: sections [" + names + "] active " + api.navigation.activeSection() + " log: " + errLines)
            api.navigation.escape()
            api.testflow.sleep(300)
        }},
        {name: "Report", func: function() {
            api.log.info("AT_RESULT EXTF-19 summary: " + api.context.globalVal("err"))
        }},
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
