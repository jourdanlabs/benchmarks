// RESOURCE-LEAK JS plants.
const id = setInterval(() => {
  poll();
}, 1000);
const t = setTimeout(() => {
  finish();
}, 500);
emitter.on('data', onData);
async function load() {
  const c = await pool.connect();
  return c.query('SELECT 1');
}
