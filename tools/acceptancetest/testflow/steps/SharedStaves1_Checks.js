/*
 * Soft checks for the MSS-3 part 1 acceptance tests: every check is logged as
 * "[testflow] CHECK PASS|FAIL <AC> <check>: <details>" so one failing check doesn't hide the others.
 * The last step of each file calls finish(), which fails the run if any check failed.
 */

var failures = []
var passes = 0

function check(id, cond, details)
{
    if (cond) {
        passes++
        api.log.info("[testflow] CHECK PASS " + id + (details ? ": " + details : ""))
    } else {
        failures.push(id)
        api.log.info("[testflow] CHECK FAIL " + id + (details ? ": " + details : ""))
    }
    return cond
}

function info(text)
{
    api.log.info("[testflow] INFO " + text)
}

function finish()
{
    api.log.info("[testflow] CHECKS passed " + passes + ", failed " + failures.length + (failures.length ? ": " + failures.join(" | ") : ""))
    if (failures.length) {
        api.testflow.fatal("failed checks: " + failures.join(" | "))
    }
}

module.exports = { check: check, info: info, finish: finish }
