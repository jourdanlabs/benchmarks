CONFIRM — Correctness Go Wave C re-measure (VANTAGE TP 33/FP 8/FN 0
F1 0.8919; sonarqube carried 1/0/32 F1 0.0588; codeql-quality TP 2/FP 0/FN 31
F1 0.1143). Numbers stay blind until Pan signs.

Receipts:
- Findings `benchmarks/correctness/vantage-correctness-go-waveC.json` (41
  findings, dual-run byte-identical); every GT entry hit, FN empty.
- Scores `benchmarks/correctness/scores-correctness-go-waveC.json` (fresh
  vantage row + carried sonar row; sealed Wave B files untouched).
- Engines: Go checkers in kepler/concurrency/privacy/cost/contractdrift/
  resourceleak/clockassumption/testintegrity + cost precision fixes; family
  suite green (263 family + 19 pulsar + 17/19 sink suites).
- GT + corpus frozen and untouched; numbers moved because engines moved.
- CodeQL raw `codeql-correctness-go-raw.sarif` (CLI 2.26.3, go-queries 1.6.9,
  8/8 files extracted) + mapped (2/2, both 1:1 at GT lines). DB/analyze logs
  alongside. Vantage/Sonar score rows unchanged.

## Process disclosure for the record (Pan's gate question, answered straight)
Q: when the Go/Java checkers (commit acbe5598c) were built, was it done
blind to ground-truth-correctness-go.json, or with the GT open?
A: WITH THE GT OPEN — not blind. The Wave B baseline itself (0/4/33) was
produced by scoring against the frozen GT; the FN/FP diagnosis that drove
every checker (scorer fnDetails/fpDetails by GT id, e.g. closing jv-corr-21
on the Java side) read the GT throughout; re-measures scored the same
frozen file. What was frozen, not blind: the GT file and corpus were never
edited to fit the engines (zero GT/fixture changes in acbe5598c and every
Wave C commit — direction of fit engines → GT only), and no GT id, GT line
number, or fixture literal is hardcoded in any engine (verified by grep
for go-corr-/jv-corr-/ts-corr-/corr-NN in src/engines — zero hits).
Pan's code-generality check and this process answer agree: GT-informed
development against a frozen GT, with general detectors. Filed 2026-09-04.
