CONFIRM — Correctness JS+Python (VANTAGE TP 66/FP 15/FN 1 F1 0.8919;
codeql-quality TP 9/FP 6/FN 58 F1 0.2195; sonarqube TP 5/FP 3/FN 62 F1 0.1333).

Receipts (Wave B leg 1, GT-first):
- GT `benchmarks/correctness/ground-truth-correctness.json`: 67 entries,
  unique ids, authored by code reading alone; predecessor + 0.9315 refused.
- Vantage `benchmarks/correctness/vantage-correctness-full.json`: 81 findings,
  dual-run byte-identical; every TP line-attributed (verified in tpDetails).
- CodeQL raws `codeql-correctness-py/js-raw.sarif` (fresh local DBs, inputs
  checksummed) + `codeql-correctness-full.sarif` (mapped, 13/15 rows,
  2 honest passthroughs).
- Sonar `sonar-correctness-raw.sarif` (+ .issues/.rules JSON) + mapped:
  8 BUG issues, mapped=6 passthrough=2; BUG-only scope pre-committed.
- Mappers `map-codeql-correctness.js` + `map-sonar-correctness.js` (new files;
  sealed security mappers untouched). Driver `--types` flag added.
- Scores `scores-correctness-jspy.json` (all three rows + provenance).
- Audit misses filed, not fixed: privacy_js L9, cost_py L11 (both incumbents
  agree they are unreachable; GT frozen pre-contact stands).
- Residual circularity flagged: planted shapes match family-engine shapes;
  interpretation is Pan's call.

## Wave C re-measure (2026-09-03, frozen GT, Wave C engines)
- Vantage-C (WaveC): TP 66 / FP 13 / FN 1 → P 0.8354 R 0.9851 F1 0.9041 (byte-identical e1/e2; codeql/sonar carried)
- Delta vs Wave B: 2 bogus unguarded-recursion FPs out, nothing added; same TP set, same single FN.
- Verdict text above (baseline section) unchanged.
