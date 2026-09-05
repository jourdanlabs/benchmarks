// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
// Each declaration is one defect site. PULSAR-fired names come first,
// structural-rule names later: PULSAR dedups same file+type within 3-line
// buckets and findings emit rule-major, so same-type sites stay >5 apart.
public class AppSecrets {
    // Billing provider key.
    private static final String apiKey = "sk-live-4f8a2c9e1b7d3f6a";

    // Webhook signing secret.
    private static final String signingSecret = "whsec_9f2c4a7e1b5d8f3a";

    // Primary datastore credential.
    private static final String dbPassword = "s3cr3t-db-password-9x7q";

    // Metrics endpoint token.
    private static final String metricsToken = "metrics-token-6x2k9p4q";

    // Legacy integration credential.
    private static final String serviceCredential = "legacy-service-cred-abc123";
}
