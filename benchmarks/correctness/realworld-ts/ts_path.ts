// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)
import * as fs from "fs";
import * as path from "path";

export function readUpload(req: any) {
  return fs.readFileSync(path.join("/data", req.query.f));
}

export function readDoc(req: any) {
  return fs.readFileSync(path.join("/docs", req.query.doc), "utf8");
}

export function saveNote(req: any) {
  fs.writeFileSync(path.join("/notes", req.query.name), "{}");
}

export function listDir(req: any) {
  return fs.readdirSync(path.join("/data", req.query.d));
}
