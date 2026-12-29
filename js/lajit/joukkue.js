// Futis, koripallo, jääkiekko ja käsipallo: sama runko, eri mitat. Joukkue 0 hyökkää oikealle (+x), joukkue 1 vasemmalle.
import {DT, rajaa, kulma, arvo, heitto, tapahtuu, tilasto, pohja, yksikko, painettu, pohjassa, voima, voimat, vauhti, liiku, kaanna, tyonna, vali, loppu} from './yhteinen.js';
export const MITAT = {
  futis: {L: 22, W: 13, MX: 22, MW: 3, MH: 2.5, n: 4, v: 6.2, k: 9, kitka: .75, kimmo: .55, g: 14, ote: 1, korkeus: 1.3, kuljetus: .6, koti: [[-.95, 0], [-.35, 0], [.2, -.6], [.2, .6]]},
  latka: {L: 26, W: 13, MX: 22, MW: 1.7, MH: 1.6, n: 6, v: 8, k: 2.9, kitka: .28, kimmo: .75, g: 16, ote: 1.25, korkeus: 1, kuljetus: .95, kulma: 6, koti: [[-.95, 0], [-.45, -.4], [-.45, .4], [.15, -.65], [.35, 0], [.15, .65]]},
  kasis: {L: 20, W: 10, MX: 20, MW: 1.5, MH: 2, n: 7, v: 6, k: 11, kitka: .8, kimmo: .6, g: 11, ote: 1.05, korkeus: 2.2, kuljetus: .45, kaari: 6, koti: [[-.97, 0], [-.3, 0], [.25, -.85], [.25, .85], [.1, -.45], [.1, .45], [.5, 0]]},
  koris: {L: 14, W: 8, MX: 12.6, MW: 0, MH: 3.05, n: 3, v: 5.4, k: 11, kitka: .5, kimmo: .72, g: 12, ote: 1.05, korkeus: 2.2, kuljetus: .45, koti: [[.05, 0], [.5, -.65], [.5, .65]]}
};
const KESTOT = {1: .3, 2: .75, 3: .9, 5: .6, 6: .5, 7: .6, 9: .45};
// Bottien taso (1–3): v kuljetusvauhti, p karvausvauhti, r rohkeus, s riistot ja k taklaukset sekunnissa, e heiton ja z laukauksen virhe. Ihmisen joukkuekaverit ovat tasoa 2.
const BOTTI = [null, {v: .78, p: .84, r: .6, s: .5, k: .12, e: .5, z: 1}, {v: .92, p: .95, r: 1, s: 1.1, k: .3, e: .34, z: .55}, {v: 1, p: 1.03, r: 1.6, s: 2, k: .55, e: .22, z: .3}];
const pelkatBotit = (M, j) => M.pl.every(p => p.j !== j || p.b), taso = (M, j) => BOTTI[pelkatBotit(M, j) ? Math.max(...M.pl.filter(p => p.j === j).map(p => p.b)) : 2];
// Liikkeet (a): 1 syöttö tai laukaus, 2 taklaus, 3 nurin, 4 lataa laukausta, 5 hyppy, 6 donkki, 7 maalivahti heittäytyy, 9 riisto
const tee = (u, a) => { u.a = a; u.at = 0; };
export function uusi(M) {
  const C = MITAT[M.laji], u = [];
  for (const j of [0, 1]) for (let i = 0; i < C.n; i++) u.push({...yksikko(j, 0, 0), pi: 0});
  const S = pohja(M, u); S.b = {x: 0, y: .2, z: 0, vx: 0, vy: 0, vz: 0, o: -1, vi: -1, lu: 0, ks: -1, ik: 9, tr: 0, su: 0, tu: 0, od: 0, ke: [], ku: -1, lev: 0}; S.me = -1; S.sy = []; asetelma(M, S, arvo(S) < .5 ? 0 : 1); return S;
}
function asetelma(M, S, j) { // aloitus: joukkueella j on pallo
  const C = MITAT[M.laji], n = C.n, mv = M.laji !== 'koris';
  S.u.forEach((u, i) => { const s = u.j ? -1 : 1, k = i % n, h = C.koti[k]; Object.assign(u, {x: mv && !k ? -s * (C.MX - .9) : -s * (.15 + (.5 - h[0] * .5) * .75) * C.L, z: h[1] * C.W * .7, y: 0, vx: 0, vy: 0, vz: 0, st: 0, a: 0, at: 0, r: s * Math.PI / 2}); });
  const a = j * n + (M.laji === 'futis' ? 1 : M.laji === 'latka' ? 4 : 0), s = j ? -1 : 1, q = S.u[a]; q.x = mv ? -s * .6 : -s * (C.L - 2.5); q.z = 0;
  Object.assign(S.b, {x: q.x, y: .2, z: 0, vx: 0, vy: 0, vz: 0, vi: a, lu: 0, ks: -1, ik: 9, tr: 0, su: 0, tu: 0, od: 0, ke: [a], ku: -1, lev: 0}); S.b.o = a;
  S.pl.forEach((p, i) => { p.la = p.lk = 0; if (M.pl[i].b) p.o = -1; }); for (const t of [0, 1]) { const o = S.pl.filter((p, i) => p.j === t && !M.pl[i].b); if (!o.length) continue; o.forEach((p, i) => { p.o = t * n + (mv ? 1 : 0) + i; }); if (t === j) { o[0].o = a; if (o[1] && o[1].o === a) o[1].o = t * n + (mv ? 1 : 0); } }
  if (mv) for (const p of S.pl) if (p.mv) p.o = p.j * n; // maalivahdiksi jäänyt pysyy maalissa
}
const ohjaaja = (S, i) => S.pl.findIndex(p => p.o === i);
function anna(S, C, mv, i) { // pallo pelaajalle i, ja ohjaus siirtyy hänelle
  const b = S.b, u = S.u[i], ke = b.ke; if (ke.length && S.u[ke[0]].j === u.j) { if (ke.at(-1) !== i) b.ke = [...ke, i].slice(-3); } else b.ke = [i]; b.ku = -1; b.o = i; b.vi = i; b.ks = -1; b.su = 0; b.tu = 0; b.tr = 0; b.od = 0; b.vx = b.vy = b.vz = 0; u.pi = 0; for (const q of S.pl) if (q.j !== u.j || q.o === i) q.lk = 0;
  if (ohjaaja(S, i) < 0) { let p = null, d = 1e9; for (const q of S.pl) if (q.j === u.j && q.o >= 0 && !q.lk && !q.mv) { const e = vali(S.u[q.o], u); if (e < d) { d = e; p = q; } } if (p) { p.o = i; p.la = 0; } }
}
function syota(M, S, C, i, x, z, kelle = -1) {
  const u = S.u[i], n = C.n, j = u.j, on = Math.hypot(x, z) > .25, dx = on ? x : Math.sin(u.r), dz = on ? z : Math.cos(u.r); let paras = -1, bp = 1e9;
  for (let k = j * n; k < j * n + n; k++) { if (k === i || (M.laji !== 'koris' && k === j * n)) continue; const q = S.u[k], d = vali(u, q), e = Math.abs(kulma(Math.atan2(q.x - u.x, q.z - u.z) - Math.atan2(dx, dz))), p = e * 9 + Math.abs(d - 9) * .35; if (p < bp) { bp = p; paras = k; } }
  if (kelle >= 0) paras = kelle; if (paras < 0) return; const q = S.u[paras], v = (M.laji === 'latka' ? 19 : M.laji === 'koris' ? 13 : 15) + M.u[i].t * .2, d = vali(u, q), T = d / v, ilma = M.laji === 'koris' || !!C.kaari, tx = q.x + q.vx * T * .8 - u.x, tz = q.z + q.vz * T * .8 - u.z, e = Math.hypot(tx, tz) || 1, b = S.b;
  irti(S, i, .3); b.vx = tx / e * v; b.vz = tz / e * v; b.vy = ilma ? C.g * T / 2 : .6; b.y = ilma ? 1.4 : .15; b.ks = paras; b.ik = 9; tee(u, 1); u.r = Math.atan2(tx, tz); tapahtuu(S, 'syotto', u.x, .5, u.z, i);
  const p = S.pl[ohjaaja(S, i)]; if (p) { p.la = 0; if (!p.mv && ohjaaja(S, paras) < 0) p.o = paras; }
}
function irti(S, i, lukko) { const b = S.b; b.o = -1; b.vi = i; b.lu = lukko; b.su = 0; b.tu = 0; b.tr = 0; b.od = 0; }
function lauko(M, S, C, i, x, z, la) {
  const u = S.u[i], s = u.j ? -1 : 1, b = S.b, l = M.u[i].l;
  if (M.laji === 'koris') return heita(M, S, C, i, la);
  tilasto(S, i, 2); b.ku = i; const y0 = C.kaari ? 2.2 : .2, c = Math.min(1, la / .75), tuli = voima(S, u.j, 'tuli'), gx = s * C.MX, d = Math.hypot(gx - u.x, u.z), h = (1.1 - l * .06) * (.35 + d * .05) * (C.kaari ? .65 : 1), tz = rajaa(z, -1, 1) * C.MW * .86 + heitto(S, h), ty = .2 + c * C.MH * (C.kaari ? .72 : .85) + heitto(S, h * .35), v = (14 + c * 9 + l * .5) * (M.laji === 'latka' ? 1.2 : 1) * (tuli ? 1.5 : 1);
  irti(S, i, .3); b.ks = -1; b.ik = 0; b.tu = tuli ? 1 : 0; b.y = y0; if (C.kaari) { b.x = u.x; b.z = u.z; } const ex = gx - b.x, ez = tz - b.z, e = Math.hypot(ex, ez) || 1, T = e / v; b.vx = ex / T; b.vz = ez / T; b.vy = (Math.max(.1, ty) - y0) / T + C.g * T / 2; if (C.kaari) { tee(u, 5); u.vy = 4.6; u.y = .01; u.vx += s * 2; } else tee(u, 1); u.r = Math.atan2(ex, ez); tapahtuu(S, tuli ? 'tulilaukaus' : 'laukaus', u.x, .5, u.z, i);
}
function heita(M, S, C, i, la) {
  const u = S.u[i], s = u.j ? -1 : 1, b = S.b, l = M.u[i].l, hx = s * C.MX, d = Math.hypot(hx - u.x, u.z);
  const w = .1 + l * .008, e = Math.abs(la - .55), hyva = e < w, vah = S.u.some(q => q.j !== u.j && vali(q, u) < 1.7 && q.st <= 0), kuuma = voima(S, u.j, 'kuuma');
  let p = hyva ? .98 - Math.max(0, d - 8) * .035 - (vah ? .12 : 0) : .66 - Math.max(0, d - 3) * .045 + (l - 5) * .025 - (e - w) * .8 - (vah ? .2 : 0); if (kuuma) p = 1;
  const osuu = arvo(S) < p, T = .72 + d * .045, ox = osuu ? 0 : (arvo(S) < .5 ? -1 : 1) * .34, oz = osuu ? 0 : heitto(S, .32); irti(S, i, .5); b.ks = -1; b.ik = 0; b.tu = kuuma ? 1 : 0; b.y = u.y + 2.3; b.x = u.x; b.z = u.z;
  b.vx = (hx + ox - b.x) / T; b.vz = (oz - b.z) / T; b.vy = (C.MH - b.y) / T + C.g * T / 2; b.su = osuu ? (d > 6.6 ? 3 : 2) : -1; tee(u, 5); u.vy = 4.2; u.y = .01; u.r = Math.atan2(hx - u.x, -u.z); tapahtuu(S, 'heitto', u.x, 2, u.z, hyva ? 1 : 0);
}
// Maalin tekijä ja syöttäjät: jääkiekossa kaksi syöttöä, muissa yksi. Syöttäjiä ovat ne, joilla pallo oli juuri ennen tekijää.
function maali(M, S, j, pisteet, x, z) {
  const b = S.b, koris = M.laji === 'koris', ke = b.ke.filter(i => S.u[i].j === j), t = koris ? b.vi : b.ku >= 0 && S.u[b.ku].j === j ? b.ku : b.vi >= 0 && S.u[b.vi].j === j ? b.vi : ke.length ? ke.at(-1) : -1; S.sy = t < 0 ? [] : ke.filter(i => i !== t).slice(M.laji === 'latka' ? -2 : -1).reverse();
  if (t >= 0) { tilasto(S, t, 0, pisteet); if (koris && pisteet === 3) tilasto(S, t, 5); if (!koris && b.ku !== t) tilasto(S, t, 2); } for (const i of S.sy) tilasto(S, i, 1); S.pis[j] += pisteet; S.ph = 'maali'; S.pt = M.laji === 'koris' ? 1.5 : 2.8; S.mj = j; S.me = t; tapahtuu(S, 'maali', x, 1.5, z, j); }

