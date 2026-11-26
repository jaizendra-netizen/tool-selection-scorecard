import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { parseCsv, parseWeights, score } from "../src/scorecard.js";

const csv = "tool,a,b\nX,5,0\nY,0,5\nZ,2.5,2.5\n";

test("parseCsv handles quotes, commas and CRLF", () => {
  assert.deepEqual(parseCsv('t,a\r\n"A, Inc.",3\r\n"say ""hi""",1\r\n'), [["t", "a"], ["A, Inc.", "3"], ['say "hi"', "1"]]);
});
test("equal weights: tie ranks share a position", () => {
  const r = score(parseCsv(csv));
  assert.deepEqual(r.ranking.map((x) => [x.tool, x.score, x.rank]), [["X", 50, 1], ["Y", 50, 1], ["Z", 50, 1]]);
});
test("weights change the winner", () => {
  const r = score(parseCsv(csv), parseWeights("a=3,b=1"));
  assert.deepEqual(r.ranking.map((x) => [x.tool, x.score]), [["X", 75], ["Z", 50], ["Y", 25]]);
  assert.equal(r.ranking[0].top_driver, "a");
});
test("zero weight removes a criterion", () => {
  const r = score(parseCsv(csv), parseWeights("b=0"));
  assert.deepEqual(r.ranking.map((x) => x.tool), ["X", "Z", "Y"]);
  assert.equal(r.ranking[0].score, 100);
});
test("bad input raises clear errors", () => {
  assert.throws(() => score(parseCsv("tool,a\nX,6\n")), /not a number from 0 to 5/);
  assert.throws(() => score(parseCsv("tool,a\nX,\n")), /row 2, a/);
  assert.throws(() => score(parseCsv(csv), { nope: 1 }), /unknown criterion "nope"/);
  assert.throws(() => score(parseCsv(csv), { a: 0, b: 0 }), /all weights are zero/);
  assert.throws(() => parseWeights("a=x"), /bad weight/);
});
test("CLI", () => {
  const bin = new URL("../bin/tool-selection-scorecard.js", import.meta.url).pathname;
  const ex = new URL("../examples/scores.csv", import.meta.url).pathname;
  const out = execFileSync("node", [bin, ex, "--weights", "mcp_support=3"]).toString();
  assert.match(out, /Example Tool A/); assert.match(out, /mcp_support=3/);
  assert.equal(spawnSync("node", [bin]).status, 2);
  assert.equal(JSON.parse(execFileSync("node", [bin, ex, "--json"]).toString()).ranking.length, 3);
});
