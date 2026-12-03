/*
 * MSS-4 Extensions framework, part 7: the page stays quick with many extensions installed.
 * EXTF-12. Installs 200 copies of AT Macro (each with its own uri), then times Reload plugins and opening the page.
 */

var Ext = require("steps/Extensions_Helpers.js")
var Page = require("steps/Extensions_Page.js")
var Navigation = require("steps/Navigation.js")
var Home = require("steps/Home.js")

const COPIES = 200

var testCase = {
    name: "AT_Extensions_part7",
    description: "MSS-4 extensions: many extensions",
    steps: [
        {name: "Setup: 200 extensions in the extensions folder", func: function() {
            Ext.init("AT_Extensions_part7")
            Ext.install("at_macro_v10", "at_macro")
            var dir = Ext.userDataDir() + "/AppData/extensions"
            var code = Ext.sh("cd \"" + dir + "\" && for i in $(seq 1 " + COPIES + "); do mkdir -p many_$i && cp at_macro/main.js many_$i/ && "
                              + "sed -e \"s|extension://at/macro|extension://at/many$i|\" -e \"s|\\\"AT Macro\\\"|\\\"AT Many $i\\\"|\" at_macro/manifest.json > many_$i/manifest.json; done")
            if (code !== 0) api.testflow.fatal("could not create the copies")
        }},
        {name: "EXTF-12 Many extensions – Reload and the page are quick, every extension is listed", func: function() {
            Ext.openPluginsPage()
            var t0 = Date.now()
            Navigation.triggerControl("Extensions", "PluginsTopPanel", "PluginsReloadButton")
            function total() { return Page.count(Page.ENABLED) + Page.count(Page.DISABLED) }
            Ext.waitFor(function() { return total() > COPIES }, 20000)
            var reloadMs = Date.now() - t0
            var f = { on: 0, off: total() }
            Home.goToHome()
            Navigation.triggerControl("HomeMenuSection", "HomeMenuPanel", "Scores")
            api.testflow.sleep(500)
            var t1 = Date.now()
            Navigation.triggerControl("HomeMenuSection", "HomeMenuPanel", "Plugins")
            Ext.waitFor(function() { return total() > COPIES }, 20000)
            var openMs = Date.now() - t1
            api.log.info("AT_RESULT EXTF-12 " + COPIES + " extensions: reload " + reloadMs + " ms, open page " + openMs + " ms, items on the page " + (f.on + f.off))
            if (f.off <= COPIES) api.testflow.fatal("EXTF-12: only " + f.off + " items listed")
            if (reloadMs > 3000 || openMs > 3000) api.testflow.fatal("EXTF-12: slow with " + COPIES + " extensions: reload " + reloadMs + " ms, open " + openMs + " ms")
        }},
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
