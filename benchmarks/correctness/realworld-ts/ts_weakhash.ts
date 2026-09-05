// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)
import * as crypto from "crypto";

export function slowHash(req: any) {
  return crypto.createHash("md5").update(req.body.pw).digest("hex");
}

export function fileDigest(req: any) {
  return crypto.createHash("sha1").update(req.body.data).digest("hex");
}

export function legacyToken(req: any) {
  return crypto.createHash("md5").update(req.query.seed).digest("hex");
}
