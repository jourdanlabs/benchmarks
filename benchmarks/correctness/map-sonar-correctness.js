#!/usr/bin/env node
// Map raw SonarQube ruleIds to the Wave B CORRECTNESS ground-truth vocabulary.
// Usage: node map-sonar-correctness.js --in raw.sarif --out mapped.sarif
//        [--repo-root <dir> --corpus-dir <dir>]
//
// Separate file from map-sonar.js ON PURPOSE: the security mapper is sealed
// (gate re-verifies the merged bundle). Same discipline: table covers exactly
// the ruleIds SonarQube fired on the correctness corpus (BUG type, the
// pre-committed scored set); unmapped pass through UNCHANGED; extend only
// with observed hits verified 1:1 at GT lines before mapping.
//
// Verified rows (SonarQube Community 26.8.0.126808, BUG issues):
// - javascript:S2189 (infinite loop) -> uncapped-retry (cost_js.js L8)
// - javascript:S1763 (unreachable) -> unreachable-code (general class row;
//   kepler_js.js L17 TPs, privacy_js.js L9 is an honest FP — audit miss)
// - javascript:S2688 (NaN comparison) -> nan-compare (kepler_js.js L22)
// - javascript:S4125 (bad typeof) -> typeof-typo (kepler_js.js L25)
// - python:S1143 (return in finally) -> return-in-finally (kepler_py.py L15)
// - python:S2711 (return outside function) deliberately UNMAPPED (literally
//   true — module-level code — but a different class from GT; same treatment
//   as CodeQL py/return-or-yield-outside-function)
'use strict';
const fs = require('fs');

const MAP = {
  'javascript:S2189': 'uncapped-retry',
  'javascript:S1763': 'unreachable-code',
  'javascript:S2688': 'nan-compare',
  'javascript:S4125': 'typeof-typo',
  'python:S1143': 'return-in-finally',
  // Go leg (SonarQube Community 26.8.0.126808, BUG issues): go:S1763
  // (unreachable) at kepler_go.go L20, GT go-corr-04 unreachable-code L21
  // (rule flags the return line, GT the dead statement — same site, ±1).
  'go:S1763': 'unreachable-code',
  // Java leg (SonarQube Community 26.8.0.126808, BUG issues): java:S2189
  // (infinite loop) at CostCorr.java L28 = jv-corr-14 uncapped-retry;
  // java:S2095 (resources should be closed) at ResourceLeakCorr.java L20 =
  // jv-corr-23 unclosed-handle. Both exact pre-map.
  'java:S2189': 'uncapped-retry',
  'java:S2095': 'unclosed-handle',
};

function usage(msg) {
  if (msg) process.stderr.write('error: ' + msg + '\n');
  process.stderr.write('usage: node map-sonar-correctness.js --in <raw.sarif> --out <mapped.sarif> [--repo-root <dir> --corpus-dir <dir>]\n');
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
