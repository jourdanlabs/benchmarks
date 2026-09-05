# Correctness Java comparison — byte-honest recipe (Wave B leg 3, partial)

Corpus: `benchmarks/correctness/correctness-java/` (8 files, one public
class each, stdlib only, default package — same constraints as the security
Java corpus).
Ground truth: `ground-truth-correctness-java.json` (33 entries, frozen
2026-09-04, generator /tmp/waveB-gt3.py with line-content self-checks).
Scorer: `score.js` UNTOUCHED.

## GT-first method

Corpus + GT designed together from the bug-class spec (construction, not
tool output): canonical textbook instances in Java-idiomatic stdlib-only
shapes (empty catch, containsKey-then-put on a static map, Logger of request
objects, per-item HttpClient send, doc-contradicting throw/write/truthy,
unshut-down scheduler, unclosed Files.lines stream, listener without
removal, Instant branches, hardcoded LocalDate, Thread.sleep readiness,
stub-exercising/assertion-free/golden-only/swallowing/vacuous tests). No
engine, scanner, or analyzer ran on this corpus before freeze; the corpus is
not iterated against tool output afterward. Types reuse exactly the leg-1
family taxonomy. Residual circularity flagged; Pan rules.

## VANTAGE leg (dual-run byte-identical, 3 findings)

Same flatten as leg 1 (runner: /tmp/waveB-run-java.ts):

```
npx ts-node --transpile-only /tmp/waveB-run-java.ts a   # + repeat b, cmp
node benchmarks/correctness/score.js --gt benchmarks/correctness/ground-truth-correctness-java.json \
  --vantage benchmarks/correctness/vantage-correctness-java-full.json --target . --out <scores>
```

Result: **TP 0 / FP 3 / FN 33 → F1 0** (`scores-correctness-java.json`).
Family engines fire ZERO on Java; the only findings are NEBULA cross-fires
(2 ssrf on CostCorr L13/L29, 1 xss on PrivacyCorr L13), wrong-class FPs.
Coverage gap filed, not hidden — same shape as the Go leg.

## SonarQube leg (Community 26.8.0.126808, project waveb-cjava, BUG scope)

```
SONAR_HOST_URL=http://localhost:9002 node benchmarks/run-sonar-waveA.js \
  --corpus benchmarks/correctness/correctness-java --key waveb-cjava --types BUG \
  --out benchmarks/correctness/sonar-correctness-java-raw.sarif
node benchmarks/correctness/map-sonar-correctness.js --in <raw> --out <mapped> \
  --repo-root . --corpus-dir benchmarks/correctness/correctness-java
```

Raw: 2 BUG issues — java:S2189 (infinite loop) at CostCorr.java L28 =
jv-corr-14 uncapped-retry; java:S2095 (resources should be closed) at
ResourceLeakCorr.java L20 = jv-corr-23 unclosed-handle. Both mapping rows
verified exact pre-map.

Result: **TP 2 / FP 0 / FN 31 → F1 0.1143** (row relabeled sonarqube).

## CodeQL leg (RAN 2026-09-04, CLI 2.26.3, java-queries 1.11.8)

JDK: CodeQL extractor `javac 26.0.1` (`java.net.http` present; the slim
osx64/java 21 bundle is not a full JDK). One-shot `javac *.java` fails on
the planted unreachable in KeplerCorr.java:20 (= jv-corr-04). Per-file
javac: 7/8 compile, KeplerCorr is the expected fail. DB created from that
per-file command. Extractor coverage: 8/8 Java files (KeplerCorr still
extracted).

```
export JAVA_HOME=/Users/sokpyeon/tools/codeql/java/tools/osx64/jdk-extractor-java
export PATH="$JAVA_HOME/bin:/Users/sokpyeon/tools/codeql:$PATH"
codeql database create /tmp/waveB-cjava-db --language=java \
  --source-root=benchmarks/correctness/correctness-java --overwrite \
  --command=/tmp/waveB-cjava-build.sh
codeql database analyze /tmp/waveB-cjava-db \
  ~/.codeql/packages/codeql/java-queries/1.11.8/codeql-suites/java-security-and-quality.qls \
  --format=sarifv2.1.0 --output=benchmarks/correctness/codeql-correctness-java-raw.sarif
node benchmarks/correctness/map-codeql-correctness.js \
  --in benchmarks/correctness/codeql-correctness-java-raw.sarif \
  --out benchmarks/correctness/codeql-correctness-java-mapped.sarif \
  --repo-root . --corpus-dir benchmarks/correctness/correctness-java
```

10 raw findings. Mapped 2, both verified before mapping:
`java/comparison-with-nan` KeplerCorr.java:15 = jv-corr-03 nan-compare;
`java/index-out-of-bounds` KeplerCorr.java:13 = jv-corr-02 off-by-one
(GT is the `i <= length` at L12; rule flags the access — same site).
Deliberately unmapped (passthrough=8): `java/unused-parameter` (not in
vocab) and `java/call-to-object-tostring` at PrivacyCorr.java:9 (GT types
that line object-in-log; default-toString is a different class).
Vantage/Sonar rows left byte-identical; CodeQL row merged in.

Result: **TP 2 / FP 8 / FN 31 → F1 0.0930** (`scores-correctness-java.json`
and carried into `scores-correctness-java-waveC.json`).

## Post-freeze compilability fix (disclosed, measurement-neutral)

Authoring miss caught during Wave C compile audit: `data` was undeclared in
ContractDriftCorr.java (would have blocked the queued javac leg). Fixed with
two SAME-LINE edits (zero line shifts — GT lines and all finding lines
intact): L2 import line gained `import java.util.Map;`, L6 field line gained
the `data` declaration. Neutrality proof: with HEAD engines stashed back in,
a full Vantage re-run on the edited corpus yields the same 3 sites at the
same lines with zero findings on the edited file (the only delta vs the
sealed file is the pre-existing worktree-vs-HEAD NEBULA type vocabulary —
ssrf/xss vs injection — from the uncommitted Java security engine work the
sealed leg ran with; see Vantage recipe note below). Sonar re-scan likewise
touches no edited-file findings. Sealed outputs stand; checksum refreshed.

Vantage provenance note: the sealed Wave B Vantage legs ran with uncommitted
engine worktree state (Java NEBULA sink-faithful typing from the security
wave, never committed). Wave C re-measure re-runs everything on committed
engines with fresh output files — numbers move because engines move.

## Corpus checksums (sha256, 2026-09-04; ContractDriftCorr refreshed post-fix)

```
3f8dc46a87391d1f9d4a5c89301ec862ae4e44f35dc0b07cce282753114f136d  ClockCorr.java
64b02ef382ca2061363c8dd23c837fe5ee079a665b8ab40fee47588c3c946eed  ConcurrencyCorr.java
2e5d187a80be4b3ad6cb7926848acd0a06f7194fc906633d7b2600dbad5f94d4  ContractDriftCorr.java
8e947a99eaa7e691e2946a2d86d0e28b55d3ae854b28b6182cce30ed666dfa0c  CorrectnessTest.java
7ca8f9b8b3b78ae0c7038bd1ab57c3e89407848c67a2d973243ccc8f4d37d312  CostCorr.java
f36b0085d49c034dd48eebdabeeda7ae837ffa85e243454d83bea321c2509208  KeplerCorr.java
8badf1f46775a9a5688c9fe04b7113e12086313b043d4ab62982f0a0861fbf3a  PrivacyCorr.java
003ee666c0c482b2bc9d63b9c1d096aa6981e3300930ffebc439a29d84dfacd1  ResourceLeakCorr.java
```
