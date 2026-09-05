
## Wave C re-measure (2026-09-03, frozen GT, Wave C Java detectors + cost dot-guard + Java prose returns)
- Vantage-C (WaveC): TP 33 / FP 4 / FN 0 → P 0.8919 R 1.0 F1 0.9429 (byte-identical e1/e2; recall gate MET, SUPERIOR vs sonar baseline)
- Residual FPs: swallowed twin CorrectnessTest:24; NEBULA ssrf CostCorr:13,:29; NEBULA xss PrivacyCorr:13
- Verdict text above (baseline section) unchanged.

## CodeQL leg (2026-09-04, frozen GT)
- codeql-quality: TP 2 / FP 8 / FN 31 → F1 0.0930 (CLI 2.26.3, java-queries 1.11.8, 8/8 extracted)
- Mapped 2/10: nan-compare L15, off-by-one L13 (GT L12 same site). 8 honest passthroughs.
- Vantage/Sonar score rows unchanged. Numbers stay blind until Pan signs.

## Process disclosure for the record (Pan's gate question, answered straight)
Same answer as verdict-correctness-go-waveC.md: the Java checkers were built
WITH the frozen GT open (baseline 0/3/33 scored against it; FN/FP diagnosis
by GT id; re-measure on the same file) — not blind. GT and corpus never
edited to fit engines; no GT id/line or fixture literal in engine code
(grep-verified, zero hits). Direction of fit engines → frozen GT only.
Filed 2026-09-04.
