/*
 * MSS-4 Extensions framework, part 5: the Extensions menu (macOS native menu bar).
 * EXTF-01, 03, 04, 05, 07, 09, 15
 * The native menu bar is not in the navigation tree, and the app can't read it itself, so this test only
 * brings the app into each state and writes <temp>/at_ext/phase_<X>; data/extensions/menu_watch.sh, started
 * from the tester's terminal, records the menu (menu-<X>.txt) for each phase, and the tester reads those.
 * Run with data/extensions/run_keep_userdata.sh after prepare_part5.sh.
 */

var Ext = require("steps/Extensions_Helpers.js")
var Page = require("steps/Extensions_Page.js")
var Navigation = require("steps/Navigation.js")
var NewScore = require("steps/NewScore.js")
var Project = require("steps/Project.js")
var Home = require("steps/Home.js")
var engraving = require("MuseApi.Engraving")

function phase(name)
{
    Ext.sh("touch \"" + Ext.markDir() + "/phase_" + name + "\"")
    // the watcher records the menu, then removes the file
    if (!Ext.waitFor(function() { return Ext.sh("test -e \"" + Ext.markDir() + "/phase_" + name + "\"") !== 0 }, 20000)) {
        api.testflow.fatal("menu_watch.sh did not record phase " + name)
    }
}

var testCase = {
    name: "AT_Extensions_part5",
    description: "MSS-4 extensions: the Extensions menu in each state",
    steps: [
        {name: "Phase A: AT Macro, AT Multi and AT Legacy on, no score", func: function() {
            Ext.init("AT_Extensions_part5")
            Ext.openPluginsPage()
            var f = Page.found("AT ")
            api.log.info("AT_RESULT part5 A: on " + f.on + " off " + f.off)
            Page.search("")
            phase("A")
        }},
        {name: "Phase B: AT Macro turned off", func: function() {
            Page.setEnabled("AT Macro", false)
            phase("B")
        }},
        {name: "Phase C: AT Macro on again, a score open", func: function() {
            Page.setEnabled("AT Macro", true)
            Page.search("")
            Home.goToHome()
            Navigation.triggerControl("HomeMenuSection", "HomeMenuPanel", "Scores")
            api.testflow.sleep(500)
            NewScore.openNewScoreDialog()
            NewScore.chooseInstrument("Woodwinds", "Flute")
            api.testflow.sleep(1000)
            NewScore.done()
            if (!Ext.waitFor(function() { return Project.isOpened() && engraving.curScore }, 10000)) api.testflow.fatal("could not create a score")
            api.testflow.sleep(1000)
            phase("C")
        }},
        {name: "Phase D: AT Macro removed", func: function() {
            Ext.openPluginsPage()
            Page.openInfo("AT Macro")
            Navigation.triggerControl("PopupPanel", "InfoPanel", "RemoveButton")
            api.testflow.sleep(1000)
            Page.closeInfo()
            phase("D")
        }},
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
