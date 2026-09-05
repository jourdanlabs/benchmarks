# Correctness JS+Python comparison — byte-honest recipe (Wave B leg 1)

Corpus: `benchmarks/correctness/corpus/` (14 planted excerpts, 7 bug families
x JS+Python, plus 2 planted test files).
Ground truth: `ground-truth-correctness.json` (67 entries, frozen 2026-09-04).
Scorer: `score.js` UNTOUCHED (exact type equality, file suffix match, ±5 lines).

## GT-first method (the 0.9315 lesson)

Predecessor `ground-truth.json` (68 entries) carries a findings-first note
("verified by running its family engine") and its `scores.json` (0.9315,
self-scored) is REFUSED — not reused, not cited, not opened this wave.
The new GT was authored by reading all 16 files alone: every kept entry has
a construct visible at its cataloged line matching its class; 2 entries CUT
(resourceleak-02: one-shot setTimeout is not a leak; testintegrity-08: the
L23 test does assert via snapshot); 1 ADDED (testintegrity-10: vacuous
`assert True` at test_correctness.py L20). No engine, scanner, or analyzer
ran on this corpus before GT freeze — first tool contact follows.
Scope is corpus/ only: realworld_py fold-in DECLINED (those correctness
shapes already live in ground-truth-58.json; folding would double-count).
Residual circularity (planted shapes match family-engine shapes) is flagged;
Pan rules on interpretation. Generator: /tmp/waveB-gt1.py (mechanical).

## VANTAGE leg (dual-run byte-identical, 81 findings)

Per-file full pipeline with semantic NEBULA, test paths included
(runner: /tmp/waveB-run1.ts — same flatten as the security legs:
pulsar.adversarialFindings + kepler.correctnessFindings, which already merges
all 8 family engines):

```
npx ts-node --transpile-only /tmp/waveB-run1.ts a   # + repeat b, cmp
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-correctness.json \
  --vantage benchmarks/correctness/vantage-correctness-full.json --target . --out <scores>
```

Result: **TP 66 / FP 15 / FN 1 → F1 0.8919** (`scores-correctness-jspy.json`).
The single FN is the added testintegrity-10 (engine does not flag assert
True — genuine blind FN). FPs include the two predicted cut sites (timer-leak
L5, assertion-free L23 — engine over-fires, honestly counted), NEBULA
security-type cross-fires, and cross-family shape fires.

AUDIT MISSES (disclosed, GT frozen, not amended): privacy_js.js L9
(console.log after module-level throw) and cost_py.py L11 (def walk after an
infinite while-True) are genuinely unreachable — Vantage AND CodeQL both fire
there. The discipline (GT first, findings after, never reverse) costs two FPs
per incumbent here; that is the point of the discipline.

## CodeQL leg (local, CLI 2.26.3, python-queries 1.8.8, javascript-queries 2.4.4)

Fresh DBs on the correctness corpus (the 58-wave DBs cover a different
source root). Python DB inputs checksummed 8/8 identical; both DBs created
clean (the 58-wave EPERM blocker is gone this session):

```
codeql database create /tmp/waveB-codeql-db-py --language=python --source-root=benchmarks/correctness/corpus
codeql database create /tmp/waveB-codeql-db-js --language=javascript --source-root=benchmarks/correctness/corpus
codeql database analyze /tmp/waveB-codeql-db-py <python-queries>/codeql-suites/python-security-and-quality.qls \
  --format=sarifv2.1.0 --output=codeql-correctness-py-raw.sarif
codeql database analyze /tmp/waveB-codeql-db-js <javascript-queries>/codeql-suites/javascript-security-and-quality.qls \
  --format=sarifv2.1.0 --output=codeql-correctness-js-raw.sarif
node benchmarks/correctness/map-codeql-correctness.js --in <raw> --out <mapped> \
  --repo-root . --corpus-dir benchmarks/correctness/corpus
```

10 py + 5 js raw findings, every mapping row verified 1:1 at GT lines
pre-map. New mapper file (sealed security mapper untouched — one rule maps
per-corpus: py/file-not-closed→open-leak here). Deliberately unmapped:
py/return-or-yield-outside-function (literally true, wrong class — S4790
precedent); py/empty-except→swallowed-error leaves the test L18 hit an
honest FP (exact-type precedent from the Vantage leg).

Result: **TP 9 / FP 6 / FN 58 → F1 0.2195**. Combined SARIF
`codeql-correctness-full.sarif` = py + js mapped runs concatenated.

## SonarQube leg (Community 26.8.0.126808, project waveb-jspy)

Scored set PRE-COMMITTED (before scan, relayed timestamped): BUG only — the
correctness-relevant class. Driver flag `--types` added to
`benchmarks/run-sonar-waveA.js` (tooling, not scoring):

```
SONAR_HOST_URL=http://localhost:9002 node benchmarks/run-sonar-waveA.js \
  --corpus benchmarks/correctness/corpus --key waveb-jspy --types BUG \
  --out benchmarks/correctness/sonar-correctness-raw.sarif
node benchmarks/correctness/map-sonar-correctness.js --in <raw> --out <mapped> \
  --repo-root . --corpus-dir benchmarks/correctness/corpus
```

8 BUG issues, 5 mapping rows verified 1:1 pre-map (new mapper file, sealed
mapper untouched). python:S2711 deliberately unmapped (same class-mismatch
reasoning as CodeQL's return-or-yield rule). Unscored context (disclosed, not
scored): VULNERABILITY 0, CODE_SMELL 9, HOTSPOT 0.

Result: **TP 5 / FP 3 / FN 62 → F1 0.1333** (row relabeled sonarqube from the
scorer's codeql-quality label — matching math identical).

## Wave C re-measure (2026-09-03, frozen GT, Wave C engines)
Same runner pattern (/tmp/waveB-run-jspy.ts — runPipeline per file,
adversarial + kepler correctness findings), same GT
(ground-truth-correctness.json, 67 entries), same scorer.
Result: **TP 66 / FP 13 / FN 1 → F1 0.9041**
(`scores-correctness-jspy-waveC.json`; findings
`vantage-correctness-jspy-waveC.json`, 79 findings, dual-run
byte-identical; codeql/sonar rows carried unchanged).
Diff vs Wave B, itemized: 2 unguarded-recursion over-fires REMOVED
(contractdrift_js.js:14, resourceleak_py.py:4), ZERO added. Same 66 TP
entries, same single FN (testintegrity-10 tautological-assert).
