const Log = require("MuseApi.Log")

// Adds a text to the score that the test looks for in the output file
function main() {
    var score = api.engraving.curScore
    Log.info("AT_CLI_RUN " + (score ? "score" : "no score"))
    score.addText("title", "AT CLI Title")
}
