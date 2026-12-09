import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const explorer = fileURLToPath(new URL(
  "../../research-keywords/scripts/keyword-explorer.mjs",
  import.meta.url,
));
const autocompleteFixture = `
  const assert = require("node:assert/strict");
  const { EventEmitter } = require("node:events");
  const https = require("node:https");

  https.get = (options, callback) => {
    if (options.hostname !== "www.google.com") {
      console.error("Unexpected autocomplete destination:", options.hostname);
      process.exit(17);
    }
    const url = new URL(options.path, "https://www.google.com");
    assert.equal(url.pathname, "/complete/search");
    assert.equal(url.searchParams.get("gl"), "ca");
    assert.equal(url.searchParams.get("hl"), "fr");
    assert.equal(url.searchParams.get("client"), "firefox");
    const query = url.searchParams.get("q");
    const response = new EventEmitter();
    response.statusCode = 200;
    queueMicrotask(() => {
      callback(response);
      const suggestions = query === "robotics" ? ["Robot control"] : ["robot control"];
      response.emit("data", JSON.stringify([query, suggestions]));
      response.emit("end");
    });
    return new EventEmitter();
  };
`;

test("keyword explorer defaults to public autocomplete even with a legacy credential in the environment", (t) => {
  const workspace = mkdtempSync(join(tmpdir(), "keyword-explorer-"));
  t.after(() => rmSync(workspace, { recursive: true, force: true }));
  const output = join(workspace, "keywords.json");
  const preload = join(workspace, "autocomplete.cjs");
  writeFileSync(preload, autocompleteFixture);
  const run = spawnSync(process.execPath, [
    "--require", preload, explorer,
    "-s", "robotics", "-d", "quick", "--gl", "ca", "--hl", "fr", "-o", output,
  ], {
    encoding: "utf8",
    env: { SERPAPI_KEY: "synthetic-test-value" },
    timeout: 8000,
  });

  assert.ifError(run.error);
  assert.equal(run.status, 0, run.stderr);
  const report = JSON.parse(readFileSync(output, "utf8"));
  assert.equal(report.meta.mode, "free");
  assert.equal(report.meta.totalKeywords, 1);
  assert.deepEqual(report.keywords, [{
    keyword: "Robot control",
    source: "autocomplete",
    query: "robotics",
    seed: "robotics",
  }]);
});
