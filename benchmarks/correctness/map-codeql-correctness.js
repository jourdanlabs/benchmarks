#!/usr/bin/env node
// Map raw CodeQL ruleIds to the Wave B CORRECTNESS ground-truth vocabulary.
// Usage: node map-codeql-correctness.js --in raw.sarif --out mapped.sarif
//        [--repo-root <dir> --corpus-dir <dir>]
//
// Separate file from map-codeql.js ON PURPOSE: the security mapper is sealed
// (gate re-verifies the merged bundle) and one rule maps differently per
// corpus vocab here (py/file-not-closed -> open-leak, not unclosed-resource).
// Same discipline: table covers exactly the ruleIds CodeQL fired on the
// correctness corpus; unmapped pass through UNCHANGED; extend only with
// observed hits verified 1:1 at GT lines before mapping.
//
// Verified rows (CodeQL 2.26.3, python-queries 1.8.8 / javascript-queries
// 2.4.4, security-and-quality suites):
// - py/file-not-closed -> open-leak (resourceleak_py.py L3 = resourceleak-05)
// - py/empty-except -> swallowed-error (kepler_py.py L7 = kepler-11; the
//   test_correctness.py L18 hit stays an honest FP — GT types that site
//   swallowed-error-in-test, a specialization this rule does not know;
//   same exact-type precedent as the Vantage leg)
// - py/unreachable-statement -> unreachable-code (general class row; both
//   hits land on lines GT scopes to other types — honest FPs)
// - py/exit-from-finally -> return-in-finally (kepler_py.py L15)
// - py/comparison-using-is -> is-compare (kepler_py.py L9)
// - py/modification-of-default-value -> mutable-default (kepler_py.py L3,
//   GT def site L2, within tolerance)
// - py/return-or-yield-outside-function deliberately UNMAPPED (literally true
//   — module-level code — but a different class from GT's return-in-finally
//   / error-to-client; S4790 precedent)
// - js/useless-type-test -> typeof-typo (kepler_js.js L25)
// - js/index-out-of-bounds -> off-by-one (kepler_js.js L6)
// - js/unreachable-statement -> unreachable-code (general class row;
//   kepler_js.js L17 TPs, privacy_js.js L9 is an honest FP — audit miss,
//   GT frozen before first tool contact, not amended after)
// - js/comparison-with-nan -> nan-compare (kepler_js.js L22)
// - go/unreachable-statement -> unreachable-code (kepler_go.go L21 = go-corr-04)
// - go/index-out-of-bounds -> off-by-one (kepler_go.go L13 = go-corr-02)
// - java/comparison-with-nan -> nan-compare (KeplerCorr.java L15 = jv-corr-03)
// - java/index-out-of-bounds -> off-by-one (KeplerCorr.java L13 = jv-corr-02
//   loop at L12; access line, same site, within ±5)
//   Deliberately unmapped: java/unused-parameter (not in vocab);
//   java/call-to-object-tostring (PrivacyCorr L9 is object-in-log in GT —
//   default-toString is a different class; S4790 / js/redundant-assignment
//   precedent).
'use strict';
const fs = require('fs');

const MAP = {
  'py/file-not-closed': 'open-leak',
  'py/empty-except': 'swallowed-error',
  'py/unreachable-statement': 'unreachable-code',
  'py/exit-from-finally': 'return-in-finally',
  'py/comparison-using-is': 'is-compare',
  'py/modification-of-default-value': 'mutable-default',
  'js/useless-type-test': 'typeof-typo',
  'js/index-out-of-bounds': 'off-by-one',
  'js/unreachable-statement': 'unreachable-code',
  'js/comparison-with-nan': 'nan-compare',
  'go/unreachable-statement': 'unreachable-code',
  'go/index-out-of-bounds': 'off-by-one',
  'java/comparison-with-nan': 'nan-compare',
  'java/index-out-of-bounds': 'off-by-one',
};

function usage(msg) {
  if (msg) process.stderr.write('error: ' + msg + '\n');
  process.stderr.write('usage: node map-codeql-correctness.js --in <raw.sarif> --out <mapped.sarif> [--repo-root <dir> --corpus-dir <dir>]\n');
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
