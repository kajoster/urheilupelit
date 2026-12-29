// Botit: isännän laite painaa bottien nappeja. Joukkuelajeissa kentän liikkeet ovat tiedostossa lajit/joukkue.js, täällä botti vain käyttää voimansa.
import {LAJIT, JOUKKUELAJIT, URHEILIJAT, LAJIVOIMAT, vakio} from './data.js';
import {vali} from './lajit/yhteinen.js';
import {KT, syottaja as tsyottaja, leveys} from './lajit/tennis.js';
import {laukoja, vahti} from './lajit/pilkut.js';
import {lyoja, syottaja as bsyottaja, AJAT} from './lajit/baseball.js';
export const TASOT = [null, 'Helppo', 'Normaali', 'Vaikea'], NIMET = ['Botti Pultti', 'Botti Piippi', 'Botti Ruuvi', 'Botti Reino', 'Botti Raksu', 'Botti Lanttu'];
const R = Math.random, sek = l => l.map((v, i) => [R(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
export function kokoonpano(laji, taso) { // helpolla on ilmaiset urheilijat, vaikealla tähdet
  if (taso < 2) return vakio(laji); const r = URHEILIJAT[laji], n = LAJIT[laji].koko - (r.mv ? 1 : 0), ota = (l, k) => { const m = l.filter(u => u.hinta).sort((a, b) => a.hinta - b.hinta), puoli = m.length >> 1; let q = taso === 2 ? m.slice(0, m.length - puoli) : m.slice(puoli); if (q.length < k) q = m; return sek(q).slice(0, k).map(u => u.id); };
  return [...(r.mv ? ota(r.mv, 1) : []), ...ota(r.kentta, n)];
}
export const voimavalinta = (laji, taso) => taso < 2 ? LAJIVOIMAT[laji][0][0] : sek(LAJIVOIMAT[laji].filter(q => q[0] !== 'magneetti'))[0][0];
export const muisti = () => ({ylos: [], n: 0, x: 0, z: 0});
export function aja(M, S, i, q, m) { // q = botin napit, m = botin muisti
  const T = M.pl[i].b, L = M.laji, p = S.pl[i], b = S.b; m.n++; m.ylos = m.ylos.filter(([n, k]) => n > m.n || (q.h &= ~(1 << k), false));
  const paina = (k, kesto = 4) => { if (q.h >> k & 1) return; q.h |= 1 << k; q.n[k]++; m.ylos.push([m.n + kesto, k]); };
  if (S.ph !== 'peli') { q.x = q.z = 0; if (L === 'pilkut') q.h = 0; m.syotto = 0; return; } if (p.cd >= 1 && R() < [0, .001, .003, .006][T] && (p.vk !== 'parannus' || S.u[p.o].hp < 65)) paina(3);
  if (JOUKKUELAJIT.includes(L)) return; let x = 0, z = 0;
  if (L === 'ottelu') {
    if (m.n % 6) return; const u = S.u[p.o]; let v = null, d = 1e9; for (const w of S.u) if (w.j !== u.j && w.a !== 9) { const e = vali(u, w); if (e < d) { d = e; v = w; } } if (!v || u.a === 9) { q.x = q.z = 0; return; }
    const iskee = v.a > 0 && v.a < 6, vasynyt = u.vo < [0, 35, 25, 18][T], s = vasynyt ? -.8 : d > 1.15 ? 1 : 0; const sx = u.x < v.x ? -1 : 1, nx = (v.x - u.x) / (d || 1), nz = (v.z - u.z) / (d || 1); x = nx * s; z = nz * s; if (s >= 0 && Math.abs(u.z - v.z) > .5) { const a = v.x + sx * 1.1 - u.x, c = v.z - u.z, e = Math.max(.6, Math.hypot(a, c)); x = a / e; z = c / e; } // vierekkäin, jotta kamera näkee molemmat
    if (T === 1) { x *= .75; z *= .75; }
    if (d < 1.9 && iskee && R() < [0, .06, .25, .5][T]) paina(2, 22); else if (d < 1.3 && v.a === 6 && R() < [0, .02, .12, .25][T]) { paina(2, 8); paina(0); } else if (!vasynyt && d < 1.35 && R() < [0, .14, .28, .42][T]) paina(R() < .72 ? 0 : 1); else if (!vasynyt && d < 1.7 && R() < [0, .04, .1, .16][T]) paina(1);
  } else if (L === 'tennis') {
    const u = S.u[p.o], s = u.j ? 1 : -1, W = leveys(S), G = 14;
    if (b.sy === 1) { if (tsyottaja(S) === p.o) { if (!m.syotto) { m.syotto = m.n + 40 + R() * 40; m.z = (R() * 2 - 1) * [0, .3, .6, .8][T]; } if (m.n > m.syotto) paina(R() < [0, .4, .8, .95][T] ? 0 : 1); q.z = m.z; q.x = 0; return; } }
    else if (b.lh >= 0 && b.lh !== u.j) {
      if (m.lyonti !== S.ral + '/' + b.lh + S.pi) { m.lyonti = S.ral + '/' + b.lh + S.pi; m.huti = R() < [0, .2, .06, .02][T] ? 1 : 0; m.ex = (R() * 2 - 1) * [0, .7, .35, .1][T]; const w = S.u.find(v => v.j !== u.j); m.z = R() < [0, .4, .7, .85][T] ? (w.z > 0 ? -1 : 1) * [0, .5, .75, .95][T] : R() * 1.6 - .8; m.k = R() < .8 ? 0 : R() < .5 ? 1 : 2; }
      const t = b.pm ? .22 : (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * G * b.y))) / G + .3, px = b.x + b.vx * t, pz = b.z + b.vz * t, oma = S.u.every(w => w === u || w.j !== u.j || Math.hypot(w.x - px, w.z - pz) >= Math.hypot(u.x - px, u.z - pz)), lahella = Math.hypot(u.x - b.x, u.z - b.z) < 1.5 && b.y < 2.6 && !(b.sy === 2 && !b.pm);
      if (lahella && !m.huti) { q.x = 0; q.z = m.z; if (!u.a) paina(m.k); return; }
      if (oma) { x = px + s * .3 - u.x; z = pz + m.ex - u.z; } const l = Math.hypot(x, z), v = [0, .72, .9, 1][T]; if (l > .25) { x = x / Math.max(1, l) * v; z = z / Math.max(1, l) * v; } else x = z = 0;
    } else { const pari = S.u.findIndex(w => w.j === u.j) !== p.o, kaksin = S.u.length > 2, a = s * (kaksin && pari ? 5 : KT.L - .5) - u.x, c = (kaksin ? (pari ? 1.8 : -1.8) : 0) - u.z, l = Math.hypot(a, c); if (l > .5) { x = a / Math.max(1, l) * .7; z = c / Math.max(1, l) * .7; } else { x = 0; z = .001; } }
  } else if (L === 'pilkut') {
    const v = S.vu + S.vai; if (p.o === laukoja(S) && S.vai === 'tahtaa') {
      if (m.vuoro !== v) { m.vuoro = v; m.z = (R() < .5 ? -1 : 1) * [0, .9 + R() * .9, 1.4 + R() * 1, 1.8 + R() * .9][T]; m.x = .4 + R() * [0, 1, 1.4, 1.7][T]; m.c = [0, .3, .5, .6][T] + R() * .3; m.odota = m.n + 50 + R() * 60; }
      const a = m.x - S.tx, c = m.z - S.tz; q.x = Math.abs(a) > .08 ? Math.sign(a) * .7 : 0; q.z = Math.abs(c) > .08 ? Math.sign(c) * .7 : 0; if (m.n > m.odota && !q.x && !q.z && p.la < m.c) q.h |= 1; else if (p.la >= m.c) q.h &= ~1; return;
    }
    q.h &= ~1; q.x = q.z = 0; if (p.o === vahti(S) && S.vai === 'lento') { if (m.vuoro !== v) { m.vuoro = v; m.odota = m.n + [0, 12, 6, 2][T] + R() * 6; const oikea = Math.sign(b.tz) || 1; m.z = Math.abs(b.tz) < .7 && R() < .6 ? 0 : R() < [0, .34, .45, .56][T] ? oikea : -oikea; } q.z = m.z; if (m.n > m.odota && S.u[p.o].a !== 7) paina(0); } return;
  } else { // baseball
    if (S.vai !== 'pallo') m.f = 0;
    if (S.vai === 'syotto') { if (bsyottaja(S) === i) { if (!m.syotto) { m.syotto = m.n + 55 + R() * 50; m.z = R() * 3 | 0; m.x = R() < [0, .75, .65, .6][T] ? R() - .5 : (R() < .5 ? -1 : 1) * (.62 + R() * .3); } q.x = m.x; q.z = 0; if (m.n > m.syotto) paina(m.z); return; } }
    else m.syotto = 0;
    if (S.vai === 'pallo' && lyoja(S) === i) { if (!m.f) { const ulkona = Math.abs(S.tx) > .5; m.f = R() < (ulkona ? [0, .5, .3, .15][T] : [0, .8, .9, .95][T]) ? 1 + (R() + R() - 1) * [0, .16, .085, .05][T] / AJAT[S.ty] : 9; m.k = R() < .65 ? 0 : 1; } if (S.f >= m.f) paina(m.k); }
    if (S.vai === 'kentta') { if (p.j === S.la) { if (T > 1 && b.o < 0 && Math.hypot(b.x, b.z) > 24 && b.mp) paina(0, 8); } else if (p.o >= 0) { const u = S.u[p.o]; if (b.o === p.o) { if (S.ot > [0, .8, .6, .3][T]) paina(0); } else if (T > 1 && b.o < 0 && b.mp && b.hk < 0) { x = b.x + b.vx * .3 - u.x; z = b.z + b.vz * .3 - u.z; const l = Math.max(1, Math.hypot(x, z)); x /= l; z /= l; } } }
  }
  const l = Math.max(1, Math.hypot(x, z)); q.x = x / l; q.z = z / l;
}
