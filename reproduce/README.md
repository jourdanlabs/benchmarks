# Reproduce these results

Everything below runs on a laptop. No account, no API key, no signup.

The point of this directory is that **you do not have to trust our numbers, and you do not have
to trust our description of anyone else's.** Score whatever tools you like against the same
pinned corpora with the same third-party scorer, and compare against
[`../README.md`](../README.md).

---

## 1. Get the scorer and ground truth

BenchProctor is third-party (TheAuditorTool, Apache-2.0). Pin the release we used:

```bash
git clone https://github.com/TheAuditorTool/BenchProctor.git
cd BenchProctor
git checkout 4fab1221316fca7a848bc663c86e6d13c8fe10fb
```

Release `2026.07.22`. Corpus bundles are under `Benchmarks/{quicktest,normal,enterprise}/<lang>/`
with `SHASUMS256.txt`; the scorer is `scripts/score_sarif.py` (Python stdlib only). Each extracted
bundle also ships its own `expectedresults-2026.07.22.csv`.

Verify what you downloaded before scoring against it:

```bash
shasum -a 256 -c SHASUMS256.txt
```

## 2. Get the head-to-head corpora at the pinned commits

```bash
git clone https://github.com/OWASP/NodeGoat.git
git -C NodeGoat checkout c5cb68a7084e4ae7dcc60e6a98768720a81841e8

git clone https://github.com/juice-shop/juice-shop.git
git -C juice-shop checkout 160f3062d6d7c30033ec505596b5b54d32932d8f
```

NodeGoat is Apache-2.0 with 4 ground-truth findings; Juice Shop is MIT with 9.

**Build them before scanning.** An unbuilt tree penalises any analyzer that resolves imports, and
scoring an unbuilt tree is the single easiest way to produce a flattering result by accident:

```bash
( cd NodeGoat && npm install )
( cd juice-shop && npm install )   # runs postinstall: frontend build + server TS compile
```

## 3. Run any SARIF 2.1.0 analyzer

The harness is tool-agnostic — anything that emits SARIF 2.1.0 can be scored. Two examples:

```bash
# Semgrep
semgrep scan --config p/owasp-top-ten --config p/nodejs --config p/javascript \
  --sarif -o semgrep-nodegoat.sarif ./NodeGoat
```

```bash
# CodeQL — build a database, then analyze with the suite of your choice
codeql database create nodegoat-db --language=javascript --source-root=./NodeGoat
codeql database analyze nodegoat-db \
  --format=sarif-latest --output=codeql-nodegoat.sarif \
  javascript-security-extended.qls
```

Suite choice materially changes the result. `security-extended`, `security-and-quality`, and a
security-only filter over `security-and-quality` produce three different numbers on the same
corpus — report which one you ran.

## 4. Score it

```bash
python3 BenchProctor/scripts/score_sarif.py \
  <your-tool>.sarif \
  <corpus>/expectedresults-2026.07.22.csv
```

Defaults: match mode `cwe`, `LINE_TOLERANCE=5`, strict suffix path match, finding-type match.
Output is TPR, FPR, precision, recall, F1, and Youden's J, with per-category breakdown.

## 5. Prove your harness can fail — do this before believing any score

Run the same three mutations we run. If your scoring pipeline does not move the expected
direction on all three, the pipeline is broken and any number it produced is meaningless —
including a number favourable to us.

```bash
# a) corrupt every result URI  -> detections must drop to 0
python3 mutate_sarif.py --corrupt-uri in.sarif > uri-corrupt.sarif

# b) strip CWE tags            -> detections must drop to 0
python3 mutate_sarif.py --strip-cwe in.sarif > nocwe.sarif

# c) shift every startLine +1  -> score must NOT change (tolerance is 5)
python3 mutate_sarif.py --line-shift 1 in.sarif > shift.sarif
```

`mutate_sarif.py` is in this directory. Our own control output, including the raw per-category
numbers, is at [`../results/control-proof-2026-08-02.md`](../results/control-proof-2026-08-02.md).

---

## Reporting a discrepancy

If you reproduce a materially different number, open an issue with your tool version, corpus SHA,
suite or ruleset, and the SARIF. We will re-run it and correct the published figure if you are
right — with the correction stated, not silently edited.

That offer is the whole reason this directory exists.
