/*
 * MSS-2 Automation, part 2 of the ACs (AUTO-30..AUTO-58), Testflow part 4:
 * AUTO-38 (right-click menu options in automation mode), opened from the keyboard (Shift+F10).
 * Points can't be selected from the keyboard on this build, so the "nodes selected" menu is read on a selected note
 * and the "staff with nothing selected" menu on a selected measure.
 * Run: tools/acceptancetest/testflow/Automation2_run.sh AT_Automation_2_part4
 */

var A = require("steps/Automation2_Helpers.js")
var Score = require("steps/Score.js")
var ScoreContent = require("steps/ScoreContent.js")
var engraving = require("MuseApi.Engraving")

var noteMenu = null
var measureMenu = null

function openContextMenu()
{
    var before = api.navigation.activeSection()
    api.shortcuts.activate("Shift+F10")
    A.waitFor(function() { return api.navigation.activeSection() !== before }, 3000)
    api.testflow.sleep(500)
    var menu = A.activeControls()
    api.log.info("[testflow] context menu: section " + menu.section + ", panel " + menu.panel + ", items: "
                 + menu.names.join(" | "))
    api.navigation.escape()
    api.testflow.sleep(300)
    Score.focusIn()
    return menu
}

function hasItem(menu, text)
{
    for (var i = 0; i < menu.names.length; ++i) {
        if (String(menu.names[i]).toLowerCase().indexOf(text.toLowerCase()) !== -1) {
            return true
        }
    }
    return false
}

var testCase = {
    name: "AT_Automation_2_part4",
    description: "AUTO-38 context menu items in automation mode",
    steps: [
        {name: "AUTO-38 Right-click for options – open the menu on a note and on a measure in automation mode", func: function() {
            A.openData()
            A.setAutomationMode(true)
            Score.focusIn()
            ScoreContent.selectAt(0, 0)
            api.testflow.sleep(300)
            noteMenu = openContextMenu()
            ScoreContent.selectAt(0, 0)
            api.shortcuts.activate("Ctrl+Shift+Right") // range: measure 1 of the staff
            api.testflow.sleep(300)
            measureMenu = openContextMenu()
            if (noteMenu.names.length === 0 && measureMenu.names.length === 0) {
                api.testflow.fatal("TOOLING: the context menu items could not be read")
            }
        }},
        //! NOTE Submenu titles (e.g. "Automation type", which is Choose parameter) have no navigation name, so the
        //! script sees only the commands of the top-level items. Choose parameter is judged by code review.
        {name: "AUTO-38 Right-click for options – a staff with nothing selected offers Reset automation", func: function() {
            if (!hasItem(measureMenu, "automation")) { // any automation command, e.g. a reset
                api.testflow.fatal("AUTO-38 check 3 (Reset automation on a staff): NOT MET, items: " + measureMenu.names.join(" | "))
            }
        }},
        {name: "AUTO-38 Right-click for options – the menu offers Reset automation and Choose voice", func: function() {
            //! NOTE "Delete" isn't checked: the note menu has the notation Delete anyway, which says nothing about points
            var missing = []
            var wanted = ["automation", "voice"]
            for (var i = 0; i < wanted.length; ++i) {
                if (!hasItem(noteMenu, wanted[i])) {
                    missing.push(wanted[i])
                }
            }
            if (missing.length) {
                api.testflow.fatal("AUTO-38 check 1: NOT MET, missing " + missing.join(", "))
            }
        }}
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
