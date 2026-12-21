// Inventory integrity is not approval of the personal information inside documents.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const root = process.cwd();
const baseline = require("./public-asset-baseline.json");
const relative = (name) => path.relative(root, name).split(path.sep).join("/");
function walk(directory) {
  const result = [];
  for (const name of fs.readdirSync(directory)) {
    const file = path.join(directory, name);
    const stat = fs.lstatSync(file);
    assert.ok(!stat.isSymbolicLink(), "Symbolic link in public inventory: " + relative(file));
    if (stat.isDirectory()) result.push(...walk(file));
    else {
      assert.ok(stat.isFile(), "Nonregular asset: " + relative(file));
      result.push({
        path: relative(file),
        bytes: stat.size,
        sha256: crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex"),
      });
    }
  }
  return result;
}
function verify(expected, actual) {
  const map = new Map(expected.map((item) => [item.path, item]));
  assert.equal(map.size, expected.length, "Duplicate baseline asset");
  for (const item of actual) {
    assert.deepEqual(item, map.get(item.path), "Unexpected or changed public asset: " + item.path);
    map.delete(item.path);
  }
  assert.equal(map.size, 0, "Missing public assets: " + [...map.keys()].join(", "));
}
if (process.argv.includes("--self-test")) {
  const fixture = [{ path: "public/test.jpg", bytes: 3, sha256: "abc" }];
  verify(fixture, fixture);
  assert.throws(() => verify(fixture, []));
  assert.throws(() => verify(fixture, [{ ...fixture[0], bytes: 4 }]));
  assert.throws(() => verify(fixture, [...fixture, { ...fixture[0], path: "public/private.pdf" }]));
  console.log("PASS asset integrity self-tests");
} else {
  assert.ok(!fs.lstatSync(path.join(root, "public")).isSymbolicLink(), "Public root is a link");
  const actual = walk(path.join(root, "public"));
  verify(baseline, actual);
  const files = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8" },
  )
    .split("\0")
    .filter(Boolean);
  for (const file of new Set(files)) {
    assert.ok(
      !/(^|\/)(?:private|\.vercel)\/|\.(?:pem|key|p12|pfx)$/iu.test(file),
      "Review sensitive path: " + file,
    );
    assert.ok(
      !/(^|\/)\.env(?:\.|$)/u.test(file) || file === ".env.example",
      "Review tracked environment file: " + file,
    );
    if (!/\.(?:[cm]?[jt]sx?|json|ya?ml|md|txt)$/iu.test(file) || !fs.existsSync(file)) continue;
    const data = fs.readFileSync(file, "utf8");
    assert.ok(
      !/(?:-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{40,}|gh[pousr]_[A-Za-z0-9]{36,}|AKIA[0-9A-Z]{16})/u.test(
        data,
      ),
      "Possible secret in " + file,
    );
  }
  const pdfs = actual.filter((item) => item.path.endsWith(".pdf"));
  assert.equal(pdfs.length, 19);
  assert.ok(pdfs.every((item) => item.path.startsWith("public/documents/resumes/")));
  console.log(
    JSON.stringify(
      {
        assets: actual.length,
        pdfs: pdfs.length,
        bytes: actual.reduce((sum, item) => sum + item.bytes, 0),
        largest: [...actual].sort((a, b) => b.bytes - a.bytes).slice(0, 15),
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS asset hashes and scoped secret-pattern checks; owner privacy review still required",
  );
}
