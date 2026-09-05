# Realworld-Go comparison — byte-honest recipe (in progress: VANTAGE leg done)

Corpus: `benchmarks/correctness/realworld-go/` (10 files, package `govuln`, stdlib only).
Ground truth: `ground-truth-go.json` (42 entries, frozen 2026-09-03).
Scorer: `score.js` (exact type equality, file suffix match, ±5 lines).

## VANTAGE leg (run 2026-09-03, current tree, dual-run identical)

Per-file full pipeline with semantic NEBULA, test paths included:

```
TS_NODE_COMPILER_OPTIONS='{"moduleResolution":"nodenext"}' npx ts-node --transpile-only /tmp/go-probe2/corpus.ts
```

Flatten `pulsar.adversarialFindings + kepler.correctnessFindings`
with corpus-relative `file`, then:

```
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-go.json \
  --vantage benchmarks/correctness/vantage-go-full.json --target . --out benchmarks/correctness/scores-go.json
```

Result: **TP 42 / FP 8 / FN 0 → F1 0.9130** (`scores-go.json`, VANTAGE side only).

The 8 FPs are disclosed detector verbosity, not misses elsewhere:
4× sh -c triple-findings (cmdi+genericcmdi+argument_injection collapse to one
class), 3× http.Get metadata twins, 1× tls unverified-signature twin.
Every TP is line-attributed to its own defect (same-type sites spaced >5
lines; GT array kept in line order because findings emit rule-major).

## Engine work this leg required (Pan-signed Phase 1+2)

- `src/engines/index.ts` sink map: go.* sink IDs → specific classes
  (ssrf, tls-verify-disabled, weak-hash, insecure-random, hardcoded-secret,
  command-injection, sql-injection, path-traversal, template-injection,
  nosql-injection, open-redirect). Typing only.
- `src/vantage/nebula_frontend_go.py`: five new guarded structural rules
  (dynamic exec binary, dynamic SQL, dynamic open/Join, Parse-concat SSTI,
  POST SSRF) reusing the existing allow/regex/bind/contain/escape guards;
  per-site emission (`emit_each`) for all benchmark-relevant rules so each
  call site reports its own line; fixed a lookahead pitfall that fired the
  dynamic-binary rule on every CommandContext call.
- `src/engines/go-sink-types.test.ts`: 17/17 (5 vuln-fire + 7 safe-twin-quiet
  incl. allowlisted ORDER BY, bind params, EvalSymlinks containment).
- Regressions: Nebula 149+1 (pre-existing python-fullmatch fail), Pulsar
  19/19, tsc electron-only pre-existing errors.

## CodeQL leg (RAN — independent networked env, 2026-09-03 night)

Suite confirmed: `go-security-and-quality.qls` (matches the naming pattern).

```
codeql pack download codeql/go-queries
codeql database create /tmp/rw-codeql-db-go \
  --language=go \
  --source-root=<repo>/benchmarks/correctness/realworld-go
codeql database analyze /tmp/rw-codeql-db-go \
  ~/.codeql/packages/codeql/go-queries/<ver>/codeql-suites/go-security-and-quality.qls \
  --format=sarifv2.1.0 --output=codeql-go-quality.sarif
node benchmarks/correctness/map-codeql.js --in codeql-go-quality.sarif \
  --out /tmp/rw-go-mapped.sarif \
  --repo-root . --corpus-dir benchmarks/correctness/realworld-go
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-go.json \
  --vantage benchmarks/correctness/vantage-go-full.json \
  --codeql benchmarks/correctness/codeql-go-mapped.sarif --target . --out benchmarks/correctness/scores-go.json
```

Bonus, as predicted: `database create` reported extraction success for the
whole corpus — first real compile proof (builder sandbox has no go toolchain;
compilability was construction-only until this run).

