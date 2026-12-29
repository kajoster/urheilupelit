// Pilkkukisa: viisi laukausta kumpikin ja sitten äkkikuolema. Kaikki laukovat samaan maaliin (+x). Laukoja tähtää: x = ylös, z = sivulle.
import {DT, rajaa, heitto, tapahtuu, tilasto, pohja, yksikko, painettu, pohjassa, voima, voimat, liiku, loppu} from './yhteinen.js';
export const PK = {GX: 22, PX: 11, MW: 3, MH: 2.5, n: 4};
const lista = (S, j) => S.pl.map((p, i) => i).filter(i => S.pl[i].j === j);
export const laukoja = S => (S.vu % 2) * PK.n + 1 + (S.vu >> 1) % 3, vahti = S => (1 - S.vu % 2) * PK.n; // urheilijat
export const vuorossa = (S, j) => { const l = lista(S, j); return l[(S.vu >> 1) % l.length]; }; // pelaaja, jonka vuoro on
export function uusi(M) { const S = pohja(M, M.u.map(u => yksikko(u.j, 0, 0))); Object.assign(S, {vu: 0, tu: [[], []], vai: 'tahtaa', f: 0, tx: 1, tz: 0, b: {x: PK.PX, y: .2, z: 0, vx: 0, vy: 0, vz: 0, o: -1, tu: 0, ty: 0, tz: 0}, me: -1, sy: [], rt: 0}); asetelma(S); return S; }
function asetelma(S) {
  const a = laukoja(S), v = vahti(S); S.u.forEach((u, i) => { Object.assign(u, {x: 1 + (i % 2) * .4, z: (i < PK.n ? -1 : 1) * (1.5 + i % PK.n * 1.1), y: 0, vx: 0, vy: 0, vz: 0, a: 0, at: 0, r: Math.PI / 2}); }); Object.assign(S.u[a], {x: PK.PX - 1.5, z: -.45}); Object.assign(S.u[v], {x: PK.GX - .5, z: 0, r: -Math.PI / 2});
  S.vai = 'tahtaa'; S.f = 0; S.tx = .9; S.tz = 0; S.rt = 0; Object.assign(S.b, {x: PK.PX, y: .2, z: 0, vx: 0, vy: 0, vz: 0, o: a, tu: 0}); S.pl.forEach((p, i) => { p.la = 0; p.o = vuorossa(S, p.j) === i ? (p.j === S.vu % 2 ? a : v) : -1; });
}
function tulos(S, j, onko, miksi) { // laukaus on ratkennut
  S.tu[j].push(onko); S.ph = 'maali'; S.pt = 2.1; S.mj = onko ? j : 1 - j; const a = laukoja(S); if (onko) { S.pis[j]++; tilasto(S, a, 0); S.me = a; tapahtuu(S, 'maali', S.b.x, 1.5, S.b.z, j); } else tapahtuu(S, 'piste', S.b.x, 1, S.b.z, miksi);
}
export function ratkennut(tu) { const [a, b] = tu.map(l => l.reduce((x, y) => x + y, 0)), [n, m] = tu.map(l => l.length); if (n <= 5 && m <= 5 && (n < 5 || m < 5)) return a > b + 5 - m || b > a + 5 - n; return n === m && (a !== b || n >= 20); }
export function askel(M, S, I) {
  S.t++; if (S.ph === 'loppu') return; const b = S.b; for (const u of S.u) { if (u.a) { u.at += DT; if (u.a === 1 && u.at > .4) u.a = 0; } }
  if (S.ph !== 'peli') { S.pt -= DT; S.pl.forEach((p, i) => { for (let k = 0; k < 6; k++) painettu(p, I[i], k); }); if (S.ph === 'maali') { lenna(S); for (const u of S.u) liiku(u, 0, 0, 0, 5); } if (S.pt <= 0) { if (S.ph === 'maali') { if (ratkennut(S.tu)) return loppu(S); S.vu++; asetelma(S); S.ph = 'peli'; } else { S.ph = 'peli'; tapahtuu(S, 'pilli'); } } return; }
  voimat(S, I, p => p.o >= 0 ? S.u[p.o] : {x: 0, z: 0}); const j = S.vu % 2, a = laukoja(S), v = vahti(S), L = S.u[a], V = S.u[v], ia = vuorossa(S, j), iv = vuorossa(S, 1 - j), U = M.u[a], W = M.u[v]; S.f += DT;
  S.pl.forEach((p, i) => { if (i !== ia && i !== iv) for (let k = 0; k < 6; k++) painettu(p, I[i], k); });
  // laukoja tähtää ja lataa
  if (S.vai === 'tahtaa') {
    const p = S.pl[ia], q = I[ia]; for (let k = 0; k < 6; k++) painettu(p, q, k); S.tz = rajaa(S.tz + q.z * DT * 4.2, -PK.MW - .4, PK.MW + .4); S.tx = rajaa(S.tx + q.x * DT * 3, .2, PK.MH + .3); const alas = pohjassa(q, 0) || pohjassa(q, 1) || pohjassa(q, 2);
    if (S.f > .5 && ((alas && p.la < 1.15) || (!p.la && S.f > 9))) { p.la += DT / .95; L.a = 4; } else if (p.la) { // laukaus lähtee
      const c = rajaa(p.la, .15, 1.15), tuli = voima(S, j, 'tuli'), h = (.62 - U.l * .045) * (.45 + c * .75) + Math.max(0, c - .96) * 4, v0 = (12 + c * 11 + U.l * .3) * (tuli ? 1.4 : 1), ty = Math.max(.15, S.tx + heitto(S, h * .6) + Math.max(0, c - .96) * 6), tz = S.tz + heitto(S, h), T = Math.hypot(PK.GX - b.x, tz) / v0; p.la = 0; S.vai = 'lento'; S.f = 0; tilasto(S, a, 1); Object.assign(b, {o: -1, tu: tuli ? 1 : 0, vx: (PK.GX - b.x) / T, vz: tz / T, vy: (ty - b.y) / T + 7 * T, ty, tz}); L.x = PK.PX - .5; L.a = 1; L.at = 0; L.r = Math.atan2(b.vx, b.vz); tapahtuu(S, tuli ? 'tulilaukaus' : 'laukaus', b.x, .5, b.z, a); }
  }
  // maalivahti: askel sivulle ja yksi syöksy
  const q = I[iv], p = S.pl[iv], n = [0, 1, 2].map(k => painettu(p, q, k)).includes(true), muuri = voima(S, 1 - j, 'muuri'); painettu(p, q, 4); painettu(p, q, 5);
  if (n && V.a !== 7 && V.a !== 5) { if (Math.abs(q.z) > .25) { V.a = 7; V.at = 0; V.vz = Math.sign(q.z) * (4.6 + W.t * .3 + W.n * .08) * (muuri ? 1.25 : 1); } else { V.a = 5; V.at = 0; } }
  if (V.a === 7) { if (V.at < .5) V.z += V.vz * DT; else V.vz = 0; } else if (V.a !== 5) { liiku(V, 0, q.z, 1.7, 9); V.z = rajaa(V.z, -1.3, 1.3); } if (V.a === 5 && V.at > .7) V.a = 0;
  if (S.vai === 'lento') {
    const px = b.x; lenna(S); if (b.x >= PK.GX - .5 && px < PK.GX - .5) { const d = Math.abs(b.z - V.z), R = (V.a === 7 ? 1 : .72) + W.t * .045 + (muuri ? .5 : 0) - (V.a === 7 ? Math.max(0, b.y - 1.7) * .45 : V.a === 5 ? 0 : Math.max(0, b.y - 1.9) * .8) - (b.tu ? .22 : 0); if (d < R && b.y < 2.8) { tilasto(S, v, 2); b.x = PK.GX - .7; b.vx *= -.25; b.vz = Math.sign(b.z - V.z || 1) * (2 + heitto(S, 1)); b.vy = 2; tapahtuu(S, 'torjunta', b.x, b.y, b.z, v); return tulos(S, j, 0, 'torjuttiin'); } }
    if (b.x >= PK.GX && px < PK.GX) { const z = Math.abs(b.z); if (z < PK.MW - .05 && b.y < PK.MH - .05) return tulos(S, j, 1); if (z < PK.MW + .22 && b.y < PK.MH + .2) { b.x = PK.GX - .1; b.vx *= -.45; tapahtuu(S, 'tolppa', b.x, b.y, b.z); return tulos(S, j, 0, 'tolppaan'); } return tulos(S, j, 0, 'ohi'); }
    if (S.f > 3) tulos(S, j, 0, 'ohi');
  }
}
function lenna(S) { const b = S.b; if (b.o >= 0) return; b.vy -= 14 * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; if (b.y < .2) { b.y = .2; b.vy = b.vy < -1.5 ? b.vy * -.5 : 0; const f = Math.exp(-1.2 * DT); b.vx *= f; b.vz *= f; } if (S.ph === 'maali' && b.x > PK.GX + 1.1 && Math.abs(b.z) < PK.MW) { b.x = PK.GX + 1.1; b.vx *= -.1; b.vz *= .3; } if (b.x > PK.GX + 6) b.vx = 0; }
