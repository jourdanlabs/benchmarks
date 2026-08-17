# JourdanLabs Benchmarks

Measured results for **VANTAGE**, a deterministic static-analysis engine for JavaScript and
TypeScript. Every number here comes from a receipted run against a pinned corpus at a pinned
commit, scored by a third-party scorer we do not control.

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

### Python — early, and losing

A Python front end exists and lowers into the same IR as JavaScript. It is **not competitive**
and we are publishing that rather than waiting until it is.

| Measure | Result |
|---|---|
| Held-out Flask quicktest | **Youden +0.8%** — TP 150 · FP 125 · FN 2,900 · TN 2,925 |
| Bandit, same corpus | **Youden +8.1%** — roughly 10× better |
| Python detector catalog | **38 lines**, against 415 for JavaScript |

The scoring harness passed its positive control on this corpus before the number was taken
(corrupt URI → 0, strip CWE → 0, line-shift unchanged), so the result is real and not an
artifact. It reflects detector coverage, not a broken architecture — but a reason is not a
defence. **On Python today, use Bandit.**

### Other open runs

| Run | Status |
|---|---|
| SonarQube, both OWASP corpora | Scans complete; **no score** — its SARIF carries no structured CWE tags, so CWE-mode matching cannot grade it. No number issued. |
| Bearer | **No score** — official SARIF v2.1.0 output emits 0 CWE identifiers. |
| Go, Java front ends | Not started. Ground truth exists; the engine does not. |
| C / C++ | Deliberately last. |

---

## Corrections

Errors found in this repository are fixed in place with the correction stated, not quietly
overwritten. If you find one, open an issue — including one that makes us look worse.

*Apache-2.0. Results are for the engine at the commits stated; re-run before relying on them.*
