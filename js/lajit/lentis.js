// Lentopallo: joukkue 0 vasemmalla (−x), joukkue 1 oikealla, verkko kohdassa x = 0. Neljä pelaajaa: passari, kaksi hakkuria ja takapelaaja.
// S.ott on pelaaja, jolle pallo on tulossa. Jos häntä ei ohjaa ihminen, tietokone hoitaa kosketuksen.
import {DT, rajaa, arvo, heitto, tapahtuu, tilasto, pohja, yksikko, painettu, voima, voimat, vauhti, liiku, kaanna, tyonna, vali, loppu} from './yhteinen.js';
export const LK = {L: 9, W: 4.5, H: 2.43, n: 4, PISTEET: 11, KATTO: 15};
const G = 10, sivu = j => j ? 1 : -1, KOTI = [[1.3, .5], [3.4, -2.9], [3.4, 2.9], [6.8, 0]], tee = (u, a) => { u.a = a; u.at = 0; };
// Liikkeet: 1 aloitus, 2 hihalyönti, 3 passi, 5 hyppy, 6 isku
const KESTOT = {1: .6, 2: .4, 3: .35, 5: .75, 6: .55};
const BOTTI = [null, {v: .74, huti: .16, torj: .2, viive: .28}, {v: .92, huti: .08, torj: .38, viive: .13}, {v: 1.05, huti: .045, torj: .55, viive: .05}];
const taso = (M, j) => { const l = M.pl.filter(p => p.j === j); return BOTTI[l.every(p => p.b) ? Math.max(...l.map(p => p.b)) : 2]; };
const ohjaaja = (S, i) => S.pl.findIndex(p => p.o === i);
export const syottaja = S => S.sj * LK.n + S.sk[S.sj] % LK.n;
export function uusi(M) { const u = []; for (const j of [0, 1]) for (let i = 0; i < LK.n; i++) u.push({...yksikko(j, 0, 0), ly: 0, lt: -1}); const S = pohja(M, u); Object.assign(S, {sj: M.siemen & 1, sk: [0, 0], ott: -1, hy: null, to: 0, b: {x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, j: -1, ko: 0, vi: -1, pa: -1, ks: -1, sy: 1, ika: 0, isku: 0, tu: 0}}); S.pl.forEach((p, i) => { p.o = M.pl[i].b ? -1 : p.j * LK.n; }); asetelma(M, S); return S; }
function ohjaa(M, S, i) { // ihminen saa ohjattavakseen sen, jolle pallo on tulossa
  if (i < 0 || ohjaaja(S, i) >= 0) return; let p = null, d = 1e9; for (const q of S.pl) if (q.o >= 0 && q.j === S.u[i].j && !q.lk) { const e = vali(S.u[q.o], S.u[i]); if (e < d) { d = e; p = q; } } if (p) { p.o = i; S.u[i].ly = 0; }
}
function asetelma(M, S) {
  S.u.forEach((u, i) => { const [x, z] = KOTI[i % LK.n], s = sivu(u.j); Object.assign(u, {x: s * x, z, y: 0, vx: 0, vy: 0, vz: 0, a: 0, at: 0, st: 0, ly: 0, lt: -1, r: -s * Math.PI / 2}); }); const i = syottaja(S), s = sivu(S.sj), u = S.u[i]; u.x = s * (LK.L + .5); u.z = 1; S.ott = -1; S.hy = null;
  Object.assign(S.b, {x: u.x - s * .3, y: 1.1, z: u.z, vx: 0, vy: 0, vz: 0, j: S.sj, ko: 0, vi: i, pa: -1, ks: -1, sy: 1, ika: 0, isku: 0, tu: 0}); const v = [0, 0]; S.pl.forEach(p => { p.lk = 0; if (p.o >= 0) p.o = p.j * LK.n + [3, 0][v[p.j]++]; }); ohjaa(M, S, i);
}
const putoaa = (b, h = .1) => { const D = b.vy * b.vy + 2 * G * (b.y - h); return D < 0 ? 0 : Math.max(0, (b.vy + Math.sqrt(D)) / G); };
// pallo lentää pisteeseen (tx, tz) korkeudelle ty niin, että lakipiste on korkeudella h
function kaari(b, tx, tz, ty, h) { h = Math.max(h, b.y + .2, ty + .2); b.vy = Math.sqrt(2 * G * (h - b.y)); const T = (b.vy + Math.sqrt(2 * G * (h - ty))) / G; b.vx = (tx - b.x) / T; b.vz = (tz - b.z) / T; }
function yli(b, tx, tz, v) { let T = Math.hypot(tx - b.x, tz - b.z) / v; for (let n = 0; n < 60; n++) { const t0 = T * Math.abs(b.x / (tx - b.x)); if (b.y + (-b.y / T + G * T / 2) * t0 - G * t0 * t0 / 2 > LK.H + .22) break; T *= 1.05; } b.vx = (tx - b.x) / T; b.vz = (tz - b.z) / T; b.vy = -b.y / T + G * T / 2; }
const sisalla = (x, z, v = .12) => Math.abs(x) < LK.L + v && Math.abs(z) < LK.W + v;
function kenelle(M, S) { // kuka pelaa pallon seuraavaksi
  const b = S.b, t = putoaa(b), lx = b.x + b.vx * t, lz = b.z + b.vz * t, j = lx > 0 ? 1 : 0, sama = b.j === j, n = sama ? b.ko : 0; S.ott = -1; if (n >= 3 || (sama && b.sy === 2)) return;
  if (!sama && !sisalla(lx, lz, .5) && b.sy !== 3) { S.ulos = 1; } else S.ulos = 0; if (n === 2 && b.ks >= 0 && b.ks !== b.vi && S.u[b.ks].j === j) S.ott = b.ks;
  else { let d = 1e9; for (let i = j * LK.n; i < (j + 1) * LK.n; i++) { if (sama && i === b.vi) continue; const u = S.u[i], e = Math.hypot(u.x - lx, u.z - lz) - (n === 1 && i % LK.n === 0 ? 3.5 : 0) + (n === 0 && i % LK.n === 0 ? 1.5 : 0); if (e < d) { d = e; S.ott = i; } } }
  ohjaa(M, S, S.ott); const e = 1 - j; if (sama && n === 2) { S.to = [0, 1].map(q => q === e && arvo(S) < taso(M, e).torj ? 1 : 0)[e]; ohjaa(M, S, e * LK.n); }
}
const suunnitelma = (S, i) => { // mitä tehdään, millä korkeudella ja missä
  const b = S.b, u = S.u[i], s = sivu(u.j), n = b.j === u.j ? b.ko : 0, laki = b.vy > 0 ? b.y + b.vy * b.vy / 2 / G : b.y; let k = n === 0 ? 0 : n === 1 ? 1 : 2, h = k === 0 ? .8 : 2; if (k === 2) { const t = putoaa(b, 3), x = Math.abs(b.x + b.vx * t); if (laki > 2.5 && x < 4.6) h = 3; else k = 3; } if (laki < h && k !== 2) h = Math.max(.5, Math.min(h, laki - .05)); const t = putoaa(b, h);
  return {k, h, t, x: b.x + b.vx * t + s * (k === 2 ? .45 : .1), z: b.z + b.vz * t}; };
