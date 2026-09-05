// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)
import * as child_process from "child_process";

export function runTask(req: any) {
  child_process.exec("ls " + req.query.task);
}

export function showLog(req: any) {
  child_process.exec("git log " + req.query.rev);
}

export function catFile(req: any) {
  child_process.exec(`cat /data/${req.query.f}`);
}

export function grepDocs(req: any) {
  child_process.exec("grep -r " + req.query.term + " /docs");
}
