# Methodology

How every number in [`README.md`](README.md) was produced, and what would have to be true for it
to be wrong.

---

## 1. Positive control — run before any score is reported

A scoring harness that cannot produce a red result is not measuring anything. Before a number is
reported on a corpus, the scorer is verified against a real tool's native SARIF and then
deliberately broken three ways:

| Mutation | Axis tested | Required outcome |
|---|---|---|
| Corrupt every result's file URI | path / filename matching | detections → **0** |
| Strip CWE tags from rule properties | CWE matching (default mode) | detections → **0** |
| Shift every `startLine` by +1 | line matching within tolerance | score **unchanged** |

If any mutation fails to move the score the expected direction, the harness is broken and no
number ships. Worked example, including the raw per-category output:
[`results/control-proof-2026-08-02.md`](results/control-proof-2026-08-02.md).

The line-shift case is deliberate: `LINE_TOLERANCE=5` means a one-line offset *should* be
absorbed. A harness that changed its answer there would be over-fitting to formatting.

## 2. Scoring

- **Scorer:** `score_sarif.py` from BenchProctor release `2026.07.22` (third-party, stdlib only)
- **Input format:** SARIF 2.1.0
- **Match mode:** CWE by default
- **Line tolerance:** 5
- **Path matching:** strict suffix
- **Type matching:** finding type must match ground-truth type
- **Metrics:** TPR, FPR, precision, recall, F1, Youden's J

Matching is deliberately strict. A finding on the right line for the wrong reason is not a
true positive.

## 3. Pins

Every run records, in its receipt: corpus SHA and the expected SHA it was checked against
(`shaMatch` must be `true`), tool version, engine commit, runtime version, scorer release, and
the driver script that produced it.

- [`results/corpus-pins.txt`](results/corpus-pins.txt)
- [`results/tool-versions.txt`](results/tool-versions.txt)
- [`results/receipt-v2-matched-oss-2026-08-02.json`](results/receipt-v2-matched-oss-2026-08-02.json)

A run without pins is not evidence and does not appear here.

## 4. Security surface vs. quality surface

VANTAGE classifies every finding as `security` or `quality`, and excludes test paths by default
(`--include-tests` to keep them). The AURORA ship verdict is computed from the **security**
surface only.

This raised measured real-world precision substantially — Ghost from ~13% to ~100% on the
security surface — **without disabling a single detector.** The quality findings still exist,
still emit, and still count for CWE scoring; they simply left the security denominator, where
they never belonged. The synthetic board was re-run afterward and did not regress.

This distinction matters when reading any precision figure: precision is quoted **on the security
surface**, and the quality count is published beside it rather than hidden.

## 5. Real-world triage

Precision on production repositories is established by stratified hand-triage, not by
self-scoring:

- Sample ≤12 finding clusters per repository
- Classify each as a genuine issue, a review-class finding, or noise
- **Non-noise precision** = share of the sample that is not pure false positive without needing
  to read surrounding code

Sample sizes are published with every figure because they are small. `N=12` is a triage sample,
not a census, and the figures should be read that way.

## 6. Comparison restrictions

Some vendors' terms prohibit publishing benchmark comparisons against their products. We treat
that as binding and disclose it rather than routing around it.

- **Snyk** — comparison not published; terms prohibit it. Not run.
- **Other commercial scanners** — where terms restrict publication, results are not published
  under the vendor's name. [`reproduce/`](reproduce/) contains the commands so you can generate
  the comparison yourself.

We would rather publish a shorter list than an unenforceable claim. A tool's absence here means
we could not publish it or have not run it — never that the result was unfavourable to us.

## 7. Known limitations

Stated because you would find them anyway:

- **Two languages.** JavaScript and TypeScript only. Ground truth exists for nine more; the
  engine does not yet.
- **Semantic mode scores lower than pattern mode** on aggregate F1 (0.447 vs 0.727). See the
  disclosure in the README.
- **Juice Shop pattern precision is 0.421**, well below the NodeGoat result. Juice Shop is the
  harder corpus and we publish both rather than the flattering one.
- **Triage samples are small** (N≤12 per repository).
- **Single-host timings.** Speed figures are from one machine, stated in the README.

## 8. Corrections policy

Errors are corrected in place with the correction stated and the original reasoning left
visible, so the same mistake is not re-derived later.

Two examples already applied to this work: an earlier comparison run was re-executed after the
first result looked implausibly favourable, and the corrected number moved slightly **further**
in our favour — published anyway, because reporting against your own interest is the only version
of this that means anything. And BenchProctor was initially described internally as a
JourdanLabs asset; it is not, and that is corrected throughout.
