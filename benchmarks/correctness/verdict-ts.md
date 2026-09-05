CONFIRM — Realworld-TS at efed0a981 (VANTAGE TP 48/FP 0/FN 0 F1 1.0; codeql-quality TP 5/FP 1/FN 43 F1 0.1852).

Receipts (commit blobs only, no worktree reads):
- GT benchmarks/correctness/ground-truth-ts.json @efed0a981: vulnerabilities len 48, ids rw-ts-01..rw-ts-48, none missing; evidence.kind=vuln-class 48/48, note hand-reduced/no CVE linkage (HELD corpus-independence flag, self-disclosed in recipe).
- Corpus realworld-ts/ @efed0a981: 13 files; sha256 of all 13 blobs SAME as RECIPE-TS.md checksum table (b9a6cd..cmdi … 65cfcd..xss).
- Vantage benchmarks/correctness/vantage-ts-full.json @efed0a981: list len 48.
- scores-ts.json @efed0a981: vantage 48/0/0 F1 1.0; codeql-quality 5/1/43 F1 0.1851851851851852 (rounds to claimed 0.1852; P=5/6 R=5/48).
- Independent python rescore from blobs (exact-type + file-suffix + |dline|<=5, 1:1): VANTAGE 48/0/0 F1 1.0; CODEQL 5/1/43 F1 0.185185. Matches.
- Mapped benchmarks/correctness/codeql-ts-mapped.sarif @efed0a981: 6 results {(tls-verify-disabled,tls,8),(tls-verify-disabled,tls,12),(insecure-random,random,12),(js/unnecessary-use-of-cat,cmdi,16),(redos,redos,15),(redos,redos,19)} = 5 mapped + 1 deliberate passthrough. CodeQL tpDetails confirm 5 TP (2 tls→rw-ts-40/41, random L12→rw-ts-14, redos→rw-ts-21/22); FP is the cat passthrough at cmdi:16 (sits on cmdi GT line, not that class).
- Mapper diff @efed0a981: exactly +2 rows js/disabling-certificate-validation→tls-verify-disabled, js/insecure-randomness→insecure-random, with cat-deliberately-unmapped comment. 1:1 identities verified pre-map per recipe table.
- Commit msg documents local leg CLI 2.26.3 + javascript-queries 2.4.4 + javascript-security-and-quality.qls; recipe (RAN-local section) same; DB extraction of all 13 files = parse proof. Typing disclosures (path→ssrf, weakhash→injection, 4x exec shapes, ZipSlip/eval exclusions) present in recipe.
Caveats (not refutes): raw /tmp/rw-ts-quality.sarif untracked by design (recipe says so; commit has mapped only — *.sarif gitignored); score.js untracked shared tooling, self-disclosed; recipe prose redos IDs (=rw-ts-22/23) off by one slot vs scorer attribution (rw-ts-21/22) — greedy ±5 assignment on 4-apart sites, counts unaffected; random L12→rw-ts-14 neighbor claim disclosed in recipe, reproduced by my rescore.
