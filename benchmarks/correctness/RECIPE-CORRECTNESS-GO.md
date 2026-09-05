# Correctness Go comparison — byte-honest recipe (Wave B leg 2, partial)

Corpus: `benchmarks/correctness/correctness-go/` (8 files, package
correctness, stdlib only, all 8 bug families transliterated to Go-idiomatic
shapes).
Ground truth: `ground-truth-correctness-go.json` (33 entries, frozen
2026-09-04, generator /tmp/waveB-gt2.py with line-content self-checks).
Scorer: `score.js` UNTOUCHED.

## GT-first method

Corpus + GT designed together from the bug-class spec (construction, not
tool output): canonical textbook instances in Go shapes (empty if-err
blocks, map check-then-set without mutex, log.Printf of request objects,
per-iteration http.Get, doc-contradicting panic/write/truthy, unstopped
Ticker, time.After in loop, unclosed resp.Body, wall-clock branches,
hardcoded time.Date, sleep-as-readiness, stub-exercising/assertion-free/
golden-only/swallowing/vacuous Go tests). No engine, scanner, or analyzer
ran on this corpus before freeze; the corpus is not iterated against tool
output afterward. Types reuse exactly the leg-1 family taxonomy (no new
classes invented for Go). Residual circularity flagged; Pan rules.

## VANTAGE leg (dual-run byte-identical, 4 findings)

Same flatten as leg 1 (runner: /tmp/waveB-run-go.ts):

```
npx ts-node --transpile-only /tmp/waveB-run-go.ts a   # + repeat b, cmp
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-correctness-go.json \
  --vantage benchmarks/correctness/vantage-correctness-go-full.json --target . --out <scores>
```

Result: **TP 0 / FP 4 / FN 33 → F1 0** (`scores-correctness-go.json`).
Family engines fire ZERO on Go (design evidence already showed Go patterns
in METEOR but no family behavior — now measured, not assumed); the only
findings are 2 NEBULA SSRF shapes x2 rules (cost L25, resourceleak L22),
wrong-class FPs. Coverage gap filed, not hidden.

## SonarQube leg (Community 26.8.0.126808, project waveb-cgo, BUG scope)

```
SONAR_HOST_URL=http://localhost:9002 node benchmarks/run-sonar-waveA.js \
  --corpus benchmarks/correctness/correctness-go --key waveb-cgo --types BUG \
  --out benchmarks/correctness/sonar-correctness-go-raw.sarif
node benchmarks/correctness/map-sonar-correctness.js --in <raw> --out <mapped> \
  --repo-root . --corpus-dir benchmarks/correctness/correctness-go
```

Raw: 1 BUG issue — go:S1763 (unreachable) at kepler_go.go L20, GT
go-corr-04 unreachable-code L21 (rule flags the return, GT the dead
statement — same site). Single mapping row verified pre-map.

Result: **TP 1 / FP 0 / FN 32 → F1 0.0588** (row relabeled sonarqube).

## CodeQL leg (RAN 2026-09-04, CLI 2.26.3, go-queries 1.6.9)

Compile check: one-module `go build ./...` fails on planted name collisions
across files (`poll`/`load`/`get` redeclared). Per-file `go build` / `go test -c`
succeeds for all 8 files (temp module copy; corpus untouched, no go.mod
written into the freeze). DB created from that per-file command. Extractor
coverage: 8/8 Go files.

```
export PATH="/Users/sokpyeon/sdk/go/bin:/Users/sokpyeon/tools/codeql:$PATH"
# temp module copy of the frozen corpus — go.mod lives only under /tmp
codeql database create /tmp/waveB-cgo-db --language=go \
  --source-root=/tmp/waveB-cgo-mod --overwrite \
  --command=/tmp/waveB-cgo-build.sh
codeql database analyze /tmp/waveB-cgo-db \
  ~/.codeql/packages/codeql/go-queries/1.6.9/codeql-suites/go-security-and-quality.qls \
  --format=sarifv2.1.0 --output=benchmarks/correctness/codeql-correctness-go-raw.sarif
node benchmarks/correctness/map-codeql-correctness.js \
  --in benchmarks/correctness/codeql-correctness-go-raw.sarif \
  --out benchmarks/correctness/codeql-correctness-go-mapped.sarif \
  --repo-root . --corpus-dir benchmarks/correctness/correctness-go
```

2 raw findings, both verified 1:1 at GT lines before mapping:
`go/unreachable-statement` kepler_go.go:21 = go-corr-04 unreachable-code;
`go/index-out-of-bounds` kepler_go.go:13 = go-corr-02 off-by-one.
Mapped=2 passthrough=0. Vantage/Sonar rows in the scores files left
byte-identical; CodeQL row merged in (scorer overwrite would have dropped
Sonar).

Result: **TP 2 / FP 0 / FN 31 → F1 0.1143** (`scores-correctness-go.json`
and carried into `scores-correctness-go-waveC.json`).

## Wave C re-measure (new engines, frozen GT, 2026-09-04)

Go detectors in all 8 family engines + cost precision fixes (recursion
own-body window incl. single-line-def fix, paid-call loop-body window, Go
select-loop retry exemption). Dual-run byte-identical (c2/c3).

Result: **TP 33 / FP 8 / FN 0 → F1 0.8919** (`scores-correctness-go-waveC.json`;
GT untouched, corpus untouched). Moved from 0/4/33 because engines moved —
the honest direction. FPs, all filed: KEPLER swallowed-error L27 in the test
file (testintegrity's test-scoped twin TPs the same line), genuinely
assertion-free TestRisky L26, 4 NEBULA ssrf cross-fires, 2 genuinely
unclosed response bodies in cost_go (real extras the GT does not catalog).

## Corpus checksums (sha256, 2026-09-04)

```
a8ee742d6bbf033d9e59c0aabfc4321e3572bc4d9a12027647a04dc5ad43cc79  clockassumption_go.go
e3eb15aa8bec1a5e5aab8da4473a76b1378093a49020837a025961cbf1ffee6d  concurrency_go.go
4432d4ed0f01238db69913831ccdcb52ecd37faba7af4508944493822154b455  contractdrift_go.go
3bba81b3b140798ac8dd8ba8eae4744dec163a8bcaea61ec1d3d9796603b5d42  correctness_go_test.go
35fd48d81a4606208756ebd57ad611a3f67f7cebf84c34aa6667a79930b2671d  cost_go.go
204ec52f481e9f1e59f749dd8280c5c9adf94bc667b1a2cd765b1295bc1e193d  kepler_go.go
0afa38057fadcc2d4e725e2fa6f3d372d688f4aa9df801d0bd410cf09589e165  privacy_go.go
f1082eec012986c6f3def28e293c9cda7819b7d10cd83314e3a47f5a257a0bb8  resourceleak_go.go
```
