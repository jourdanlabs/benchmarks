// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)
import * as https from "https";

export function checkInternal() {
  return https.get("https://billing.internal.example.com", { rejectUnauthorized: false } as any);
}

export function postMetrics() {
  return https.request("https://metrics.internal.example.com", { rejectUnauthorized: false } as any);
}
