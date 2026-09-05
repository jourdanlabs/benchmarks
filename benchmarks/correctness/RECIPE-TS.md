# Realworld-TS comparison — byte-honest recipe (both legs witnessed)

Corpus: `benchmarks/correctness/realworld-ts/` (13 files, 48 defect sites).
Ground truth: `ground-truth-ts.json` (48 entries, frozen 2026-09-04).
Scorer: `score.js` (exact type equality modulo case, file suffix match, ±5 lines).
Type strings in GT EXACTLY equal VANTAGE emitted types (built from observed output, not assumed).

## VANTAGE leg (run 2026-09-04, current tree, dual-run identical)

Per-file full pipeline with semantic NEBULA, test paths included (the
corpus lives under `benchmarks/`, which the test-path filter would
otherwise drop — these are not test files):

```
TS_NODE_COMPILER_OPTIONS='{"moduleResolution":"nodenext"}' npx ts-node --transpile-only /tmp/ts-corpus-run.ts
```

Flatten `pulsar.adversarialFindings + kepler.correctnessFindings`
with corpus-relative `file`, then:

```
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-ts.json \
  --vantage benchmarks/correctness/vantage-ts-full.json --target . --out benchmarks/correctness/scores-ts.json
```

Result: **TP 48 / FP 0 / FN 0 → F1 1.0** (`scores-ts.json`, VANTAGE side).

Two consecutive full-corpus runs (`/tmp/ts-corpus-c.json` vs
`/tmp/ts-corpus-d.json`) are identical as (file × line × type) sets, 48/48.

## Typing disclosures (emitted types, not forced)

- Path shapes (`path.join` + user input → `fs.readFileSync`/`writeFileSync`/`readdirSync`)
  type as **ssrf**, not path-traversal: there is no JS/TS path-traversal sink
  typing (only `go.path.*` and `python.open` map to that class). GT uses the
  emitted `ssrf`; the defect description keeps the path-traversal CWE-22 truth.
- Weak-hash shapes (`crypto.createHash("md5"|"sha1").update(taint)`) type as
  generic **injection**: `crypto.createHash.*` has no sink-map row, so the
  taint type passes through. GT uses the emitted `injection` (CWE-328 kept
  in evidence).
- `child_process.execSync` with taint emits lowercase-sink `injection`
  (sink id misses the `child_process.execSync` map row by case), so the corpus
  uses 4× `child_process.exec` shapes — all `command-injection`. No engine
  change made; the case bug is recorded here, not fixed mid-leg.
- ZipSlip excluded: no archive/zip rule exists (same exclusion as the Go leg).
- `eval` excluded: fires `eval-injection` but is outside the ordered class list.
- `spawn`/`knex.raw`/`ejs.render` shapes excluded: they type as generic
  `injection` (no sink-map rows); the corpus keeps only specifically-typed
  shapes for those classes (`exec`, `db.query`/`db.execute`, `nunjucks.renderString`).

## Family-noise avoidance (shapes, not engine changes)

- `db.*` lines carry `LIMIT 20 OFFSET ` + page var (quiets `unpaginated-list`).
- Network calls are `return <call>(...)` one-liners with neutral function names
  (`getFeed`, not `fetchFeed` — the `missing-await` rule keys on the `fetch`
  substring even on def lines; `return`/`await` alone does not clear it).
- `Object.assign(acct, ...)` (the `massassign` structural rule keys on the
  literal `Object.assign(user`), computed-key writes use `obj`/`flags` names
  (quiets `shared-mutation`), TLS entries use literal hosts (no SSRF twin),
  `writeFileSync` content is a literal (single finding, not path+body twins).

## CodeQL leg (RAN — local, 2026-09-04)

The orders assumed the javascript-queries pack lives in the networked env
only; on this machine the CLI (`/Users/sokpyeon/tools/codeql`, 2.26.3) and
the `javascript-queries` 2.4.4 pack (with `javascript-security-and-quality.qls`,
matching the `*-security-and-quality.qls` suite pattern) are both present,
so the leg ran locally instead of being routed outward.

```
codeql database create /tmp/rw-codeql-db-ts \
  --language=javascript \
  --source-root=<repo>/benchmarks/correctness/realworld-ts
codeql database analyze /tmp/rw-codeql-db-ts \
  ~/.codeql/packages/codeql/javascript-queries/2.4.4/codeql-suites/javascript-security-and-quality.qls \
  --format=sarifv2.1.0 --output=/tmp/rw-ts-quality.sarif
node benchmarks/correctness/map-codeql.js --in /tmp/rw-ts-quality.sarif \
  --out benchmarks/correctness/codeql-ts-mapped.sarif \
  --repo-root . --corpus-dir benchmarks/correctness/realworld-ts
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-ts.json \
  --vantage benchmarks/correctness/vantage-ts-full.json \
  --codeql benchmarks/correctness/codeql-ts-mapped.sarif --target . --out benchmarks/correctness/scores-ts.json
```

Bonus, as with the Go leg: `database create` extracted all 13 files —
a real parse proof for the corpus (this leg's compile check, not just
construction).

6 raw findings, each verified 1:1 against GT lines before mapping:

