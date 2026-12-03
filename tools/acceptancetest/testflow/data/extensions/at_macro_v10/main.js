const FS = require("MuseApi.FS")
const Log = require("MuseApi.Log")

// Leaves a marker so the test can see that the command ran (and which version ran)
function main() {
    Log.info("AT_MACRO_RUN version 1.0")
    FS.writeTextFile("__MARK__/macro_run.txt", "1.0")
}
