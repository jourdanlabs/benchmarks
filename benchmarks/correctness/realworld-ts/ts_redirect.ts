// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)

export function goNext(req: any, res: any) {
  res.redirect(req.query.next);
}

export function goDest(req: any, res: any) {
  res.redirect(req.query.dest);
}

export function goBack(req: any, res: any) {
  res.redirect(req.body.target);
}
