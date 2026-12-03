/*
 * MSS-4 Extensions framework, part 4: plugins from an earlier version are still there on the first start.
 * EXTF-16. Run with data/extensions/run_keep_userdata.sh after preparing the user data folder like a 4.x one:
 *   UserData/Plugins/at_legacy.qml and AppData/plugins/plugins.json with {"codeKey": "at_legacy", "enabled": true}
 */

var Ext = require("steps/Extensions_Helpers.js")
var Page = require("steps/Extensions_Page.js")

var testCase = {
    name: "AT_Extensions_part4",
    description: "MSS-4 extensions: plugins kept from an earlier version",
    steps: [
        {name: "EXTF-16 Existing plugin files are moved to the new system – the 4.x plugin is listed and still on, without reinstalling", func: function() {
            Ext.init("AT_Extensions_part4")
            Ext.openPluginsPage()
            var f = Page.found("AT Legacy")
            var cmd = api.testflow.isCommandEnabled("command://extension/plugin/v1/at_legacy-qml/main")
            api.log.info("AT_RESULT EXTF-16 on " + f.on + " off " + f.off + ", command known " + cmd)
            if (f.on !== 1) api.testflow.fatal("EXTF-16: AT Legacy not in the Enabled list: on " + f.on + " off " + f.off)
        }},
    ]
};

function main()
{
    api.testflow.setInterval(300)
    api.testflow.runTestCase(testCase)
}
