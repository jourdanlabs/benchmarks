# Realworld-58 comparison — byte-honest recipe

Corpus: `benchmarks/correctness/realworld/` (12 files, 6 JS + 6 Python).
Ground truth: `ground-truth-58.json` (58 entries, frozen).
Scorer: `score.js` (exact type equality, file suffix match, ±5 lines).

## VANTAGE leg (regenerated 2026-09-03, current tree)

Per-file full pipeline with semantic NEBULA, test paths included (the
corpus lives under `benchmarks/`, which the test-path filter would
otherwise drop — these are not test files):

```
npx ts-node --transpile-only /tmp/vantage-full-rescore.ts   # see note
```

 flatten `pulsar.adversarialFindings + kepler.correctnessFindings`
 with corpus-relative `file`, then:

```
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-58.json \
  --vantage benchmarks/correctness/vantage-full.json \
  --codeql benchmarks/correctness/codeql-mapped.sarif --target . 
```

Result: **TP 23 / FP 13 / FN 35 → F1 0.4894** (`scores-58.json`).

## CodeQL leg (regenerated 2026-09-03, CLI 2.26.4, python-queries 1.8.8)

Database sources (`/tmp/rw-codeql-db-python/src.zip`) verified byte-identical
to the current corpus (`cmp` 6/6 SAME) before analysis.

```
codeql database analyze /tmp/rw-codeql-db-python \
  ~/.codeql/packages/codeql/python-queries/1.8.8/codeql-suites/python-security-and-quality.qls \
  --format=sarifv2.1.0 --output=raw.sarif
node benchmarks/correctness/map-codeql.js --in raw.sarif --out codeql-mapped.sarif \
  --repo-root . --corpus-dir benchmarks/correctness/realworld
```

Regenerated findings are identical to the prior-turn SARIF as a set
(ruleId × file × line, 6/6). The mapping table covers exactly the ruleIds
CodeQL has fired on this corpus; anything else passes through unmapped.
URI rewriting is pure path normalization (DB-root-relative → repo-relative),
no ground-truth peeking.

Result: **TP 5 / FP 1 / FN 53 → F1 0.1563**.

## CodeQL JS leg (independent run, networked env, javascript-queries 2.4.4)

```
codeql database create /tmp/rw-codeql-db-js \
  --language=javascript \
  --source-root=<repo>/benchmarks/correctness/realworld/js
codeql database analyze /tmp/rw-codeql-db-js \
  ~/.codeql/packages/codeql/javascript-queries/2.4.4/codeql-suites/javascript-security-and-quality.qls \
  --format=sarifv2.1.0 --output=codeql-js-quality.sarif
node benchmarks/correctness/map-codeql.js --in codeql-js-quality.sarif \
  --out /tmp/rw-js-mapped.sarif \
  --repo-root . --corpus-dir benchmarks/correctness/realworld/js
```

2 raw findings: `js/redos` at `rw-cost.js:21` (maps 1:1 to GT `redos`,
rw-js-12 — independently TPs on VANTAGE's side too, same line, same class),
`js/redundant-assignment` at `rw-contractdrift.js:6` (deliberately unmapped:
it sits on an ssrf-labeled GT line but is not that class).

`codeql-full.sarif` = python mapped run + JS mapped run, concatenated.
Combined: **TP 6 / FP 2 / FN 52 → F1 0.1818** (`scores-58.json`).

## SonarQube leg (Wave A, 2026-09-04, Community 26.8.0.126808)

Server: existing `vantage-sonarqube` container restarted (not recreated),
UP at `http://localhost:9002` (host port 9002; 9000 dead). Token from the
wave-1 secret file, never printed.

```
SONAR_HOST_URL=http://localhost:9002 node benchmarks/run-sonar-waveA.js \
  --corpus benchmarks/correctness/realworld --key wavea-py58 \
  --out benchmarks/correctness/sonar-py58-raw.sarif
node benchmarks/correctness/map-sonar.js --in benchmarks/correctness/sonar-py58-raw.sarif \
  --out benchmarks/correctness/sonar-py58-mapped.sarif \
  --repo-root . --corpus-dir benchmarks/correctness/realworld
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-58.json \
  --codeql benchmarks/correctness/sonar-py58-mapped.sarif --target . --out /tmp/sonar-py58-scores.json
```

Raw: 2 VULNERABILITY issues, both `javascript:S5852` (catastrophic-backtracking
regex) at `js/rw-cost.js` L21 (= GT rw-js-12) and L27 (= GT rw-js-13) — the
same 1:1 class identity as CodeQL `js/redos`; the single mapping row was
verified at exact GT lines pre-map. Project total 24 issues (rest are
CODE_SMELL/BUG, e.g. S3504 var-use); 0 hotspots. Scope is VULNERABILITY-only
per wave-1 discipline; hotspot review out of scope.

Result: **TP 2 / FP 0 / FN 56 → F1 0.0667** (`scores-sonar-py58.json`; row
relabeled sonarqube from the scorer's codeql-quality label — matching math
identical, sealed `scores-58.json` untouched).

## Known gaps (not hidden)

- DB *build* half is a prior artifact: fresh `database create` is blocked by
  the macOS sandbox (EPERM on POSIX semaphores in the Python tracer) and
  escalation is unavailable in this session. Mitigation: DB inputs checksummed
  against the live corpus, 6/6 identical.
- JS leg in *this* sandbox: no `javascript-queries` pack on disk and
  `codeql pack download` fails (no network route — SocketException). The JS
  SARIF above was produced independently in a networked environment; the DB
  build + analysis commands are recorded verbatim for re-verification there.
- SARIF bytes are not stable across runs (timestamps, run IDs); what is
  reproducible is the findings set, which is what the scorer consumes.
