# tool-selection-scorecard

A zero-dependency Node.js command-line tool for choosing between GTM tools or APIs with a **weighted scorecard**.
You score each tool from 0 to 5 on the criteria you care about (the defaults below mirror what the OneGTMLab comparison pages use: price, plans, limits, MCP and auth),
set how much each criterion matters, and it ranks the tools and shows which criterion drove each result. The scores are your judgement from the vendors' own pages; the tool only does the arithmetic, consistently.

```bash
node bin/tool-selection-scorecard.js examples/scores.csv
node bin/tool-selection-scorecard.js examples/scores.csv --weights price=3,mcp_support=3
node bin/tool-selection-scorecard.js examples/scores.csv --json
```

Node 18 or newer, no `npm install`.

## Input

First column the tool name, then one column per criterion with a number from 0 to 5 (quote a name that contains a comma):

```csv
tool,price,plan_fit,rate_limits,mcp_support,auth_fit
Example Tool A,4,3,5,5,4
Example Tool B,5,4,3,0,4
"Example Tool C, Inc.",2,5,4,5,5
```

Criterion names are whatever your header says; unweighted criteria count 1, and `--weights name=0` switches one off. The tools above are fictional.

## Example (live run, 27 Nov 2026)

```
$ node bin/tool-selection-scorecard.js examples/scores.csv
weights: price=1  plan_fit=1  rate_limits=1  mcp_support=1  auth_fit=1
rank  score  tool                 biggest contributor
   1   84.0  Example Tool A       rate_limits
   1   84.0  Example Tool C, Inc. plan_fit
   3   64.0  Example Tool B       price

$ node bin/tool-selection-scorecard.js examples/scores.csv --weights price=3,mcp_support=3
   1   86.7  Example Tool A       mcp_support
   2   77.8  Example Tool C, Inc. mcp_support
   3   57.8  Example Tool B       price
```

The score is `100 * sum(points * weight) / (5 * sum(weights))`. Tools with the same score share a rank. Changing the weights changes the order, which is the point:
a scorecard shows what you assumed, so argue about the weights rather than the winner.

## Where the facts come from

The OneGTMLab directory puts two tools side by side on price, plans, limits, MCP and auth, with each figure taken from the vendor's own page:
[GTM tool and API comparisons](https://www.onegtmlab.dev/tool-directory/compare). Read the two tools you are choosing between there, then score them here.

## Test

```bash
npm test
```

## Licence

MIT. Made by [OneGTMLab](https://www.onegtmlab.dev), GTM engineering for B2B teams.
