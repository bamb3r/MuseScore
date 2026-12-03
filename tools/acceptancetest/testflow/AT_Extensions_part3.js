/*
 * MSS-4 Extensions framework, part 3: the Home page for extensions and the shortcut of an extension command.
 * EXTF-02, 10, 17. The checks are collected and reported together at the end (several are expected to fail).
 */

var Ext = require("steps/Extensions_Helpers.js")
var Page = require("steps/Extensions_Page.js")
var Navigation = require("steps/Navigation.js")

var failures = []

function check(ok, what)
{
    api.log.info("AT_RESULT " + (ok ? "PASS " : "FAIL ") + what)
    if (!ok) failures.push(what)
}

function dumpAll(tag)
{
    var secs = api.navigation.sections()
    for (var s = 0; s < secs.length; ++s) {
        var panels = api.navigation.panels(secs[s].name)
        for (var p = 0; p < panels.length; ++p) {
            api.log.info("AT_DUMP " + tag + " " + secs[s].name + " / " + panels[p].name + ": " + Ext.controlNames(secs[s].name, panels[p].name).join(" | "))
        }
    }
}

var testCase = {
    name: "AT_Extensions_part3",
    description: "MSS-4 extensions: the Home page and shortcuts",
    steps: [
        {name: "Setup: install AT Macro (no thumbnail) and AT Multi (with a thumbnail), turn AT Multi on", func: function() {
            Ext.init("AT_Extensions_part3")
            Ext.install("at_macro_v10", "at_macro")
            Ext.install("at_multi")
            Ext.reload()
            Page.setEnabled("AT Multi", true)
        }},
        {name: "EXTF-02 The Plugins page becomes the Extensions page – the Home tab entry is called Extensions", func: function() {
            var names = Ext.controlNames("HomeMenuSection", "HomeMenuPanel")
            check(names.indexOf("Extensions") !== -1, "EXTF-02 Home tab entry 'Extensions' (found: " + names.join(", ") + ")")
        }},
        {name: "EXTF-02 – I can search the list", func: function() {
            Ext.openPluginsPage()
            Page.search("")
            var all = Page.count(Page.ENABLED) + Page.count(Page.DISABLED)
            Page.search("AT M")
            var some = Page.count(Page.ENABLED) + Page.count(Page.DISABLED)
            Page.search("zzzz-no-such")
            var none = Page.count(Page.ENABLED) + Page.count(Page.DISABLED)
            check(all > 2 && some === 2 && none === 0, "EXTF-02 search: all " + all + ", 'AT M' -> [" + some + ", nonsense -> " + none)
            Page.search("")
        }},
        {name: "EXTF-02/EXTF-10 – the page has a 'Get more extensions' button", func: function() {
            var top = Ext.controlNames("Extensions", "PluginsTopPanel")
            var secs = api.navigation.panels("Extensions")
            var all = []
            for (var i = 0; i < secs.length; ++i) all = all.concat(Ext.controlNames("Extensions", secs[i].name))
            var found = all.filter(function(n) { return /more|online|get/i.test(n) })
            check(found.length > 0, "EXTF-02/10 'Get more extensions' button (controls on the page: " + all.join(", ") + ")")
        }},
        {name: "EXTF-17 Shortcuts – Edit shortcut opens Preferences > Shortcuts with the extension command", func: function() {
            Page.openInfo("AT Multi")
            api.testflow.async(function() {
                Navigation.triggerControl("PopupPanel", "InfoPanel", "EditShortcutButton")
            })
            api.testflow.sleep(2500)
            dumpAll("prefs")
            var active = api.navigation.activeSection() + "/" + api.navigation.activePanel() + "/" + api.navigation.activeControl()
            var rowsAtOpen = api.navigation.controls("DialogView", "ValueListPanel").length
            function searchShortcuts(text) {
                api.navigation.goToControl("DialogView", "ShortcutsTopPanel", "ShortcutSearchField", 3000)
                api.navigation.trigger()
                api.keyboard.repeatKey("Backspace", 40)
                api.keyboard.text(text)
                api.testflow.sleep(1000)
                return api.navigation.controls("DialogView", "ValueListPanel").length
            }
            var atMulti = searchShortcuts("AT Multi")
            var copy = searchShortcuts("Copy")
            var all = searchShortcuts("")
            api.log.info("AT_RESULT EXTF-17 shortcuts page: active " + active + ", rows at open " + rowsAtOpen + ", search 'AT Multi' " + atMulti + ", 'Copy' " + copy + ", all " + all)
            check(rowsAtOpen > 0, "EXTF-17 Edit shortcut opens the shortcuts list with the extension command shown (rows at open: " + rowsAtOpen + ")")
            check(atMulti > 0, "EXTF-17 the extension commands can be found in Preferences > Shortcuts (search 'AT Multi': " + atMulti + " rows; 'Copy': " + copy + ")")
            api.navigation.triggerControl("DialogView", "ButtonBox", "Cancel", 2000)
        }},
        {name: "Report", func: function() {
            if (failures.length) api.testflow.fatal("failed checks: " + failures.join(" || "))
        }},
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
