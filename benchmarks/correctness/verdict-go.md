CONFIRM — Realworld-Go (corrected packet: VANTAGE TP 42/FP 8/FN 0 F1 0.9130; codeql-quality TP 3/FP 0/FN 39 F1 0.1333).

Receipts (committed files only, HEAD ad122ed9e):
- GT benchmarks/correctness/ground-truth-go.json: dict.vulnerabilities len 42, ids rw-go-01..rw-go-42 sorted, none missing.
- Corpus benchmarks/correctness/realworld-go/: 10 files, all package govuln, stdlib-only imports; sha256 all 10 match RECIPE-GO.md L94-106 (f4f617.. go_crypto, 1e6577.. go_exec, 3ffe9d.. go_path, 9e3ad0.. redirect_tls, fa8815.. secret, eac3ee.. sql_sprintf, b70627.. sql, 5ccdba.. ssrf, e091c1.. template_html, 444042.. template).
- Vantage benchmarks/correctness/vantage-go-full.json: list len 50 = 42+8.
- scores-go.json (committed): vantage tp42/fp8/fn0 F1 0.9130434782608696, codeql-quality tp3/fp0/fn39 F1 0.13333 — matches claimed numbers; F1 arithmetic rechecked (42/50 P .84 R 1.0; 3/42 R .0714).
- Independent python rescore (exact-type + file-suffix + |dline|<=5, 1:1): VANTAGE TP42 FP8 FN0 F1 0.9130; CODEQL TP3 FP0 FN39 F1 0.1333. FP sites: go_exec.go L14x2/L33x2, go_ssrf.go L14/L23/L45, go_redirect_tls.go L24 — matches disclosure + scores-go fpDetails.
- Mapper benchmarks/correctness/map-codeql.js: e1af48fde diff adds exactly 2 rows go/sql-injection→sql-injection, go/unvalidated-url-redirection→open-redirect.
- CodeQL mapped benchmarks/correctness/codeql-go-mapped.sarif (committed): 1 run, 3 results {(open-redirect,redirect_tls,12),(open-redirect,redirect_tls,20),(sql-injection,go_sql,14)}; raw codeql-go-quality.sarif on disk (untracked) 3 results {(go/unvalidated-url-redirection,12),(go/unvalidated-url-redirection,20),(go/sql-injection,14)} — 3→3 1:1, no forced fits.
- Commits: e1af48fde 16 files (corpus+GT+mapped+scores+vantage+RECIPE-GO+map, name-only verified); ad122ed9e engine (index.ts/go-sink-types.test.ts/nebula_frontend_go.py); HEAD=ad122ed9e satisfies >=ad122ed9e.
- Circularity flag HELD: GT evidence.kind=vuln-class, note no per-incident CVE linkage, excerpt_kind hand-reduced stdlib-only — corroborated in file.
Caveats (not refutes): raw codeql-go-quality.sarif gitignored (*.sarif L15), present on disk but NOT in e1af48fde file list; score.js on disk untracked (no git log); RECIPE-GO.md at e1af48fde == worktree (Vantage-leg-only, CodeQL section still QUEUED) so CodeQL leg rests on commit msg+SARIFs+scores, not recipe prose.
