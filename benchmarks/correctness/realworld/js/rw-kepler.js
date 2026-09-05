// Real-world pre-fix excerpts — KEPLER family (logic / validation bugs).
// Reduced snapshots preserving the vulnerable statement; full text via the
// retrieval recipe in ../realworld-js.json. Do not reuse as detector hints.

// [RW-JS-01] CVE-2018-16487 lodash@4.17.10 _.merge proto pollution
function baseMergeDeep(obj, src, key, stack) {
  var srcValue = src[key];
  if (isObject(srcValue)) {
    stack.set(srcValue, true);
    obj[key] = baseMerge(obj[key], srcValue, stack); // BUG: key='__proto__' pollutes Object.prototype
  } else {
    obj[key] = srcValue;
  }
}

// [RW-JS-02] CVE-2019-10744 lodash@4.17.11 _.defaultsDeep proto pollution
function applyDefaults(obj, src, key) {
  if (obj[key] === undefined) {
    obj[key] = src[key]; // BUG: no guard; defaultsDeep({},{'__proto__':{polluted:1}}) pollutes
  }
}

// [RW-JS-03] CVE-2020-8203 lodash@4.17.15 _.zipObjectDeep proto pollution
function baseZipObject(props, values, assignFunc) {
  var index = -1, length = props.length;
  while (++index < length) {
    assignFunc(values[index], props[index]); // BUG: path '__proto__.x' writes the prototype
  }
}

// [RW-JS-04] CVE-2020-7598 minimist@1.2.0 argv proto pollution
function setKey(obj, keys, value) {
  var o = obj;
  for (var i = 0; i < keys.length - 1; i++) {
    var key = keys[i];
    o = o[key] = (o[key] === undefined) ? {} : o[key]; // BUG: key='__proto__' walks/pollutes prototype
  }
  o[keys[keys.length - 1]] = value;
}

// [RW-JS-05] CVE-2021-44906 minimist@1.2.5 constructor/prototype pollution
function setArg(obj, key, val) {
  if (key === '__proto__') { // BUG (pre-fix): this guard was absent; 'constructor.prototype.x' also unguarded
    return;
  }
  obj[key] = val;
}

// [RW-JS-06] CVE-2021-43138 async@2.6.3 autoInject proto pollution
function parseTasks(autoInject, tasks) {
  Object.keys(autoInject).forEach(function (taskName) {
    tasks[taskName] = autoInject[taskName]; // BUG: taskName='__proto__' pollutes via task params
  });
}

// [RW-JS-07] CVE-2021-28918 netmask@2.0.0 improper octal input validation
function parseOctet(input) {
  if (typeof input === 'string' && input[0] === '0' && input[1] === 'x') {
    throw new Error('hex not allowed');
  }
  return parseInt(input, 10) || 0; // BUG: '0127.0.0.1' parsed inconsistently vs system resolver (SSRF bypass)
}

// [RW-JS-08] CVE-2022-46175 json5@2.2.1 JSON5.parse proto pollution
function parseObject(text, at) {
  var obj = {};
  var key = parseKey(text, at);
  obj[key] = parseValue(text, at); // BUG: key='__proto__' sets the prototype instead of an own property
  return obj;
}
