# Batch 42–46.2 — Firefox audit crash recovery

## Observed evidence

On 21 December 2026, the focused Firefox desktop-light run completed
18 route jobs, with 17 passing and 17 of 18 axe scans. The /services route
failed with a Playwright frame.evaluate Page crashed error and the page crash
event. The report also failed its complete axe inventory requirement.
Five items still require manual review. The subsequent mobile-dark and
focused performance tasks did not run because the PowerShell wrapper stopped.

Earlier crashes had occurred on /experience and /privacy in separate
scenarios. The movement of the failure is consistent with intermittent
renderer instability, but the root cause has not been established. This patch
does not claim that the website is free of application defects.

## Recovery contract

- Keep the existing fresh Firefox process and context for every route.
- Permit one retry only when the Firefox page crash event was observed and all
  accompanying errors are strictly recognized as crash/closed-transport errors.
- Never retry axe violations, actual application page errors, ordinary
  timeouts, broken assets, invalid geometry or font-readiness timeouts.
- Close the old page, context and browser before retrying the entire job.
  Preserve the first attempt's diagnostics and any partial axe/manual findings
  under browserCrashAttempts. Each planned job contributes one final record.
- Require the original route, axe, keyboard and screenshot inventories.
  A repeated crash remains a hard failure. No scans, tags, selectors,
  viewports, browser engines or rule checks have been removed.
- Record each recovered crash explicitly; a complete focused diagnostic can
  succeed after a clean retry, but it is not a clean stability result. The full
  release audit fails if any renderer crash had to be recovered, even if every
  route completed. Do not release until a crash-free full audit and human
  review are complete.

The validator reports environment memory snapshots to assist investigation,
without changing Firefox configuration or antivirus settings. No application
source, public image, PDF, dependency, SEO policy or deployment setting changes.
No Git mutation. Rebuilding is not required for this validator-only patch.
