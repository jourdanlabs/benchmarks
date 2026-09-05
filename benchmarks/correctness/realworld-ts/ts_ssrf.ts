// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)
import axios from "axios";
import * as http from "http";
import * as https from "https";

export function getFeed(req: any) {
  return fetch(req.query.url);
}

export function loadLegacy(req: any) {
  return http.get(req.query.url);
}

export function pullRemote(req: any) {
  return axios.get(req.query.url);
}

export function getSecure(req: any) {
  return https.get(req.query.url);
}

export function postHook(req: any) {
  return https.request(req.query.url);
}
