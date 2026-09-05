// Real-world pre-fix excerpts — PRIVACY family (credential / PII leaks).
// Reduced snapshots; full text via the retrieval recipe in ../realworld-js.json.

// [RW-JS-16] CVE-2022-0235 node-fetch@2.6.6 auth leak on cross-origin redirect
function handleRedirect(res, url, opts) {
  if (isRedirect(res.statusCode)) {
    opts.headers = opts.headers || {}; // BUG: Authorization/Cookie/www-authenticate forwarded to third-party Location
    return fetch(res.headers.location, opts);
  }
  return res;
}

// [RW-JS-17] CVE-2022-0155 follow-redirects@1.14.6 cookie leak on redirect
function onRedirect(options, location) {
  options.headers = options.headers || {}; // BUG: Cookie header kept when Location points at an attacker host
  return request(location, options);
}

// [RW-JS-18] CVE-2024-28849 follow-redirects@1.15.5 proxy-auth leak on redirect
function clearSensitiveHeaders(headers, from, to) {
  delete headers['authorization']; // BUG: proxy-authorization survived cross-domain redirects until 1.15.6
  return headers;
}

// [RW-JS-19] CVE-2020-11022 jquery@3.4.1 XSS via html()/manipulation
function manipulate(elem, html) {
  elem.innerHTML = html; // BUG (reduced): untrusted <option>/<style> markup executed script in older manipulation path
  return elem;
}

// [RW-JS-20] CVE-2020-11023 jquery@3.4.1 XSS via option elements
function buildOption(text) {
  return '<option>' + text + '</option>'; // BUG (reduced): attacker HTML in option text ran script before 3.5.0 sanitization
}

// [RW-JS-21] CVE-2021-3664 url-parse@1.5.3 backslash auth bypass
function parseAuth(url) {
  var host = url.split(/[\/?#]/)[0]; // BUG: backslash treated as path char, so 'https://trusted\\.evil.com' kept trusted auth
  return host;
}
