// Real-world pre-fix excerpts — RESOURCELEAK family (unreleased handles/timers).
// Reduced snapshots; full text via the retrieval recipe in ../realworld-js.json.

// [RW-JS-27] CVE-2021-22883 nodejs@16.0.0 HTTP/2 'unknownProtocol' fd leak
server.on('unknownProtocol', function (socket) {
  socket.resume(); // BUG: socket never closed/destroyed -> fd + memory exhaustion under repeated bogus ALPN
});

// [RW-JS-28] CVE-2014-3742 hapi@7.2.0 response fd leak on aborted request
function sendFile(request, reply, fd) {
  request.on('close', function () { /* BUG (pre-fix): fd left open when client disconnected mid-stream */
  });
  return reply.stream(fd);
}

// [RW-JS-29] CVE-2025-23165 nodejs ReadFileUtf8 internal mem leak
function readFileUtf8(path, fd) {
  var buf = allocUtf16(path); // BUG: buffer overwritten when fd is set -> unrecoverable leak on every call
  buf.fd = fd;
  return buf;
}
