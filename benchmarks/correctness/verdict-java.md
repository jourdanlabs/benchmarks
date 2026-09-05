CONFIRM — Realworld-Java (VANTAGE TP 52/FP 0/FN 0 F1 1.0000; codeql-quality TP 14/FP 4/FN 38 F1 0.4000).

Receipts (verified in worktree, HEAD d1c79f066):
- GT benchmarks/correctness/ground-truth-java.json: dict.vulnerabilities len 52, ids rw-jv-01..rw-jv-52 sorted, none missing.
- Corpus benchmarks/correctness/realworld-java/: 15 files, stdlib-only, one public class each; sha256 all 15 match RECIPE-JAVA.md (SqlConcat.java 80c1d40c.. post execute→executeUpdate fix, L13/L31 preserved).
- Vantage benchmarks/correctness/vantage-java-full.json: list len 52 = 52+0. Dual re-run after the SqlConcat fix byte-identical twice over AND byte-identical to frozen file; independent rescore TP 52/FP 0/FN 0, every TP line-attributed to its own GT id.
- scores-java.json: vantage tp52/fp0/fn0 F1 1.0, codeql-quality tp14/fp4/fn38 F1 0.4 — F1 arithmetic rechecked (14/18 P .7778, 14/52 R .2692).
- CodeQL mapped benchmarks/correctness/codeql-java-mapped.sarif (committed): 1 run, 18 results = 14 taxonomy-mapped TP (ZipSlip L14/L23/L30, WeakCrypto L8/L13/L23/L27, SqlConcat L9/L13/L17/L31, ExecCmd L4/L17x2) + 4 unmapped passthrough FP (java/ignored-error-status-of-call x3, java/input-resource-leak x1, all ZipSlip) — no forced fits; raw codeql-java-quality.sarif on disk.
- Commits: e7b127f9e SqlConcat fix + Vantage re-run + recipe checksum; d1c79f066 CodeQL leg witnessed, combined table sealed; HEAD=d1c79f066.
- Circularity flag HELD: GT lines generated from observed Vantage output on a self-built corpus (each audited against file content) — recall 1.0 cannot distinguish detection power from GT fit. CodeQL leg is independent. Must travel with its asterisk.