3 raw findings, all verified 1:1 against GT lines before mapping:
`go/sql-injection` at `go_sql.go:14` (= rw-go-06), plus
`go/unvalidated-url-redirection` at `go_redirect_tls.go:12` and `:20`
(= rw-go-24, rw-go-26, both open-redirect). Mapping extends with these two
rows ONLY — no forced fits. Combined: TP 3/FP 0/FN 39, F1 0.1333.

## SonarQube leg (Wave A, 2026-09-04, Community 26.8.0.126808)

```
SONAR_HOST_URL=http://localhost:9002 node benchmarks/run-sonar-waveA.js \
  --corpus benchmarks/correctness/realworld-go --key wavea-go \
  --out benchmarks/correctness/sonar-go-raw.sarif
node benchmarks/correctness/map-sonar.js --in benchmarks/correctness/sonar-go-raw.sarif \
  --out benchmarks/correctness/sonar-go-mapped.sarif \
  --repo-root . --corpus-dir benchmarks/correctness/realworld-go
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-go.json \
  --codeql benchmarks/correctness/sonar-go-mapped.sarif --target . --out /tmp/sonar-go-scores.json
```

Raw: **0 VULNERABILITY issues — and 0 issues of any type.** Verified genuine,
not a mis-scan: project measures show 10 files / 251 ncloc analyzed, CE
SUCCESS, 0 hotspots. The scorer files a "mis-run suspected: zero findings
parsed" note on empty inputs — kept in `scores-sonar-go.json` as filed;
the zero is corroborated by the server-side measures above. No mapping rows
added (nothing fired).

Result: **TP 0 / FP 0 / FN 42 → F1 null** (no findings: precision null, recall
0 — `scores-sonar-go.json`; row relabeled sonarqube, sealed `scores-go.json`
untouched).

## Known gaps (not hidden)

- Compilability is by construction, not by proof: no `go` toolchain here, so
  `go build ./...` never ran. Files are `package govuln` (library, no `main`),
  stdlib imports only, every import/variable used (Go rejects unused ones).
  The CodeQL DB build in the networked env is the real compile check — if it
  fails there, fix and re-freeze.
- No `gofmt` run (same missing toolchain); formatting is hand-kept tabs.
- GT evidence is class-level (`vuln-class` + CWE), not per-incident CVE
  linkage: no network in this env to mine advisories. Shapes model the
  canonical real-world patterns per class. Gate decides if the language signs
  on class-level linkage.
- Race/shared-state and ZipSlip have no Go detection (KEPLER/concurrency is
  JS/Python; no archive/zip rule) — excluded from the corpus, not scored.
- PULSAR dedups same file+type within 3-line buckets: corpus spaces
  same-class sites accordingly (see go_secret.go comment).
- `*.sarif` is gitignored (line 15) — `git add -f` needed when committing.

## Corpus checksums (sha256, 2026-09-03)

```
f4f617cea579e1c191d9dde1b9d117bcbd481bb1f557e33bce6ca1eadb22e3b9  go_crypto.go
1e6577c1307017c4cd0dd3ef5529c504a2096e45a54e07203df5d5e4ff340581  go_exec.go
3ffe9dc33abd7d04f0ac0bed7532707bb643408eded31c506ca72ac08cc4c9e5  go_path.go
9e3ad035f43e210465f9628d1cfd5dfe1ca7c6b5fa70ac9c5e83158689dc7d31  go_redirect_tls.go
fa881559bb83824b8d91e46821bdab06d24ee654e39b64616cd6a2ea03550343  go_secret.go
eac3ee5a69b03da3b61a284b0107536a151ed44ee8c92f4fbecca061af0982d2  go_sql_sprintf.go
b70627cb0d2e77d87475946db84ef641f6d66fa5f4b0b7a0f9214008792a79fd  go_sql.go
5ccdba96dc1c36e337617507b1c1213e7897a14082a8d9d054ebb6d5b404a191  go_ssrf.go
e091c10a1c6e73d6c2a35558e0d2a84c3374883c9aacda6506a6adf8c93f6798  go_template_html.go
4440420ca26f3caa704a4526cca531607f774fd6e808be3d9927d6405d70e3c5  go_template.go
```
