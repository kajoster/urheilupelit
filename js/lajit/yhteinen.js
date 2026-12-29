// Kaikille lajeille yhteistä. Ottelun tila S on pelkkää dataa ja askel on aina sama samoilla syötteillä,
// joten vieras voi laskea oman pelaajansa liikkeen etukäteen ja isännän tila korjaa sen.
import {VOIMAT, KAIKKI, LAJIT, TILASTOT} from '../data.js';
export const DT = 1 / 60;
export const rajaa = (v, a, b) => Math.max(a, Math.min(b, v));
export const kulma = d => Math.atan2(Math.sin(d), Math.cos(d));
export const arvo = S => { S.rs = S.rs + 0x6d2b79f5 | 0; let t = Math.imul(S.rs ^ S.rs >>> 15, 1 | S.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const heitto = (S, a) => (arvo(S) * 2 - 1) * a; // satunnainen luku väliltä -a…a
export function tapahtuu(S, t, x = 0, y = 0, z = 0, q = 0) { S.en++; S.ev.push([S.en, t, x, y, z, q]); if (S.ev.length > 12) S.ev.shift(); }
export const tyhja = () => ({x: 0, z: 0, h: 0, n: [0, 0, 0, 0, 0, 0]}) /* napit 0–3, 4 = pelaajan valinta, 5 = maalivahdiksi ja takaisin */;
// ph: alku (lähtölaskenta), peli, maali (tauko), loppu
export const pohja = (M, u) => ({t: 0, ph: 'alku', pt: 3, kl: LAJIT[M.laji].aika, ja: 0, vo: -1, pis: [0, 0], pl: M.pl.map(p => ({j: p.j, o: 0, vn: [0, 0, 0, 0, 0, 0], la: 0, lk: 0, mv: 0, cd: .35, va: 0, vk: p.vo, vt: 0})), u, b: null, ev: [], en: 0, rs: M.siemen | 0, tl: M.u.map(() => TILASTOT[M.laji].map(() => 0))});
export const tilasto = (S, i, k, n = 1) => { if (S.tl[i]) S.tl[i][k] += n; }; // i = urheilijan paikka listassa M.u, k = sarake
export const yksikko = (j, x, z, r = 0) => ({j, x, y: 0, z, vx: 0, vy: 0, vz: 0, r, a: 0, at: 0, st: 0});
export const painettu = (p, i, k) => { if (i.n[k] === p.vn[k]) return false; p.vn[k] = i.n[k]; return true; };
export const pohjassa = (i, k) => !!(i.h >> k & 1);
export const voima = (S, j, k) => S.pl.some(p => p.j === j && p.vk === k && p.va > 0);
export function voimat(S, I, paikka) { // voimamittari täyttyy koko ajan, V käyttää sen
  S.pl.forEach((p, i) => {
    const s = I[i]; p.va = Math.max(0, p.va - DT); if (!p.va) p.cd = Math.min(1, p.cd + DT / 20);
    if (painettu(p, s, 3)) if (p.cd >= 1) { p.cd = 0; p.va = VOIMAT[p.vk]?.kesto || 0; const u = paikka(p); tapahtuu(S, 'voima', u.x, 1, u.z, i); if (p.vk === 'parannus') u.hp = Math.min(100, u.hp + 30); }
  });
}
// vauhtikerroin joukkueen voimista
export const vauhti = (S, j) => voima(S, 1 - j, 'jaa') ? .12 : voima(S, j, 'turbo') ? 1.5 : 1;
export function liiku(u, x, z, v, k) { const f = Math.min(1, k * DT); u.vx += (x * v - u.vx) * f; u.vz += (z * v - u.vz) * f; u.x += u.vx * DT; u.z += u.vz * DT; if (u.y > 0 || u.vy) { u.vy -= 18 * DT; u.y += u.vy * DT; if (u.y <= 0) { u.y = 0; u.vy = 0; } } }
export const kaanna = (u, x, z, n = 14) => { if (Math.abs(x) + Math.abs(z) > .05) u.r += kulma(Math.atan2(x, z) - u.r) * Math.min(1, n * DT); };
export function tyonna(l, d) { for (let i = 0; i < l.length; i++) for (let k = i + 1; k < l.length; k++) { const a = l[i], b = l[k], x = b.x - a.x, z = b.z - a.z, q = Math.hypot(x, z); if (q < d && q > .001 && Math.abs(a.y - b.y) < 1.2) { const f = (d - q) / q / 2; a.x -= x * f; a.z -= z * f; b.x += x * f; b.z += z * f; } } }
export const vali = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function loppu(S) { S.ph = 'loppu'; S.pt = 0; S.vo = S.pis[0] === S.pis[1] ? 2 : S.pis[0] > S.pis[1] ? 0 : 1; tapahtuu(S, 'loppu', 0, 0, 0, S.vo); }
// Kokoonpanot: 2v2:ssa parin pelaajat laittavat kentälle vuorotellen omia urheilijoitaan.
export function kokoonpano(M) {
  const n = LAJIT[M.laji].koko, u = [];
  for (const j of [0, 1]) { const o = M.pl.filter(p => p.j === j); if (n === 1) for (const p of o) u.push({...KAIKKI.get(p.ko[0]), j, om: M.pl.indexOf(p)}); else { const on = new Set(); for (let i = 0; i < n; i++) { let id = o[i % o.length].ko[i]; if (on.has(id)) id = o.map(p => p.ko).flat().find(q => !on.has(q) && KAIKKI.get(q).rooli === KAIKKI.get(id).rooli) || id; on.add(id); u.push({...KAIKKI.get(id), j, om: M.pl.indexOf(o[i % o.length])}); } } }
  return u;
}
