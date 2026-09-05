CONFIRM — Realworld-Java SonarQube leg (sonarqube TP 17/FP 0/FN 35 F1 0.4928).

Triple (sealed files cited, sonar fresh):
- VANTAGE `scores-java.json`: tp52/fp0/fn0 F1 1.0 (circularity asterisk held).
- codeql-quality `scores-java.json`: tp14/fp4/fn38 F1 0.4.
- sonarqube `scores-sonar-java.json`: tp17/fp0/fn35 F1 0.4928 (P 1.0, R 17/52).

Receipts (Wave A leg 3):
- Raw `benchmarks/correctness/sonar-java-raw.sarif` (+ .issues.json, .rules.json):
  17 results, 5 rules (S2077 x6, S2755 x4, S2245 x3, S4790 x2, S6418 x2).
- Mapped `benchmarks/correctness/sonar-java-mapped.sarif`: mapped=17 passthrough=0
  via 5 new `map-sonar.js` rows, each verified at GT lines pre-map.
- Every TP line-attributed to its own GT id (verified in tpDetails); FP empty.
- Server SonarQube Community 26.8.0.126808, project wavea-java.
