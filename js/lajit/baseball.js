// Baseball: kotipesä on kohdassa (0, 0) ja ulkokenttä suuntaan −z. Kaksi vuoroparia, kolme paloa.
import {DT, rajaa, arvo, heitto, tapahtuu, tilasto, pohja, yksikko, painettu, pohjassa, voima, voimat, vauhti, liiku, kaanna, tyonna, loppu} from './yhteinen.js';
export const PESAT = [[0, 0], [12, -12], [0, -24], [-12, -12]], AITA = 46, KUMPU = -14.5, SARKA = 17;
const ULKO = [[0, KUMPU], [0, 1.9], [11, -13.6], [5.5, -23], [-11, -13.6], [-20, -32], [0, -38], [20, -32]], VAHTI = {2: 1, 3: 2, 4: 3, 1: 0}, G = 12; // VAHTI: kenttäpelaaja -> pesä
export const AJAT = [.66, .8, 1.02];
export function uusi(M) { const S = pohja(M, ULKO.map(() => yksikko(0, 0, 0))); Object.assign(S, {la: M.siemen & 1, lh: -1, vv: 0, pa: 0, sl: [0, 0], ju: [], ml: [0, 0], b: {x: 0, y: 1, z: KUMPU, vx: 0, vy: 0, vz: 0, o: 0, mp: 0, hk: -1, ia: 0, na: 1}}); asetelma(S); return S; }
export const lyoja = S => { const l = S.pl.map((p, i) => i).filter(i => S.pl[i].j === S.la); return l[S.ml[S.la] % l.length]; };
export const syottaja = S => { const l = S.pl.map((p, i) => i).filter(i => S.pl[i].j !== S.la); return l[S.ml[S.la] % l.length]; };
const hlo = (S, p) => S.pl.filter(q => q.j === p.j).indexOf(p), nop = (M, S, h) => M.u.filter(u => u.j === S.pl[h].j)[hlo(S, S.pl[h])];
// pelaajan h oma urheilija tilastoissa: listassa M.u ovat ensin joukkueen 0 ja sitten joukkueen 1 pelaajat
const til = (S, h, k, n = 1) => { const p = S.pl[h]; tilasto(S, hlo(S, p) + (p.j ? S.pl.filter(q => !q.j).length : 0), k, n); };
function asetelma(S) { S.u.forEach((u, i) => Object.assign(u, {j: 1 - S.la, x: ULKO[i][0], z: ULKO[i][1], y: 0, vx: 0, vz: 0, a: 0, at: 0, r: i === 1 ? Math.PI : 0})); uusiSyotto(S); }
function uusiSyotto(S) { S.ph = 'peli'; S.vai = 'syotto'; S.pt = 0; S.f = 0; S.ty = -1; S.tx = 0; S.sw = 0; S.st = 9; S.lh = -1; Object.assign(S.b, {x: .3, y: 1.3, z: KUMPU + .3, vx: 0, vy: 0, vz: 0, o: 0, mp: 0, hk: -1, ia: 0, na: 1}); S.pl.forEach(p => { p.o = p.j === S.la ? -1 : 0; }); S.u[0].x = 0; S.u[0].z = KUMPU; S.u[0].r = 0; }
const tulos = (S, q, pt = 1.5) => { S.ph = 'maali'; S.pt = pt; tapahtuu(S, 'tuomio', 0, 1, 0, q); };
function palo(S, q) { S.pa++; tapahtuu(S, 'palo', 0, 1, 0, q); }
function lyontiOhi(S, q) { S.sl = [0, 0]; S.ml[S.la]++; if (q) { palo(S, q); tulos(S, q); } }
function vapaaTaival(S) { S.sl = [0, 0]; const h = lyoja(S); S.ml[S.la]++; let k = 1; const on = b => S.ju.find(r => r.b === b); const siirra = b => { const r = on(b); if (!r) return; siirra(b + 1); r.b++; }; siirra(k); S.ju.push({b: 1, p: 0, m: 0, v: 1, h}); kotiin(S); tulos(S, 'taival'); }
function kotiin(S) { for (const r of S.ju) if (r.b >= 4) { S.pis[S.la]++; til(S, r.h, 2); if (S.lh >= 0) til(S, S.lh, 3); tapahtuu(S, 'juoksu', 0, 1, 0, S.la); } S.ju = S.ju.filter(r => r.b < 4); }
export const juoksijanPaikka = r => { const a = PESAT[r.b % 4], b = PESAT[(r.b + 1) % 4], p = r.m ? r.p : 0; return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p]; };
function osuma(M, S, w, e) { // pallo lähtee mailasta
  const U = nop(M, S, lyoja(S)), q = Math.max(0, 1 - Math.abs(e) / w), t = S.sw, kul = (rajaa(e / w, -1, 1) * 46 + heitto(S, 9)) * Math.PI / 180, el = (t === 1 ? 2 + q * 7 + heitto(S, 9) : t === 2 ? 24 + heitto(S, 10) : -4) * Math.PI / 180, v = t === 1 ? 15 + q * 9 + U.l * .35 : t === 2 ? 14.5 + q * 9 + U.l * .6 : 8, b = S.b;
  Object.assign(b, {x: 0, y: 1.1, z: -.3, vx: Math.sin(kul) * Math.cos(el) * v, vz: -Math.cos(kul) * Math.cos(el) * v, vy: Math.sin(el) * v, o: -1, mp: 0, hk: -1, ia: 0, na: 1}); tapahtuu(S, 'maila', 0, 1, 0, q > .7 ? 1 : 0);
  const h = lyoja(S); S.sl = [0, 0]; S.ml[S.la]++; for (const r of S.ju) { r.v = r.b; r.m = 1; r.p = 0; } S.ju.push({b: 0, p: 0, m: 1, v: 0, h}); S.lh = h; S.vai = 'kentta'; S.st = 0; S.ot = 0; S.kuoli = 0; ohjaajat(S);
}
const putoaa = b => { const T = b.mp || b.y < .3 ? .35 : (b.vy + Math.sqrt(b.vy * b.vy + 2 * G * b.y)) / G; return [b.x + b.vx * T, b.z + b.vz * T]; };
function ohjaajat(S) { const [x, z] = putoaa(S.b), on = []; for (const p of S.pl) if (p.j !== S.la) { let d = 1e9; S.u.forEach((u, i) => { const e = Math.hypot(u.x - x, u.z - z); if (e < d && !on.includes(i)) { d = e; p.o = i; } }); on.push(p.o); } }
function heitaPesalle(M, S, i, k) { const b = S.b, u = S.u[i], [x, z] = k < 0 ? [0, KUMPU] : PESAT[k], d = Math.hypot(x - u.x, z - u.z), T = Math.max(.12, d / 23); Object.assign(b, {o: -1, x: u.x, y: 1.6, z: u.z, vx: (x - u.x) / T, vz: (z - u.z) / T, vy: G * T / 2 - .3 / T, mp: 1, hk: k < 0 ? 9 : k, ia: 0, vi: i}); u.a = 1; u.at = 0; u.r = Math.atan2(x - u.x, z - u.z); tapahtuu(S, 'syotto', u.x, 1, u.z); const vah = Object.keys(VAHTI).find(q => VAHTI[q] === k); for (const p of S.pl) if (p.o === i) p.o = k < 0 ? 0 : +vah; }
function parasPesa(S, u) { // helpoin palo: pesä, jolle pallo ehtii ennen juoksijaa
  let paras = -1, bp = -9; for (const r of S.ju) if (r.m) { const k = (r.b + 1) % 4, [x, z] = PESAT[k], e = (1 - r.p) * SARKA / 6.8 - Math.hypot(x - u.x, z - u.z) / 23, p = e > .1 ? 5 + r.b : e; if (p > bp) { bp = p; paras = k; } } return paras; }
