# Real-world concurrency bug shapes (pre-fix patterns).
if key not in shared_cache:
    shared_cache[key] = expensive_load(key)
asyncio.sleep(2)
counter[0] += 1
time.sleep(5)
