function main() {
    console.log("AT_CONSOLE_LOG hello from at_err")
    var x = undefined
    x.boom()   // line 4: TypeError
}
