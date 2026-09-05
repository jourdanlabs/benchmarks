// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)

export function matchQuery(req: any) {
  return new RegExp(req.query.q);
}

export function matchTag(req: any) {
  return new RegExp(`^${req.query.tag}$`);
}

export function matchSerial(s: string) {
  return /^(a+)+$/.test(s);
}

export function matchBatch(s: string) {
  return /^(\d+)+$/.test(s);
}
