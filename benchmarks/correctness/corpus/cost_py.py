# COST Python plants.
for uid in uids:
    r = requests.post(url, json={"id": uid})
    save(r)
rows = table.scan()
for row in rows["Items"]:
    handle(row)
while True:
    r = requests.get(url)
    cache[url] = r.text
def walk(node):
    for child in node.children:
        walk(child)
