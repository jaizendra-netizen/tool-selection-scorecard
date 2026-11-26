#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { parseCsv, parseWeights, score } from "../src/scorecard.js";

const args = process.argv.slice(2);
let file = null, weights = {}, asJson = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--weights") weights = parseWeights(args[++i]);
  else if (args[i] === "--json") asJson = true;
  else file = args[i];
}
if (!file) {
  console.error("usage: tool-selection-scorecard scores.csv [--weights price=3,mcp=1] [--json]\n  csv: first column the tool, then one 0-5 column per criterion");
  process.exit(2);
}
try {
  const res = score(parseCsv(readFileSync(file, "utf8")), weights);
  if (asJson) console.log(JSON.stringify(res, null, 2));
  else {
    console.log("weights: " + Object.entries(res.weights).map(([k, v]) => `${k}=${v}`).join("  "));
    console.log("rank  score  tool                 biggest contributor");
    for (const r of res.ranking) console.log(`${String(r.rank).padStart(4)}  ${r.score.toFixed(1).padStart(5)}  ${r.tool.padEnd(20)} ${r.top_driver}`);
  }
} catch (e) {
  console.error("error: " + e.message);
  process.exit(2);
}
