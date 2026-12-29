// Isännän työt: jonot, ottelut ja niiden laskeminen. Isännän laite laskee kaikki hallin ottelut ja lähettää tilan pelaajille.
import {LAJIT, kelpo, kelpoVoima} from './data.js';
import {PELIT, valmistele, pakkaa} from './lajit/pelit.js';
import {DT, tyhja, rajaa, loppu} from './lajit/yhteinen.js';
import * as B from './botti.js';
export const ottelut = new Map(), jonot = {};
let seur = 1, ulos = {}; // ulos = {yksi(id, m, nopea), kaikille(m), nimi(id)}
export const kytke = f => { ulos = f; };
const avain = (l, k) => `${l}${k}`, num = v => typeof v === 'number' && isFinite(v);
export const pelaa = id => [...ottelut.values()].find(o => o.M.pl.some(p => p.id === id));
export const jonotila = () => ({jo: jonot, pe: [...ottelut.values()].map(o => [o.M.laji, o.M.pl.map(p => p.id)])});
const kerro = () => ulos.kaikille({t: 'jo', ...jonotila()});
export function nollaa() { ottelut.clear(); for (const k in jonot) delete jonot[k]; }
export function jonosta(id) { let muuttui = false; for (const k in jonot) { const n = jonot[k].findIndex(q => q[0] === id); if (n >= 0) { jonot[k].splice(n, 1); if (!jonot[k].length) delete jonot[k]; muuttui = true; } } return muuttui; }
export function jonoon(id, laji, koko, ko, vo) {
  if (!LAJIT[laji] || (koko !== 1 && koko !== 2) || pelaa(id)) return; jonosta(id); const k = avain(laji, koko), j = jonot[k] ||= []; j.push([id, kelpo(laji, ko), kelpoVoima(laji, vo)]);
  if (j.length >= koko * 2) { const l = j.splice(0, koko * 2); if (!j.length) delete jonot[k]; for (const q of l) jonosta(q[0]); aloita(laji, koko, l); } kerro();
}
// Botit heti mukaan: jonossa olevat täydennetään boteilla, muuten pelaaja aloittaa yksin. 2v2:ssa kaksi ihmistä pääsee samalle puolelle.
export function botit(id, laji, koko, taso, ko, vo) {
  if (!LAJIT[laji] || (koko !== 1 && koko !== 2) || !B.TASOT[taso] || pelaa(id)) return; const k = avain(laji, koko), j = jonot[k]?.some(q => q[0] === id) ? jonot[k].slice() : [[id, kelpo(laji, ko), kelpoVoima(laji, vo)]]; for (const q of j) jonosta(q[0]);
  const l = Array(koko * 2).fill(null); (koko === 2 && j.length === 2 ? [0, 2] : [0, 1, 2]).forEach((p, i) => { if (j[i]) l[p] = j[i]; }); aloita(laji, koko, l.map((q, i) => q || [-2 - i, 0, 0, taso])); kerro();
}
export function poisJonosta(id) { if (jonosta(id)) kerro(); }
function aloita(laji, koko, l) { const M = {m: seur++, laji, koko, siemen: Math.random() * 1e9 | 0, pl: l.map(([id, ko, vo, b], i) => b ? {id, n: B.NIMET[(seur + i) % B.NIMET.length], j: i % 2, ko: B.kokoonpano(laji, b), vo: B.voimavalinta(laji, b), b} : {id, n: ulos.nimi(id), j: i % 2, ko, vo})}; const o = {M: valmistele({...M}), I: M.pl.map(tyhja), k: M.pl.map(() => 0), aani: new Set(), pois: new Map(), lah: 0, bm: M.pl.map(B.muisti)}; o.S = PELIT[laji].uusi(o.M); ottelut.set(M.m, o); for (const p of M.pl) if (!p.b) ulos.yksi(p.id, {t: 'ott', M}); }
const paljas = M => { const {u, ...r} = M; return r; };
export function syote(id, m) { const o = ottelut.get(m.m); if (!o) return; const i = o.M.pl.findIndex(p => p.id === id); if (i < 0 || !num(m.s) || m.s <= o.k[i]) return; if (![m.x, m.z, m.h].every(num) || !Array.isArray(m.n) || m.n.length !== 5 || !m.n.every(num)) return; o.k[i] = m.s; o.I[i] = {x: rajaa(m.x, -1, 1), z: rajaa(m.z, -1, 1), h: m.h & 127, n: m.n.map(v => v | 0)}; }
export function varuste(id, vo) { const o = pelaa(id); if (!o) return; const i = o.M.pl.findIndex(p => p.id === id), p = o.S.pl[i]; vo = kelpoVoima(o.M.laji, vo); if (p.vk !== vo && !p.va) { p.vk = vo; p.cd = Math.min(p.cd, .35); o.M.pl[i].vo = vo; } }
export function uusinta(id, ko, vo) { const o = pelaa(id); if (!o || o.S.ph !== 'loppu') return; const p = o.M.pl.find(q => q.id === id); p.ko = kelpo(o.M.laji, ko); p.vo = kelpoVoima(o.M.laji, vo); o.aani.add(id); for (const q of o.M.pl) if (q.id >= 0) ulos.yksi(q.id, {t: 'uu', m: o.M.m, l: [...o.aani]}); if (o.aani.size === o.M.pl.filter(q => !q.b).length) { ottelut.delete(o.M.m); aloita(o.M.laji, o.M.koko, o.M.pl.map(q => [q.id, q.ko, q.vo, q.b])); kerro(); } }
// Pelaaja lähtee ottelusta: kesken olevan ottelun voittaa toinen puoli.
export function lahtee(id) { jonosta(id); const o = pelaa(id); if (o) { const p = o.M.pl.find(q => q.id === id); if (o.S.ph !== 'loppu') luovutus(o, p.j); p.id = -1; if (o.M.pl.every(q => q.id < 0)) ottelut.delete(o.M.m); else for (const q of o.M.pl) if (q.id >= 0) ulos.yksi(q.id, {t: 'ohi', m: o.M.m}); } kerro(); }
function luovutus(o, j) { loppu(o.S); o.S.vo = 1 - j; o.S.lu = 1; }
export function katkesi(id) { jonosta(id); const o = pelaa(id); if (o && o.S.ph !== 'loppu') { o.pois.set(id, 12); const p = o.M.pl.find(q => q.id === id); o.I[o.M.pl.indexOf(p)] = {...o.I[o.M.pl.indexOf(p)], x: 0, z: 0, h: 0}; } else if (o) lahtee(id); kerro(); }
export function palasi(vanha, uusi) { const o = pelaa(vanha); if (!o) return false; const i = o.M.pl.findIndex(p => p.id === vanha); o.M.pl[i].id = uusi; o.pois.delete(vanha); o.k[i] = 0; ulos.yksi(uusi, {t: 'ott', M: paljas(o.M), vn: o.S.pl[i].vn}); return true; }
let aika = 0;
export function askella(dt) {
  aika = Math.min(aika + dt, .25);
  while (aika >= DT) { aika -= DT; for (const o of ottelut.values()) { if (o.pois.size) { for (const [id, t] of o.pois) { o.pois.set(id, t - DT); if (t - DT <= 0) { o.pois.delete(id); lahtee(id); break; } } o.S.od = o.pois.size ? Math.ceil(Math.max(...o.pois.values())) : 0; } else { o.S.od = 0; o.M.pl.forEach((q, i) => { if (q.b) B.aja(o.M, o.S, i, o.I[i], o.bm[i]); }); PELIT[o.M.laji].askel(o.M, o.S, o.I); }
    if (++o.lah >= (o.S.ph === 'loppu' ? 20 : 3)) { o.lah = 0; let p = null; o.M.pl.forEach((q, i) => { if (q.id > 0 && !o.pois.has(q.id)) { p ||= {S: pakkaa(o.S), I: o.I.map(s => [s.x, s.z, s.h, ...s.n])}; ulos.yksi(q.id, {t: 'S', m: o.M.m, k: o.k[i], ...p}, true); } }); } } }
}
