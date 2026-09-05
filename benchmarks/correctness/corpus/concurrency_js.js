// CONCURRENCY JS plants.
if (!cache.has(key)) {
  cache.set(key, load(key));
}
async function persist(rec) {
  db.save(rec);
  return done();
}
connections.push(sock);
