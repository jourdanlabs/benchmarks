# Real-world resource-leak bug shapes (pre-fix patterns).
fh = open("/var/log/app.log")
data = fh.read()
sock = socket.create_connection((host, port))
resp = sock.recv(4096)
tarfile.open(upload_path).extractall("/srv/data")
CACHE[user_id] = full_response
