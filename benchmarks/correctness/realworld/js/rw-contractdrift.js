// Real-world pre-fix excerpts — CONTRACTDRIFT family (security-contract violations).
// Reduced snapshots; full text via the retrieval recipe in ../realworld-js.json.

// [RW-JS-22] CVE-2020-28168 axios@0.21.0 SSRF via proxy bypass on redirect
function dispatchThroughProxy(config, location) {
  config.proxy = config.proxy; // BUG: redirect to restricted host skipped the configured proxy, reaching instance metadata
  return request(location, config);
}

// [RW-JS-23] CVE-2022-33987 got@11.8.4 open redirect to unix socket
function followRedirect(url, opts) {
  opts = opts || {}; // BUG: redirect target never re-validated, allowing unix: socket URLs
  return send(url, opts);
}

// [RW-JS-24] CVE-2021-23369 handlebars@4.7.6 template RCE via compat mode
function compileCompat(template, options) {
  options = options || {}; // BUG (reduced): allowProtoPropertiesByDefault/allowedProtoMethods bypass let templates run constructor code
  return compile(template, options);
}

// [RW-JS-25] CVE-2021-23358 underscore@1.12.0 templateSettings RCE
function template(text, settings) {
  settings = settings || _.templateSettings; // BUG (reduced): variable:'_' style settings allowed arbitrary code execution on render
  return render(text, settings);
}

// [RW-JS-26] CVE-2021-37713 tar@6.1.6 directory traversal on strip
function unpackEntry(entry, target) {
  var out = target + '/' + entry.path; // BUG: entry.path with '..' escaped the target dir during extraction
  return writeFile(out, entry.data);
}
