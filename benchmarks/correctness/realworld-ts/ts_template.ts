// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)
import nunjucks from "nunjucks";

export function greet(req: any) {
  return nunjucks.renderString(req.body.tpl, {});
}

export function farewell(req: any) {
  return nunjucks.renderString(req.body.goodbye, { name: "ed" });
}

export function banner(req: any) {
  return nunjucks.renderString(req.query.theme, {});
}
