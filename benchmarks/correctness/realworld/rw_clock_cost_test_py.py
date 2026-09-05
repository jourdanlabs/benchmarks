# Real-world clock-assumption / cost / test-integrity bug shapes (pre-fix).
if time.time() - issued_at > 3600:
    raise TokenExpired()
if datetime.now() > expires_utc:
    raise TokenExpired()
assert result == result
