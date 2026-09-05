// CLOCK-ASSUMPTION JS plants.
function checkAccess(expiry) {
  if (Date.now() > expiry) {
    deny();
  }
}
if (Date.now() > new Date('2025-01-01').getTime()) {
  endPromo();
}
await new Promise((r) => setTimeout(r, 500));
assertReady();
