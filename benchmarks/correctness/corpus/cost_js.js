// COST JS plants.
for (const id of ids) {
  const r = await fetch(`/users/${id}`);
  save(r);
}
const r = await s3.listObjectsV2({ Bucket: b });
render(r.Contents);
while (true) {
  const w = await fetch(url);
  cache.set(url, w);
}
function crawl(url) {
  const links = extractLinks(url);
  return crawl(links[0]);
}
