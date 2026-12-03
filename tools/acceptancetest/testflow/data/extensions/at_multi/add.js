const FS = require("MuseApi.FS")

function main() {
    FS.writeTextFile("__MARK__/multi_add.txt", "add")
}

function hidden() {
    FS.writeTextFile("__MARK__/multi_hidden.txt", "hidden")
}
