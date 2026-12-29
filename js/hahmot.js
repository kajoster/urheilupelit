// Pikselihahmot: jokainen osa on laatikko, jonka pinta maalataan pikseleistä koodilla.
import * as T from '../vendor/three.min.js';
import {IHOT} from './data.js';
export const kuva = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, (v, x, y, a = 1, b = 1) => { g.fillStyle = v; g.fillRect(x, y, a, b); }); const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; return t; };
export const matta = o => new T.MeshPhongMaterial({shininess: 0, specular: '#000000', ...o});
export const tumma = (v, k = .8) => { const n = parseInt(v.slice(1), 16), f = q => Math.min(255, Math.round((n >> q & 255) * k)).toString(16).padStart(2, '0'); return `#${f(16)}${f(8)}${f(0)}`; };
const aineet = new Map(), geot = new Map();
const aine = (k, f) => { if (!aineet.has(k)) aineet.set(k, f()); return aineet.get(k); };
export const vari = v => aine('v' + v, () => matta({color: v}));
export const geo = (w, h, d, y = 0) => { const k = `${w},${h},${d},${y}`; if (!geot.has(k)) { const g = new T.BoxGeometry(w, h, d); if (y) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + y); } geot.set(k, g); } return geot.get(k); };
export function pala(w, h, d, a, x = 0, y = 0, z = 0, gy = 0) { const m = new T.Mesh(geo(w, h, d, gy), typeof a === 'string' ? vari(a) : a); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
// laatikon sivut: +x, −x, ylä, ala, etu (+z), taka
const pinta = (k, w, h, f) => aine(k, () => matta({map: kuva(w, h, f)}));
function numero(p, n, v, x, y) { const M = {0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111']}; [...String(n)].forEach((c, k) => M[c].forEach((r, j) => [...r].forEach((q, i) => q === '1' && p(v, x + k * 4 + i, y + j)))); }
export const JOUKKUEET = [{nimi: 'Punaiset', vari: '#e2323f', toka: '#ffffff', housut: '#a81f33'}, {nimi: 'Siniset', vari: '#2465e0', toka: '#ffffff', housut: '#17419c'}];
// a = {iho, tukka: [malli, väri], parta, paita, toka, housut, nro, laji, mv}
export function hahmo(a) {
  const iho = IHOT[a.iho] || IHOT[0], [malli, tv] = a.tukka, g = new T.Group(), runko = new T.Group(), id = [iho, malli, tv, a.parta || '', a.laji || ''].join(), L = a.laji, latka = L === 'latka', ottelu = L === 'ottelu', kyp = latka || (L === 'baseball' && a.kypara), lippis = L === 'baseball' && !a.kypara, tI = tumma(iho, .86);
  g.add(runko);
  // pää: kasvot edessä, tukka sivuilla ja takana
  const otsa = malli === 'kalju' ? 0 : malli === 'siili' ? 2 : 3, kasvot = pinta('k' + id, 10, 10, (_, p) => {
    p(iho, 0, 0, 10, 10); if (otsa) { p(tv, 0, 0, 10, otsa); if (malli === 'kihara') for (let i = 0; i < 10; i += 2) p(tv, i, 3); if (malli !== 'siili') { p(tv, 0, 3, 1, 2); p(tv, 9, 3, 1, 2); } } if (malli === 'panta') p('#ffffff', 0, 2, 10, 1);
    p('#ffffff', 2, 5, 2, 1); p('#ffffff', 6, 5, 2, 1); p('#1b1b26', 3, 5); p('#1b1b26', 6, 5); p(tumma(tv, .8), 2, 4, 2, 1); p(tumma(tv, .8), 6, 4, 2, 1); p(tI, 4, 6, 2, 1); if (a.parta) { p(a.parta, 1, 8, 8, 2); p(a.parta, 1, 7, 1, 1); p(a.parta, 8, 7, 1, 1); } p('#8c3b34', 4, 8, 2, 1);
  }), sivu = pinta('s' + id, 10, 10, (_, p) => { p(iho, 0, 0, 10, 10); if (otsa) { p(tv, 0, 0, 10, malli === 'siili' ? 4 : 5); if (malli === 'pitka') p(tv, 0, 0, 10, 9); } if (malli === 'panta') p('#ffffff', 0, 2, 10, 1); p(tI, 4, 5, 2, 2); if (a.parta) p(a.parta, 0, 8, 10, 2); }), taka = pinta('t' + id, 10, 10, (_, p) => { p(iho, 0, 0, 10, 10); if (otsa) p(tv, 0, 0, 10, malli === 'pitka' ? 10 : malli === 'siili' ? 5 : 7); if (malli === 'panta') p('#ffffff', 0, 2, 10, 1); }), laki = otsa ? vari(tv) : vari(iho);
  const paa = new T.Group(); paa.position.y = 1.46; const pp = pala(.56, .54, .52, [sivu, sivu, laki, vari(iho), kasvot, taka], 0, .27, 0); paa.add(pp);
  if (!kyp && !lippis) { if (malli === 'kihara') { paa.add(pala(.6, .16, .56, tv, 0, .56, -.02), pala(.62, .3, .2, tv, 0, .4, -.24)); } if (malli === 'lyhyt' || malli === 'panta') paa.add(pala(.59, .1, .55, tv, 0, .55, -.01)); if (malli === 'nuttura') paa.add(pala(.58, .08, .54, tv, 0, .54, 0), pala(.24, .22, .22, tv, 0, .58, -.28)); if (malli === 'pitka') paa.add(pala(.6, .1, .56, tv, 0, .55, 0), pala(.6, .55, .14, tv, 0, .2, -.27)); }
  if (kyp) { paa.add(pala(.64, .26, .62, latka && a.mv ? '#ffffff' : a.paita, 0, .5, -.01)); if (latka) paa.add(pala(.64, .24, .12, a.paita, 0, .34, -.27)); else paa.add(pala(.5, .06, .2, a.paita, 0, .42, .36)); if (latka && a.mv) paa.add(pala(.6, .4, .06, aine('ristikko', () => matta({transparent: true, alphaTest: .5, map: kuva(8, 6, (c, p) => { for (let i = 0; i < 8; i += 2) p('#d7dde8', i, 0, 1, 6); p('#d7dde8', 0, 2, 8, 1); })})), 0, .22, .32)); }
  if (lippis) paa.add(pala(.6, .16, .58, a.paita, 0, .54, 0), pala(.5, .05, .24, a.toka, 0, .48, .38));
  // vartalo
  const pk = `p${a.paita},${a.toka},${a.nro},${L},${ottelu ? iho : ''}`, etu = pinta(pk + 'e', 14, 14, (_, p) => { if (ottelu) { p(iho, 0, 0, 14, 14); p(tI, 3, 4, 3, 1); p(tI, 8, 4, 3, 1); p(tI, 6, 6, 1, 6); p(tI, 7, 6, 1, 6); p(a.paita, 0, 12, 14, 2); return; } p(a.paita, 0, 0, 14, 14); if (L === 'koris') { p(iho, 3, 0, 8, 1); p(a.toka, 0, 0, 1, 14); p(a.toka, 13, 0, 1, 14); numero(p, a.nro, a.toka, a.nro > 9 ? 3 : 5, 4); } else if (latka) { p(a.toka, 0, 9, 14, 2); p(a.toka, 5, 3, 4, 4); p(tumma(a.paita, .7), 6, 4, 2, 2); } else if (L === 'baseball') { p(a.toka, 6, 0, 2, 14); p('#1b1b26', 7, 3); p('#1b1b26', 7, 7); } else { p(a.toka, 0, 5, 14, 2); p(a.toka, 5, 0, 4, 1); } });
  const selka = pinta(pk + 't', 14, 14, (_, p) => { if (ottelu) { p(iho, 0, 0, 14, 14); p(tI, 6, 2, 2, 9); p(a.paita, 0, 12, 14, 2); return; } p(a.paita, 0, 0, 14, 14); if (latka) p(a.toka, 0, 11, 14, 2); if (a.nro !== undefined) numero(p, a.nro, a.toka, a.nro > 9 ? 3 : 5, 4); }), kylki = vari(ottelu ? iho : a.paita), W = latka ? .84 : .72, vartalo = pala(W, .7, latka ? .48 : .38, [kylki, kylki, kylki, kylki, etu, selka], 0, 1.11, 0); runko.add(vartalo, paa);
  // kädet ja jalat kääntyvät yläpäästään
  const hiha = ottelu || L === 'koris' || L === 'lentis' ? iho : a.paita, kasi = pinta(`h${hiha},${iho},${latka}`, 4, 12, (_, p) => { p(iho, 0, 0, 4, 12); if (hiha !== iho) p(hiha, 0, 0, 4, latka ? 9 : 5); if (latka) p('#2a2f3d', 0, 9, 4, 3); }), sukka = latka ? a.toka : L === 'futis' || L === 'pilkut' ? a.paita : ottelu ? iho : '#ffffff', jalkaP = pinta(`j${a.housut},${sukka},${iho},${L}`, 4, 12, (_, p) => { p(iho, 0, 0, 4, 12); p(a.housut, 0, 0, 4, latka || L === 'baseball' ? 8 : 5); p(sukka, 0, 8, 4, 4); if (latka) p(a.paita, 0, 9, 4, 1); });
  const raaja = (w, h, d, m, x, y) => { const q = new T.Group(); q.position.set(x, y, 0); q.add(pala(w, h, d, m, 0, 0, 0, -h / 2)); return q; }, kx = W / 2 + .11;
  const va = raaja(.21, .7, .23, kasi, -kx, 1.44), oi = raaja(.21, .7, .23, kasi, kx, 1.44), vj = raaja(latka ? .33 : .27, .74, latka ? .34 : .28, jalkaP, -.18, .78), oj = raaja(latka ? .33 : .27, .74, latka ? .34 : .28, jalkaP, .18, .78);
  if (!ottelu) for (const j of [vj, oj]) { j.add(pala(.28, .13, .42, a.kenka || (latka ? '#20242f' : '#f4f4f0'), 0, -.71, .07)); if (latka) j.add(pala(.06, .07, .5, '#dfe7f2', 0, -.79, .05)); }
  if (ottelu) for (const k of [va, oi]) k.add(pala(.29, .26, .3, a.paita, 0, -.66, 0));
  runko.add(va, oi, vj, oj);
  if (a.mv && (L === 'futis' || L === 'pilkut')) for (const k of [va, oi]) k.add(pala(.3, .26, .3, '#ffd400', 0, -.66, 0));
  let maila = null; if (latka) { maila = new T.Group(); const v = '#2b2118'; maila.add(pala(.07, 1.35, .07, '#c89a5b', 0, -.45, 0), pala(a.mv ? .1 : .07, .16, a.mv ? .62 : .46, v, 0, -1.1, .2)); maila.position.set(0, -.62, .06); oi.add(maila); if (a.mv) { va.add(pala(.5, .42, .2, '#8a5a34', 0, -.68, .06)); for (const j of [vj, oj]) j.add(pala(.36, .6, .16, '#ffffff', 0, -.42, .2)); } }
  if (L === 'tennis') { maila = new T.Group(); maila.add(pala(.06, .3, .06, '#2b2118', 0, -.12, 0), pala(.46, .52, .05, aine('jänteet', () => matta({alphaTest: .5, transparent: true, side: T.DoubleSide, map: kuva(8, 9, (c, p) => { p('#ffd400', 0, 0, 8, 9); c.clearRect(1, 1, 6, 7); for (let i = 2; i < 7; i += 2) { p('#ffffff', i, 1, 1, 7); p('#ffffff', 1, i, 6, 1); } })})), 0, -.52, 0)); maila.position.set(0, -.66, 0); maila.rotation.x = -.5; oi.add(maila); }
  if (L === 'baseball' && a.maila) { maila = new T.Group(); maila.add(pala(.07, .35, .07, '#7a4a22', 0, -.15, 0), pala(.13, .62, .13, '#d9a35c', 0, -.6, 0)); maila.position.set(0, -.66, 0); maila.rotation.x = -1.9; oi.add(maila); } else if (L === 'baseball' && !a.kypara) va.add(pala(.38, .36, .2, '#8a5a34', 0, -.7, .05));
  return Object.assign(g, {runko, paa, va, oi, vj, oj, maila, asu: a});
}
const L = (a, b, k) => a + (b - a) * k, puls = (t, a, b) => t <= 0 || t >= b ? 0 : t < a ? t / a : 1 - (t - a) / (b - a);
// Asennot. s = {v: vauhti m/s, a: liike, at: sen aika, t: kello, y: korkeus, pallo: onko pallo, ilo}
export function liikuta(h, s, laji) {
  if (laji === 'pilkut') laji = 'futis';
  const {t, a, at} = s, k = Math.min(1, s.v / 5), q = laji === 'latka' ? t * 7 : t * 12.5, w = Math.sin(q) * k; let va = -w * .9, oi = w * .9, vj = w * .95, oj = -w * .95, vz = .06, oz = -.06, nx = k * .12, nz = 0, ry = 0, y = Math.abs(Math.cos(q)) * .07 * k + Math.sin(t * 2.6) * .008, rx = 0, lz = 0, pr = 0;
  if (laji === 'latka') { nx = .22 + k * .16; vj *= .7; oj *= .7; lz = .18 * k; va = -.9; oi = -.75 + w * .12; vz = -.5; oz = .1; y = -.03; }
  if (laji === 'ottelu') { va = -1.55; oi = -1.4; vz = -.25; oz = .25; nx = .08; ry = .25; y += Math.abs(Math.sin(t * 6)) * .035; vj = w * .5 - .12; oj = -w * .5 + .16; }
  if (laji === 'tennis') { va = -.6 + w * .3; oi = -.7 - w * .3; nx = .12; }
  if ((laji === 'koris' || laji === 'kasis') && s.pallo && !s.mv && a !== 4) { oi = -.75 + Math.sin(t * 9.6) * .35; nx = .18; }
  if (s.ilma && !a) { va = oi = -2.4; vj = -.5; oj = .3; }
  if (laji === 'ottelu') {
    if (a === 1) { va = L(-1.4, -1.6, 1); const p = puls(at, .09, .27); h.va.position.z = p * .5; ry = .25 + p * -.6; } else h.va.position.z = 0; if (a === 2 || a === 4) { const p = puls(at, a === 4 ? .16 : .09, a === 4 ? .5 : .27); oi = -1.55 - (a === 4 ? p * .7 : 0); h.oi.position.z = p * .55; ry = .25 + p * .9; nx += p * .15; } else h.oi.position.z = 0;
    if (a === 3) { const p = puls(at, .19, .55); oj = -p * 1.75; nx = -p * .5; ry = p * .8; } if (a === 5) { const p = puls(at, .2, .7); va = oi = -1.6 + p * .5; nx = .3 + p * .7; y -= p * .15; } if (a === 6) { va = oi = -2.15; vz = -.42; oz = .42; nx = .22; ry = 0; }
    if (a === 8) { nx = -.35; va = oi = -.6; } if (a === 7) { const p = at < .25 ? at * 4 : at > .85 ? Math.max(0, 1 - (at - .85) * 4) : 1; rx = -p * 1.5; y += p * .12; va = oi = -.4; } if (a === 9) { const p = Math.min(1, at * 3.5); rx = -p * 1.55; y += p * .14 + Math.max(0, Math.sin(at * 7) * .25 * (at < .45 ? 1 : 0)); va = oi = -2.6; vz = .7; oz = -.7; } if (a === 10) { va = oi = -2.9 + Math.sin(t * 14) * .2; vz = .3; oz = -.3; y += Math.abs(Math.sin(t * 9)) * .25; ry = 0; nx = 0; }
  } else if (laji === 'tennis') {
    if (a === 1) { const p = Math.min(1, at / .26); oi = s.syotto ? L(-3, -.4, Math.max(0, p * 2 - 1)) : -1.45; oz = s.syotto ? 0 : L(1.5, -1.3, p); ry = s.syotto ? 0 : L(-.7, .8, p); va = s.syotto ? L(-.6, -2.8, p) : -.6; }
  } else if (laji === 'lentis') {
    if (!a && !s.ilma) { va = -.7 + w * .3; oi = -.7 - w * .3; nx = .2 + k * .1; y -= .05; }
    if (a === 1) { const p = Math.min(1, at / .34); oi = L(-.6, -3, p); va = L(-1.3, -2.4, p); if (at > .34) { oi = L(-3, -.6, Math.min(1, (at - .34) * 7)); va = -.4; } } if (a === 2) { va = oi = -1.15 - puls(at, .08, .4) * .35; vz = -.28; oz = .28; nx = .3; y -= .12; } if (a === 3) { va = oi = -2.75; vz = -.2; oz = .2; nx = -.05; }
    if (a === 5) { oi = -2.95; va = -2.8; vj = .4; oj = -.5; } if (a === 6) { const p = Math.min(1, at / .14); oi = L(-3.3, -1, p); va = L(-2.4, -.4, p); nx = L(-.15, .35, p); vj = .5; oj = -.3; }
  } else if (laji === 'baseball') {
    if (s.lyoja) { const p = a === 1 ? Math.min(1, at / .17) : 0; ry = L(-.45, 1.5, p); va = -1.35; oi = -1.4; vz = -.55; oz = L(.15, -.3, p); vj = .1; oj = -.1; nx = .12; if (h.maila) h.maila.rotation.x = L(-2.5, -.15, Math.min(1, p * 1.6)); }
    else if (a === 1) { const p = Math.min(1, at / .22); oi = L(-3.1, -.5, p); ry = L(-.5, .4, p); vj = -L(1, .3, p); } else if (s.pallo) { oi = -1.2; }
  } else {
    if (a === 1) { const p = puls(at, .1, .3); if (laji === 'futis') { oj = L(.9, -1.35, Math.min(1, at / .12)) * (at < .24 ? 1 : .3); nx = -.15; va = -.9; oi = .8; } else if (laji === 'latka') { ry = L(-.9, .9, Math.min(1, at / .16)); oi = -.8 - p * .5; } else { va = oi = -1.5; } }
    if (a === 2) { const p = at < .4 ? Math.min(1, at * 8) : Math.max(0, 1 - (at - .4) * 4); if (laji === 'futis') { rx = -p * .95; y -= p * .3; oj = -p * .5; vj = -p * .1; va = oi = p * .6; } else { nx = .3 + p * .5; va = oi = -1.1; ry = p * .6; } }
    if (a === 3) { const p = at < .2 ? at * 5 : at > .7 ? Math.max(0, 1 - (at - .7) * 5) : 1; rx = p * 1.45; y += p * .1; va = oi = -2.6; }
    if (a === 4) { if (laji === 'futis') { oj = .95; nx = .05; va = -.7; } else if (laji === 'latka') { ry = -.9; oi = -1; } else if (laji === 'kasis') { oi = -2.9; oz = -.35; va = -1.2; ry = -.6; nx = -.08; } else { va = oi = -2.5; vz = -.2; oz = .2; nx = -.05; vj = .25; oj = -.1; y -= .06; } }
    if (a === 5) { va = oi = -2.95; vj = .2; oj = -.25; if (laji === 'kasis' && s.heitto) { const p = Math.min(1, at / .16); oi = L(-3.1, -.9, p); va = -.7; ry = L(-.6, .6, p); vj = .6; oj = -.8; } } if (a === 6) { oi = at < .36 ? -2.9 : -1.4; va = -1; vj = -.9; oj = .5; nx = .1; } if (a === 9) { oi = va = -1.5; nx = .45; if (laji === 'latka') oi = -1.2; }
    if (a === 7) { const p = Math.min(1, at * 6) * (at > .45 ? Math.max(0, 1 - (at - .45) * 6) : 1); rx = 0; nz = -(s.suunta || 1) * p * 1.35; y += p * .35; va = oi = -2.9; }
    if (s.mv && !a) { va = oi = laji === 'latka' ? -.5 : -.8; vz = .55; oz = -.55; if (s.pallo) { va = oi = -1.4; vz = -.2; oz = .2; } } else if (laji === 'latka' && s.pallo && !a) oi = -.8 + Math.sin(t * 9.6) * .15;
  }
  if (s.ilo && !a) { va = oi = -2.8 + Math.sin(t * 15) * .25; vz = .25; oz = -.25; y += Math.abs(Math.sin(t * 9 + (s.i || 0))) * .35; nx = 0; }
  if (laji === 'aula' && s.tanssi) { va = -2.6 + Math.sin(t * 8) * .6; oi = -2.6 - Math.sin(t * 8) * .6; ry = Math.sin(t * 4) * .5; y += Math.abs(Math.sin(t * 8)) * .18; }
  h.runko.position.y = y; h.runko.rotation.set(rx, ry, nz); h.va.rotation.set(va, 0, vz); h.oi.rotation.set(oi, 0, oz); h.vj.rotation.set(vj, 0, -lz); h.oj.rotation.set(oj, 0, lz); const n = laji === 'latka' ? .12 : 0; h.paa.rotation.set(-nx * .7 - n, s.lyoja ? 1.35 - ry : 0, 0); if (!rx) h.runko.rotation.x = nx * .8;
}
