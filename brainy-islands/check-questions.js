// Checks every Brainy Islands question. Run with: node check-questions.js
// It re-works out answers wherever it can, and fails on anything that looks wrong or unclear.
global.window = {};
require('./questions.js');
const { bank, passages } = window.BRAINY;
const problems = [];
const bad = (o, msg) => problems.push(`${o.id || '?'}: ${msg}\n    ${String(o.q).replace(/\n/g, ' / ')}`);

const SHAPE = /^[rbygko][cstda][0-3]?\.?$/, FACE = /^face-(happy|sad|neutral|surprised|wink)$/, GROUP = /^n-(book|apple|star|fish|balloon|pencil)-[1-8]$/;
const okTok = t => SHAPE.test(t) || FACE.test(t) || GROUP.test(t);
const pic = s => typeof s === 'string' && s[0] === '@';
const num = s => +String(s).replace(/c$/, '');
const groupN = s => +s.split('-')[2];
const AB = 'abcdefghijklmnopqrstuvwxyz';
const sortL = w => [...w].sort().join('');

function checkVisual(o) {
  const v = o.v; if (!v) return;
  if (v.seq) { if (!v.seq.length) bad(o, 'empty seq'); v.seq.forEach(t => { if (t !== '?' && !okTok(t)) bad(o, 'bad token ' + t); }); }
  if (v.matrix) { if (v.matrix.length !== 4 || v.matrix[3] !== '?') bad(o, 'matrix shape'); v.matrix.slice(0, 3).forEach(t => { if (!okTok(t)) bad(o, 'bad token ' + t); }); }
  if (v.latin) { const f = v.latin.flat(); if (v.latin.length !== 3 || f.length !== 9 || f.filter(x => x === '?').length !== 1) bad(o, 'latin shape'); }
  if (v.clock) { const [h, m] = v.clock; if (!(h >= 1 && h <= 12) || ![0, 15, 30].includes(m)) bad(o, 'clock'); }
}

function answerText(o) { return o.t === 'mc' ? o.opts[0] : o.t === 'num' ? o.a : null; }

