#!/usr/bin/env node
// Correctness benchmark scorer — KEPLER family (vantage) vs CodeQL quality.
//
// Mirrors packages/vantage-bench/src/scoring.ts matcher semantics exactly:
//   file:  normalized finding path ENDS WITH gt path fragment, with a
//          path-segment boundary (so `xa.js` never matches `a.js`)
//   type:  lowercase equality (runners pre-normalize; no alias map here,
//          same as scoreFindings which compares lowercased strings)
//   line:  scope 'file' (default) => |line - gt.line| <= 5 (LINE_TOLERANCE)
//          scope 'project'         => line ignored
//   each GT claimed at most once (first match wins); unmatched findings
//   are FP; unclaimed GT entries are FN.
//   precision = TP/(TP+FP) or null when no findings
//   recall    = TP/(TP+FN) or null when no GT entries
//   f1        = 2PR/(P+R); 0 when P=R=0; null when either is null
//
// Node builtins only (fs, path). Mis-runs (missing/unparseable/empty
// inputs) are disclosed in `misruns` and score null — never silently
// dropped, per the v2-matched honesty discipline.
//
// Usage:
//   node score.js --gt ground-truth.json \
//     --vantage vantage-findings.json --codeql codeql-quality.sarif \
//     [--target /corpus/root] [--out scores.json]
//
// Input shapes:
//   --gt:      CorpusGroundTruth JSON ({vulnerabilities:[{id,file,line,type,scope?}]})
//   --vantage: array of {file,line,type[,description]} OR
//              {findings:[...]} OR vantage report {pulsar:{adversarialFindings:[...]}}
//              (also accepts {file,line,ruleId|checkId|type} variants)
//   --codeql:  SARIF v2.1.0 ({runs:[{tool:{driver:{rules}},results}]});

'use strict';
const fs = require('fs');
const path = require('path');

const LINE_TOLERANCE = 5;

function usage(msg) {
  if (msg) process.stderr.write('error: ' + msg + '\n');
  process.stderr.write(
    'usage: node score.js --gt <gt.json> [--vantage <findings.json>] [--codeql <results.sarif>] [--target <dir>] [--out <file>]\n'
  );
  process.exit(msg ? 2 : 0);
}

function parseArgs(argv) {
  const o = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') usage(null);
    if (!a.startsWith('--')) usage('unexpected arg: ' + a);
    const k = a.slice(2);
    if (k === 'target' || k === 'gt' || k === 'vantage' || k === 'codeql' || k === 'out') {
      if (i + 1 >= argv.length) usage('missing value for ' + a);
      o[k] = argv[++i];
    } else {
      usage('unknown flag: ' + a);
    }
  }
  if (!o.gt) usage('--gt is required');
  if (!o.vantage && !o.codeql) usage('at least one of --vantage / --codeql is required');
  return o;
}

function readJson(p, label, misruns) {
  let raw;
  try {
    raw = fs.readFileSync(p, 'utf8');
  } catch (e) {
    misruns.push({ input: label, path: p, error: 'unreadable: ' + e.message });
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    misruns.push({ input: label, path: p, error: 'invalid JSON: ' + e.message });
    return null;
  }
}

