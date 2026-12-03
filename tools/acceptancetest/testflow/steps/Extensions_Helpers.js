/*
 * Helpers for the Extensions framework acceptance tests (MSS-4, EXTF-xx).
 * The fixtures are in tools/acceptancetest/testflow/data/extensions, install_fixture.sh copies them
 * into the run's user data folder (run_at.sh gives each test file its own clean one).
 */

var Navigation = require("steps/Navigation.js")
var Home = require("steps/Home.js")
var FS = require("MuseApi.FS")

//! NOTE This run's checkout; the test and its fixtures live under it
const ROOT = "/Users/bamber/src/MuseScore-main"
const DATA = ROOT + "/tools/acceptancetest/testflow/data/extensions"

var testName = ""
var markDir = ""

function sh(cmd)
{
    return api.process.execute("/bin/sh", ["-c", cmd])
}

function userDataDir()
{
    return ROOT + "/tools/acceptancetest/logs/testflow/" + testName + "/userdata"
}

function waitFor(cond, timeoutMsec)
{
    for (var t = 0; t < timeoutMsec; t += 100) {
        if (cond()) {
            return true
        }
        api.testflow.sleep(100)
    }
    return cond()
}

function init(name)
{
    testName = name
    //! NOTE Typing into a text field needs the app window to be the active one
    api.testflow.showMainWindowOnFront()
    api.testflow.sleep(500)
    // the fixtures write their markers to <temp>/at_ext, the temp folder is one an extension may use
    sh("mkdir -p \"${TMPDIR:-/tmp}/at_ext\" && rm -f \"${TMPDIR:-/tmp}/at_ext/\"* && mkdir -p \"" + userDataDir() + "/UserData\" && "
       + "echo \"${TMPDIR:-/tmp}\" | sed 's|/$||' > \"" + userDataDir() + "/UserData/at_tmpdir.txt\"")
    var r = FS.readTextFile(userDataDir() + "/UserData/at_tmpdir.txt")
    markDir = String(r.value).trim() + "/at_ext"
    api.log.info("AT extensions: userdata " + userDataDir() + ", markers " + markDir)
}

function install(fixture, dest)
{
    var code = sh("\"" + DATA + "/install_fixture.sh\" " + fixture + " \"" + userDataDir() + "\" " + (dest || fixture))
    if (code !== 0) {
        api.testflow.fatal("install fixture " + fixture + ": exit " + code)
    }
}

function extensionDirs()
{
    var r = FS.scanFiles(userDataDir() + "/AppData/extensions", ["manifest.json"], "FilesInCurrentDirAndSubdirs")
    return r.value ? r.value : []
}

function marker(name)
{
    var r = FS.readTextFile(markDir + "/" + name)
    return r.success ? String(r.value) : null
}

function clearMarkers()
{
    sh("rm -f \"" + markDir + "/\"*")
}

function waitMarker(name, timeoutMsec)
{
    waitFor(function() { return marker(name) !== null }, timeoutMsec || 3000)
    return marker(name)
}

function openPluginsPage()
{
    Home.goToHome()
    api.testflow.sleep(300)
    Navigation.triggerControl("HomeMenuSection", "HomeMenuPanel", "Plugins")
    api.testflow.sleep(500)
}

function reload()
{
    openPluginsPage()
    Navigation.triggerControl("Extensions", "PluginsTopPanel", "PluginsReloadButton")
    api.testflow.sleep(1000)
}

function controlNames(section, panel)
{
    var c = api.navigation.controls(section, panel)
    var list = []
    for (var i = 0; i < c.length; ++i) {
        list.push(c[i].name)
    }
    return list
}

module.exports = {
    ROOT: ROOT,
    DATA: DATA,
    init: init,
    sh: sh,
    userDataDir: userDataDir,
    markDir: function() { return markDir },
    waitFor: waitFor,
    install: install,
    extensionDirs: extensionDirs,
    marker: marker,
    clearMarkers: clearMarkers,
    waitMarker: waitMarker,
    openPluginsPage: openPluginsPage,
    reload: reload,
    controlNames: controlNames,
}
