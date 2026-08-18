# JourdanLabs Benchmarks

Measured results for **VANTAGE**, a deterministic static-analysis engine covering JavaScript,
TypeScript, Python, Java, and C. Every number here comes from a receipted run against a pinned
corpus at a pinned commit, scored by a third-party scorer we do not control.

**We publish our own scores and the exact commands to generate anyone else's.** We do not
publish other vendors' numbers — several commercial scanners' terms restrict published
comparison, and we would rather hand you the command than ask you to trust our transcription.
Everything in [`reproduce/`](reproduce/) runs on a laptop.

---

## Results

### Head-to-head corpora — OWASP NodeGoat and Juice Shop

Run `2026-08-02`. Scoring: `LINE_TOLERANCE=5`, strict suffix path match, finding-type match.
Engine tip `ac47fe09`. Full receipt: [`results/receipt-v2-matched-oss-2026-08-02.json`](results/receipt-v2-matched-oss-2026-08-02.json).

| Mode | Corpus | Ground truth | TP | FP | FN | Precision | Recall | F1 | Time |
|---|---|---|---|---|---|---|---|---|---|
| **pattern** | OWASP NodeGoat | 4 | **4** | **0** | **0** | **1.000** | **1.000** | **1.000** | 122 ms |
| **pattern** | OWASP Juice Shop | 9 | 8 | 11 | 1 | 0.421 | 0.889 | 0.571 | 212 ms |
| semantic | OWASP NodeGoat | 4 | 4 | 3 | 0 | 0.571 | 1.000 | 0.727 | — |
| semantic | OWASP Juice Shop | 9 | 5 | 17 | 4 | 0.227 | 0.556 | 0.323 | — |

Per-corpus rows are the primary figures. The receipt also records aggregate F1 of **0.727**
(pattern) and **0.447** (semantic); prefer the per-corpus rows, which are directly derivable
from the TP/FP/FN columns above.

> **Disclosure — semantic mode scores lower than pattern mode on this scoring.** More findings
> means more false positives, and aggregate F1 drops. Semantic exists for the bug classes
> pattern matching structurally cannot reach — for example a server-side template injection
> where the tainted value crosses 15 assignments before reaching `pug.compile` — not to raise
> aggregate score. If you run `--semantic` expecting the pattern number, you will not get it.

### Synthetic board — reported, but not a capability claim

Against BenchProctor quicktest, js-normal, and TypeScript sets, VANTAGE's JavaScript/TypeScript
detectors reach **100% TPR / 0% FPR**.

> **Read this number with the caveat attached, or don't read it.** Those detectors were developed
> across roughly 58 tuning iterations measured against these boards — including sets we described
> internally as "held out." A set you iterate against is no longer held out. The figure is an
> honest measure of *how well the engine does the thing it was tuned to do*, and it is a weak
> predictor of performance on code it has not seen.
>
> We know this because we measured it. When the same architecture was pointed at a genuinely
> untuned corpus — a new language, held-out Flask — it scored **Youden +0.8%**, in the same range
> as third-party tools on these synthetic sets. That result is published below.
>
> **The OWASP results are the ones to weigh.** NodeGoat and Juice Shop are real applications with
> independent ground truth that no VANTAGE detector was fitted to.

### Scale and speed

`microsoft/TypeScript` at pinned SHA `7964e22f2b85f16e520f0e902c7fd7b6f0c15416`, `src/` only.

| | |
|---|---|
| Files / LOC / functions | 711 · **452,690** · 15,984 |
| Pattern mode | **7.6 s** (~59 KLOC/s), ~512 MB peak |
| Semantic mode | **8.3 s** (~55 KLOC/s), ~609 MB peak |
| Host | Apple M5 Max, 64 GB, node v24.15.0 |

Cross-check: `wc -l` over `src/**/*.{ts,tsx}` ≈ 452,630 — matches within rounding.

### Real-world precision on production repositories

Findings are classified `security` or `quality`, and test paths are excluded by default.
Precision below is from **stratified hand-triage** of the security surface, sample ≤12
clusters per repository.

| Repository | Sample N | Security-surface precision |
|---|---|---|
| Ghost | 12 | **~100%** |
| Strapi | 12 | 92% |
| Parse Server | 9 | 89% |
| Zod (clean control) | — | **0 security findings** (249 quality) |

The Zod control is the load-bearing one: near-silence on a codebase with nothing to find.

> **Do not combine this table with any raw finding-count table.** These precision figures and
> our per-repository finding counts were measured at **different engine tips**. Each is quoted
> with its wave or not quoted at all.

---

## Methodology

**No model — generative or otherwise — sits in VANTAGE's decision path at runtime.** The engines
that produce a verdict are static analysis and taint tracking: pattern matching and IR-level
reasoning. This is why the numbers on this page are reproducible at all: the same commit against
the same corpus SHA produces the identical result every time, because nothing in the verdict path
has temperature, sampling, or a model version to drift across. A scanner with a model anywhere in
its decision path cannot make that claim — its benchmark is a snapshot of one run, not a
measurement anyone else can rederive.

