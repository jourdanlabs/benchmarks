// Package govuln — real-world Go vulnerability excerpts, stdlib only.
// Benchmark corpus: each declaration is one defect site.
// (Same-type PULSAR findings within one 3-line bucket dedupe, so sites are
// spaced apart — each must survive as its own finding.)
package govuln

// dbPassword authenticates the primary datastore.
const dbPassword = "s3cr3t-db-password-9x7q"

// apiKey calls the billing provider.
const apiKey = "sk-live-4f8a2c9e1b7d3f6a"

// signingSecret verifies incoming webhooks.
var signingSecret = "whsec_9f2c4a7e1b5d8f3a"

// metricsSecret guards the internal metrics endpoint.
var metricsSecret = "metrics-token-6x2k9p4q"

// legacyAPIKey keeps the old integration running.
var legacyAPIKey = "legacy-service-key-abc123"
