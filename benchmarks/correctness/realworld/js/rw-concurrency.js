// Real-world pre-fix excerpts — CONCURRENCY family (shared-mutable-state races).
// Reduced snapshots; full text via the retrieval recipe in ../realworld-js.json.

// [RW-JS-30] GHSA-m983-v2ff-wq65 parse-server LiveQuery protected-field leak via shared state
var sharedFields = {}; // BUG: module-level mutable cache shared across concurrent subscribers leaked protected fields
function fieldsFor(clientId, cls) {
  sharedFields[cls] = computeFields(cls);
  return sharedFields[cls];
}

// [RW-JS-31] GHSA-hvrm-45r6-mjfj hono JSX SSR context isolation failure
var currentContext = null; // BUG: process-wide context leaked across concurrent SSR requests after an await
function useRequestContext() {
  return currentContext;
}