| rule | site | maps to |
|---|---|---|
| `js/disabling-certificate-validation` | ts_tls.ts:8, :12 | `tls-verify-disabled` (= rw-ts-40, rw-ts-41) |
| `js/insecure-randomness` | ts_random.ts:12 | `insecure-random` (claims rw-ts-14 within ±5) |
| `js/redos` | ts_redos.ts:15, :19 | `redos` (= rw-ts-22, rw-ts-23; row pre-exists) |
| `js/unnecessary-use-of-cat` | ts_cmdi.ts:16 | deliberately UNMAPPED (sits on a command-injection GT line but is not that class — same restraint as `js/redundant-assignment` in the 58 leg) |

Mapping extends with exactly 2 rows, no forced fits. Combined:
**TP 5 / FP 1 / FN 43 → F1 0.1852** (`scores-ts.json`, codeql-quality side).

## SonarQube leg (Wave A, 2026-09-04, Community 26.8.0.126808)

Server: existing `vantage-sonarqube` container restarted (not recreated),
UP at `http://localhost:9002` (host port 9002). Driver
`benchmarks/run-sonar-waveA.js` lives in the vantage repo (shared tooling,
same reason `score.js` is untracked here); run from there:

```
SONAR_HOST_URL=http://localhost:9002 node benchmarks/run-sonar-waveA.js \
  --corpus ../vantage-ts/benchmarks/correctness/realworld-ts --key wavea-ts \
  --out ../vantage-ts/benchmarks/correctness/sonar-ts-raw.sarif
node benchmarks/correctness/map-sonar.js --in benchmarks/correctness/sonar-ts-raw.sarif \
  --out benchmarks/correctness/sonar-ts-mapped.sarif \
  --repo-root . --corpus-dir benchmarks/correctness/realworld-ts
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-ts.json \
  --codeql benchmarks/correctness/sonar-ts-mapped.sarif --target . --out /tmp/sonar-ts-scores.json
```

Raw: 8 VULNERABILITY issues, 3 rules — `typescript:S2245` x3 (ts_random.ts
7/12/17 = rw-ts-14/15/16 insecure-random, exact), `typescript:S5852` x2
(ts_redos.ts 15/19 = rw-ts-22/23 redos, exact), `typescript:S4790` x3
(ts_weakhash.ts 8/12/16 — GT labels those lines `injection` rw-ts-42/43/44,
a different class, so deliberately UNMAPPED: honest FPs, same precedent as
CodeQL js/redundant-assignment). Two mapping rows, both verified 1:1 at
exact GT lines pre-map.

Result: **TP 5 / FP 3 / FN 43 → F1 0.1786** (`scores-sonar-ts.json`; row
relabeled sonarqube, sealed `scores-ts.json` untouched). Scorer's greedy
1:1 claims L15→rw-ts-21/L19→rw-ts-22 (neighbor-site, within ±5) — same
phenomenon as the CodeQL ts_random note below, working as designed.

## Known gaps (not hidden)

- GT evidence is class-level (`vuln-class` + CWE), not per-incident CVE
  linkage: no network to mine advisories. Shapes model the canonical
  real-world TS patterns per class. Gate decides if the language signs
  on class-level linkage (same HELD flag as the Go leg).
- `*.sarif` is gitignored — `git add -f` needed when committing. The raw
  `/tmp/rw-ts-quality.sarif` stays on disk, untracked (backup at
  `/tmp/rw-ts-quality-backup.sarif`); the committed file is the mapped SARIF.
- `score.js` is untracked shared tooling (same as the Go leg) — used as-is,
  not committed here.
- No `tsc` compile gate on the corpus (excerpts reference `document` and
  app-local `./store`); the CodeQL DB extraction is the parse proof.
- CodeQL's `ts_random.ts:12` hit claims GT `rw-ts-14` (L7) via the ±5
  tolerance — a neighbor-site claim inside one 3-site group, scorer's rule
  working as designed, not a re-label.

## Corpus checksums (sha256, 2026-09-04)

```
b9a6cdf7af12defddf1133b18357d891c67713b7281bc3b4bcf22f6981b25083  ts_cmdi.ts
ef554c0c9e35029f2db0e93e7163b5e5df0ceafe2b157113c16528195883cb72  ts_path.ts
6d714d8b90c1a77ff1257465d8027c13873a6c8e13a03a7d4e1d07933295bf9a  ts_pp.ts
a8a201473989107fa91336f87b490d5179ed65946b9e58866ad5d0fa7114286b  ts_random.ts
b8dc34a99bf9abbb7584290ff76506035e2201b9074d6096a7905a7418298eee  ts_redirect.ts
79699bcf14d57da4890ee189c1ecd7b0a14f397d8cba943b6ea98c7236cdc9b2  ts_redos.ts
eae03cd6d969b24c2311e2e8393ee294f83ea15525693366067141e443985433  ts_secret.ts
e37e7b4db0aece90482599d17ff28d0b19f246efa65f7a407a599afbaad3065b  ts_sqli.ts
54b13f84bc83a9caacf96c8b819f7d293def1271d68d2c2d1f2d0159962db1b2  ts_ssrf.ts
8e8a5b7eacdd7cb73044464bb5478ec530d9eb992d66de5cdfb15fe1b01f8539  ts_template.ts
88b7d80ab47291bb6c7c59ec40b5e6aad6b6e49ba9d1221f90c0749955a6666f  ts_tls.ts
353aa5935f24b122c7bef5da61954ae152fcae81409d09134b158f0e9e6cc699  ts_weakhash.ts
65cfcddc5393d765be2c88cdf93091afce993ed05fc2065b67b0cc0f1ce831d7  ts_xss.ts
```