export function askel(M, S, I) {
  S.t++; if (S.ph === 'loppu') return; const b = S.b; for (const u of S.u) if (u.a) { u.at += DT; if (u.at > .4) u.a = 0; }
  if (S.ph !== 'peli') { S.pt -= DT; S.pl.forEach((p, i) => { for (let k = 0; k < 4; k++) painettu(p, I[i], k); }); if (S.vai === 'kentta' && b.o < 0) lenna(S); for (const u of S.u) liiku(u, 0, 0, 0, 6);
    if (S.pt <= 0) { if (S.ph === 'maali') { const vika = S.vv === 3 && S.pis[S.la] > S.pis[1 - S.la]; if (vika) return loppu(S); if (S.pa >= 3) { S.vv++; if (S.vv > 3 || (S.vv === 3 && S.pis[1 - S.la] > S.pis[S.la])) return loppu(S); S.la = 1 - S.la; S.pa = 0; S.ju = []; S.sl = [0, 0]; tapahtuu(S, 'vaihto', 0, 1, 0, S.la); } } asetelma(S); for (const r of S.ju) { r.m = 0; r.p = 0; } } return; }
  voimat(S, I, p => p.o >= 0 ? S.u[p.o] : {x: 0, z: 0, hp: 0});
  const sh = syottaja(S), lh = lyoja(S);
  if (S.vai === 'syotto') {
    S.pt += DT; const sp = S.pl[sh], q = I[sh]; S.tx = rajaa(q.x, -1, 1) * .85; const n = [0, 1, 2].map(k => painettu(sp, q, k)), k = n.indexOf(true); S.pl.forEach((p, i) => { if (i !== sh) for (let m = 0; m < 3; m++) painettu(p, I[i], m); });
    if ((k >= 0 && S.pt > .5) || S.pt > 9) { S.ty = Math.max(0, k); S.vai = 'pallo'; S.f = 0; S.sw = 0; S.st = 9; S.tu = voima(S, sp.j, 'tulipallo') ? 1 : 0; S.ha = voima(S, sp.j, 'haamu') ? 1 : 0; S.kd = arvo(S) < .5 ? -1 : 1; S.u[0].a = 1; S.u[0].at = 0; b.o = -1; tapahtuu(S, 'huitaisu', 0, 1.5, KUMPU); } return;
  }
  if (S.vai === 'pallo') {
    const U = nop(M, S, sh), T = (AJAT[S.ty] - U.l * .012) * (S.tu ? .68 : 1), p = S.pl[lh], q = I[lh], n = [0, 1, 2].map(k => painettu(p, q, k)), k = n.indexOf(true); S.f += DT / T; S.st += DT; const f = S.f;
    b.x = S.tx * f + (S.ty === 1 ? Math.sin(f * Math.PI) * 1.1 * S.kd : 0); b.z = KUMPU + 1 + (-KUMPU - 1) * f; b.y = 1.7 - .6 * f + (S.ty === 2 ? Math.sin(f * Math.PI) * .7 : 0); b.na = S.ha && f > .25 && f < .8 ? 0 : 1;
    if (k >= 0 && !S.sw) { S.sw = k + 1; S.st = 0; const w = [.13, .085, .17][k] * (1 + nop(M, S, lh).t * .025) * (voima(S, p.j, 'jatti') ? 1.7 : 1) * (Math.abs(S.tx) > .5 ? .65 : 1), e = (f - 1) * T; S.pe = Math.round(e * 100) / 100; if (Math.abs(e) < w) { if (Math.abs(e) > w * .84) { b.vx = (e < 0 ? -1 : 1) * 14; b.vz = 6; b.vy = 7; b.z = 0; S.vai = 'laiton'; S.sl[0] = Math.min(2, S.sl[0] + 1); tapahtuu(S, 'maila', 0, 1, 0, 0); b.o = -1; S.pt = 0; } else { S.b.x = 0; osuma(M, S, w, e); } return; } }
    if (f > 1.18) { b.o = 1; b.na = 1; tapahtuu(S, 'koppi', b.x, 1, 1); if (S.sw || Math.abs(S.tx) <= .5) { S.sl[0]++; if (S.sl[0] >= 3) til(S, sh, 4); if (S.sl[0] >= 3) return lyontiOhi(S, 'kolmaslyonti'); tulos(S, S.sw ? 'huti' : 'lyonti', 1); } else { S.sl[1]++; if (S.sl[1] >= 4) return vapaaTaival(S); tulos(S, 'vaara', 1); } }
    return;
  }
  if (S.vai === 'laiton') { lenna(S); S.pt += DT; if (S.pt > .7) tulos(S, 'laiton', .8); return; }
  // --- pallo kentällä ---
  S.st += DT; b.ia += DT; const lp = S.pl.filter(p => p.j === S.la), juokse = S.pl.map((p, i) => p.j === S.la && (pohjassa(I[i], 0) || pohjassa(I[i], 1) || pohjassa(I[i], 2)));
  S.pl.forEach((p, i) => { if (p.j === S.la) for (let k = 0; k < 3; k++) painettu(p, I[i], k); });
  const pako = lp.some((p) => juokse[S.pl.indexOf(p)]); S.ju.sort((a, c) => c.b + c.p - a.b - a.p);
  for (const r of S.ju) {
    const edessa = b0 => S.ju.some(q => q !== r && q.b === b0 && !q.m); if (!r.m) { if (pako && !edessa(r.b + 1) && S.st > .4 && r.b < 4) { r.m = 1; r.p = 0; } continue; }
    r.p += (6 + nop(M, S, r.h).n * .16) * vauhti(S, S.la) * DT / SARKA; if (r.p >= 1) { r.b++; r.p = 0; if (r.b < 4 && !(pako && !edessa(r.b + 1))) r.m = 0; }
  }
  kotiin(S);
  const [tx, tz] = putoaa(b), koh = S.pl.filter(p => p.j !== S.la).map(p => p.o); let toinen = -1, td = 1e9; S.u.forEach((u, i) => { const d = Math.hypot(u.x - tx, u.z - tz); if (!koh.includes(i) && i > 4 && d < td) { td = d; toinen = i; } });
  S.u.forEach((u, i) => {
    const pi = S.pl.findIndex(p => p.j !== S.la && p.o === i), U = nop(M, S, pi >= 0 ? pi : sh), v = (5 + U.n * .14) * vauhti(S, u.j) * (b.o === i ? .85 : !b.mp && b.o < 0 && b.hk < 0 ? .7 : 1); let x = 0, z = 0;
    const kohti = (a, c, k) => { const d = Math.hypot(a - u.x, c - u.z); if (d > .3) { x = (a - u.x) / Math.max(1, d) * k; z = (c - u.z) / Math.max(1, d) * k; } };
    if (pi >= 0) { const q = I[pi], l = Math.hypot(q.x, q.z), A = painettu(S.pl[pi], q, 0), B = painettu(S.pl[pi], q, 1), C = painettu(S.pl[pi], q, 2);
      if (b.o === i) { S.ot += DT; if ((A || B) && S.ot > .12) { const k = l > .4 ? (Math.abs(q.x) > Math.abs(q.z) ? (q.x > 0 ? 1 : 3) : q.z < 0 ? 2 : 0) : parasPesa(S, u); return heitaPesalle(M, S, i, k); } if (S.ot > 1.3 && l < .2) return heitaPesalle(M, S, i, parasPesa(S, u)); } else if (C && b.o < 0) { const j = S.u.map((_, m) => m).filter(m => m !== i).sort((m, n) => Math.hypot(S.u[m].x - tx, S.u[m].z - tz) - Math.hypot(S.u[n].x - tx, S.u[n].z - tz))[0]; S.pl[pi].o = j; }
      if (l > .15) { x = q.x / Math.max(1, l); z = q.z / Math.max(1, l); } else if (b.o < 0) { if (b.hk >= 0 && b.hk < 4) kohti(...PESAT[b.hk], 1); else kohti(tx, tz, .75); } }
    else if (b.o === i) { S.ot += DT; if (S.ot > .5) return heitaPesalle(M, S, i, parasPesa(S, u)); }
    else if (VAHTI[i] !== undefined) kohti(...PESAT[VAHTI[i]], 1); else if (i === toinen && b.o < 0) kohti(tx, tz, .7);
    liiku(u, x, z, v, 11); if (Math.hypot(x, z) > .1) kaanna(u, x, z); else kaanna(u, b.x - u.x, b.z - u.z);
    const R = Math.hypot(u.x, u.z); if (R > AITA - .6) { u.x *= (AITA - .6) / R; u.z *= (AITA - .6) / R; }
  }); tyonna(S.u, .8);
  if (b.o >= 0) { const u = S.u[b.o]; b.x = u.x + Math.sin(u.r) * .4; b.z = u.z + Math.cos(u.r) * .4; b.y = 1.1; b.vx = b.vz = 0; for (const r of [...S.ju]) if (r.m) { const k = (r.b + 1) % 4, [x, z] = PESAT[k], [rx, rz] = juoksijanPaikka(r); if ((Math.hypot(u.x - x, u.z - z) < 1.15 && r.p < .985) || Math.hypot(u.x - rx, u.z - rz) < .95) { S.ju.splice(S.ju.indexOf(r), 1); if (r.v === 0) S.kuoli = 1; palo(S, 'pesapalo'); if (S.pa >= 3) return tulos(S, 'pesapalo', 1.8); } } }
  else { lenna(S); if (S.ph !== 'peli') return; S.u.forEach((u, i) => { if (b.o >= 0 || (b.vi === i && b.ia < .4) || S.st < .15) return; const d = Math.hypot(u.x - b.x, u.z - b.z); if (d < (!b.mp && b.hk < 0 ? .85 : 1.25) + (S.pl.some(p => p.o === i) ? .3 : 0) && b.y < 2.3) { b.o = i; S.ot = 0; const p = S.pl.find(q => q.j !== S.la && q.o === i); if (!p) S.pl.find(q => q.j !== S.la).o = i;
      tapahtuu(S, 'koppi', b.x, b.y, b.z); if (!b.mp && b.hk < 0) { const r = S.ju.reduce((a, q) => q.v === 0 && (!a || q.b < a.b) ? q : a, null); S.ju = S.ju.filter(q => q !== r); for (const q of S.ju) { q.b = Math.max(1, q.v); q.m = 0; q.p = 0; } palo(S, 'koppi'); tulos(S, 'koppi', 1.8); } } }); if (S.ph !== 'peli') return; }
  if ((b.o >= 0 && !S.ju.some(r => r.m)) || S.st > 16) { S.rau = (S.rau || 0) + DT; if (S.rau > .55 || S.st > 16) { S.rau = 0; for (const r of S.ju) { r.m = 0; r.p = 0; } const e = S.ju.find(r => r.v === 0); if (S.lh >= 0 && (e || !S.kuoli)) til(S, S.lh, 0); tulos(S, 'poikki', .9); } } else S.rau = 0;
}
function lenna(S) {
  const b = S.b; b.vy -= G * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; if (b.y < .1) { b.y = .1; if (S.vai === 'kentta') b.mp++; b.vy = b.vy < -1.5 ? -b.vy * .45 : 0; b.vx *= .8; b.vz *= .8; } if (b.y <= .12) { const f = Math.exp(-.7 * DT); b.vx *= f; b.vz *= f; }
  const R = Math.hypot(b.x, b.z); if (R > AITA && S.vai === 'kentta' && S.ph === 'peli') { if (b.y > 2.4 && !b.mp) { til(S, S.lh, 1); til(S, S.lh, 0); for (const r of S.ju) r.b = 4; kotiin(S); tulos(S, 'kunnari', 3.6); } else { b.x *= AITA / R; b.z *= AITA / R; const nx = b.x / AITA, nz = b.z / AITA, v = b.vx * nx + b.vz * nz; if (v > 0) { b.vx -= 1.5 * v * nx; b.vz -= 1.5 * v * nz; } } }
}
