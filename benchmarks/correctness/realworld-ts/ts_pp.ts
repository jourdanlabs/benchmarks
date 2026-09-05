// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)
import * as _ from "lodash";

export function mergePrefs(target: any, req: any) {
  return _.merge(target, req.body);
}

export function applyDefaults(req: any) {
  return _.defaultsDeep({}, req.body);
}

export function assignAcct(acct: any, req: any) {
  return Object.assign(acct, req.body);
}

export function setProp(obj: any, key: string, val: any) {
  obj[key] = val;
}

export function setFlag(flags: any, name: string, on: boolean) {
  flags[name] = on;
}