// Strip file:// prefix, URL-decode, resolve to corpus-relative posix.
// Same contract as toCorpusRelativePosix in runners/base.ts.
function toCorpusRelativePosix(targetPath, foundPath) {
  if (!foundPath) return '';
  let p = String(foundPath).replace(/^file:\/\//, '');
  try {
    p = decodeURIComponent(p);
  } catch (e) { /* leave as-is */ }
  const abs = path.isAbsolute(p) ? p : path.resolve(targetPath, p);
  const rel = path.relative(targetPath, abs);
  const useRel = rel && !rel.startsWith('..') ? rel : p;
  return useRel.split(path.sep).join('/').replace(/^\.\//, '');
}

function normalizeGtPath(gtFile) {
  return String(gtFile || '').replace(/\\/g, '/').replace(/^\.?\//, '');
}

// Strict suffix match with segment boundary (scoring.ts isFileMatch).
function isFileMatch(findingPath, gtPath) {
  if (!gtPath) return false;
  if (findingPath === gtPath) return true;
  if (!findingPath.endsWith(gtPath)) return false;
  const bi = findingPath.length - gtPath.length;
  if (bi === 0) return true;
  return findingPath.charAt(bi - 1) === '/';
}

// Normalize one vantage-family finding to {file,line,type,description}.
function normVantageFinding(f, targetPath) {
  return {
    file: toCorpusRelativePosix(targetPath, f.file || f.path || ''),
    line: Number(f.line || 0),
    type: String(f.type || f.checkId || f.ruleId || f.check || ''),
    description: String(f.description || f.message || ''),
    rawType: String(f.type || f.checkId || f.ruleId || ''),
  };
}

function loadVantage(doc, targetPath) {
  let arr = null;
  if (Array.isArray(doc)) arr = doc;
  else if (doc && Array.isArray(doc.findings)) arr = doc.findings;
  else if (doc && doc.pulsar && Array.isArray(doc.pulsar.adversarialFindings)) {
    arr = doc.pulsar.adversarialFindings;
  }
  if (!arr) return { error: 'no findings array (want [...] or {findings:[...]} or vantage report)' };
  return { findings: arr.map((f) => normVantageFinding(f || {}, targetPath)) };
}

function mapSarifLevel(level) {
  if (level === 'error') return 'HIGH';
  if (level === 'warning') return 'MED';
  return 'LOW';
}

// Parse SARIF like runners/codeql.ts parseSarif. Type = lowercase ruleId:
// correctness runners must pre-normalize CodeQL quality ruleIds to the
// KEPLER-family type vocabulary before/at this boundary; the scorer
// itself compares lowercased strings (same as scoreFindings).
function loadCodeql(sarif, targetPath) {
  if (!sarif || !Array.isArray(sarif.runs)) return { error: 'not SARIF (want {runs:[...]})' };
  const findings = [];
  for (const run of sarif.runs) {
    const rules = {};
    const drv = (run.tool && run.tool.driver) || {};
    for (const r of drv.rules || []) rules[r.id] = r;
    for (const res of run.results || []) {
      const ruleId = res.ruleId || (res.rule && res.rule.id) || '';
      const rule = rules[ruleId] || {};
      const loc = (((res.locations || [])[0] || {}).physicalLocation) || {};
      const uri = ((loc.artifactLocation || {}).uri) || '';
      const line = (loc.region && loc.region.startLine) || 0;
      const sev = String(res.level || (rule.defaultConfiguration && rule.defaultConfiguration.level) || 'warning').toLowerCase();
      const msg = res.message && res.message.text;
      findings.push({
        file: toCorpusRelativePosix(targetPath, uri),
        line: Number(line),
        type: ruleId, // lowercased at match time, mirroring scoreFindings
        severity: mapSarifLevel(sev),
        description: String(msg || rule.name || ruleId),
        rawType: String(ruleId),
      });
    }
  }
  return { findings };
}

// Core matcher — same semantics as scoreFindings in scoring.ts.
function scoreFindings(findings, gt) {
  const claimed = new Set();
  const tp = [];
  const fp = [];
  for (const f of findings) {
    const normFile = normalizeGtPath(f.file).replace(/^\.?\//, '');
    const normType = String(f.type || '').toLowerCase();
    let matched = false;
    for (const g of gt.vulnerabilities) {
      if (claimed.has(g.id)) continue;
      const gtFile = normalizeGtPath(g.file);
      const gtType = String(g.type || '').toLowerCase();
      const fileMatch = isFileMatch(normFile, gtFile);
      const typeMatch = normType === gtType;
      const scope = g.scope || 'file';
      const lineMatch = scope === 'project' ? true : Math.abs(f.line - g.line) <= LINE_TOLERANCE;
      if (fileMatch && typeMatch && lineMatch) {
        tp.push({ finding: f, gt: g });
        claimed.add(g.id);
        matched = true;
        break;
      }
    }
    if (!matched) fp.push(f);
  }
  const fn = gt.vulnerabilities.filter((g) => !claimed.has(g.id));
  const ntp = tp.length, nfp = fp.length, nfn = fn.length;
  const precision = ntp + nfp > 0 ? ntp / (ntp + nfp) : null;
  const recall = ntp + nfn > 0 ? ntp / (ntp + nfn) : null;
  let f1;
  if (precision === null || recall === null) f1 = null;
  else if (precision === 0 && recall === 0) f1 = 0;
  else f1 = (2 * precision * recall) / (precision + recall);
  return { tp, fp, fn, precision, recall, f1 };
}

function summarize(tool, res) {
  return {
    tool,
    tp: res.tp.length,
    fp: res.fp.length,
    fn: res.fn.length,
    precision: res.precision,
    recall: res.recall,
    f1: res.f1,
    tpDetails: res.tp.map((m) => ({ file: m.finding.file, line: m.finding.line, type: m.finding.type, gt: m.gt.id })),
    fpDetails: res.fp.map((f) => ({ file: f.file, line: f.line, type: f.type, description: f.description })),
    fnDetails: res.fn.map((g) => ({ id: g.id, file: g.file, line: g.line, type: g.type, description: g.description })),
  };
}

function main() {
  const args = parseArgs(process.argv);
  const target = args.target ? path.resolve(args.target) : process.cwd();
  const misruns = [];

  const gtDoc = readJson(args.gt, 'ground-truth', misruns);
  const gt = gtDoc && Array.isArray(gtDoc.vulnerabilities) ? gtDoc : null;
  if (gtDoc && !gt) misruns.push({ input: 'ground-truth', path: args.gt, error: 'no vulnerabilities[] array' });
  if (!gt) {
    const out = { scores: [], misruns, note: 'no valid ground truth; nothing scored' };
    process.stdout.write(JSON.stringify(out, null, 2) + '\n');
    process.exit(1);
  }

  const scores = [];
  const jobs = [
    ['vantage', args.vantage, loadVantage],
    ['codeql-quality', args.codeql, loadCodeql],
  ];
  for (const [tool, p, loader] of jobs) {
    if (!p) continue;
    const doc = readJson(p, tool, misruns);
    if (doc === null) {
      scores.push({ tool, tp: 0, fp: 0, fn: gt.vulnerabilities.length, precision: null, recall: null, f1: null, error: 'mis-run (see misruns)' });
      continue;
    }
    const loaded = loader(doc, target);
    if (loaded.error) {
      misruns.push({ input: tool, path: p, error: loaded.error });
      scores.push({ tool, tp: 0, fp: 0, fn: gt.vulnerabilities.length, precision: null, recall: null, f1: null, error: loaded.error });
      continue;
    }
    if (loaded.findings.length === 0) {
      misruns.push({ input: tool, path: p, error: 'mis-run suspected: zero findings parsed' });
    }
    scores.push(summarize(tool, scoreFindings(loaded.findings, gt)));
  }

  const out = {
    groundTruth: { corpus: gt.corpus || null, entries: gt.vulnerabilities.length },
    lineTolerance: LINE_TOLERANCE,
    scores,
    misruns,
  };
  const text = JSON.stringify(out, null, 2) + '\n';
  if (args.out) fs.writeFileSync(args.out, text);
  process.stdout.write(text);
}

main();
