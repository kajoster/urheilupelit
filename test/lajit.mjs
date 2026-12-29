// Pelaa jokaista lajia satunnaisilla napeilla ilman selainta: node test/lajit.mjs
import assert from 'node:assert/strict';
import {PELIT, valmistele, pakkaa, pura} from '../js/lajit/pelit.js';
import {vakio, LAJIT, LAJIVOIMAT, URHEILIJAT, KAIKKI, kelpo} from '../js/data.js';
import {tyhja} from '../js/lajit/yhteinen.js';
import {ratkennut} from '../js/lajit/pilkut.js';
import * as B from '../js/botti.js';
import * as I from '../js/isanta.js';
const seis = o => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${k} = ${v}`); else if (v && typeof v === 'object') seis(v); } };
const lajit = process.argv[2] ? [process.argv[2]] : Object.keys(LAJIT), yht = {};
for (const laji of lajit) for (const koko of [1, 2]) for (let s = 1; s <= 6; s++) {
  let r = s * 7919; const R = () => (r = Math.imul(r, 1103515245) + 12345 & 0x7fffffff) / 0x7fffffff;
  const M = valmistele({laji, siemen: s * 1234567, pl: Array.from({length: koko * 2}, (_, i) => ({id: i, j: i % 2, vo: LAJIVOIMAT[laji][(s + i) % LAJIVOIMAT[laji].length][0], ko: vakio(laji)}))});
  let S = PELIT[laji].uusi(M), n = 0; const I = M.pl.map(tyhja), t = {}; let vika = 0;
  while (S.ph !== 'loppu' && n < 60 * 60 * 20) {
    I.forEach((q, i) => { if (R() < .06) { const a = R() * 6.28, m = R() < .2 ? 0 : 1; q.x = Math.sin(a) * m; q.z = Math.cos(a) * m; if (laji === 'futis' || ['latka', 'koris', 'kasis'].includes(laji)) if (S.b.o === S.pl[i].o) q.x = i % 2 ? -1 : 1; } for (let k = 0; k < 6; k++) if (k === 5) { if (R() < .001) q.n[5]++; } else if (k === 4) { if (R() < .01) { q.h = q.h & 15 | (R() * 8 | 0) << 4; q.n[4]++; } } else if (R() < [.05, .03, .008, .01][k]) { if (q.h >> k & 1) q.h &= ~(1 << k); else { q.h |= 1 << k; q.n[k]++; } } });
    PELIT[laji].askel(M, S, I); for (const e of S.ev) if (e[0] > vika) { t[e[1]] = (t[e[1]] || 0) + 1; vika = e[0]; }
    if (n++ % 300 === 0) { seis(S); const a = pura(JSON.parse(JSON.stringify(pakkaa(S)))); assert.deepEqual(Object.keys(a).sort(), Object.keys(S).sort()); yht.tavut = Math.max(yht.tavut || 0, JSON.stringify(pakkaa(S)).length); }
  }
  assert.equal(S.ph, 'loppu', `${laji} ${koko}v${koko} loppuu`); console.log(laji, `${koko}v${koko}`, S.pis.join('-'), `${Math.round(n / 60)} s`, JSON.stringify(t));
}
// Botit: joka taso pelaa ottelun loppuun, vaikka ihminen ei tekisi mitään, ja ihminen ohjaa aina yhtä omaa pelaajaansa
for (const laji of lajit) for (const koko of [1, 2]) for (const taso of [1, 2, 3]) {
  const M = valmistele({laji, koko, siemen: taso * 77 + koko, pl: Array.from({length: koko * 2}, (_, i) => i ? {id: -2 - i, j: i % 2, b: taso, vo: B.voimavalinta(laji, taso), ko: B.kokoonpano(laji, taso)} : {id: 0, j: 0, vo: 'turbo', ko: vakio(laji)})}); for (const p of M.pl) assert.deepEqual(kelpo(laji, p.ko), p.ko);
  const S = PELIT[laji].uusi(M), syo = M.pl.map(tyhja), m = M.pl.map(B.muisti); let n = 0; while (S.ph !== 'loppu' && n < 60 * 60 * 20) { M.pl.forEach((p, i) => { if (p.b) B.aja(M, S, i, syo[i], m[i]); }); PELIT[laji].askel(M, S, syo); if (n++ % 300 === 0) seis(S); if (['futis', 'koris', 'latka', 'kasis', 'lentis'].includes(laji)) assert.ok(S.pl[0].o >= 0 && S.u[S.pl[0].o].j === 0 && S.pl.slice(1).every(p => p.o === -1)); }
  assert.equal(S.ph, 'loppu', `${laji} botti ${taso}`); const summa = j => S.tl.reduce((a, t, i) => a + (M.u[i].j === j ? t[0] : 0), 0); if (['koris', 'pilkut', 'tennis'].includes(laji) && koko === 1) assert.deepEqual([summa(0), summa(1)], S.pis, 'tilastot täsmäävät tulokseen'); if (['futis', 'latka', 'kasis', 'lentis'].includes(laji)) for (const j of [0, 1]) assert.ok(summa(j) <= S.pis[j]); console.log(laji, `botti ${koko}v${koko} taso ${taso}`, S.pis.join('-'), `${Math.round(n / 60)} s`);
}
for (const laji of lajit.filter(l => ['futis', 'koris', 'latka', 'kasis'].includes(l))) { // valittu pelaaja pysyy, kaverille jäänyt pallo pysyy pelissä ja PYYDÄ tuo syötön
  const M = valmistele({laji, koko: 1, siemen: 5, pl: [{id: 0, j: 0, vo: 'turbo', ko: vakio(laji)}, {id: -2, j: 1, b: 1, vo: 'turbo', ko: vakio(laji)}]}), S = PELIT[laji].uusi(M), q = [tyhja(), tyhja()], ask = n => { while (n--) PELIT[laji].askel(M, S, q); }; ask(200); const n0 = S.u.length / 2; S.u.forEach(u => { if (u.j) { u.x = 10; u.z = 7; u.st = 9; } });
  Object.assign(S.b, {o: 1, ks: -1}); S.pl[0].o = 1; const k = n0 - 1; q[0].h = k + 1 << 4; q[0].n[4]++; ask(1); assert.equal(S.pl[0].o, k); assert.equal(S.b.o, 1); ask(10); assert.equal(S.pl[0].o, k, 'valinta pysyy'); q[0].n[0]++; ask(1); assert.equal(S.b.ks, k, 'pyydetty syöttö tulee minulle'); if (laji !== 'koris') { q[0].h = 1 << 4; q[0].n[4]++; ask(1); assert.equal(S.pl[0].o, 0, 'maalivahti'); }
}
{ // isäntä täydentää jonon: kaksi ihmistä pääsee 2v2:ssa samalle puolelle
  const v = []; I.kytke({yksi: (id, m) => v.push([id, m]), kaikille() {}, nimi: id => 'P' + id}); I.jonoon(0, 'futis', 2, null, null); I.jonoon(5, 'futis', 2, null, null); I.botit(5, 'futis', 2, 3, null, null); const o = I.pelaa(5); assert.deepEqual(o.M.pl.map(p => [p.id >= 0, p.j, p.b || 0]), [[true, 0, 0], [false, 1, 3], [true, 0, 0], [false, 1, 3]]); assert.deepEqual(v.map(q => q[0]), [0, 5]); for (let i = 0; i < 100; i++) I.askella(.05);
  o.S.ph = 'loppu'; I.uusinta(0, null, null); assert.equal(I.pelaa(5), o); I.uusinta(5, null, null); assert.notEqual(I.pelaa(5), o); assert.ok(I.pelaa(5).M.pl[1].b === 3); I.lahtee(0); I.lahtee(5); assert.equal(I.ottelut.size, 0); I.botit(3, 'koris', 1, 9, null, null); assert.equal(I.ottelut.size, 0); I.nollaa();
}
if (!process.argv[2] || process.argv[2] === 'futis') { // syöttö ja maali menevät oikeille pelaajille, maalivahtinappi vie maaliin ja takaisin, pilkkukisa ratkeaa ajoissa
  for (const laji of ['futis', 'latka']) { const M = valmistele({laji, koko: 1, siemen: 9, pl: [0, 1].map(j => ({id: j, j, vo: 'turbo', ko: vakio(laji)}))}), S = PELIT[laji].uusi(M), q = [tyhja(), tyhja()], ask = n => { while (n--) PELIT[laji].askel(M, S, q); }; ask(185); const syo = laji === 'latka' ? [3, 1] : [3], alku = S.tl.map(t => [...t]);
    S.u.forEach((u, i) => { if (u.j || i > 3) { u.st = 99; u.z = 11; u.x = -15; } }); Object.assign(S.b, {o: -1, x: 21.7, z: 0, y: .3, vx: 20, vy: 0, vz: 0, ke: [1, 3, 2], ku: 2, vi: 2, lu: 1, ks: -1, tr: 1}); ask(2); assert.deepEqual(S.pis, [1, 0]); assert.equal(S.me, 2); assert.deepEqual(S.sy, syo); assert.equal(S.tl[2][0] - alku[2][0], 1); for (const i of syo) assert.equal(S.tl[i][1] - alku[i][1], 1);
    ask(200); q[0].n[5]++; ask(1); assert.deepEqual([S.pl[0].o, S.pl[0].mv], [0, 1]); ask(600); assert.equal(S.pl[0].o, 0, 'pysyy maalissa'); q[0].n[5]++; ask(1); assert.ok(S.pl[0].o > 0 && !S.pl[0].mv); }
  assert.ok(!ratkennut([[1, 1], [0, 0]])); assert.ok(ratkennut([[1, 1, 1], [0, 0, 0]])); assert.ok(!ratkennut([[1, 0, 1, 1, 0], [1, 1, 0, 0]])); assert.ok(!ratkennut([[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]])); assert.ok(!ratkennut([[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1]])); assert.ok(ratkennut([[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0]]));
}
for (const [l, r] of Object.entries(URHEILIJAT)) { assert.deepEqual(kelpo(l, ['x']), vakio(l)); assert.ok(r.kentta.filter(u => !u.hinta).length >= vakio(l).length - (r.mv ? 1 : 0)); }
console.log('ok', KAIKKI.size, 'urheilijaa', yht);