export function askel(M, S, I) {
  const C = MITAT[M.laji], n = C.n, b = S.b, koris = M.laji === 'koris', mv = !koris; S.t++;
  if (S.ph === 'loppu') return;
  if (S.ph === 'alku') { S.pt -= DT; S.pl.forEach((p, i) => { for (let k = 0; k < 4; k++) painettu(p, I[i], k); if (painettu(p, I[i], 4)) valitse(S, C, p, I[i].h >> 4 & 7); if (painettu(p, I[i], 5)) maaliin(S, C, mv, p); }); if (S.pt <= 0) { S.ph = 'peli'; tapahtuu(S, 'pilli'); } return; }
  if (S.ph === 'maali') {
    S.pt -= DT; S.pl.forEach((p, i) => { for (let k = 0; k < 5; k++) painettu(p, I[i], k); if (painettu(p, I[i], 5)) maaliin(S, C, mv, p); });
    for (const u of S.u) liiku(u, 0, 0, 0, 3); pallo(M, S, C, true);
    if (S.pt <= 0) { if (S.ja || (S.kl <= 0 && S.pis[0] !== S.pis[1])) return loppu(S); asetelma(M, S, 1 - S.mj); S.ph = 'peli'; tapahtuu(S, 'pilli'); } return;
  }
  S.kl -= DT; if (S.kl <= 0 && !(koris && b.su)) { if (S.pis[0] !== S.pis[1] || S.ja) return loppu(S); S.ja = 1; S.kl = 60; tapahtuu(S, 'jatkoaika'); }
  voimat(S, I, p => S.u[p.o >= 0 ? p.o : b.o >= 0 && S.u[b.o].j === p.j ? b.o : p.j * n + 1]); b.ik += DT; b.lu -= DT;
  const tahto = S.u.map(() => null);
  // --- ihmisten ohjaus ---
  S.pl.forEach((p, i) => {
    const q = I[i]; if (p.o < 0) { for (let k = 0; k < 6; k++) painettu(p, q, k); return; } p.vt += DT; if (painettu(p, q, 4)) valitse(S, C, p, q.h >> 4 & 7); if (painettu(p, q, 5)) maaliin(S, C, mv, p);
    const u = S.u[p.o], A = painettu(p, q, 0), B = painettu(p, q, 1), V = painettu(p, q, 2), on = b.o === p.o, vapaa = u.st <= 0 && u.a !== 2 && u.a !== 6 && !voima(S, 1 - p.j, 'jaa');
    const idle = Math.hypot(q.x, q.z) < .15; tahto[p.o] = idle && !on && b.o < 0 && b.ks === p.o ? kohti(u, b.x + b.vx * .15, b.z + b.vz * .15) : [q.x, q.z];
    const omaPallo = b.o >= 0 && !on && S.u[b.o].j === p.j;
    if (on) {
      if (V && !p.la) { vaihda(S, C, mv, p); return; }
      if (A && vapaa) { syota(M, S, C, p.o, q.x, q.z); return; }
      if (B && vapaa && !p.la) { p.la = DT; if (koris) { const s = p.j ? -1 : 1, d = Math.hypot(s * C.MX - u.x, u.z); if (d < (voima(S, p.j, 'hyppy') ? 7.5 : 2.7)) { p.la = 0; tee(u, 6); u.vy = 7; u.y = .01; b.od = 1; return; } } }
      if (p.la) { if (!vapaa) p.la = 0; else if (pohjassa(q, 1) && p.la < (koris ? 1.1 : 1.3)) { p.la += DT; if (u.a !== 4) tee(u, 4); tahto[p.o] = [q.x * .55, q.z * .55]; } else { const la = p.la; p.la = 0; lauko(M, S, C, p.o, q.x, q.z, la); } }
    } else {
      p.la = 0;
      if (V && !(b.ks === p.o && b.o < 0)) { vaihda(S, C, mv, p); return; }
      if (omaPallo) { if (A && ohjaaja(S, b.o) < 0 && !S.u[b.o].a && S.u[b.o].st <= 0) syota(M, S, C, b.o, u.x - S.u[b.o].x, u.z - S.u[b.o].z, p.o); return; } // kaveri syöttää pyydettäessä
      if (!vapaa || u.a) return;
      if (B && mv && p.o % n === 0) { tee(u, 7); u.vz = Math.sign(idle ? b.z - u.z : q.z) * 7; return; }
      if (A) { tee(u, 9); riista(M, S, C, p.o, .5); }
      if (B) { if (koris || C.kaari) { tee(u, 5); u.vy = 6.2; u.y = .01; } else { const o = b.o >= 0 && S.u[b.o].j !== u.j ? S.u[b.o] : b, d = Math.hypot(o.x - u.x, o.z - u.z); const r = d < 5 && !idle ? Math.atan2(o.x + (o.vx || 0) * .15 - u.x, o.z + (o.vz || 0) * .15 - u.z) : u.r; liuku(S, C, u, r); } }
    }
  });
  // --- tietokoneen ohjaamat kenttäpelaajat ja maalivahdit ---
  const hj = b.o >= 0 ? S.u[b.o].j : -1, lahin = [-1, -1];
  for (const j of [0, 1]) { let d = 1e9; for (let i = j * n + (mv ? 1 : 0); i < j * n + n; i++) { const e = Math.hypot(S.u[i].x - b.x - b.vx * .25, S.u[i].z - b.z - b.vz * .25) + (S.u[i].st > 0 ? 9 : 0); if (e < d) { d = e; lahin[j] = i; } } }
  S.u.forEach((u, i) => {
    const j = u.j, s = j ? -1 : 1, k = i % n;
    if (mv && !k) { if (tahto[i] && (b.o === i || Math.hypot(...tahto[i]) > .15)) { if (b.o === i) { u.pi += DT; if (u.pi > 6) syota(M, S, C, i, s, 0); } /* ihminen ohjaa maalivahtia */ } else tahto[i] = vahti(M, S, C, i, s); return; }
    if (tahto[i]) return; if (b.o === i) { tahto[i] = kuljeta(M, S, C, i); return; } const h = C.koti[k]; let x, z, v = .92;
    if (b.o < 0 && (lahin[j] === i || b.ks === i) && !(koris && b.su)) { x = b.x + b.vx * .2; z = b.z + b.vz * .2; v = 1; }
    else if (koris && b.su) { x = s * h[0] * C.L * .9; z = h[1] * C.W * .4; if (k < 2) { x = Math.sign(b.vx || 1) * (C.MX - 1 - k); z = (k - .5) * 2.4; } }
    else if (hj === j || (hj < 0 && b.vi >= 0 && S.u[b.vi].j === j)) { x = b.x * .55 + s * (h[0] * C.L * .55 + C.L * .24); z = h[1] * C.W * .8 + Math.sin(S.t / 80 + i * 2) * 1.4; if (Math.hypot(x - b.x, z - b.z) < 3.5) z += z > b.z ? 2.5 : -2.5; }
    else { const v0 = S.u[(1 - j) * n + k], gx = -s * C.MX; x = v0.x + (gx - v0.x) * .22; z = v0.z * .82; if (lahin[j] === i && b.o >= 0 && pelkatBotit(M, j)) [x, z, v] = karvaa(M, S, C, i); else if (lahin[j] === i && b.o >= 0) { x = b.x - s * 1; z = b.z * .95; v = .86; if (vali(u, S.u[b.o]) < 1.5 && u.a === 0 && u.st <= 0 && arvo(S) < DT * .4) { tee(u, 9); riista(M, S, C, i, .3); } } }
    x = rajaa(x, -C.L + 1.2, C.L - 1.2); z = rajaa(z, -C.W + 1.2, C.W - 1.2); const q = kohti(u, x, z); tahto[i] = [q[0] * v, q[1] * v];
  });
  // --- liike ---
  S.u.forEach((u, i) => {
    u.st = Math.max(0, u.st - DT); if (u.a) { u.at += DT; if (KESTOT[u.a] && u.at > KESTOT[u.a]) { u.a = 0; u.at = 0; } } if (u.a === 4 && b.o !== i) u.a = 0;
    let [x, z] = tahto[i], l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } const U = M.u[i]; let v = C.v * (.84 + U.n * .032) * vauhti(S, u.j) * (b.o === i ? .92 : 1), k = C.k;
    if (u.a === 6) { const s = u.j ? -1 : 1, hx = s * (C.MX - .45); u.x += (hx - u.x) * Math.min(1, DT * 7); u.z += (0 - u.z) * Math.min(1, DT * 7); u.y = Math.sin(Math.min(1, u.at / .5) * 2.4) * 1.5; u.vy = 0; u.r = s * Math.PI / 2; if (u.at > .36 && b.o === i) { irti(S, i, .6); b.x = s * C.MX; b.z = 0; b.y = 2.9; b.vx = 0; b.vz = 0; b.vy = -6; b.vi = i; tapahtuu(S, 'donkki', b.x, 3, 0, i); maali(M, S, u.j, 2, b.x, 0); } return; }
    if (u.st > 0) { x = z = 0; k = 3; } else if (u.a === 2) { if (u.at < .38) { liiku(u, u.vx, u.vz, 1, 0); const o = b.o >= 0 ? S.u[b.o] : null; if (o && o.j !== u.j && !(mv && b.o % n === 0) && vali(o, u) < 1.15) { const e = b.o; irti(S, e, .45); b.vx = Math.sin(u.r) * 5 + heitto(S, 3); b.vz = Math.cos(u.r) * 5 + heitto(S, 3); b.vy = 2; tilasto(S, i, 3); o.st = .9; tee(o, 3); o.vx += u.vx * .5; o.vz += u.vz * .5; tapahtuu(S, 'taklaus', o.x, .6, o.z, i); } rajat(M, C, u); return; } x *= .15; z *= .15; k = 6; }
    else if (mv && i % n === 0 && u.a === 7) { liiku(u, 0, Math.sign(tahto[i][1]) || 0, Math.min(9, Math.abs(tahto[i][1]) * 9), 14); rajat(M, C, u, .45, true); return; }
    liiku(u, x, z, v, k); const s = u.j ? -1 : 1; if (mv && i % n === 0) { u.x = s > 0 ? rajaa(u.x, -C.MX + .5, -C.MX + 6) : rajaa(u.x, C.MX - 6, C.MX - .5); u.z = rajaa(u.z, -6, 6); }
    if (u.st <= 0 && !(u.a === 1 && u.at < .2)) { if (u.a === 4) { kaanna(u, s * C.MX - u.x, -u.z); } else if (l > .12) kaanna(u, x, z, M.laji === 'latka' ? 9 : 14); else kaanna(u, b.x - u.x, b.z - u.z, 6); } rajat(M, C, u, .45, mv && i % n === 0);
  });
  tyonna(S.u, .82); pallo(M, S, C, false);
}
// Tietokone kuljettaa palloa: väistää, syöttää ja laukoo.
function kuljeta(M, S, C, i) {
  const u = S.u[i], j = u.j, s = j ? -1 : 1, b = S.b, n = C.n, koris = M.laji === 'koris', B = taso(M, j), gx = s * C.MX, d = Math.hypot(gx - u.x, u.z); u.pi = (u.pi || 0) + DT; let e = null, ed = 1e9;
  S.u.forEach((q, k) => { if (q.j === j || (!koris && k % n === 0) || q.st > 0 || (q.x - u.x) * s < -.6) return; const v = vali(q, u); if (v < ed) { ed = v; e = q; } });
  let x = gx - s * (koris ? .4 : C.kaari ? C.kaari + .5 : 2.5), z = u.z * .55 + Math.sin(S.t / 70 + i * 2) * 2; if (e && ed < 3.4) { z = u.z + (u.z > e.z ? 1 : -1) * 3; if (Math.abs(z) > C.W - 1) z = u.z - Math.sign(z) * 3; }
  if (u.st <= 0 && !u.a && u.pi > .25 && !voima(S, 1 - j, 'jaa')) {
    const r = arvo(S);
    if (koris) { if (d < (voima(S, j, 'hyppy') ? 6 : 2.7) && r < DT * B.r * 4) { tee(u, 6); u.vy = 7; u.y = .01; b.od = 1; return [0, 0]; } if ((d < 8 && ed > 2.2 && r < DT * B.r * .8) || (d < 5 && r < DT * B.r * .7) || (u.pi > 6 && d < 10)) { heita(M, S, C, i, rajaa(.55 + heitto(S, B.e), .05, 1.1)); return [0, 0]; } }
    else if (d < 13 && r < DT * B.r * (d < 9 ? C.kaari ? 4.5 : 3 : .5)) { const g = S.u[(1 - j) * n]; lauko(M, S, C, i, 0, (g.z > 0 ? -.9 : .9) + heitto(S, B.z), (C.kaari ? .4 : .3) + arvo(S) * .45); return [0, 0]; }
    if (u.pi > .5 && r > 1 - DT * (ed < 2.2 ? B.r * 1.4 : .22)) { syota(M, S, C, i, s, heitto(S, 1)); return [0, 0]; }
  }
  return kohti(u, x, z).map(q => q * B.v);
}
function karvaa(M, S, C, i) { // bottijoukkueen lähin pelaaja käy pallollisen kimppuun
  const u = S.u[i], c = S.u[S.b.o], B = taso(M, u.j), s = u.j ? -1 : 1, koris = M.laji === 'koris', d = vali(u, c);
  if (u.st <= 0 && !u.a && (koris || S.b.o % C.n) && !voima(S, 1 - u.j, 'jaa')) { const r = arvo(S); if (d < 1.6 && r < DT * B.s) { tee(u, 9); riista(M, S, C, i, .35); } else if ((koris || C.kaari) && d < 2 && c.a === 4 && r < DT * B.k * (koris ? 5 : 2.5)) { tee(u, 5); u.vy = 6.2; u.y = .01; } else if (!koris && !C.kaari && d < 3 && d > 1 && r > 1 - DT * B.k) liuku(S, C, u, Math.atan2(c.x + c.vx * .15 - u.x, c.z + c.vz * .15 - u.z)); }
  return [c.x + c.vx * .2 - s * .7, c.z + c.vz * .2, B.p];
}
function liuku(S, C, u, r) { u.r = r; tee(u, 2); const v = C.v * 1.65; u.vx = Math.sin(r) * v; u.vz = Math.cos(r) * v; tapahtuu(S, 'liuku', u.x, .2, u.z); }
const kohti = (u, x, z) => { const a = x - u.x, c = z - u.z, d = Math.hypot(a, c); return d < .25 ? [0, 0] : d < 1.2 ? [a / 1.2, c / 1.2] : [a / d, c / d]; };
// lk: oma valinta pysyy, vaikka joku muu omasta joukkueesta pitää palloa
const siirry = (S, p, i) => { const o = S.b.o; p.o = i; p.la = 0; p.vt = 0; p.lk = o >= 0 && o !== i && S.u[o].j === p.j ? 1 : 0; p.mv = 0; };
// Oma nappi: maalivahdiksi koko loppuotteluksi, ja samasta napista takaisin kentälle
function maaliin(S, C, mv, p) { const i = p.j * C.n; if (!mv || p.o < 0) return; if (p.mv) { p.vt = 9; vaihda(S, C, mv, p); p.mv = 0; } else if (p.o === i || ohjaaja(S, i) < 0) { siirry(S, p, i); p.mv = 1; p.lk = 0; } }
function valitse(S, C, p, k) { const i = p.j * C.n + k - 1; if (p.o >= 0 && k > 0 && k <= C.n && i !== p.o && ohjaaja(S, i) < 0) { const u = S.u[p.o]; if (u.a === 4) u.a = 0; siirry(S, p, i); } }
function vaihda(S, C, mv, p) { // ensin lähin palloa, nopea toinen painallus vie seuraavaan
  const j = p.j, l = []; for (let i = j * C.n + (mv ? 1 : 0); i < (j + 1) * C.n; i++) if (i === p.o || ohjaaja(S, i) < 0) l.push(i); if (l.length < (p.o === j * C.n && mv ? 1 : 2)) return;
  let i; if (p.vt > 1.2) { const m = l.filter(i => i !== p.o).sort((a, c) => vali(S.u[a], S.b) - vali(S.u[c], S.b)); i = m[0]; } else i = l[(l.indexOf(p.o) + 1) % l.length]; siirry(S, p, i);
}
function riista(M, S, C, i, p) { const b = S.b, u = S.u[i], o = b.o >= 0 ? S.u[b.o] : null; if (!o || o.j === u.j || (M.laji !== 'koris' && b.o % C.n === 0) || vali(o, u) > 1.75 || o.a === 6) return; if (arvo(S) < p + (M.u[i].t - M.u[b.o].t) * .04) { const e = b.o; o.st = .35; anna(S, C, M.laji !== 'koris', i); b.vi = i; S.u[e].a = 0; tilasto(S, i, 3); tapahtuu(S, 'riisto', u.x, .6, u.z, i); } }
function vahti(M, S, C, i, s) {
  const u = S.u[i], b = S.b, gx = -s * C.MX, t = M.u[i].t, muuri = voima(S, u.j, 'muuri');
  if (b.o === i) { u.pi = (u.pi || 0) + DT; if (u.pi > 1.3 && ohjaaja(S, i) < 0) syota(M, S, C, i, s, 0); return [0, 0]; } u.pi = 0;
  const tulee = b.o < 0 && b.vx * -s > 7 && S.ph === 'peli';
  if (tulee && b.ik > (b.tu ? .3 : .17 - t * .008)) { const T = (u.x - b.x) / b.vx, z = b.z + b.vz * T; if (T > 0 && T < 1 && Math.abs(z) < C.MW + 1.2) { const dz = z - u.z; if (Math.abs(dz) > .8 && T < .5 && u.a !== 7 && u.a !== 1) { tee(u, 7); u.vz = Math.sign(dz) * (3.6 + t * .32) * (muuri ? 2 : 1); } return [0, rajaa(dz * 1.6, -1, 1) * (muuri ? 1.6 : .66 + t * .025)]; } }
  if (u.a === 7) return [0, 0]; const ulos = Math.abs(b.x - gx) < 9 ? 1.5 : .9; return kohti(u, gx + s * ulos, rajaa(b.z * .32, -C.MW * .75, C.MW * .75)).map(q => q * .7);
}
function rajat(M, C, u, r = .45, mv = false) { // laidat, kulmat, jääkiekkomaalin kehikko ja käsipallon maalialue
  const X = C.L - r, W = C.W - r; u.x = rajaa(u.x, -X, X); u.z = rajaa(u.z, -W, W);
  if (C.kaari && !mv && u.y <= .02) { const gx = Math.sign(u.x || 1) * C.MX, d = Math.hypot(u.x - gx, u.z) || .01; if (d < C.kaari) { const f = Math.min(C.kaari - d, .14) / d; u.x += (u.x - gx) * f; u.z += u.z * f; } }
  if (C.kulma) { const R = C.kulma, cx = C.L - R, cz = C.W - R, ax = Math.abs(u.x) - cx, az = Math.abs(u.z) - cz, d = Math.hypot(ax, az); if (ax > 0 && az > 0 && d > R - r) { const f = (R - r) / d; u.x = Math.sign(u.x) * (cx + ax * f); u.z = Math.sign(u.z) * (cz + az * f); }
    const g = Math.abs(u.x) - C.MX; if (g > -r && g < 1.2 + r && Math.abs(u.z) < C.MW + r) { const e = [g + r, 1.2 + r - g, C.MW + r - Math.abs(u.z)], m = Math.min(...e); if (m === e[2]) u.z = Math.sign(u.z || 1) * (C.MW + r); else u.x = Math.sign(u.x) * (C.MX + (m === e[0] ? -r : 1.2 + r)); } }
}
function pallo(M, S, C, tauko) {
  const b = S.b, n = C.n, koris = M.laji === 'koris', latka = M.laji === 'latka';
  if (b.o >= 0) { // kuljetus
    const kasi = koris || !!C.kaari;
    const u = S.u[b.o], s = Math.sin(u.r), c = Math.cos(u.r), mv = !koris && b.o % n === 0; let e = C.kuljetus, si = 0, y = latka ? .05 : .2;
    if (mv) { e = .5; y = latka ? .6 : 1.1; } else if (C.kaari && u.a === 4) { si = .3; y = 2; e = -.1; } else if (latka) si = Math.sin(S.t * .16) * .28 + .15; else if (kasi) { si = .4; y = u.a === 4 ? 1.9 : u.a === 6 ? u.y + 2.4 : .2 + Math.abs(Math.sin(S.t * .16)) * .85; if (u.a === 4) si = .1; } else e += Math.abs(Math.sin(S.t * .15)) * .25 * Math.min(1, Math.hypot(u.vx, u.vz) / 4);
    const k = tauko ? 0 : .45; b.x += (u.x + s * e + c * si - b.x) * k; b.z += (u.z + c * e - s * si - b.z) * k; b.y = y; b.vx = u.vx; b.vz = u.vz; b.vy = 0; b.x = rajaa(b.x, -C.L + .2, C.L - .2); b.z = rajaa(b.z, -C.W + .2, C.W - .2); if (latka && Math.abs(b.x) > C.MX && Math.abs(u.x) < C.MX && Math.abs(b.z) < C.MW) b.x = Math.sign(b.x) * (C.MX - .15); return;
  }
  // magneetti vetää irtopalloa
  if (!tauko && !b.su) for (const p of S.pl) if (p.o >= 0 && p.va > 0 && p.vk === 'magneetti' && b.ik > .5) { const u = S.u[p.o], d = Math.hypot(u.x - b.x, u.z - b.z); if (d < 9 && d > .5) { b.vx += (u.x - b.x) / d * 40 * DT; b.vz += (u.z - b.z) / d * 40 * DT; } }
  const px = b.x, pz = b.z, py = b.y; b.vy -= C.g * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; const r = latka ? .05 : .2;
  if (b.y < r) { b.y = r; if (b.vy < -1.4) { b.vy *= -C.kimmo * (latka ? .3 : 1); if (!latka) tapahtuu(S, 'pomppu', b.x, 0, b.z); } else b.vy = 0; } if (b.y <= r + .02) { const f = Math.exp(-C.kitka * DT); b.vx *= f; b.vz *= f; }
  // maali tai kori
  if (koris) {
    if (b.su && b.vy < 0 && py >= C.MH && b.y < C.MH + .05) { const s = Math.sign(b.x) || 1; if (b.su > 0) { const u = S.u[b.vi], q = b.su; b.x = s * C.MX; b.z = 0; b.vx = b.vz = 0; b.vy = -4; b.su = 0; if (!tauko) { tapahtuu(S, 'sukka', b.x, 3, 0, q); maali(M, S, u.j, q, b.x, 0); } } else { b.su = 0; b.y = C.MH + .1; b.vy = 3 + arvo(S) * 2; b.vx = -s * (1 + arvo(S) * 3); b.vz = heitto(S, 3); b.vi = -1; b.tu = 0; b.lev = 1; tapahtuu(S, 'rauta', b.x, 3, b.z); } }
  } else {
    const s = Math.sign(b.x), yli = Math.abs(b.x) >= C.MX && Math.abs(px) < C.MX;
    if (yli && Math.abs(b.z) < C.MW && b.y < C.MH) { if (!tauko) { maali(M, S, s > 0 ? 0 : 1, 1, b.x, b.z); } b.vx *= .15; b.vz *= .3; }
    else if (yli && Math.abs(b.z) < C.MW + .22 && b.y < C.MH + .2) { b.x = px; b.vx *= -.6; tapahtuu(S, 'tolppa', b.x, b.y, b.z); }
    else if (latka && !tauko && Math.abs(b.x) > C.MX && Math.abs(b.x) < C.MX + 1.2 && Math.abs(b.z) < C.MW && b.y < C.MH) { if (Math.abs(pz) >= C.MW) { b.z = pz; b.vz *= -.5; } else { b.x = px; b.vx *= -.5; } }
  }
  if (tauko && !koris && Math.abs(b.x) > C.MX) { b.x = rajaa(b.x, -C.MX - 1, C.MX + 1); b.z = rajaa(b.z, -C.MW + .2, C.MW - .2); }
  else { // laidat
    const X = C.L - r, W = C.W - r; if (Math.abs(b.x) > X) { b.x = Math.sign(b.x) * X; b.vx *= -.65; if (Math.abs(b.vx) > 3) tapahtuu(S, 'laita', b.x, b.y, b.z); } if (Math.abs(b.z) > W) { b.z = Math.sign(b.z) * W; b.vz *= -.65; if (Math.abs(b.vz) > 3) tapahtuu(S, 'laita', b.x, b.y, b.z); }
    if (C.kulma) { const R = C.kulma, cx = C.L - R, cz = C.W - R, ax = Math.abs(b.x) - cx, az = Math.abs(b.z) - cz, d = Math.hypot(ax, az); if (ax > 0 && az > 0 && d > R - r) { const nx = Math.sign(b.x) * ax / d, nz = Math.sign(b.z) * az / d, v = b.vx * nx + b.vz * nz; b.x = Math.sign(b.x) * (cx + ax * (R - r) / d); b.z = Math.sign(b.z) * (cz + az * (R - r) / d); if (v > 0) { b.vx -= 1.75 * v * nx; b.vz -= 1.75 * v * nz; } } }
  }
  if (tauko) return;
  // kuka saa pallon
  const nop = Math.hypot(b.vx, b.vz); let paras = -1, bd = 1e9;
  for (let i = 0; i < S.u.length; i++) {
    const u = S.u[i], d = Math.hypot(u.x - b.x, u.z - b.z); if (u.st > 0 || (i === b.vi && b.lu > 0)) continue;
    if (!koris && i % n === 0) { // maalivahdin torjunta: yksi yritys laukausta kohti
      const vieras = b.vi >= 0 && S.u[b.vi].j !== u.j, m = voima(S, u.j, 'muuri'), t = M.u[i].t;
      if (vieras && nop > 8) { if (b.tr || d > (m ? 1.9 : .82 + t * .03) || b.y > 2.4) continue; const p = m ? 1 : (C.kaari ? .24 + t * .022 : .62 + t * .034 - Math.max(0, nop - 14) * .018) * (b.tu ? .5 : 1); if (arvo(S) < p) { tilasto(S, i, 4); tapahtuu(S, 'torjunta', b.x, b.y, b.z, i); if (nop < (C.kaari ? 26 : 19) && arvo(S) < (C.kaari ? .4 : .65)) { anna(S, C, true, i); return; } const s = u.j ? -1 : 1; b.vx = s * (5 + arvo(S) * 4); b.vz = (Math.sign(b.z) || 1) * (4 + arvo(S) * 4); b.vy = 3; b.vi = i; b.lu = .5; b.ik = 9; b.tu = 0; return; } b.tr = 1; continue; }
    }
    if (koris && b.su) { if (u.a === 5 && b.ik < .4 && b.vi >= 0 && S.u[b.vi].j !== u.j && d < 1.4 && b.y < u.y + 3.1) { b.su = 0; b.vx = heitto(S, 5); b.vz = heitto(S, 5); b.vy = 1; b.ik = 9; tilasto(S, i, 4); tapahtuu(S, 'torjunta', b.x, b.y, b.z, i); return; } continue; }
    if (C.kaari && nop > 12 && b.ku >= 0 && S.u[b.ku].j !== u.j) { if (u.a === 5 && d < .8 && b.y < u.y + 2.5) { b.vx *= -.25; b.vz = heitto(S, 5); b.vy = 2; b.vi = i; b.ik = 9; b.ku = -1; tilasto(S, i, 4); tapahtuu(S, 'torjunta', b.x, b.y, b.z, i); return; } continue; }
    if (d < C.ote && b.y < C.korkeus + u.y && d < bd) { bd = d; paras = i; }
  }
  if (paras < 0) return; const u = S.u[paras], oma = b.vi >= 0 && S.u[b.vi].j === u.j; if (koris && b.lev) { b.lev = 0; tilasto(S, paras, 2); }
  if (!oma && nop > 14 && arvo(S) > .5) { b.vx = b.vx * -.25 + heitto(S, 3); b.vz = b.vz * .4 + heitto(S, 3); b.vi = paras; b.lu = .25; b.tu = 0; tapahtuu(S, 'laita', b.x, b.y, b.z); return; } // pallo kimpoaa puolustajasta
  anna(S, C, !koris, paras);
}
