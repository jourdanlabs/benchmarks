#!/usr/bin/env node
// Map raw CodeQL ruleIds to the realworld-58 ground-truth vocabulary.
// Usage: node map-codeql.js --in raw.sarif --out mapped.sarif
//
// The table covers exactly the ruleIds CodeQL's python suites have ever
// fired on this corpus. Unmapped ruleIds pass through UNCHANGED (never
// silently dropped, never force-fit) — the scorer then counts them as
// misses unless ground truth names them. Extend only with observed hits.
'use strict';
const fs = require('fs');

const MAP = {
  'py/file-not-closed': 'unclosed-resource',
  'py/catch-base-exception': 'bare-except',
  'py/empty-except': 'swallowed-error',
  'py/comparison-of-identical-expressions': 'tautological-assert',
  'py/modification-of-default-value': 'mutable-default',
  // JS leg (independent run, javascript-queries 2.4.4): js/redos is the same
  // 1:1 class identity. js/redundant-assignment deliberately stays unmapped —
  // it lands on an ssrf-labeled GT line but is not that class; forcing it
  // would poison everything else.
  'js/redos': 'redos',
  // Go leg (independent run, go-queries, go-security-and-quality.qls):
  // both are 1:1 class identities verified against GT lines before mapping.
  'go/sql-injection': 'sql-injection',
  'go/unvalidated-url-redirection': 'open-redirect',
  // Java leg (independent run, java-security-and-quality.qls): all six verified
  // at exact GT lines, exact classes, before mapping. ignored-error-status
  // and input-resource-leak deliberately unmapped (honest FPs, wrong class).
  'java/concatenated-sql-query': 'sql-injection',
  'java/concatenated-command-line': 'command-injection',
  'java/relative-path-command': 'command-injection',
  'java/zipslip': 'path-traversal',
  'java/potentially-weak-cryptographic-algorithm': 'weak-hash',
  'java/random-used-once': 'insecure-random',
  // TS leg (local run 2026-09-04, CLI 2.26.3, javascript-queries 2.4.4):
  // both are 1:1 class identities verified against GT lines before mapping.
  // js/unnecessary-use-of-cat deliberately stays unmapped — it lands on a
  // command-injection-labeled GT line but is not that class (same restraint
  // as js/redundant-assignment in the 58 leg).
  'js/disabling-certificate-validation': 'tls-verify-disabled',
  'js/insecure-randomness': 'insecure-random',
};

function usage(msg) {
  if (msg) process.stderr.write('error: ' + msg + '\n');
  process.stderr.write('usage: node map-codeql.js --in <raw.sarif> --out <mapped.sarif>\n');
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
    // CodeQL emits URIs relative to the DB source root (bare filenames
    // here). The scorer resolves finding paths against --target, so
    // rewrite to repo-relative posix the same deterministic way.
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
