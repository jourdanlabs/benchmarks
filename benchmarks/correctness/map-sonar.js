#!/usr/bin/env node
// Map raw SonarQube ruleIds to the realworld ground-truth vocabulary.
// Usage: node map-sonar.js --in raw.sarif --out mapped.sarif
//        [--repo-root <dir> --corpus-dir <dir>]
//
// Same discipline as map-codeql.js: the table covers exactly the ruleIds
// SonarQube has fired on these corpora (Py58/Go/Java here; TS rows live in
// the vantage-ts worktree copy). Unmapped ruleIds pass through UNCHANGED
// (never silently dropped, never force-fit) — the scorer then counts them
// as misses unless ground truth names them. Extend only with
// observed hits verified 1:1 at exact GT lines before mapping.
'use strict';
const fs = require('fs');

const MAP = {
  // Py58 leg (SonarQube Community 26.8.0.126808, VULNERABILITY issues):
  // S5852 "regex should not cause catastrophic backtracking" fired at
  // js/rw-cost.js L21 (= GT rw-js-12) and L27 (= GT rw-js-13) — the same
  // 1:1 class identity as CodeQL js/redos on this corpus.
  'javascript:S5852': 'redos',
  // Java leg (SonarQube Community 26.8.0.126808, VULNERABILITY issues):
  // all five verified 1:1 at exact GT lines (S2755 within ±5: Sonar flags
  // the parser-setup line, GT the parse call — same defect site).
  // S2077 hit all 6 SqlConcat lines; S6418 2 of 5 secret fields.
  'java:S6418': 'hardcoded-secret',
  'java:S2077': 'sql-injection',
  'java:S4790': 'weak-hash',
  'java:S2245': 'insecure-random',
  'java:S2755': 'xxe',
  // TS leg (Wave A leg 4, vantage-ts worktree — rows live there; recorded
  // here so the cumulative table stays complete): typescript:S2245 hit all 3
  // ts_random.ts lines (rw-ts-14/15/16, insecure-random); typescript:S5852
  // hit ts_redos.ts L15/L19 (rw-ts-22/23, redos). typescript:S4790
  // deliberately UNMAPPED (GT says injection, rule is weak-hash class).
  'typescript:S2245': 'insecure-random',
  'typescript:S5852': 'redos',
};

function usage(msg) {
  if (msg) process.stderr.write('error: ' + msg + '\n');
  process.stderr.write('usage: node map-sonar.js --in <raw.sarif> --out <mapped.sarif> [--repo-root <dir> --corpus-dir <dir>]\n');
  process.exit(msg ? 2 : 0);
}

const path = require('path');
const args = process.argv.slice(2);
let inp = null;
let outp = null;
let repoRoot = null;
let corpusDir = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--in' && i + 1 < args.length) inp = args[++i];
  else if (args[i] === '--out' && i + 1 < args.length) outp = args[++i];
  else if (args[i] === '--repo-root' && i + 1 < args.length) repoRoot = args[++i];
  else if (args[i] === '--corpus-dir' && i + 1 < args.length) corpusDir = args[++i];
  else usage('unexpected arg: ' + args[i]);
}
if (!inp || !outp) usage('--in and --out are required');
if ((repoRoot && !corpusDir) || (!repoRoot && corpusDir)) {
  usage('--repo-root and --corpus-dir must be given together');
}

const sarif = JSON.parse(fs.readFileSync(inp, 'utf8'));
let mapped = 0;
let passthrough = 0;
let relocalized = 0;
for (const run of sarif.runs || []) {
  for (const res of run.results || []) {
    const id = res.ruleId || (res.rule && res.rule.id) || '';
    if (MAP[id]) {
      res.ruleId = MAP[id];
      if (res.rule) res.rule.id = MAP[id];
      mapped++;
    } else {
      passthrough++;
    }
    // Path normalization (filesystem truth, no ground-truth peeking):
    // the waveA scanner emits corpus-relative URIs already; rewrite to
    // repo-relative posix the same deterministic way as map-codeql.js.
    if (repoRoot) {
      for (const loc of res.locations || []) {
        const art = loc.physicalLocation && loc.physicalLocation.artifactLocation;
        if (art && art.uri) {
          const abs = path.isAbsolute(art.uri) ? art.uri : path.resolve(corpusDir, art.uri);
          const rel = path.relative(path.resolve(repoRoot), abs).split(path.sep).join('/');
          if (rel && !rel.startsWith('..')) {
            art.uri = rel;
            relocalized++;
          }
        }
      }
    }
  }
}
fs.writeFileSync(outp, JSON.stringify(sarif, null, 2) + '\n');
console.log(`mapped=${mapped} passthrough=${passthrough} relocalized=${relocalized} -> ${outp}`);
