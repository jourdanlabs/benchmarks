# Sealed hold-out OPENED — Django cycle 2 — once — 2026-08-17

**Protocol:** `sealed-holdout-protocol`. Sealed at `9ee2b53` before cycle-2 detectors.
Opened once at tip `6e4269a`. Burned.

## Result (the cycle-2 publishable number)

| tool | TP | FP | FN | TN | TPR | FPR | Youden |
|---|---:|---:|---:|---:|---:|---:|---|
| **VANTAGE** `6e4269a` | 1334 | 31 | 1716 | 3019 | 43.7% | **1.0%** | **+42.7%** |
| **Bandit 1.9.4** | 426 | 171 | 2624 | 2879 | 14.0% | 5.6% | **+8.4%** |

VANTAGE beats Bandit on Youden **and** on precision. Same scorer, same CSV, match-mode `cwe`.

## Pins

| pin | value |
|---|---|
| opened | 2026-08-17T07:38:35Z |
| engine tip | `6e4269abe32330e75260aebe309578f2a42a99f1` |
| seal commit | `9ee2b532bd43762f001717af2b31d655d0181707` |
| bundle SHA-256 | `1b99ea26b2bdba2cd6480be69b5abed55d1adf0ba4a34c05435b0cffb1f6e778` |
| BenchProctor | 2026.07.22 / `4fab1221316fca7a848bc663c86e6d13c8fe10fb` |
| Bandit | 1.9.4 |
| VANTAGE wall | 4.728 s |
| Bandit wall | 11.459 s |
| VANTAGE SARIF | `bbf92ae6…78c0e7a0` |
| Bandit SARIF | `14203198…2f3c7cae` |
| invoke | `VANTAGE_BENCH_FAST=1 npx ts-node src/cli.ts analyze django/testcode --semantic --format sarif --surface security` |

## Generalization

| set | status | VANTAGE Youden | Bandit Youden |
|---|---|---|---|
| Flask DEV | tuned | +48.1% (1.3% FPR) | +8.1% (prior Flask) |
| FastAPI DEV | burned holdout, then tuned | +46.7% (1.6% FPR) | +8.1% |
| **Django sealed** | **one shot** | **+42.7% (1.0% FPR)** | **+8.4%** |

~5 Youden points off the tuned Flask number. The win holds.

## Hole (against our interest)

**ssti CWE-1336 is 0/0 on Django.** Django does not call `render_template_string` or jinja2 `Template`. Same species as cycle-1 FastAPI redirect/SSTI before we had Starlette names. Redirect this time held (+54%, 0 FPR).

Do not re-score. Do not iterate. This slice is burned.
