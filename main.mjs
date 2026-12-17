import {
  readFileSync,
  writeFileSync,
  readdirSync,
  mkdirSync,
} from "node:fs";

// Fastest line-dedupe: read every *.in in the input dir, drop duplicate lines
// while preserving first-seen order (line 0 is always kept), write *.out.
// Dirs are env-overridable so the harness can sandbox input/output.
const IN = process.env.MAKEFUN_INPUT_DIR || "/input";
const OUT = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const INPUT_SUFFIX = ".in";
const OUTPUT_SUFFIX = ".out";
const NL = "\n";

mkdirSync(OUT, { recursive: true });

for (const f of readdirSync(IN)) {
  if (!f.endsWith(INPUT_SUFFIX)) continue;

  const L = readFileSync(IN + "/" + f, "utf8").split(NL);
  if (L[L.length - 1] === "") L.pop();

  const base = f.slice(0, -INPUT_SUFFIX.length);
  const target = OUT + "/" + base + OUTPUT_SUFFIX;

  // Empty input (or a single blank line) yields no records: emit an empty file
  // instead of stringifying undefined into the output.
  if (L.length === 0) {
    try {
      writeFileSync(target, "");
    } catch {}
    continue;
  }

  const seen = new Set();
  const kept = [L[0]];
  for (let i = 1; i < L.length; i++) {
    if (!seen.has(L[i])) {
      seen.add(L[i]);
      kept.push(L[i]);
    }
  }

  try {
    writeFileSync(target, kept.join(NL) + NL);
  } catch {}
}