function semantic(o) {
  const q = o.q, a = answerText(o); let m;
  if ((m = q.match(/^What is (\d+) ([+−]) (\d+)\?$/))) { const r = m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3]; if (num(a) !== r) bad(o, `sum wrong: ${a} vs ${r}`); }
  if ((m = q.match(/^(\d+) \+ \? = (\d+)/))) { if (+a !== +m[2] - +m[1]) bad(o, 'missing add'); }
  if ((m = q.match(/^(\d+) − \? = (\d+)/))) { if (+a !== +m[1] - +m[2]) bad(o, 'missing sub'); }
  if ((m = q.match(/^What is double (\d+)\?$/))) { if (+a !== 2 * m[1]) bad(o, 'double'); }
  if ((m = q.match(/^What is half of (\d+)\?$/))) { if (+a !== m[1] / 2) bad(o, 'half'); }
  if ((m = q.match(/^What number is 10 (more|less) than (\d+)\?$/))) { if (+a !== +m[2] + (m[1] === 'more' ? 10 : -10)) bad(o, '10 more/less'); }
  if ((m = q.match(/^Which number has (\d) tens and (\d) ones\?$/))) { if (+a !== 10 * m[1] + +m[2]) bad(o, 'place value'); }
  if (/^Which number is the (biggest|smallest)\?$/.test(q)) { const ns = o.opts.map(Number), big = q.includes('biggest'); if (+a !== (big ? Math.max(...ns) : Math.min(...ns))) bad(o, 'compare'); }
  if ((m = q.match(/^Which number is (odd|even)\?$/))) { const odd = m[1] === 'odd'; if ((+a % 2 === 1) !== odd) bad(o, 'odd/even answer'); o.opts.slice(1).forEach(x => { if ((+x % 2 === 1) === odd) bad(o, 'odd/even distractor ' + x); }); }
  if ((m = q.match(/^What number comes next\?\n([\d, ]+), \?$/))) {
    const t = m[1].split(', ').map(Number), d = t[1] - t[0];
    const arith = t.every((x, i) => i === 0 || x - t[i - 1] === d), dbl = t.every((x, i) => i === 0 || x === 2 * t[i - 1]);
    const exp = arith ? t[t.length - 1] + d : dbl ? 2 * t[t.length - 1] : NaN;
    if (+a !== exp) bad(o, `sequence: ${a} vs ${exp}`);
  }
  if ((m = q.match(/^What number is missing\?\n(\d+), (\d+), \?, (\d+), (\d+)$/))) { const [x, y, , z] = [+m[1], +m[2], 0, +m[3]], d = y - x; if (+a !== y + d || z !== +a + d) bad(o, 'missing in sequence'); }
  if ((m = q.match(/^If (\d+) \+ (\d+) = (\d+), what is (\d+) − (\d+)\?$/))) { if (+a !== +m[4] - +m[5] || +m[1] + +m[2] !== +m[3]) bad(o, 'fact family'); }
  if ((m = q.match(/^If ▲ = (\d) and ● = (\d), what is (.+)\?$/))) { const v = m[3].replace(/▲/g, m[1]).replace(/●/g, m[2]).split(' + ').reduce((s, x) => s + +x, 0); if (+a !== v) bad(o, 'symbols'); }
  if ((m = q.match(/^Which small word is hidden inside (\w+)\?$/))) { if (!m[1].includes(a)) bad(o, 'hidden not found'); o.opts.slice(1).forEach(x => { if (m[1].includes(x)) bad(o, 'distractor also hidden: ' + x); }); }
  if ((m = q.match(/^Mix up the letters of (\w+)\./))) { if (sortL(m[1]) !== sortL(a)) bad(o, 'anagram'); o.opts.slice(1).forEach(x => { if (sortL(x) === sortL(m[1])) bad(o, 'distractor is also an anagram: ' + x); }); }
  if ((m = q.match(/what does ([\d ]+) spell\?$/))) { const w = m[1].trim().split(' ').map(n => AB[n - 1]).join('').toUpperCase(); if (w !== a) bad(o, 'number code'); }
  if ((m = q.match(/moves one step along the alphabet\. (\w+) becomes (\w+)\. What does (\w+) become\?$/))) { const sh = w => [...w.toLowerCase()].map(c => AB[(AB.indexOf(c) + 1) % 26]).join('').toUpperCase(); if (sh(m[1]) !== m[2] || sh(m[3]) !== a) bad(o, 'shift code'); }
  if ((m = q.match(/^What time does this clock show\?$/)) && o.v && o.v.clock) {
    const [h, mm] = o.v.clock, exp = mm === 0 ? `${h} o'clock` : mm === 30 ? `Half past ${h}` : `Quarter past ${h}`; if (a !== exp) bad(o, 'clock answer ' + a + ' vs ' + exp);
  }
  // picture counting
  const g0 = o.v && o.v.seq && o.v.seq.length === 1 && GROUP.test(o.v.seq[0]) ? groupN(o.v.seq[0]) : null, ga = pic(a) && GROUP.test(a.slice(1)) ? groupN(a.slice(1)) : null;
  if (g0 != null && ga != null) {
    let exp = null;
    if (/same number again|twice as many/.test(q)) exp = 2 * g0; else if (/half of these/.test(q)) exp = g0 / 2;
    else if ((m = q.match(/gets (\d) more/))) exp = g0 + +m[1]; else if ((m = q.match(/(?:gave|ate) (\d)/))) exp = g0 - +m[1]; else if ((m = q.match(/(\d) fewer/))) exp = g0 - +m[1];
    if (exp != null && exp !== ga) bad(o, `picture count ${ga} vs ${exp}`);
  }
  if (/^Which picture has the (most|fewest)/.test(q)) { const ns = o.opts.map(x => groupN(x.slice(1))), most = q.includes('most'); if (ga !== (most ? Math.max(...ns) : Math.min(...ns)) || new Set(ns).size !== ns.length) bad(o, 'most/fewest'); }
  if ((m = q.match(/^How many more (\w+) are there than (\w+)\?$/)) && o.v) { const [x, y] = o.v.seq.map(groupN); if (+a !== x - y) bad(o, 'picture difference'); }
  // shape counting
  if (o.v && o.v.seq && o.v.seq.length > 3 && /^How many/.test(q) && !o.v.seq.some(t => t.startsWith('face') || t.startsWith('n-'))) {
    const CN = { red: 'r', blue: 'b', yellow: 'y', green: 'g' }, SN = { circle: 'c', square: 's', triangle: 't', diamond: 'd' }, s = o.v.seq; let exp = null;
    if ((m = q.match(/^How many (circle|square|triangle|diamond)s can you see\?$/))) exp = s.filter(t => t[1] === SN[m[1]]).length;
    else if ((m = q.match(/^How many (red|blue|yellow|green) shapes can you see\?$/))) exp = s.filter(t => t[0] === CN[m[1]]).length;
    else if ((m = q.match(/^How many shapes are NOT (circle|square|triangle|diamond)s\?$/))) exp = s.filter(t => t[1] !== SN[m[1]]).length;
    if (exp != null && +a !== exp) bad(o, `shape count ${a} vs ${exp}`);
  }
  // shape sequences: the answer must follow the shortest repeating pattern, shown at least twice
  if (q === 'What comes next?' && o.v && o.v.seq && o.v.seq[o.v.seq.length - 1] === '?') {
    const s = o.v.seq.slice(0, -1); let per = 0;
    for (let p = 1; p <= s.length / 2; p++) { if (s.every((x, i) => x === s[i % p])) { per = p; break; } }
    const rot = s.every(t => /^[rbygko][at][0-3]$|^[rbygko][at]$/.test(t)) && s.length >= 3;
    if (per) { if (a.slice(1) !== s[s.length % per]) bad(o, `pattern answer ${a} vs ${s[s.length % per]}`); }
    else if (rot) { const r = s.map(t => +(t[2] || 0)), d = (r[1] - r[0] + 4) % 4; if (!r.every((x, i) => i === 0 || (x - r[i - 1] + 4) % 4 === d)) bad(o, 'turn pattern not steady'); else if (+(a[3] || 0) !== (r[r.length - 1] + d) % 4) bad(o, 'turn answer'); }
    else if (!o.hand) bad(o, 'pattern is not shown at least twice');
  }
  if (o.v && o.v.latin) {
    const g = o.v.latin.map(r => r.slice()), at = g.flat().indexOf('?'), r = Math.floor(at / 3), c = at % 3, fits = x => { g[r][c] = x; const ok = [0, 1, 2].every(i => new Set(g[i]).size === 3 && new Set(g.map(row => row[i])).size === 3) && new Set(g.flat()).size === 3; g[r][c] = '?'; return ok; };
    if (!fits(a.slice(1))) bad(o, 'latin answer does not fit'); o.opts.slice(1).forEach(x => { if (fits(x.slice(1))) bad(o, 'latin distractor also fits ' + x); });
  }
  if (o.t === 'multi' && (m = q.match(/^Tap every sum that makes (\d+)\.$/))) o.items.forEach((x, i) => { const v = x.split(' + ').reduce((s, y) => s + +y, 0); if ((v === +m[1]) !== o.ok.includes(i)) bad(o, 'multi sum ' + x); });
  if (o.t === 'multi' && (m = q.match(/^Tap every (odd|even) number\.$/))) o.items.forEach((x, i) => { if (((+x % 2 === 1) === (m[1] === 'odd')) !== o.ok.includes(i)) bad(o, 'multi parity ' + x); });
  if (o.t === 'order' && /numbers in order/.test(q)) { const n = o.items.map(Number), desc = q.includes('biggest first'); if (!n.every((x, i) => i === 0 || (desc ? x < n[i - 1] : x > n[i - 1]))) bad(o, 'number order'); }
  if (o.t === 'order' && /alphabetical order/.test(q)) { if (!o.items.every((x, i) => i === 0 || x > o.items[i - 1])) bad(o, 'alphabet order'); }
  if (o.t === 'order' && /fewest .* first/.test(q) && o.items.every(x => pic(x) && GROUP.test(x.slice(1)))) { const n = o.items.map(x => groupN(x.slice(1))); if (!n.every((x, i) => i === 0 || x > n[i - 1])) bad(o, 'group order'); }
  if (o.t === 'mc' && /^Which word comes first in alphabetical order\?$/.test(q)) { if (o.opts.some(x => x < a)) bad(o, 'first alphabetical'); }
}

