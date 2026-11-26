// Weighted decision matrix. Scores are 0-5 and come from YOU (read the vendors' own pages); this only does the arithmetic.
export function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

export function parseWeights(str) {
  const w = {};
  for (const part of String(str || "").split(",").map((s) => s.trim()).filter(Boolean)) {
    const [k, v] = part.split("=");
    const n = Number(v);
    if (!k || !Number.isFinite(n) || n < 0) throw new Error(`bad weight "${part}" (use name=number, number >= 0)`);
    w[k.trim()] = n;
  }
  return w;
}

export function score(rows, weights = {}) {
  const [head, ...data] = rows;
  const crit = head.slice(1).map((s) => s.trim());
  if (crit.length === 0) throw new Error("need a tool column plus at least one criterion column");
  for (const k of Object.keys(weights)) if (!crit.includes(k)) throw new Error(`weight for unknown criterion "${k}" (columns: ${crit.join(", ")})`);
  const w = crit.map((c) => (c in weights ? weights[c] : 1));
  const sum = w.reduce((a, b) => a + b, 0);
  if (sum === 0) throw new Error("all weights are zero");
  const out = data.map((r, i) => {
    const name = (r[0] || "").trim();
    if (!name) throw new Error(`row ${i + 2}: empty tool name`);
    const pts = crit.map((c, j) => {
      const raw = (r[j + 1] ?? "").trim();
      const v = Number(raw);
      if (raw === "" || !Number.isFinite(v) || v < 0 || v > 5) throw new Error(`row ${i + 2}, ${c}: "${raw}" is not a number from 0 to 5`);
      return v;
    });
    const total = pts.reduce((a, p, j) => a + p * w[j], 0);
    const best = crit.map((c, j) => ({ c, contribution: (pts[j] * w[j]) / (5 * sum) * 100 })).sort((a, b) => b.contribution - a.contribution)[0];
    return { tool: name, score: Math.round((total / (5 * sum)) * 1000) / 10, scores: Object.fromEntries(crit.map((c, j) => [c, pts[j]])), top_driver: best.c };
  });
  out.sort((a, b) => b.score - a.score || a.tool.localeCompare(b.tool));
  let rank = 0, prev = null, n = 0;
  for (const r of out) { n++; if (r.score !== prev) { rank = n; prev = r.score; } r.rank = rank; }
  return { criteria: crit, weights: Object.fromEntries(crit.map((c, j) => [c, w[j]])), ranking: out };
}
