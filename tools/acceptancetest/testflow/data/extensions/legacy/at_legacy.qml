import QtQuick 2.0
import MuseScore 3.0

MuseScore {
    title: "AT Legacy"
    description: "Acceptance test plugin made with the 3.x plugin API"
    version: "3.0"
    requiresScore: true

    onRun: {
        curScore.startCmd()
        curScore.addText("title", "AT Legacy Title")
        curScore.setMetaTag("workTitle", "AT Legacy Title")
        curScore.endCmd()
        console.log("AT_LEGACY_RUN")
    }
}
