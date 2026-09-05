// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)

const apiKey = "sk-live-0123456789abcdef0123456789abcdef";

export function billCustomer() {
  return apiKey.slice(0, 4);
}

const awsKey = "AKIAIOSFODNN7EXAMPLE";

export function signUpload() {
  return awsKey.length;
}

const deployPassword = "s3cr3t-p@ssw0rd-99-!xQ7z";

export function openPanel() {
  return deployPassword.length > 8;
}

const privateKeyPem = "-----BEGIN PRIVATE KEY-----\\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASC";

export function loadIdentity() {
  return privateKeyPem.slice(0, 10);
}
