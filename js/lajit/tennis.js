// Tennis: joukkue 0 pelaa vasemmalla (−x), joukkue 1 oikealla. Verkko on kohdassa x = 0.
import {DT, rajaa, heitto, tapahtuu, tilasto, pohja, yksikko, painettu, voima, voimat, vauhti, liiku, kaanna, loppu} from './yhteinen.js';
export const KT = {L: 11, W1: 4.1, W2: 5.4, S: 6.2, VERKKO: .95};
const G = 14, sivu = j => j ? 1 : -1;
export const leveys = S => S.u.length > 2 ? KT.W2 : KT.W1;
export function uusi(M) { const S = pohja(M, M.u.map(u => ({...yksikko(u.j, 0, 0), ly: 0}))); S.pi = [0, 0]; S.sj = M.siemen & 1; S.sk = 0; S.vi = 0; S.ral = 0; S.b = {x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, lh: -1, lk: -1, pm: 0, sy: 0, ika: 0}; const v = [0, 0]; S.pl.forEach(p => { const l = S.u.map((u, i) => i).filter(i => S.u[i].j === p.j); p.o = l[v[p.j]++]; }); asetelma(S); return S; }
export const syottaja = S => { const l = S.u.map((u, i) => i).filter(i => S.u[i].j === S.sj); return l[(S.sk >> 1) % l.length]; };
const puoli = S => (S.pi[0] + S.pi[1]) % 2 ? -1 : 1; // kummalta puolelta syötetään
function asetelma(S) { const s = sivu(S.sj), k = puoli(S), sy = syottaja(S), W = leveys(S); S.u.forEach((u, i) => { const q = sivu(u.j), kav = S.u.findIndex((v, m) => v.j === u.j && m !== i) >= 0; let x = q * (KT.L + .4), z = u.j === S.sj ? k * s * 1.4 : -k * s * W * .5; if (kav) { if (u.j === S.sj) { if (i !== sy) { x = q * 4; z = -k * s * 2; } } else if (S.u.findIndex(v => v.j === u.j) !== i) { x = q * 4.5; z = k * s * 2.2; } } Object.assign(u, {x, z, y: 0, vx: 0, vz: 0, a: 0, at: 0, r: -q * Math.PI / 2}); }); const u = S.u[sy]; Object.assign(S.b, {x: u.x - s * .3, y: 1.1, z: u.z, vx: 0, vy: 0, vz: 0, lh: -1, pm: 0, sy: 1, ika: 0}); }
function lyo(M, S, i, q) {
  const u = S.u[i], U = M.u[i], b = S.b, s = sivu(u.j), W = leveys(S), d = Math.hypot(u.x - b.x, u.z - b.z), syotto = b.sy === 1, tykki = voima(S, u.j, 'tykki'), v3 = u.ly;
  const h = syotto ? .5 : (.35 + Math.max(0, d - .8) * 1.3) * (1.35 - U.t * .06) * (v3 === 3 ? .8 : 1); let tx, tz, v;
  if (syotto) { const k = puoli(S) * s; tx = -s * (KT.S - 1.1); tz = -k * W * .5 + rajaa(q.z, -1, 1) * W * .34; v = v3 === 1 ? 17 + U.l * .6 : 13; } else { tx = -s * rajaa((v3 === 3 ? 3.4 : v3 === 2 ? 9 : 8.3) + q.x * -s * 1.2, 2.5, 9.9); tz = rajaa(q.z, -1, 1) * W * .82; v = (v3 === 1 ? 16.5 + U.l * .7 : v3 === 2 ? 10 : 11) + Math.min(8, S.ral * .45); }
  if (tykki) v *= 1.4; tx += heitto(S, h); tz += heitto(S, h * .8); let T = Math.hypot(tx - b.x, tz - b.z) / v; if (v3 === 2 && !syotto) T = Math.max(T, 1.75); if (syotto) b.y = 2.6;
  for (let n = 0; n < 40; n++) { const vy = -b.y / T + G * T / 2, t0 = T * Math.abs(b.x) / Math.abs(tx - b.x), y = b.y + vy * t0 - G * t0 * t0 / 2; if (y > KT.VERKKO + .28) break; T *= 1.05; }
  b.vx = (tx - b.x) / T; b.vz = (tz - b.z) / T; b.vy = -b.y / T + G * T / 2; S.ral = syotto ? 0 : S.ral + 1; b.lh = u.j; b.lk = i; b.pm = 0; b.sy = syotto ? 2 : 0; b.ika = 0; b.tu = tykki ? 1 : 0; u.ly = 0; tapahtuu(S, tykki ? 'tulilaukaus' : 'maila', b.x, b.y, b.z, d < .9 ? 1 : 0);
}
function piste(S, j, miksi) { S.ph = 'maali'; S.pt = 1.9; S.mj = j; S.vi = 0; S.pi[j]++; { const l = S.b.lk, voittaja = miksi === 'lapi' && l >= 0 && S.u[l].j === j, t = voittaja ? l : S.u.findIndex(u => u.j === j); tilasto(S, t, 1); if (voittaja) tilasto(S, t, S.b.sy === 2 ? 2 : 3); } tapahtuu(S, 'piste', S.b.x, 1, S.b.z, miksi); if (S.pi[j] >= 4) { S.pis[j]++; S.u.forEach((u, i) => { if (u.j === j) tilasto(S, i, 0); }); S.peli = 1; } }
function virhe(S, miksi) { const j = S.b.lh; if (S.b.sy === 2 && !S.vi) { S.vi = 1; S.ph = 'maali'; S.pt = 1.3; S.mj = -1; tapahtuu(S, 'piste', S.b.x, 1, S.b.z, 'syottovirhe'); } else piste(S, 1 - j, S.b.sy === 2 ? 'kaksoisvirhe' : miksi); }
export function askel(M, S, I) {
  S.t++; if (S.ph === 'loppu') return; const b = S.b;
  if (S.ph !== 'peli') { S.pt -= DT; S.pl.forEach((p, i) => { for (let k = 0; k < 4; k++) painettu(p, I[i], k); }); for (const u of S.u) liiku(u, 0, 0, 0, 6); if (S.ph === 'maali') lenna(S, true);
    if (S.pt <= 0) { if (S.ph === 'maali') { if (S.peli) { S.peli = 0; S.pi = [0, 0]; if (Math.max(...S.pis) > 1) return loppu(S); S.sj = 1 - S.sj; S.sk++; } asetelma(S); } S.ph = 'peli'; } return; }
  voimat(S, I, p => S.u[p.o]); b.ika += DT; const W = leveys(S), sy = b.sy === 1 ? syottaja(S) : -1;
  S.pl.forEach((p, i) => {
    const q = I[i], u = S.u[p.o], U = M.u[p.o], s = sivu(u.j), n = [0, 1, 2].map(k => painettu(p, q, k)); if (u.a) { u.at += DT; if (u.at > .45) { u.a = 0; u.ly = 0; } }
    if (p.o === sy) { u.vx = u.vz = 0; kaanna(u, -s, 0); b.x = u.x - s * .3; b.z = u.z; if (u.a !== 1) { b.y = 1.1; const k = n.indexOf(true); if (k >= 0 || b.ika > 8) { u.a = 1; u.at = 0; u.ly = k === 1 || k === 2 ? 2 : 1; } } else { b.y = 1.1 + Math.sin(Math.min(1, u.at / .34) * Math.PI * .6) * 1.7; if (u.at > .34) lyo(M, S, p.o, q); } return; }
    const k = n.indexOf(true); if (k >= 0 && (!u.a || u.at > .3) && !voima(S, 1 - u.j, 'jaa')) { u.a = 1; u.at = 0; u.ly = k + 1; }
    if (u.ly && u.at < .32 && b.lh >= 0 && b.lh !== u.j && Math.sign(b.x) === s && !(b.sy === 2 && !b.pm) && Math.hypot(u.x - b.x, u.z - b.z) < 1.55 + U.t * .06 + (voima(S, u.j, 'jatti') ? 1.3 : 0) && b.y < 3) { u.r = Math.atan2(-s, (b.z - u.z) * .4); lyo(M, S, p.o, q); }
    let x = q.x, z = q.z, v = (5 + U.n * .17) * vauhti(S, u.j), l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
    if (l < .15) { x = z = 0; if (b.lh >= 0 && b.lh !== u.j) { // apu: kävele palloa kohti, kun ohjain on vapaana
      const T = b.pm ? 0 : (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * G * b.y))) / G, lx = b.x + b.vx * T, lz = b.z + b.vz * T, px = b.pm ? b.x + b.vx * .25 : lx + b.vx * .3, pz = b.pm ? b.z + b.vz * .25 : lz + b.vz * .3, oma = S.u.every(w => w === u || w.j !== u.j || Math.hypot(w.x - px, w.z - pz) >= Math.hypot(u.x - px, u.z - pz)); if (oma && Math.sign(px) === s) { const dx = px + s * .3 - u.x, dz = pz + (u.z > pz ? .5 : -.5) - u.z, d = Math.hypot(dx, dz); if (d > .2) { x = dx / Math.max(1, d) * .6; z = dz / Math.max(1, d) * .6; } } } }
    liiku(u, x, z, v, 11); u.x = s * rajaa(u.x * s, .9, KT.L + 5); u.z = rajaa(u.z, -W - 4, W + 4); if (!u.a) kaanna(u, l > .15 ? x - s * .6 : -s, l > .15 ? z : 0, 9);
  });
  if (S.ph === 'peli' && b.sy !== 1) lenna(S, false);
}
function lenna(S, tauko) {
  const b = S.b; if (b.sy === 1) return; const px = b.x, W = leveys(S); b.vy -= G * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT;
  if (px * b.x < 0 && b.y < KT.VERKKO && Math.abs(b.z) < W + .8) { b.x = px; b.vx *= -.12; b.vz *= .3; tapahtuu(S, 'verkko', 0, .8, b.z); if (!tauko) return virhe(S, 'verkko'); }
  if (Math.abs(b.x) > KT.L + 7 || Math.abs(b.z) > W + 7) { b.vx *= -.2; b.vz *= -.2; b.x = rajaa(b.x, -KT.L - 7, KT.L + 7); b.z = rajaa(b.z, -W - 7, W + 7); }
  if (b.y < .1) { b.y = .1; if (b.vy > -1) { b.vy = 0; b.vx *= .97; b.vz *= .97; } else { b.vy *= -.74; b.vx *= .74; b.vz *= .8; tapahtuu(S, 'pomppu', b.x, 0, b.z); } b.pm++; if (tauko) return;
    if (b.pm === 1) { const s = -sivu(b.lh), k = -puoli(S) * sivu(b.lh); const sis = b.sy === 2 ? b.x * s > 0 && Math.abs(b.x) < KT.S + .15 && b.z * k > -.15 && Math.abs(b.z) < W + .15 : b.x * s > 0 && Math.abs(b.x) < KT.L + .15 && Math.abs(b.z) < W + .15; if (!sis) return virhe(S, 'ulos'); }
    else if (b.pm > 1) piste(S, b.lh, 'lapi'); }
}
export const LUVUT = ['0', '15', '30', '40', '40'];
