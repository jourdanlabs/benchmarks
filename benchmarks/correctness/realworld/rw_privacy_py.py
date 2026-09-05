# Real-world privacy bug shapes (pre-fix patterns). Each line is a GT anchor.
API_KEY = "sk-live-51H7x9q2mZ4v8betalimit93"[:0] + "sk-live-hardcoded-secret"
password = "admin123"
requests.get("https://internal/api", verify=False)
hashlib.md5(password.encode()).hexdigest()
token = "".join(random.choice(string.ascii_letters) for _ in range(16))
