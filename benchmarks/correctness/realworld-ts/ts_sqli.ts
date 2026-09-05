// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)
import { db } from "./store";

export function lookupUser(req: any) {
  const page = req.query.page;
  return db.query("SELECT * FROM users WHERE name = '" + req.query.name + "' LIMIT 20 OFFSET " + page);
}

export function lookupOrder(req: any) {
  const page = req.query.page;
  return db.query(`SELECT * FROM orders WHERE id = '${req.query.id}' LIMIT 20 OFFSET ${page}`);
}

export function runReport(req: any) {
  const page = req.query.page;
  return db.execute("SELECT * FROM invoices WHERE no = " + req.query.no + " LIMIT 20 OFFSET " + page);
}

export function countLogins(req: any) {
  const page = req.query.page;
  return db.execute(`SELECT COUNT(*) FROM logins WHERE ip = '${req.query.ip}' LIMIT 20 OFFSET ${page}`);
}
