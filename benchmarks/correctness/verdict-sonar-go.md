CONFIRM — Realworld-Go SonarQube leg (sonarqube TP 0/FP 0/FN 42 F1 null).

Triple (sealed files cited, sonar fresh):
- VANTAGE `scores-go.json`: tp42/fp8/fn0 F1 0.9130.
- codeql-quality `scores-go.json`: tp3/fp0/fn39 F1 0.1333.
- sonarqube `scores-sonar-go.json`: tp0/fp0/fn42, precision null, recall 0, F1 null.

Receipts (Wave A leg 2):
- Raw `benchmarks/correctness/sonar-go-raw.sarif` (+ .issues.json, .rules.json):
  0 results. Genuine zero: server measures wavea-go = 10 files / 251 ncloc,
  CE SUCCESS, 0 issues all types, 0 hotspots.
- Mapped `benchmarks/correctness/sonar-go-mapped.sarif`: mapped=0 passthrough=0.
- Scorer mis-run note kept as filed (empty-input honesty flag, corroborated above).
- Server SonarQube Community 26.8.0.126808, project wavea-go.
