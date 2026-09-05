// CONTRACT-DRIFT JS plants.
function isReady() {
  this.ready = true;
  return this.ready;
}
// never throws
function parse(s) {
  if (!s) throw new Error('bad');
  return s;
}
// read-only lookup, pure
function get(k) {
  cache.set(k, 1);
  return cache.get(k);
}
/** @returns {boolean} done */
function done() {
  finish();
}
function isValid(x) {
  if (x) return 1;
  return false;
}