function check(o, where) {
  if (!o.id) bad(o, 'no id');
  if (!['mc', 'num', 'order', 'multi'].includes(o.t)) bad(o, 'bad type');
  for (const k of ['q', 'e', 'h']) if (typeof o[k] !== 'string' || !o[k].trim()) bad(o, 'missing ' + k);
  const all = JSON.stringify(o); if (/undefined|NaN|null|\[object/.test(all.replace(/"v":null/, ''))) bad(o, 'text contains undefined/NaN/null');
  if (/ {2}/.test(o.q.replace(/\n/g, ''))) bad(o, 'double space in question');
  if (o.t === 'mc') {
    const ops = o.opts; if (!Array.isArray(ops)) { bad(o, 'no opts'); return; }
    if (o.odd) { if (ops.length !== 5 || new Set(ops.slice(1)).size !== 1 || ops[1] === ops[0]) bad(o, 'odd-one-out options'); }
    else { if (ops.length !== 4) bad(o, 'needs 4 options'); if (new Set(ops.map(x => String(x).trim())).size !== ops.length) bad(o, 'duplicate options'); }
    ops.forEach(x => { if (!String(x).trim()) bad(o, 'empty option'); if (pic(x) && !okTok(x.slice(1))) bad(o, 'bad option token ' + x); });
  }
  if (o.t === 'num' && !/^\d{1,3}$/.test(o.a)) bad(o, 'num answer ' + o.a);
  if (o.t === 'order') { if (!o.items || o.items.length < 3 || new Set(o.items).size !== o.items.length) bad(o, 'order items'); }
  if (o.t === 'multi') { if (!o.items || new Set(o.items).size !== o.items.length) bad(o, 'multi items not unique'); if (!o.ok || !o.ok.length || o.ok.length >= o.items.length || o.ok.some(i => i < 0 || i >= o.items.length) || new Set(o.ok).size !== o.ok.length) bad(o, 'multi ok'); }
  (o.items || []).forEach(x => { if (pic(x) && !okTok(x.slice(1))) bad(o, 'bad item token ' + x); });
  checkVisual(o); semantic(o);
}

const ids = new Set(); let total = 0;
for (const [s, list] of Object.entries(bank)) {
  const keys = new Set();
  for (const o of list) {
    total++; check(o, s);
    if (ids.has(o.id)) bad(o, 'duplicate id'); ids.add(o.id);
    const k = o.q + JSON.stringify(o.opts ? [...o.opts].sort() : o.items || o.a) + JSON.stringify(o.v || ''); if (keys.has(k)) bad(o, 'duplicate question'); keys.add(k);
  }
}
for (const P of passages) {
  if (!P.text || P.qs.length < 5) problems.push(`${P.title}: passage needs text and 5 questions`);
  for (const o of P.qs) { total++; check(o, 'reading'); if (ids.has(o.id)) bad(o, 'duplicate id'); ids.add(o.id); }
}
console.log(Object.entries(bank).map(([s, l]) => `${s} ${l.length}`).join(' · ') + ` · reading ${passages.length} passages / ${passages.reduce((a, p) => a + p.qs.length, 0)} questions`);
console.log(`${total} questions checked, ${problems.length} problem(s)`);
if (problems.length) { console.log(problems.slice(0, 80).join('\n')); process.exit(1); }