function lyo(M, S, i, k, q, x, z, tippi) { // k: 0 vastaanotto, 1 passi, 2 isku, 3 varma yli. q = ajoituksen laatu 0–1, (x, z) = tähtäys, x > 0 on vastustajan suuntaan
  const u = S.u[i], U = M.u[i], b = S.b, s = sivu(u.j), kova = b.isku || b.sy === 2, nop = Math.hypot(b.vx, b.vz), virhe = (.25 + (k === 0 ? Math.max(0, nop - 7) * (kova ? .11 : .04) : 0) + (1 - q) * 1.5) * (1.35 - U.t * .07), ko = b.j === u.j ? b.ko + 1 : 1, edel = b.vi;
  b.y = Math.max(b.y, .4); b.isku = 0; b.tu = 0; b.ks = -1; if (tippi && k < 2) k = 3; if (ko >= 3 && k < 2) k = 3;
  if (k === 0) { kaari(b, s * Math.max(.6, 1.5 + heitto(S, virhe * 1.6)), heitto(S, virhe * 1.8), 2, 4.9); tee(u, 2); }
  else if (k === 1) { const l = [1, 2, 3].map(q => u.j * LK.n + q).filter(q => q !== i); let v = l[arvo(S) * l.length | 0]; const oma = z < -.3 ? 1 : z > .3 ? 2 : x < -.4 ? 3 : 0; if (oma && l.includes(u.j * LK.n + oma)) v = u.j * LK.n + oma; const w = v % LK.n; kaari(b, s * ((w === 3 ? 3 : 1.35) + heitto(S, virhe * .6)), (w === 1 ? -2.7 : w === 2 ? 2.7 : 0) + heitto(S, virhe * .7), 3, 5.2); b.ks = v; b.pa = i; tee(u, 3); }
  else if (k === 2) { const tykki = voima(S, u.j, 'tykki'), tx = -s * rajaa(tippi ? 2.4 : 6.1 + x * 2.3, 1.6, 8.9) + heitto(S, virhe * 1.2), tz = rajaa(z, -1, 1) * 3.9 + heitto(S, virhe * 1.1); if (tippi) kaari(b, tx, tz, .1, Math.max(LK.H + .9, b.y + .3)); else { yli(b, tx, tz, (13 + U.l * .75) * (.7 + .3 * q) * (tykki ? 1.35 : 1)); b.isku = 1; b.tu = tykki ? 1 : 0; } S.hy = {i, j: u.j, k: 1, pa: b.pa}; tee(u, 6); }
  else { kaari(b, -s * rajaa(5.6 + x * 2 + heitto(S, virhe), 1.5, 8.6), rajaa(z * 3.6 + heitto(S, virhe), -4.6, 4.6), .1, 5); S.hy = {i, j: u.j, k: 0, pa: -1}; tee(u, b.y > 1.5 ? 3 : 2); }
  b.j = u.j; b.ko = ko; b.vi = i; b.sy = 0; b.ika = 0; u.ly = 0; u.lt = -1; u.r = Math.atan2(b.vx, b.vz); if (b.pa === i && k !== 1) b.pa = -1; if (k !== 1 && k !== 2) b.pa = -1; const p = S.pl[ohjaaja(S, i)]; if (p) p.lk = 0; tapahtuu(S, k === 2 && !tippi ? (b.tu ? 'tulilaukaus' : 'iskulyonti') : 'hiha', b.x, b.y, b.z, i); kenelle(M, S);
}
function piste(M, S, j, miksi) {
  const h = S.hy; if (h && h.j === j) { if (h.k) { tilasto(S, h.i, 0); tilasto(S, h.i, h.k); if (h.k === 1 && h.pa >= 0) tilasto(S, h.pa, 4); } else tilasto(S, h.i, 0); } S.pis[j]++; S.ph = 'maali'; S.pt = 1.8; S.mj = j; S.ott = -1; tapahtuu(S, 'piste', S.b.x, 1, S.b.z, miksi); const [a, b] = S.pis; S.peli = (Math.max(a, b) >= LK.PISTEET && Math.abs(a - b) > 1) || Math.max(a, b) >= LK.KATTO ? 1 : 0; if (S.sj !== j) { S.sj = j; S.sk[j]++; }
}
export function askel(M, S, I) {
  S.t++; if (S.ph === 'loppu') return; const b = S.b, n = LK.n;
  if (S.ph !== 'peli') { S.pt -= DT; S.pl.forEach((p, i) => { for (let k = 0; k < 6; k++) painettu(p, I[i], k); }); for (const u of S.u) { liiku(u, 0, 0, 0, 6); if (u.a) { u.at += DT; if (u.at > KESTOT[u.a]) u.a = 0; } } if (S.ph === 'maali') lenna(M, S, true); if (S.pt <= 0) { if (S.ph === 'maali') { if (S.peli) return loppu(S); asetelma(M, S); } else tapahtuu(S, 'pilli'); S.ph = 'peli'; } return; }
  voimat(S, I, p => S.u[p.o >= 0 ? p.o : p.j * n]); b.ika += DT; const tahto = S.u.map(() => null), sv = b.sy === 1 ? syottaja(S) : -1, pl = S.ott >= 0 ? suunnitelma(S, S.ott) : null;
  S.pl.forEach((p, m) => {
    const q = I[m]; if (p.o < 0) { for (let k = 0; k < 6; k++) painettu(p, q, k); return; } p.vt += DT; painettu(p, q, 5); if (painettu(p, q, 4)) { const i = p.j * n + (q.h >> 4 & 7) - 1; if (i >= p.j * n && i < (p.j + 1) * n && ohjaaja(S, i) < 0 && p.o !== sv) { p.o = i; p.lk = 1; } }
    const A = painettu(p, q, 0), B = painettu(p, q, 1), V = painettu(p, q, 2); if (p.o === sv) { tahto[p.o] = [0, 0]; const u = S.u[p.o]; if (!u.a && b.ika > .4 && (A || B || V || b.ika > 8)) { tee(u, 1); u.ly = B || V ? 2 : 1; } return; }
    if (V) { const l = []; for (let i = p.j * n; i < (p.j + 1) * n; i++) if (i !== sv && (i === p.o || ohjaaja(S, i) < 0)) l.push(i); if (p.vt > 1.2 && S.ott >= 0 && l.includes(S.ott) && S.ott !== p.o) { p.o = S.ott; p.lk = 0; } else { p.o = l[(l.indexOf(p.o) + 1) % l.length]; p.lk = 1; } p.vt = 0; }
    const u = S.u[p.o], s = sivu(u.j), idle = Math.hypot(q.x, q.z) < .15, oma = p.o === S.ott; tahto[p.o] = [q.x, q.z]; u.lt = Math.max(-1, u.lt - DT); if (u.lt <= 0) u.ly = 0;
    if (idle && oma) tahto[p.o] = b.ika > (b.isku || b.sy === 2 ? .12 : 0) ? kohti(u, pl.x, pl.z).map(q => q * .92) : [0, 0]; else if (idle && !oma) tahto[p.o] = null;
    if (oma && pl && (A || B) && !u.a && u.lt < -.3) { u.ly = B ? 2 : 1; u.lt = pl.k === 2 ? .5 : .34; if (pl.k === 2 && u.y <= 0) { tee(u, 5); u.vy = 5.6; u.y = .01; } }
    else if (!oma && (B || A) && !u.a && u.y <= 0 && Math.abs(u.x) < 2.6) { tee(u, 5); u.vy = 5.8; u.y = .01; }
    if (oma && u.ly && Math.hypot(b.x - u.x, b.z - u.z) < 1.35 + M.u[p.o].t * .04 + (voima(S, u.j, 'jatti') ? 1 : 0)) { const w = pl.k === 2 ? .6 : .75, e = b.y - pl.h; if (Math.abs(e) < w && (pl.k !== 2 || u.y > .15) && (b.vy < 1.5 || e > -.2)) lyo(M, S, p.o, pl.k, 1 - Math.abs(e) / w, q.x * -s, q.z, u.ly === 2); }
  });
  // --- tietokoneen pelaajat ---
  const hyok = b.ko === 2 && b.ks >= 0 && b.j >= 0 ? b.j : -1, iskija = hyok >= 0 ? S.u[b.ks] : null;
  S.u.forEach((u, i) => {
    if (tahto[i]) return; const j = u.j, s = sivu(j), k = i % n, B = taso(M, j), U = M.u[i]; if (i === sv) { tahto[i] = [0, 0]; if (!u.a && b.ika > 1.1) { tee(u, 1); u.ly = arvo(S) < .3 ? 2 : 1; } return; }
    if (i === S.ott && ohjaaja(S, i) < 0) { const p = suunnitelma(S, i); if (S.ulos && b.j !== j && b.ko && B.huti < .1) { tahto[i] = [0, 0]; return; } if (b.ika > (b.isku || b.sy === 2 ? B.viive : 0)) tahto[i] = kohti(u, p.x, p.z).map(q => q * Math.max(B.v, b.isku ? 0 : .85)); else tahto[i] = [0, 0];
      if (p.k === 2 && p.t < .3 && !u.a && u.y <= 0 && Math.hypot(p.x - u.x, p.z - u.z) < 1.6) { tee(u, 5); u.vy = 5.4; u.y = .01; }
      if (p.t < .03 && Math.hypot(b.x - u.x, b.z - u.z) < 1.25 + U.t * .03 && b.y < 3.3 && (p.k !== 2 || u.y > .1)) { if (arvo(S) < (b.isku ? B.huti * 2.5 : B.huti * .3)) { S.ott = -1; return; } const v = S.u.filter(w => w.j !== j && w.x * -s > 4), z = p.k === 2 ? (v[0]?.z > 0 ? -1 : 1) * (.45 + arvo(S) * .5) : heitto(S, 1); lyo(M, S, i, p.k === 2 && b.y < 2.45 ? 3 : p.k, .45 + arvo(S) * .5, heitto(S, .9), z, p.k === 2 && arvo(S) < .12); }
      return; }
    let [x, z] = KOTI[k]; if (hyok >= 0 && hyok !== j) { const h = iskija; if (k === 0) { x = .75; z = h.z; if (h.a === 5 && h.at > .1 && S.to && !u.a && Math.abs(u.z - h.z) < 1.4) { tee(u, 5); u.vy = 5.8; u.y = .01; } } else { x = k === 3 ? 7 : 5; z = k === 3 ? -h.z * .25 : z; } } else if (b.j === j && b.ko === 1 && k && k < 3) { x = 3.7; } else if (b.j !== j && k && k < 3) x = 4.6;
    tahto[i] = kohti(u, s * x, z).map(q => q * .85);
  });
  S.u.forEach((u, i) => { if (u.a) { u.at += DT; if (u.a === 1 && u.at > .34 && b.sy === 1) { const q = I[ohjaaja(S, i)] || {x: heitto(S, .8), z: heitto(S, .9)}, s = sivu(u.j), kova = u.ly === 2, U = M.u[i], e = (kova ? 1.05 : .45) * (1.3 - U.t * .06); b.y = 2.7; yli(b, -s * rajaa(5.9 + q.x * -s * 2.2, 2.5, 8.7) + heitto(S, e * 1.3), rajaa(q.z, -1, 1) * 3.7 + heitto(S, e), (kova ? 14 + U.l * .5 : 10.5) * (voima(S, u.j, 'tykki') ? 1.2 : 1)); b.sy = 2; b.ko = 0; b.ika = 0; b.vi = i; b.j = u.j; S.hy = {i, j: u.j, k: 3, pa: -1}; u.ly = 0; tapahtuu(S, 'iskulyonti', b.x, b.y, b.z, i); kenelle(M, S); } if (u.at > KESTOT[u.a]) { u.a = 0; } }
    const [x, z] = tahto[i] || [0, 0], l = Math.max(1, Math.hypot(x, z)), s = sivu(u.j); liiku(u, x / l, z / l, (4.9 + M.u[i].n * .17) * vauhti(S, u.j) * (u.y > .05 ? .35 : 1), 12); if (i !== sv) u.x = s * rajaa(u.x * s, .4, LK.L + 3.5); u.z = rajaa(u.z, -LK.W - 2.5, LK.W + 2.5); if (Math.hypot(x, z) > .3 && !u.a) kaanna(u, x - s * .4, z, 12); else if (!u.a) kaanna(u, b.x - u.x, b.z - u.z, 8); });
  tyonna(S.u.filter(u => u.y < .3), .7); if (b.sy === 1) { const u = S.u[sv], s = sivu(u.j); b.x = u.x - s * .3; b.z = u.z; b.y = u.a === 1 ? 1.2 + Math.sin(Math.min(1, u.at / .34) * 1.9) * 1.7 : 1.1; return; } if (S.ph === 'peli') lenna(M, S, false);
}
const kohti = (u, x, z) => { const a = x - u.x, c = z - u.z, d = Math.hypot(a, c); return d < .12 ? [0, 0] : d < .7 ? [a / .7, c / .7] : [a / d, c / d]; };
function lenna(M, S, tauko) {
  const b = S.b, px = b.x; if (b.sy === 1) return; b.vy -= G * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; if (Math.abs(b.x) > LK.L + 6 || Math.abs(b.z) > LK.W + 5) { b.vx *= -.2; b.vz *= -.2; b.x = rajaa(b.x, -LK.L - 6, LK.L + 6); b.z = rajaa(b.z, -LK.W - 5, LK.W + 5); }
  if (px * b.x < 0 || (px !== 0 && b.x === 0)) {
    if (!tauko && b.isku && b.y < 3.7) for (const [i, u] of S.u.entries()) if (u.j !== b.j && u.a === 5 && u.y > .2 && Math.abs(u.x) < 1.7 && Math.abs(u.z - b.z) < .75 + M.u[i].t * .03 && arvo(S) < (voima(S, u.j, 'muuri') ? 1 : .25 + M.u[i].t * .03 - (b.tu ? .2 : 0))) { // torjunta
      const s = Math.sign(b.vx); b.x = px; if (arvo(S) < .6) { b.vx = -s * (3 + arvo(S) * 3); b.vz = heitto(S, 2); b.vy = -2.5; S.hy = {i, j: u.j, k: 2, pa: -1}; } else { b.x = s * .3; b.vx = s * (2 + arvo(S) * 2.5); b.vz = heitto(S, 2); b.vy = 5.5; } b.j = u.j; b.ko = 0; b.vi = -1; b.isku = 0; b.tu = 0; b.ika = 0; b.ks = -1; b.sy = 3; tapahtuu(S, 'torjunta', b.x, b.y, b.z, i); if (b.vx * s > 0) kenelle(M, S); else { b.j = u.j; S.ott = -1; let d = 2.6; S.u.forEach((w, k) => { const e = vali(w, b); if (w.j !== u.j && e < d) { d = e; S.ott = k; } }); if (arvo(S) < .65) S.ott = -1; ohjaa(M, S, S.ott); } return; }
    if (b.y < LK.H && Math.abs(b.z) < LK.W + .6) { b.x = px; b.vx *= -.14; b.vz *= .4; b.isku = 0; tapahtuu(S, 'verkko', 0, b.y, b.z); if (!tauko) { if (b.sy === 2) return piste(M, S, 1 - b.j, 'verkko'); kenelle(M, S); } }
  }
  if (b.y < .2) { b.y = .2; if (b.vy < -1) tapahtuu(S, 'pomppu', b.x, 0, b.z); b.vy = b.vy < -1 ? b.vy * -.55 : 0; b.vx *= .7; b.vz *= .7; if (tauko) return; const puoli = b.x > 0 ? 1 : 0; if (sisalla(b.x, b.z)) piste(M, S, 1 - puoli, S.hy && S.hy.j !== puoli && S.hy.k === 3 && b.sy === 2 ? 'assa' : 'lapi'); else piste(M, S, 1 - b.j, 'ulos'); }
}
