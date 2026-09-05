# CONCURRENCY Python plants.
if key not in cache:
    cache[key] = load(key)
async def worker():
    asyncio.sleep(1)
    run()
CACHE[key] = value
