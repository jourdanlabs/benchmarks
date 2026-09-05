// Real-world pre-fix excerpts — COST family (ReDoS / unbounded work).
// Reduced snapshots; full text via the retrieval recipe in ../realworld-js.json.

// [RW-JS-09] CVE-2021-3807 ansi-regex@5.0.0 exponential backtracking
var ansiPattern = '[\\u001B\\u009B][[\\]()#;?]*(?:(?:(?:[a-zA-Z\\d]*(?:;[-a-zA-Z\\d\\/#&.:=?%@~_]*)*)?\\u0007)|(?:(?:\\d{1,4}(?:;\\d{0,4})*)?[\\dA-PRZcf-ntqry=><~]))'; // BUG: nested quantifiers -> ReDoS on crafted input
var ansiRegex = new RegExp(ansiPattern);

// [RW-JS-10] CVE-2020-28469 glob-parent@5.1.1 ReDoS in enclosure matching
var enclosure = /{[^{}]*?}/; // BUG (pre-fix shape): unbounded nested-brace scan on crafted globs kept the engine spinning
function isEnclosed(str) {
  return enclosure.test(str);
}

// [RW-JS-11] CVE-2022-25883 semver@5.7.1 range-regex ReDoS
var rangePattern = '^\\s*([<>]=?|=)?\\s*([v=\\s]*([0-9]+)\\.([0-9]+)\\.([0-9]+).*)$'; // BUG (reduced): overlapping groups on long untrusted version strings -> ReDoS
function testRange(version, pattern) {
  return new RegExp(pattern).test(version);
}

// [RW-JS-12] CVE-2022-24785 moment@2.29.1 path-regex ReDoS
var pathRegex = /^\s*(ISOString|RFC.*|...)*\s*$/; // BUG (reduced): crafted locale/format input caused super-linear backtracking
function parseWithFormat(input, fmt) {
  return pathRegex.test(input) ? doParse(input, fmt) : null;
}

// [RW-JS-13] CVE-2022-25927 ua-parser-js@0.7.32 ReDoS in UA regexes
var uaPattern = new RegExp('(\\w+\\s?/\\s?\\d+(\\.\\d+)?(\\.\\d+)?(\\.\\d+)?\\s?)+'); // BUG (reduced): nested quantifiers over attacker User-Agent -> ReDoS
function parseUA(uaString) {
  return uaPattern.exec(uaString);
}

// [RW-JS-14] CVE-2021-3765 validator@13.6.0 isEmail ReDoS
var emailUserPart = /^([a-zA-Z0-9!#$%&'*+\-/=?^_`{|}~.])+$/; // BUG (reduced): crafted local-part caused catastrophic backtracking
function isEmail(str) {
  return emailUserPart.test(str.split('@')[0]);
}

// [RW-JS-15] CVE-2017-20165 debug@3.0.0 %-formatter ReDoS
function formatArgs(args) {
  var str = String(args[0]).replace(/%[a-zA-Z%]/g, function (m) { return m; }); // BUG (reduced): crafted format string -> excessive backtracking in o formatter path
  return str + ' ' + args.slice(1).join(' ');
}
