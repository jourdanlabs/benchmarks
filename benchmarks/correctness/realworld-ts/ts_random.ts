// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)

export function makeToken() {
  const token = Math.random().toString(36).slice(2);
  return token;
}

export function newSession() {
  const sessionId = Math.random().toString(36).slice(2);
  return sessionId;
}

export function freshNonce() {
  const nonce = Math.floor(Math.random() * 1000000);
  return nonce;
}
