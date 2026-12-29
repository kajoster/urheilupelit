// Pelaa jokaista lajia satunnaisilla napeilla ilman selainta: node test/lajit.mjs
import assert from 'node:assert/strict';
import {PELIT, valmistele, pakkaa, pura} from '../js/lajit/pelit.js';
import {vakio, LAJIT, LAJIVOIMAT, URHEILIJAT, KAIKKI, kelpo} from '../js/data.js';
import {tyhja} from '../js/lajit/yhteinen.js';
const seis = o => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${k} = ${v}`); else if (v && typeof v === 'object') seis(v); } };
const lajit = process.argv[2] ? [process.argv[2]] : Object.keys(LAJIT), yht = {};
for (const laji of lajit) for (const koko of [1, 2]) for (let s = 1; s <= 6; s++) {
  let r = s * 7919; const R = () => (r = Math.imul(r, 1103515245) + 12345 & 0x7fffffff) / 0x7fffffff;
  const M = valmistele({laji, siemen: s * 1234567, pl: Array.from({length: koko * 2}, (_, i) => ({id: i, j: i % 2, vo: LAJIVOIMAT[laji][(s + i) % LAJIVOIMAT[laji].length][0], ko: vakio(laji)}))});
  let S = PELIT[laji].uusi(M), n = 0; const I = M.pl.map(tyhja), t = {}; let vika = 0;
  while (S.ph !== 'loppu' && n < 60 * 60 * 20) {
    I.forEach((q, i) => { if (R() < .06) { const a = R() * 6.28, m = R() < .2 ? 0 : 1; q.x = Math.sin(a) * m; q.z = Math.cos(a) * m; if (laji === 'futis' || laji === 'latka' || laji === 'koris') if (S.b.o === S.pl[i].o) q.x = i % 2 ? -1 : 1; } for (let k = 0; k < 4; k++) if (R() < [.05, .03, .008, .01][k]) { if (q.h >> k & 1) q.h &= ~(1 << k); else { q.h |= 1 << k; q.n[k]++; } } });
    PELIT[laji].askel(M, S, I); for (const e of S.ev) if (e[0] > vika) { t[e[1]] = (t[e[1]] || 0) + 1; vika = e[0]; }
    if (n++ % 300 === 0) { seis(S); const a = pura(JSON.parse(JSON.stringify(pakkaa(S)))); assert.deepEqual(Object.keys(a).sort(), Object.keys(S).sort()); yht.tavut = Math.max(yht.tavut || 0, JSON.stringify(pakkaa(S)).length); }
  }
  assert.equal(S.ph, 'loppu', `${laji} ${koko}v${koko} loppuu`); console.log(laji, `${koko}v${koko}`, S.pis.join('-'), `${Math.round(n / 60)} s`, JSON.stringify(t));
}
for (const [l, r] of Object.entries(URHEILIJAT)) { assert.deepEqual(kelpo(l, ['x']), vakio(l)); assert.ok(r.kentta.filter(u => !u.hinta).length >= vakio(l).length - (r.mv ? 1 : 0)); }
console.log('ok', KAIKKI.size, 'urheilijaa', yht);
