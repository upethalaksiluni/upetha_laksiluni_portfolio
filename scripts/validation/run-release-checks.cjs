// Use a fresh production server of the same build. Run from repository root.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const mode = process.argv[2] || "--full";
assert.ok(["--full", "--ci", "--approved", "--live"].includes(mode), "Unknown audit mode");
const out = fs.mkdtempSync(path.join(os.tmpdir(), "PORTFOLIO-BATCH-42-46-"));
console.log("EVIDENCE=" + out);
const env = { ...process.env, PORTFOLIO_TEST_PORT: "3000" };
for (const key of [
  "PORTFOLIO_FINAL_ENGINE",
  "PORTFOLIO_FINAL_SCENARIO",
  "PORTFOLIO_SEO_TEST_ORIGIN",
])
  delete env[key];
if (mode === "--full" || mode === "--ci") {
  delete env.PORTFOLIO_RELEASE_TEST_ORIGIN;
  delete env.PORTFOLIO_RELEASE_TEST_BASE;
}
if (mode === "--approved") {
  assert.ok(
    env.PORTFOLIO_RELEASE_TEST_ORIGIN && !env.PORTFOLIO_RELEASE_TEST_BASE,
    "Set canonical origin and use local server",
  );
}
if (mode === "--live")
  assert.ok(
    env.PORTFOLIO_RELEASE_TEST_BASE && env.PORTFOLIO_RELEASE_TEST_ORIGIN,
    "Set live base and canonical origin",
  );
const tasks = [];
const add = (name, args = [], outputKey) => tasks.push({ name, args, outputKey });
if (mode === "--full" || mode === "--ci") add("verify-seo");
add("verify-release-http");
if (mode === "--ci")
  add("verify-final-visual-accessibility", ["--smoke"], "PORTFOLIO_FINAL_OUTPUT");
if (mode === "--full" || mode === "--approved") {
  add("verify-balanced-portfolio", [], "PORTFOLIO_BALANCE_OUTPUT");
  add("verify-detail-layouts", [], "PORTFOLIO_DETAIL_OUTPUT");
  add("verify-credential-layout", [], "PORTFOLIO_CREDENTIAL_OUTPUT");
  add("verify-final-visual-accessibility", [], "PORTFOLIO_FINAL_OUTPUT");
  add("verify-release-performance", [], "PORTFOLIO_PERFORMANCE_OUTPUT");
}
const results = [];
for (const task of tasks) {
  const target = path.join(out, task.name);
  fs.mkdirSync(target);
  const childEnv = { ...env, ...(task.outputKey ? { [task.outputKey]: target } : {}) };
  const result = spawnSync(
    process.execPath,
    [path.join("scripts", "validation", task.name + ".cjs"), ...task.args],
    { env: childEnv, stdio: "inherit" },
  );
  results.push({ task: task.name, status: result.status, error: result.error?.message || null });
  fs.writeFileSync(
    path.join(out, "release-summary.json"),
    JSON.stringify({ mode, results, manualReviewRequired: true }, null, 2),
  );
  if (result.status !== 0 || result.error) process.exitCode = 1;
}
console.log(
  "RELEASE_AUDIT_RESULT",
  JSON.stringify({ mode, tasks: results, output: out, manualReviewRequired: true }),
);
