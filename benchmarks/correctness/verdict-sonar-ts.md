CONFIRM — Realworld-TS SonarQube leg (sonarqube TP 5/FP 3/FN 43 F1 0.1786).

Triple (sealed files cited, sonar fresh):
- VANTAGE `scores-ts.json`: tp48/fp0/fn0 F1 1.0.
- codeql-quality `scores-ts.json`: tp5/fp1/fn43 F1 0.1852.
- sonarqube `scores-sonar-ts.json`: tp5/fp3/fn43 F1 0.1786 (P 0.625, R 5/48).

Receipts (Wave A leg 4):
- Raw `benchmarks/correctness/sonar-ts-raw.sarif` (+ .issues.json, .rules.json):
  8 results, 3 rules (S2245 x3, S5852 x2, S4790 x3).
- Mapped `benchmarks/correctness/sonar-ts-mapped.sarif`: mapped=5 passthrough=3
  via `map-sonar.js` rows typescript:S2245→insecure-random,
  typescript:S5852→redos (verified exact pre-map); S4790 deliberately
  unmapped (class mismatch with GT `injection` — honest FPs).
- Server SonarQube Community 26.8.0.126808, project wavea-ts.
