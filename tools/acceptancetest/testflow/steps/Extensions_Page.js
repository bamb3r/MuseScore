/*
 * The Home > Plugins (Extensions) page: search, the Enabled/Disabled lists and the info panel of an extension.
 */

var Navigation = require("steps/Navigation.js")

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

const SECTION = "Extensions"
const ENABLED = "EnabledPlugins"
const DISABLED = "DisabledPlugins"

function search(text)
{
    //! NOTE Triggering a field that is already being edited ends the editing, so start from another control
    Navigation.goToControl(SECTION, "PluginsTopPanel", "PluginsReloadButton")
    Navigation.goToControl(SECTION, "PluginsTopPanel", "PluginsSearch")
    api.navigation.trigger()
    api.keyboard.repeatKey("Backspace", 40)
    if (text) {
        api.keyboard.text(text)
    }
    api.testflow.sleep(500)
}

function count(list)
{
    return api.navigation.controls(SECTION, list).length
}

//! NOTE The items have no navigation name and no accessible name without a screen reader, so an extension
//! is identified by searching for its title: the search filters the lists by title
function found(title)
{
    search(title)
    return { on: count(ENABLED), off: count(DISABLED) }
}

//! NOTE Searches for the title, then opens the info panel of the only item found
function openInfo(title)
{
    search(title)
    var list = count(ENABLED) > 0 ? ENABLED : DISABLED
    if (count(ENABLED) + count(DISABLED) !== 1) {
        api.testflow.fatal("search '" + title + "': expected 1 extension, found enabled " + count(ENABLED) + ", disabled " + count(DISABLED))
    }
    var ok = api.navigation.goToControl(SECTION, list, [0, 0], 2000)
    api.log.info("AT openInfo " + title + ": goTo " + ok + " active " + api.navigation.activeSection() + "/" + api.navigation.activePanel() + "/" + api.navigation.activeControl())
    api.navigation.trigger()
    api.testflow.sleep(500)
    var c = api.navigation.controls("PopupPanel", "InfoPanel")
    api.log.info("AT openInfo after trigger: " + JSON.stringify(c) + " active " + api.navigation.activeSection() + "/" + api.navigation.activePanel())
    //! NOTE The panel's controls exist while it is closed too, wait until they can be used
    if (!waitFor(function() { return infoButtons().indexOf("EnableDisableButton") !== -1 }, 5000)) {
        api.testflow.fatal("the info panel of '" + title + "' did not open")
    }
    api.testflow.sleep(300)
    return list === ENABLED
}

function infoButtons()
{
    var c = api.navigation.controls("PopupPanel", "InfoPanel")
    var names = []
    for (var i = 0; i < c.length; ++i) {
        if (c[i].enabled) {
            names.push(c[i].name)
        }
    }
    return names
}

function closeInfo()
{
    if (infoButtons().length > 0) {
        api.navigation.escape()
        waitFor(function() { return infoButtons().length === 0 }, 3000)
    }
}

function isEnabled(title)
{
    search(title)
    return count(ENABLED) === 1
}

//! NOTE Turns on or off with the Enable/Disable button of the info panel, as a user does
function setEnabled(title, on)
{
    var wasOn = openInfo(title)
    if (wasOn !== on) {
        Navigation.triggerControl("PopupPanel", "InfoPanel", "EnableDisableButton")
        api.testflow.sleep(500)
    }
    closeInfo()
    search(title)
    return isEnabled(title)
}

module.exports = {
    ENABLED: ENABLED,
    DISABLED: DISABLED,
    search: search,
    count: count,
    found: found,
    openInfo: openInfo,
    infoButtons: infoButtons,
    closeInfo: closeInfo,
    isEnabled: isEnabled,
    setEnabled: setEnabled,
}
