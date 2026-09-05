CONFIRM — Realworld-58 SonarQube leg (sonarqube TP 2/FP 0/FN 56 F1 0.0667).

Triple (sealed files cited, not recomputed, except sonar):
- VANTAGE `scores-58.json`: tp23/fp13/fn35 F1 0.4894.
- codeql-quality `scores-58.json`: tp6/fp2/fn52 F1 0.1818.
- sonarqube `scores-sonar-py58.json`: tp2/fp0/fn56 F1 0.0667 (P 1.0, R 2/58).

Receipts (Wave A leg 1):
- Raw `benchmarks/correctness/sonar-py58-raw.sarif` (+ .issues.json, .rules.json):
  2 results, both javascript:S5852 at js/rw-cost.js L21/L27.
- Mapped `benchmarks/correctness/sonar-py58-mapped.sarif`: mapped=2 passthrough=0
  via `map-sonar.js` row javascript:S5852→redos, verified at GT rw-js-12/rw-js-13 pre-map.
- Server SonarQube Community 26.8.0.126808 (existing container restarted), project wavea-py58.
- Driver `benchmarks/run-sonar-waveA.js`, mapper `benchmarks/correctness/map-sonar.js` (new).
- Scope VULNERABILITY-only; 24 total project issues, 0 hotspots (disclosed, not scored).