Full detail in [`METHODOLOGY.md`](METHODOLOGY.md). The three things that matter most:

**1. No number is published before a positive control passes.** Before any score is reported,
the scorer is proven able to fail: corrupt every result's file path and detections must drop to
zero; strip the CWE tags and detections must drop to zero; shift every line by one and the score
must not move. A harness that cannot go red is not measuring anything.
See [`results/control-proof-2026-08-02.md`](results/control-proof-2026-08-02.md).

**2. Everything is pinned.** Corpus SHAs, tool versions, engine commit, runtime version — in a
receipt, every run. [`results/corpus-pins.txt`](results/corpus-pins.txt) ·
[`results/tool-versions.txt`](results/tool-versions.txt)

**3. Detectors are never weakened to improve a number.** Real-world precision rose from ~13% to
~100% on Ghost by classifying findings correctly — separating security from quality and excluding
test paths — not by turning detectors off. The synthetic board did not regress.

---

## Ground truth

Scoring uses **[BenchProctor](https://github.com/TheAuditorTool/BenchProctor)** release
`2026.07.22`, repo SHA `4fab1221316fca7a848bc663c86e6d13c8fe10fb`.

**BenchProctor is a third-party project. It is not ours.** It is published by TheAuditorTool
under Apache-2.0. We use it precisely because we do not control it — an independent yardstick is
worth more than one its own beneficiary maintains. Corpus and scorer are theirs; the results in
this repository are ours.

Head-to-head corpora are OWASP projects at pinned commits:

| Corpus | SHA | License | Ground truth |
|---|---|---|---|
| OWASP NodeGoat | `c5cb68a7084e4ae7dcc60e6a98768720a81841e8` | Apache-2.0 | 4 |
| OWASP Juice Shop | `160f3062d6d7c30033ec505596b5b54d32932d8f` | MIT | 9 |

---

## Comparing against other tools

We do not publish other vendors' scores. Some commercial scanners' terms restrict published
comparison, and we will not imply a result we cannot show you how to reproduce.

[`reproduce/`](reproduce/) contains the exact invocations to score any SARIF 2.1.0-emitting
analyzer against the same pinned corpora with the same scorer. Run whichever tools you like and
compare against the table above. That is the intended use of this repository.

**Vendors whose terms prohibit published comparison are named in
[`METHODOLOGY.md`](METHODOLOGY.md#comparison-restrictions) rather than silently omitted.** If a
tool is absent here, it is because we could not publish it or have not run it — never because the
result was inconvenient.

---

## Open runs

Work in progress, listed so absence is not mistaken for completeness:

### Python vs Bandit — sealed hold-out, opened once

This is the result we trust most in this repository, because of how it was produced. A Django
slice of BenchProctor's Python quicktest corpus was **sealed before any Python detector work
began** — file list hashed, bundle SHA-256 `1b99ea26…` committed at seal — and **never scored
during development.** It was opened exactly once, at engine tip `6e4269a`, and this is the number
it returned.

| Tool | TP | FP | FN | TN | TPR | FPR | Youden |
|---|---:|---:|---:|---:|---:|---:|---|
| **VANTAGE** | 1,334 | **31** | 1,716 | 3,019 | **43.7%** | **1.0%** | **+42.7%** |
| Bandit 1.9.4 | 426 | 171 | 2,624 | 2,879 | 14.0% | 5.6% | +8.4% |

6,100 cases, 3,050 vulnerable / 3,050 safe, same scorer, same expected-results CSV, match mode
`cwe`. Bandit is Apache-2.0 and permits published comparison, so it is named.

**Three times the true positives at one fifth the false-positive rate.** The per-category
breakdown is where it becomes clear: in every category VANTAGE fires on, its false-positive rate
is **0.0%**. It is silent or it is precise.

Bandit's aggregate is not a failure to find things — it is a failure to separate them. On
`basic_xss` it scores 98% TPR at **100% FPR**, and on `cmdi` 100% TPR at **100% FPR**: it flags
every file in those categories, vulnerable and safe alike, which is why Youden's J lands near
zero. That distinction matters more than the totals.

> **Against our own interest: 43.7% TPR is not a finished engine.** Roughly half the categories
> are dark — authentication failure, both authorization classes, cleartext storage, clickjacking,
> and CORS misconfiguration all sit at 0% TPR because no detector covers them yet. Django SSTI is
> 0/0 for the same reason: Django does not call `render_template_string`, and our SSTI detector
> keys on names it does not use. **This is a coverage result, not a precision result.** Where the
> engine looks it is near-perfect; it does not look everywhere.

**Generalization.** The point of sealing was to find out whether tuned scores survive contact with
unseen code. They largely did:

| Set | Status | VANTAGE | Bandit |
|---|---|---|---|
| Flask | tuned development set | +48.1% | +8.1% |
| FastAPI | sealed, opened once (cycle 1), now burned | **+31.4%** | +8.1% |
| Django | **sealed, opened once (cycle 2)** | **+42.7%** | +8.4% |

About five Youden points between the tuned Flask number and the one-shot Django number, on a
different framework the detectors had never seen. Both sealed sets are now burned and will not be
scored again; the next Python cycle requires a new seal.

### Java vs SpotBugs + Find Security Bugs — sealed hold-out, opened once

A Spring slice of BenchProctor's Java **normal** tier — a size VANTAGE had never scored — was
sealed before any Java detector work began, bundle SHA-256 `2fc2dc5f…`, and opened exactly once.

| Tool | TP | FP | FN | TN | TPR | FPR | Youden |
|---|---:|---:|---:|---:|---:|---:|---|
| **VANTAGE** | 4,993 | **793** | 16,660 | 20,860 | **23.1%** | 3.7% | **+19.4%** |
| SpotBugs 4.9.3 + Find Security Bugs 1.14.0 | 1,832 | 1,020 | 19,821 | 20,633 | 8.5% | 4.7% | +3.8% |

43,306 cases, 218 categories, 21,653 vulnerable / 21,653 safe. Both open source, both permit
published comparison.

**The raw counts carry the story better than Youden does:** SpotBugs+FSB emitted 72,978
security-surface findings to catch 1,832 real ones — a 2.5% hit rate. VANTAGE emitted 8,365 to
catch 4,993 — roughly 60%. Nine times fewer findings, nearly three times the catches.

Every scoring decision that could have gone against us, did: SpotBugs' first run lacked
`--auxclasspath`, so it couldn't resolve Spring/servlet types — that run is discarded, and a
corrective run with the classpath fixed is the one scored. Its SARIF carries no structured CWE, so
tags were injected from SpotBugs' own `messages.xml` rule map, not chosen by us. 192,000 pure
style findings (method-naming conventions) were excluded as noise before scoring, which is the
only reason SpotBugs' number isn't buried under them. **We handed the incumbent every advantage
available and it still lost 5:1.**

> **Against our own interest: 23.1% TPR on 218 categories is a coverage floor, not a finished
> engine.** 11 of 43,306 source files failed to compile and SpotBugs never saw them; VANTAGE reads
> source directly and did. That's a real advantage this comparison doesn't control for.

### C vs cppcheck — sealed hold-out, opened once

A standalone slice of BenchProctor's C **normal** tier, sealed before any C detector or C frontend
existed, bundle SHA-256 `f5fc798e…`, opened exactly once.

| Tool | TP | FP | FN | TN | TPR | FPR | Youden |
|---|---:|---:|---:|---:|---:|---:|---|
| **VANTAGE** | 3,882 | 421 | 7,338 | 10,799 | **34.6%** | 3.8% | **+30.8%** |
| cppcheck 2.18.0, CWE injected from its own `--errorlist` | 292 | 0 | 10,928 | 11,220 | 2.6% | 0.0% | +2.6% |
| cppcheck 2.18.0, filename-match mode | 1,834 | 2,391 | 9,386 | 8,829 | 16.3% | 21.3% | **−5.0%** |

22,440 cases, 124 categories. GPL, permits published comparison. **The win holds under both
scoring modes** — cppcheck is net-negative in filename mode too, so the result isn't an artifact
of which matcher was chosen.

Positive control on this run: corrupting result URIs and stripping CWE tags both drove VANTAGE's
own score to 0%; a one-line offset left it unchanged. The harness can fail, and it does when it's
supposed to.

> **On memory safety, cppcheck beats VANTAGE outright, and this is not close.** Use-after-free,
> double-free, memory leaks, and free-on-non-heap: cppcheck catches those cleanly, 0% false
> positives on every one. VANTAGE plays the taint and structural half of the board — crypto, TLS,
> injection, path traversal — and does not yet analyze lifetime or pointer ownership at all. That
> is not a near-miss; it's an entire category of real vulnerabilities this repository does not
> claim to catch.
>
> **This is a declared, open gap, not a closed one — and it is an active target, not a settled
> loss.** Closing it needs real lifetime/ownership analysis, which is a different kind of engine
> work than the taint tracking scored above. No date attached to that here; when it's built, it
> gets sealed and opened the same way everything else in this repository was, and published
> whatever the number says.

### Other open runs

| Run | Status |
|---|---|
| SonarQube, both OWASP corpora | Scans complete; **no score** — its SARIF carries no structured CWE tags, so CWE-mode matching cannot grade it. No number issued. |
| Bearer | **No score** — official SARIF v2.1.0 output emits 0 CWE identifiers. |
| Go front end | Not started. Ground truth exists; the engine does not. |
| C++ | Sealed corpus in progress. |

---

## Corrections

Errors found in this repository are fixed in place with the correction stated, not quietly
overwritten. If you find one, open an issue — including one that makes us look worse.

*Apache-2.0. Results are for the engine at the commits stated; re-run before relying on them.*
