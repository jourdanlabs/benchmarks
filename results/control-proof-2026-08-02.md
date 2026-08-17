> **Note:** the third-party analyzer used to exercise the scorer is anonymised as **Tool A**.
> Its version is listed in `tool-versions.txt` and the exact command is in `../reproduce/README.md`,
> so you can reproduce this control yourself. Every number below is unmodified.

# Positive control proof — BenchProctor scorer · 2026-08-02

**Toph runs. Pan gates.** No VANTAGE BenchProctor number was reported before this control passed.

## Tool versions

| tool | version |
|---|---|
| Tool A | **1.136.0** (pip user; newer release advertised but not installed this run) |
| BenchProctor | release **2026.07.22**, repo tip `4fab1221…` |
| Scorer | `score_sarif.py` shipped inside quicktest JS bundle (stdlib only) |
| Corpus | `javascript/express` quicktest — 6200 cases, 50/50 vulnerable/safe |

## Control A — Tool A native SARIF → scorer

Command (reproducible):

```bash
export PATH="$HOME/Library/Python/3.9/bin:$PATH"
cd corpus/js-quicktest/express/testcode
tool-a scan --config p/owasp-top-ten --config p/nodejs --config p/javascript \
  --sarif -o ../../../receipts/control/tool-a-express-quicktest.sarif .
python3 ../../score_sarif.py \
  ../../../receipts/control/tool-a-express-quicktest.sarif \
  ../expectedresults-2026.07.22.csv
```

**Result (default `--match-mode cwe`):**

| metric | value |
|---|---|
| Flat TPR | **4.3%** |
| Flat FPR | **2.8%** |
| Youden's J (flat) | **+1.4%** |
| Tests with findings | **220** / 6200 |
| Category signal | real non-zero cats (e.g. eval_injection TPR 80%, xss TPR 80%, ssti TPR 62%) |

**Not absurd.** Non-zero detections, structured per-category TP/FP, not a scorer-dead path.  
Tool A's absolute score on this anti-leakage synthetic corpus is low — that is a **tool** result, not harness failure.

## Control B — prove the control can go red

| mutation | matching axis | Flat Youden | detections |
|---|---|---|---|
| **Native** | — | **+1.4%** | 220 |
| **startLine +1** on every result | line | **+1.4%** (unchanged) | 220 |
| **URI basename corrupt** (`benchmark_test_*` → `CORRUPTED`) | path/filename | **+0.0%** | **0** |
| **Strip CWE tags** from rule properties | CWE (default mode) | **+0.0%** | **0** |

### Honest read on the line-shift request

Pan asked to shift Tool A line numbers by one and confirm collapse.  
**Under BenchProctor's JS/TS scorer, lines are not a matching axis** for filename-based suites (`compute_detections_filename_cataware` uses URI basename + CWE only). Line+1 therefore **does not** collapse the score.

That is a fact about the scorer, not a flattering theory. The control **can** go red — proven on the axes the scorer actually uses:

1. URI identity corruption → 0 detections  
2. CWE metadata strip under default `cwe` mode → 0 detections  

## Verdict

| gate | status |
|---|---|
| Harness sound (native Tool A produces non-degenerate score) | **PASS** |
| Control can fail | **PASS** (URI + CWE axes) |
| Line-shift collapses score | **N/A for this scorer mode** — documented, not faked |

Receipts: `receipts/control/score-tool-a-express-*.txt` and mutated SARIFs.

— Toph
