# Sealed hold-out — Python Kaioken v2 cycle 2 (Django)

**Protocol:** `sealed-holdout-protocol`. Sealed before any cycle-2 detector work.
**Status:** SEALED. Do not score.

## Why a second seal

Cycle 1 FastAPI was opened once at `5e80488` (VANTAGE +31.4% / Bandit +8.1%) and is **burned**.
It is now a legal development set. This slice replaces it as the hold-out.

| field | value |
|---|---|
| language | Python |
| size | BenchProctor **quicktest** |
| framework | **Django only** |
| development sets | Flask (burned 08-17 wave 4) + FastAPI (burned cycle 1) |
| never scored by VANTAGE | this Django slice |

## Pins

| pin | value |
|---|---|
| BenchProctor | 2026.07.22 / `4fab1221316fca7a848bc663c86e6d13c8fe10fb` |
| python-quicktest zip | `8a80cd9efa00464d37aa40010a735f2ebfbe6ff3650a28a2321c2927d9f3976f` |
| Django expectedresults sha256 | `a9666e0310ca2cb76ae5f0d7e04d09e526d4bf00ac656383aa8942b0f3970572` |
| **bundle SHA-256** | `1b99ea26b2bdba2cd6480be69b5abed55d1adf0ba4a34c05435b0cffb1f6e778` |
| engine tip at seal | `6d8bbf19070d5def2dba2d06e87feb64e9b04eb7` |
| files hashed | every file under `corpus/python-quicktest/django` as of seal (no sentinel in the list) |

`bundle SHA-256` is `SHA-256(FILELIST.sha256)`.

## Rules

Same as cycle 1. Open once at the end. Publish whatever it says, including a loss to Bandit.
If scored during development, it is burned.
