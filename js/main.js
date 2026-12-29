// Urheilupelit: aula, ohjaus, valikot, kauppa ja verkko. Ottelut laskee js/isanta.js ja piirtää js/nakyma.js.
import * as T from '../vendor/three.min.js';
import {LAJIT, JOUKKUELAJIT, VOIMAT, LAJIVOIMAT, URHEILIJAT, KAIKKI, IHOT, VARIT, TUKAT, PALKKIO, vakio, kelpo, kelpoVoima} from './data.js';
import {hahmo, liikuta, matta, tumma, JOUKKUEET} from './hahmot.js';
import {aula, PISTEET, KIOSKI, PUISTO, kuutiot, hiukkaset, roiske} from './kentat.js';
import * as N from './nakyma.js';
import {PELIT, valmistele, pura} from './lajit/pelit.js';
import {DT, tyhja, rajaa, kulma} from './lajit/yhteinen.js';
import {MITAT} from './lajit/joukkue.js';
import {LUVUT, syottaja as tsyottaja} from './lajit/tennis.js';
import {lyoja, syottaja as bsyottaja} from './lajit/baseball.js';
import * as I from './isanta.js';
import {net, host, join, leave, broadcast, toHost, toPlayer, toHostFast, toPlayerFast, silence, cleanCode, katkaise, PELAAJIA} from './verkko.js';
import {herata, nuku, aani, A, musiikki} from './aanet.js';
const SIVU = 'https://kajoster.github.io/urheilupelit/', $ = id => document.getElementById(id), nyt = () => performance.now(), R = Math.random, pyor = v => Math.round(v * 100) / 100;
const el = (t, o = {}, ...l) => { const e = Object.assign(document.createElement(t), o); e.append(...l.filter(q => q !== null && q !== undefined && q !== false)); return e; };
const kosketus = matchMedia('(pointer: coarse)').matches;

// --- Tallennus vain tämän selaimen muistiin ---
const muisti = {nimi: ['Tähti', 'Pomppu', 'Salama', 'Kunkku', 'Raketti', 'Tiikeri'][R() * 6 | 0], v: R() * VARIT.length | 0, i: R() * 3 | 0, t: R() * TUKAT.length | 0, kolikot: 200, omat: [], voimat: {}, ko: {}, vo: {}, aani: true, musiikki: true, voitot: 0, pelit: 0};
try { Object.assign(muisti, JSON.parse(localStorage.getItem('urheilupelit') || '{}')); } catch { /* ei muistia */ }
const talleta = () => { try { localStorage.setItem('urheilupelit', JSON.stringify(muisti)); } catch { /* ei muistia */ } };
aani.on = muisti.aani; aani.musiikki = muisti.musiikki;
const omistaa = id => !KAIKKI.get(id).hinta || muisti.omat.includes(id), omaVoima = (l, v) => LAJIVOIMAT[l].find(q => q[0] === v)?.[1] === 0 || !!muisti.voimat[l]?.includes(v);
const kokoonpano = l => { const k = kelpo(l, muisti.ko[l]); return k.every(omistaa) ? [...k] : vakio(l); }, valittuVoima = l => { const v = kelpoVoima(l, muisti.vo[l]); return omaVoima(l, v) ? v : LAJIVOIMAT[l][0][0]; };
const profiili = () => ({n: muisti.nimi, v: muisti.v, i: muisti.i, t: muisti.t}), kok = (v, m) => Number.isInteger(v) && v >= 0 && v < m ? v : 0, siisti = p => ({n: String(p?.n || 'Pelaaja').slice(0, 12), v: kok(p?.v, VARIT.length), i: kok(p?.i, IHOT.length), t: kok(p?.t, TUKAT.length)});

// --- Näyttämö: kuva lasketaan pienenä ja venytetään, joten pikselit näkyvät ---
const kangas = $('kuva'), piirturi = new T.WebGLRenderer({canvas: kangas, antialias: false, powerPreference: 'high-performance'}); piirturi.shadowMap.enabled = true; piirturi.shadowMap.type = T.PCFShadowMap;
const kohtaus = new T.Scene(), kamera = new T.PerspectiveCamera(42, 1, .3, 220), aurinko = new T.DirectionalLight('#fff3d8', 2.5), taivas = new T.HemisphereLight('#dcefff', '#8a7f6a', 1.9);
aurinko.castShadow = true; aurinko.shadow.mapSize.setScalar(1024); Object.assign(aurinko.shadow.camera, {left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 110}); aurinko.shadow.bias = -.001; aurinko.shadow.normalBias = .06; kohtaus.add(aurinko, aurinko.target, taivas, kuutiot);
let pysty = false, tarkkuus = 1; function koko() { const w = innerWidth, h = innerHeight; pysty = w < h * .8; const k = Math.max(1, Math.min(w, h) / (pysty ? 330 : 380)) / tarkkuus; piirturi.setPixelRatio(1); piirturi.setSize(Math.round(w / k), Math.round(h / k), false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); } addEventListener('resize', koko); koko();

// --- Aula ---
let tila = 'alku'; const A0 = aula(), avatar = p => hahmo({iho: p.i, tukka: TUKAT[p.t], paita: VARIT[p.v], toka: '#ffffff', housut: tumma(VARIT[p.v], .55), laji: 'aula', kenka: '#ffffff'});
kohtaus.add(A0.g); const pelaajat = new Map(), mina = {id: 0, x: 0, y: 0, z: 5, vx: 0, vz: 0, vy: 0, r: 0, v: 0, p: profiili(), h: null}, kolikot = [];
function pue(q) { if (q.h) kohtaus.remove(q.h); q.h = avatar(q.p); q.h.position.set(q.x, 0, q.z); kohtaus.add(q.h); }
function lisaa(id, p) { let q = pelaajat.get(id); if (!q) { q = {id, x: 0, y: 0, z: 5, r: 0, v: 0, tx: 0, ty: 0, tz: 5, tr: 0}; pelaajat.set(id, q); } q.p = siisti(p); pue(q); return q; }
function poista(id) { const q = pelaajat.get(id); if (q) { kohtaus.remove(q.h); pelaajat.delete(id); } }
const oma = () => net.mode === 'guest' ? net.id : 0, nimi = id => id === oma() ? muisti.nimi : pelaajat.get(id)?.p.n || '…';
let jono = {jo: {}, pe: []}, pisteessa = null; // jonot isännältä ja oma paikka aulassa
for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.BoxGeometry(.5, .5, .12), matta({color: '#ffd400', emissive: '#7a5a00'})); m.castShadow = true; kohtaus.add(m); kolikot.push({m, x: 0, z: 0, odota: i * 3}); }
const rahaa = (n, x, z) => { muisti.kolikot += n; talleta(); rahat(); if (x !== undefined) { A.kolikko(); roiske(x, 1, z, ['#ffd400', '#ffffff'], 8, 3, .12); } }, rahat = () => { $('rahat').textContent = $('pRahat').textContent = muisti.kolikot; };

// --- Ohjaus ---
const napit = {}, ohja = {x: 0, z: 0}, sy = tyhja(); let hyppy = 0;
const NAP = {ArrowUp: 'y', KeyW: 'y', ArrowDown: 'a', KeyS: 'a', ArrowLeft: 'v', KeyA: 'v', ArrowRight: 'o', KeyD: 'o', KeyZ: 0, KeyJ: 0, KeyX: 1, KeyK: 1, KeyC: 2, KeyL: 2, KeyV: 3, Space: 3};
function paina(k) { herata(); if (tila === 'aula') { if (k === 0 || k === 3) hyppy = .15; return; } if (tila !== 'ottelu') return; if (!(sy.h >> k & 1)) { sy.h |= 1 << k; sy.n[k]++; } } const nosta = k => { sy.h &= ~(1 << k); };
addEventListener('keydown', e => { herata(); if (e.target.matches?.('input')) return; if (e.key === 'Escape') { if (paneeli && paneeli !== 'tulos') sulje(); else if (!paneeli && tila !== 'alku') avaaValikko(); return; } if (tila === 'alku' || paneeli || e.ctrlKey || e.metaKey) return; const k = NAP[e.code]; if (k === undefined) return; e.preventDefault(); document.activeElement?.blur?.(); if (typeof k === 'number') { if (!e.repeat) paina(k); } else napit[k] = true; });
addEventListener('keyup', e => { const k = NAP[e.code]; if (typeof k === 'number') nosta(k); else if (k) napit[k] = false; });
const sormet = new Map(), irti = () => { for (const k in napit) napit[k] = false; ohja.x = ohja.z = 0; sy.h = 0; sormet.clear(); const t = $('tatti'); t.style.cssText = ''; t.firstChild.style.transform = ''; }; addEventListener('blur', irti); for (const t of ['pointerdown', 'pointerup', 'touchend']) addEventListener(t, herata, {passive: true});
kangas.addEventListener('pointerdown', e => { if (tila === 'alku' || e.pointerType === 'mouse' || sormet.size) return; try { kangas.setPointerCapture(e.pointerId); } catch { /* ei haittaa */ } sormet.set(e.pointerId, {x: e.clientX, y: e.clientY}); const t = $('tatti'); t.style.left = `${rajaa(e.clientX - 62, 4, innerWidth)}px`; t.style.top = `${rajaa(e.clientY - 62, 4, innerHeight - 128)}px`; t.style.bottom = 'auto'; });
kangas.addEventListener('pointermove', e => { const s = sormet.get(e.pointerId); if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y, l = Math.hypot(dx, dy), k = l > 48 ? 48 / l : 1; ohja.x = l < 7 ? 0 : dx * k / 48; ohja.z = l < 7 ? 0 : dy * k / 48; $('tatti').firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`; });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) kangas.addEventListener(t, e => { if (sormet.delete(e.pointerId)) { ohja.x = ohja.z = 0; const q = $('tatti'); q.style.cssText = ''; q.firstChild.style.transform = ''; } });
const NB = [...document.querySelectorAll('#ohjain button')].sort((a, b) => a.dataset.n - b.dataset.n); NB.forEach((b, k) => { b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* ei haittaa */ } paina(k); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => nosta(k)); });
document.addEventListener('contextmenu', e => { if (!e.target.closest('input,a,.koodi')) e.preventDefault(); }); for (const t of ['gesturestart', 'dblclick']) document.addEventListener(t, e => e.preventDefault());
function suunta() { if (paneeli) return [0, 0]; let x = ohja.x + (napit.o ? 1 : 0) - (napit.v ? 1 : 0), z = ohja.z + (napit.a ? 1 : 0) - (napit.y ? 1 : 0); const l = Math.hypot(x, z); return l > 1 ? [x / l, z / l] : [x, z]; }

function aulassa(dt) {
  const [x, z] = suunta(), k = 1 - Math.exp(-dt * 12); mina.vx += (x * 8 - mina.vx) * k; mina.vz += (z * 8 - mina.vz) * k; mina.x += mina.vx * dt; mina.z += mina.vz * dt; mina.v = Math.hypot(mina.vx, mina.vz); if (Math.hypot(x, z) > .1) mina.r += kulma(Math.atan2(x, z) - mina.r) * Math.min(1, dt * 13);
  hyppy -= dt; if (hyppy > 0 && mina.y <= 0) { mina.vy = 7; hyppy = 0; A.hyppy(); } mina.vy -= 20 * dt; mina.y = Math.max(0, mina.y + mina.vy * dt); if (!mina.y) mina.vy = Math.max(0, mina.vy); mina.x = rajaa(mina.x, -PUISTO[0] + .8, PUISTO[0] - .8); mina.z = rajaa(mina.z, -PUISTO[1] + .8, PUISTO[1] - .8);
  if (Math.abs(mina.x - KIOSKI.x) < 2.4 && Math.abs(mina.z - KIOSKI.z) < 1.4) { const a = 2.4 - Math.abs(mina.x - KIOSKI.x), b = 1.4 - Math.abs(mina.z - KIOSKI.z); if (a < b) mina.x += Math.sign(mina.x - KIOSKI.x || 1) * a; else mina.z += Math.sign(mina.z - KIOSKI.z || 1) * b; }
  for (const c of kolikot) if (c.odota <= 0 && Math.hypot(c.x - mina.x, c.z - mina.z) < 1.1) { c.odota = 14 + R() * 10; rahaa(2, c.x, c.z); }
  const p = PISTEET.find(q => Math.abs(q.x - mina.x) < 4.5 && Math.abs(q.z - mina.z) < 3.4), uusi = p ? p.laji : Math.hypot(mina.x - KIOSKI.x, mina.z - KIOSKI.z) < KIOSKI.r ? 'kauppa' : null; if (uusi !== pisteessa) { pisteessa = uusi; piirraPiste(); }
}
const omaJono = () => Object.entries(jono.jo).find(([, l]) => l.some(q => q[0] === oma()))?.[0], jonossa = (l, k) => jono.jo[l + k] || [];
function piirraPiste() {
  const b = $('piste'), j = omaJono(), l = j ? j.slice(0, -1) : pisteessa; b.hidden = tila !== 'aula' || (!l && !j); if (b.hidden) { vihje(); return; }
  if (!j && l === 'kauppa') { b.replaceChildren(el('h2', {textContent: 'Kauppa'}), el('p', {textContent: 'Osta tähtipelaajia ja voimia.'}), el('button', {className: 'kelt', textContent: 'Avaa kauppa', onclick: () => avaaKauppa()})); vihje(); return; }
  if (j) { const k = +j.slice(-1), n = jonossa(l, k).map(q => nimi(q[0])); b.replaceChildren(el('h2', {textContent: `${LAJIT[l].nimi} ${k}v${k}`}), el('p', {textContent: `Odotetaan pelaajia ${n.length}/${k * 2}: ${n.join(', ')}`}), pelaajat.size ? null : el('p', {textContent: `Kutsu kaveri koodilla ${net.code}.`}), el('div', {className: 'rivi'}, el('button', {textContent: 'Kokoonpano', onclick: () => avaaKauppa(l)}), el('button', {className: 'puna', textContent: 'Peru', onclick: () => laheta({t: 'eijono'})}))); }
  else { const nap = k => el('button', {className: k === 1 ? 'kelt' : 'sini', textContent: `${k} vastaan ${k}${jonossa(l, k).length ? ` (${jonossa(l, k).length}/${k * 2})` : ''}`, onclick: () => jonoon(l, k)}); b.replaceChildren(el('h2', {textContent: LAJIT[l].nimi}), el('p', {textContent: LAJIT[l].ohje}), el('div', {className: 'rivi'}, nap(1), nap(2), el('button', {textContent: 'Kokoonpano', onclick: () => avaaKauppa(l)}))); } vihje();
}
const vihje = () => { $('vihje').textContent = tila === 'aula' && $('piste').hidden ? 'Kävele kentälle ja haasta kaveri.' : ''; };
const jonoon = (l, k) => { A.nappi(); laheta({t: 'jono', l, k, ko: kokoonpano(l), vo: valittuVoima(l)}); };

// --- Verkko. Isännän oma pelaaja (0) kulkee samojen viestien läpi kuin vieraat. ---
function laheta(m) { if (net.mode === 'guest') toHost(m); else isannalle(0, m); }
function isannalle(id, m) {
  if (m.t === 'jono') I.jonoon(id, m.l, m.k, m.ko, m.vo); else if (m.t === 'eijono') I.poisJonosta(id); else if (m.t === 'uusinta') I.uusinta(id, m.ko, m.vo); else if (m.t === 'aulaan') I.lahtee(id); else if (m.t === 'varuste') I.varuste(id, m.vo);
}
I.kytke({yksi(id, m, nopea) { if (id === 0) vastaan(m); else if (nopea) toPlayerFast(id, m); else toPlayer(id, m); }, kaikille(m) { broadcast(m); vastaan(m); }, nimi});
const nimet = () => [[0, profiili()], ...[...pelaajat].map(([id, q]) => [id, q.p])], palaajat = new Map(), sij = q => [q.id, pyor(q.x), pyor(q.y), pyor(q.z), pyor(q.r % 6.2832), pyor(q.v)];
net.on = {
  joined(id, m, kuka) { const v = palaajat.get(kuka); palaajat.delete(kuka); const q = lisaa(id, m.p); q.kuka = kuka; toPlayer(id, {t: 'welcome', v: m.v, id, pl: nimet(), jo: I.jonotila()}); broadcast({t: 'pl', pl: nimet()}, id); if (v === undefined || !I.palasi(v, id)) { A.liittyi(); if (tila === 'aula') ilmoita(`${q.p.n} tuli halliin!`, 1500); } huone(); },
  left(id) { const q = pelaajat.get(id); if (!q) return; if (q.kuka) palaajat.set(q.kuka, id); poista(id); broadcast({t: 'pl', pl: nimet()}); I.katkesi(id); huone(); },
  fromPlayer(id, m) { const q = pelaajat.get(id); if (!q) return; if (m.t === 'p') paikka(q, m.a); else if (m.t === 'i') I.syote(id, m); else if (m.t === 'look') { lisaa(id, m.p); broadcast({t: 'pl', pl: nimet()}); } else isannalle(id, m); },
  fromHost: vastaan, lost(koodi, suljettu) { if (suljettu) { alkuun('Isäntä sulki hallin.'); return; } palaa(koodi); }
};
const paikka = (q, a) => { if (Array.isArray(a) && a.length === 6 && a.every(v => typeof v === 'number' && isFinite(v))) { q.tx = rajaa(a[1], -PUISTO[0], PUISTO[0]); q.ty = rajaa(a[2], 0, 6); q.tz = rajaa(a[3], -PUISTO[1], PUISTO[1]); q.tr = a[4]; q.tv = rajaa(a[5], 0, 9); } };
function vastaan(m) {
  if (m.t === 'p' && Array.isArray(m.p)) { for (const a of m.p) { const q = pelaajat.get(a?.[0]); if (q) paikka(q, a); } }
  else if (m.t === 'pl') nimilista(m.pl); else if (m.t === 'jo') { if (m.jo && Array.isArray(m.pe)) { jono = {jo: m.jo, pe: m.pe}; piirraPiste(); } }
  else if (m.t === 'ott') alkaa(m.M, m.vn); else if (m.t === 'S') tilanne(m); else if (m.t === 'uu') { if (O && O.M.m === m.m) { O.aanet = m.l; piirraTulos(); } } else if (m.t === 'ohi') { if (O && O.M.m === m.m) { O.ohi = true; piirraTulos(); } } else if (m.t === 'uni') { uni = !!m.on; if (uni) ilmoita('Isännän peli on taustalla.\nOdotetaan hetki…', 4000); }
}
let uni = false, palaan = 0;
function nimilista(l) { if (!Array.isArray(l)) return; const on = new Set(); for (const e of l) if (Array.isArray(e) && Number.isInteger(e[0]) && e[0] !== oma()) { on.add(e[0]); const q = pelaajat.get(e[0]), p = siisti(e[1]); if (!q || JSON.stringify(q.p) !== JSON.stringify(p)) { if (!q && tila === 'aula') A.liittyi(); lisaa(e[0], p); } } for (const id of [...pelaajat.keys()]) if (!on.has(id)) poista(id); huone(); }
function sisaan(m) { for (const id of [...pelaajat.keys()]) poista(id); nimilista(m.pl); if (m.jo) jono = m.jo; uni = false; }
async function palaa(koodi) { const n = ++palaan; ilmoita('Yhteys katkesi.\nYhdistetään uudelleen…', 60000); for (let i = 0; i < 9; i++) { await new Promise(r => setTimeout(r, i ? 2000 + i * 600 : 500)); if (n !== palaan) return; try { const m = await join(koodi, profiili()); if (n !== palaan) return; const o = O; sisaan(m); $('ilmoitus').classList.remove('on'); if (o) setTimeout(() => { if (O === o && net.mode === 'guest' && nyt() - o.kuultu > 2500) aulaan(); }, 3000); return; } catch { /* seuraava yritys */ } } if (n === palaan) alkuun('Yhteys halliin katkesi.'); }

// --- Ottelu omalla laitteella ---
let O = null; // {M, S, i: oma paikka, nak, syotteet…}
function alkaa(M, vn) {
  if (!M || !LAJIT[M.laji] || !Array.isArray(M.pl)) return; if (O) O.nak.pois(); const i = M.pl.findIndex(p => p.id === oma()); if (i < 0) return; for (const p of M.pl) { p.ko = kelpo(M.laji, p.ko); p.vo = kelpoVoima(M.laji, p.vo); p.n = String(p.n).slice(0, 12); p.j = p.j ? 1 : 0; }
  valmistele(M); Object.assign(sy, tyhja()); if (Array.isArray(vn)) sy.n = vn.map(v => v | 0); const vieras = net.mode === 'guest'; O = {M, i, vieras, S: vieras ? PELIT[M.laji].uusi(M) : I.ottelut.get(M.m).S, I: M.pl.map(tyhja), seq: 0, loki: [], ta: 0, aika: 0, nak: null, aanet: [], kuultu: nyt(), lasku: 9, hudA: '', lap: M.pl.map(p => { const e = el('span', {textContent: p.id === oma() ? 'SINÄ' : p.n}); return e; }), vari: 0};
  N.OMAVARI.forEach((v, k) => { if (O.lap[k]) O.lap[k].style.color = v; }); aulaNakyy(false); O.nak = N.luo(kohtaus, M, i); $('laput').replaceChildren(...O.lap); tila = 'ottelu'; document.body.dataset.tila = 'ottelu'; sulje(true); $('piste').hidden = true; vihje(); $('taulu').hidden = false; musiikki(null); irti(); kamera.fov = 42; ilmoita(`${LAJIT[M.laji].nimi}\n${M.pl.filter(p => !p.j).map(p => p.n).join(' + ')} – ${M.pl.filter(p => p.j).map(p => p.n).join(' + ')}`, 1900); $('huone').hidden = true; valvo();
}
const kopio = q => ({x: q.x, z: q.z, h: q.h, n: [...q.n]});
function tilanne(m) { // isännän tila tuli: otetaan se ja lasketaan omat tuoreimmat napit uudestaan päälle
  if (!O || m.m !== O.M.m || !m.S || !Array.isArray(m.S.u) || !Array.isArray(m.I)) return; if (m.S.t < O.viimeT) return; O.viimeT = m.S.t; O.kuultu = nyt(); O.S = pura(m.S); tehosteet(O.S); m.I.forEach((q, i) => { if (i !== O.i) O.I[i] = {x: q[0], z: q[1], h: q[2], n: q.slice(3)}; });
  O.loki = O.loki.filter(q => q.s > m.k).slice(-24); if (O.S.od) return; for (const q of O.loki) { O.I[O.i] = q.q; PELIT[O.M.laji].askel(O.M, O.S, O.I); }
}
function tehosteet(S) { for (const e of S.ev) if (e[0] > O.ta) { O.ta = e[0]; O.nak.tapahtuma(e, S); teksti(e, S); } }
const TEKSTIT = {syottovirhe: 'Syöttövirhe', kaksoisvirhe: 'Kaksoisvirhe', ulos: 'Ulos!', verkko: 'Verkkoon!', lapi: 'Piste!', huti: 'Huti!', lyonti: 'Lyönti!', vaara: 'Väärä!', laiton: 'Laiton!', taival: 'Vapaa taival', kolmaslyonti: 'Kolmas lyönti.\nPalo!', pesapalo: 'Palo!', koppi: 'Koppi! Palo!', kunnari: 'KUNNARI!', poikki: ''};
function teksti([, t, , , , q], S) {
  if (t === 'maali') { if (O.M.laji === 'koris') ilmoita(`${S.b.su || ''}Kori!`.replace(/^0/, ''), 900); else ilmoita(`MAALI!\n${S.me >= 0 && S.u[S.me].j === q ? O.M.u[S.me].nimi : ''}`, 2200); if (q === O.M.pl[O.i].j) O.maalit = (O.maalit || 0) + 1; }
  if (t === 'donkki') ilmoita('DONKKI!', 1000); if (t === 'sukka' && q === 3) ilmoita('KOLMONEN!', 1000); if (t === 'jatkoaika') ilmoita('Jatkoaika!\nSeuraava maali ratkaisee.', 2200); if (t === 'tyrmays') ilmoita('TYRMÄYS!', 1800); if (t === 'era' && q >= 0) setTimeout(() => ilmoita(q === O?.M.pl[O.i].j ? 'Voitit erän!' : 'Erä vastustajalle', 1400), 1000); if (t === 'kello') ilmoita('OTTELE!', 700); if (t === 'piste' || t === 'tuomio') { if (TEKSTIT[q]) ilmoita(TEKSTIT[q], 1100); } if (t === 'vaihto') ilmoita(S.la === O.M.pl[O.i].j ? 'Sinä lyöt!' : 'Sinä syötät!', 1600); if (t === 'juoksu') ilmoita('Juoksu!', 900);
  if (t === 'loppu') { const v = S.vo === O.M.pl[O.i].j; if (S.vo === 2) A.pilli(); else v ? A.voitto() : A.havio(); }
}
function ottelussa(dt) {
  const [x, z] = suunta(), t = O.M.laji === 'tennis', j = O.M.pl[O.i].j, q = t ? (j ? [z, -x] : [-z, x]) : [x, z]; sy.x = pyor(q[0]); sy.z = pyor(q[1]); if (paneeli) sy.h = 0;
  O.aika = Math.min(.2, O.aika + dt); while (O.aika >= DT) { O.aika -= DT; O.seq++; const k = kopio(sy); if (O.vieras) { O.loki.push({s: O.seq, q: k}); if (O.loki.length > 40) O.loki.shift(); O.I[O.i] = k; if (!O.S.od && nyt() - O.kuultu < 1500) PELIT[O.M.laji].askel(O.M, O.S, O.I); const a = JSON.stringify(k); if (O.seq % 2 === 0 || a !== O.vika) { O.vika = a; toHostFast({t: 'i', m: O.M.m, s: O.seq, ...k}); } } else I.syote(0, {m: O.M.m, s: O.seq, ...k}); }
  if (!O.vieras) { I.askella(dt); if (!O) return; tehosteet(O.S); }
  const S = O.S; if (S.ph === 'alku' && Math.ceil(S.pt) !== O.lasku && S.pt < 1.05 * 3) { O.lasku = Math.ceil(S.pt); if (O.lasku > 0 && O.lasku < 4 && O.M.laji !== 'baseball') { if (S.pt < 1.1 || O.lasku < 3) ilmoita(`${O.lasku}`, 600); A.lasku(); } } if (S.od && !O.od) ilmoita('Odotetaan pelaajaa…', 1500); O.od = S.od;
  if (S.ph === 'loppu' && !O.valmis) { O.valmis = true; const o = O; setTimeout(() => { if (O === o) loppui(); }, 1500); }
}
function loppui() { const S = O.S, j = O.M.pl[O.i].j, tulos = S.vo === 2 ? 'tasa' : S.vo === j ? 'voitto' : 'tappio'; O.tulos = tulos; O.palkkio = PALKKIO[tulos] + Math.min(10, JOUKKUELAJIT.includes(O.M.laji) && O.M.laji !== 'koris' || O.M.laji === 'baseball' ? S.pis[j] : 0) * PALKKIO.maali; muisti.pelit++; if (tulos === 'voitto') muisti.voitot++; rahaa(O.palkkio); setTimeout(() => A.kolikko(), 300); irti(); piirraTulos(); }
function piirraTulos() {
  if (!O?.tulos || (paneeli && paneeli !== 'tulos')) return; const S = O.S, M = O.M, n = j => M.pl.filter(p => p.j === j).map(p => p.n).join(' + '), antoi = O.aanet.includes(oma());
  avaa('tulos', {voitto: 'Voitto!', tasa: 'Tasapeli', tappio: 'Tappio'}[O.tulos], el('div', {className: 'tulos'}, el('b', {textContent: n(0)}), el('strong', {textContent: S.pis.join('–')}), el('b', {textContent: n(1)})), S.lu ? el('p', {textContent: 'Vastustaja lähti kesken, joten ottelu päättyi.'}) : null, el('p', {}, 'Palkkio ', el('span', {className: 'hinta', textContent: O.palkkio})), O.ohi ? el('p', {textContent: 'Joku lähti aulaan, joten uusintaa ei voi pelata.'}) : antoi ? el('p', {textContent: 'Odotetaan, että muutkin haluavat uusinnan…'}) : O.aanet.length ? el('p', {textContent: 'Vastustaja haluaa uusinnan!'}) : null,
    el('div', {className: 'rivi'}, el('button', {className: 'iso kelt', textContent: 'Uusinta', disabled: antoi || !!O.ohi, onclick: () => laheta({t: 'uusinta', ko: kokoonpano(M.laji), vo: valittuVoima(M.laji)})}), el('button', {textContent: 'Kauppa', onclick: () => avaaKauppa(M.laji)}), el('button', {className: 'puna', textContent: 'Aulaan', onclick: aulaan})));
}
function aulaan() { if (O) { laheta({t: 'aulaan'}); O.nak.pois(); O = null; } sulje(true); nayta('aula'); }
function aulaNakyy(on) { A0.g.visible = on; for (const q of [mina, ...pelaajat.values()]) q.h.visible = on; for (const c of kolikot) c.m.visible = on; }
function nayta(t) { tila = t; document.body.dataset.tila = t; kohtaus.background = new T.Color(A0.taivas); kohtaus.fog = new T.Fog(A0.taivas, 50, 120); aulaNakyy(true); $('taulu').hidden = true; $('lataus1').hidden = true; $('huone').hidden = false; laputA = ''; pisteessa = null; musiikki('aula'); irti(); huone(); piirraPiste(); ekaKuva = true; NB[0].textContent = 'Hyppää'; if (t === 'aula') valvo(); }
function alkuun(viesti = '') { palaan++; if (O) { O.nak.pois(); O = null; } leave(); I.nollaa(); jono = {jo: {}, pe: []}; try { sessionStorage.removeItem('urheilu-isanta'); } catch { /* ei muistia */ } for (const id of [...pelaajat.keys()]) poista(id); sulje(true); nayta('alku'); $('virhe').textContent = viesti; $('jatka').hidden = true; $('ilmoitus').classList.remove('on'); }

// --- Tulostaulu, napit ja nimilaput ---
const aikaT = s => { s = Math.max(0, Math.ceil(s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; }, KNRO = $('taulu').children;
function hud() {
  const {M, S, i} = O, L = M.laji, p = S.pl[i], D = LAJIT[L]; let kello = D.aika ? aikaT(S.kl) : '', lisa = '', nim = D.napit, eks = '';
  if (L === 'ottelu') { kello = String(Math.max(0, Math.ceil(S.kl))); eks = S.u.map(u => [u.j, Math.round(u.hp), Math.round(u.vo / 4) * 4].join()).join(';'); }
  else if (L === 'tennis') { kello = S.pi.map(q => LUVUT[q]).join('–'); lisa = S.b.sy === 1 && S.ph === 'peli' ? tsyottaja(S) === p.o ? 'Sinä syötät: paina LYÖ' : 'Vastustaja syöttää' : ''; }
  else if (L === 'baseball') { kello = `${(S.vv >> 1) + 1}. vuoro`; const lyo = p.j === S.la, vu = lyo ? lyoja(S) === i : bsyottaja(S) === i; lisa = `Lyönnit ${S.sl[0]} · Väärät ${S.sl[1]} · Palot ${S.pa} · Pesillä ${S.ju.filter(r => !r.m).map(r => r.b).sort().join(', ') || '–'}`; nim = S.vai === 'kentta' ? (lyo ? D.juoksu : D.kentta) : lyo ? D.ilman : D.napit; if (S.ph === 'peli' && S.vai === 'syotto') eks = vu ? lyo ? 'Odota syöttöä ja lyö ajoissa' : 'Tähtää sivuille ja valitse syöttö' : lyo ? 'Parisi lyö' : 'Parisi syöttää'; }
  else if (JOUKKUELAJIT.includes(L)) nim = S.b.o === p.o ? D.napit : D.ilman; if (S.ja && L !== 'ottelu') lisa = 'Seuraava maali voittaa'; if (S.od) lisa = `Odotetaan pelaajaa ${S.od} s`;
  const valmis = p.cd >= 1, lat = p.va > 0 ? 100 : Math.round(p.cd * 20) * 5, a = [S.pis, kello, lisa, nim, eks, valmis, lat, p.vk, p.va > 0].join('|'); if (a !== O.hudA) {
    O.hudA = a; const n = j => M.pl.filter(q => q.j === j).map(q => q.n).join(' + '); KNRO[0].children[0].textContent = n(0); KNRO[0].children[1].textContent = S.pis[0]; KNRO[2].children[0].textContent = S.pis[1]; KNRO[2].children[1].textContent = n(1); $('kello').textContent = kello;
    if (L === 'ottelu') { const palkki = (u, c, v) => { const e = el('i'); e.style.width = `${v}%`; if (c.includes('h') && v < 30) e.style.background = '#ff5a4a'; return el('div', {className: c + (u.j ? ' o' : '')}, e); }, v = S.u.filter(u => !u.j), o = S.u.filter(u => u.j); $('lisa').replaceChildren(el('div', {className: 'hp'}, ...v.flatMap((u, k) => [palkki(u, 'h', u.hp), palkki(o[k], 'h', o[k].hp), palkki(u, 'v', u.vo), palkki(o[k], 'v', o[k].vo)]))); } else $('lisa').textContent = lisa;
    $('vihje').textContent = L === 'baseball' ? eks : ''; nim.forEach((q, k) => { NB[k].textContent = q; }); NB[3].firstChild.textContent = VOIMAT[p.vk].nimi; NB[3].style.setProperty('--lat', `${lat}%`); NB[3].classList.toggle('valmis', valmis || p.va > 0);
  }
  const la = $('lataus1'), v = p.la > 0 && S.b?.o === p.o && O.nak.paikka(i); la.hidden = !v; if (v) { const [x, y] = ruudulla(v, -.2), ko = L === 'koris'; la.style.left = `${x}px`; la.style.top = `${y - 34}px`; la.firstChild.style.width = `${Math.min(100, p.la / (ko ? 1.1 : .75) * 100)}%`; const w = .1 + M.u[p.o].l * .008; la.lastChild.style.cssText = ko ? `left:${(.55 - w) / 1.1 * 100}%;width:${w * 2 / 1.1 * 100}%;opacity:.75` : 'display:none'; }
  O.lap.forEach((e, k) => { const q = O.nak.paikka(k); e.hidden = !q; if (q) { const [x, y] = ruudulla(q, .25); e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; } });
}
const V3 = new T.Vector3(); function ruudulla(p, dy = 0) { V3.set(p.x, p.y + dy, p.z).project(kamera); return [Math.round((V3.x + 1) / 2 * innerWidth), Math.round((1 - V3.y) / 2 * innerHeight), V3.z]; }
let laputA = '', aulaLaput = [];
function aulaLappuja() {
  const pe = new Map(); for (const [l, ids] of jono.pe) for (const id of ids) pe.set(id, LAJIT[l]?.nimi);
  const l = tila === 'alku' ? [] : [...[...pelaajat.values()].map(q => ['p', q, q.p.n, pe.has(q.id) ? `pelaa: ${pe.get(q.id)}` : '']), ...PISTEET.map(p => { const n = jonossa(p.laji, 1).length, m = jonossa(p.laji, 2).length; return ['k', p, LAJIT[p.laji].nimi, n ? `1v1 odottaa ${n}/2` : m ? `2v2 odottaa ${m}/4` : '']; }), ['k', {x: KIOSKI.x, z: KIOSKI.z, kio: 1}, 'Kauppa', '']], a = JSON.stringify(l.map(q => [q[0], q[1].id, q[2], q[3]]));
  if (a !== laputA) { laputA = a; aulaLaput = l.map(q => [el('span', {className: q[0] === 'k' ? 'kyltti' : ''}, q[2], q[3] ? el('small', {textContent: q[3]}) : null), q]); $('laput').replaceChildren(...aulaLaput.map(q => q[0])); }
  for (const [e, [t, q]] of aulaLaput) { const [x, y, z] = ruudulla(t === 'k' ? {x: q.x + (q.sx || 0), y: q.kio ? 3.5 : 5.7, z: q.kio ? q.z : q.sx ? q.z : q.z - 4} : {x: q.h.position.x, y: q.h.position.y + 2.25, z: q.h.position.z}); const nak = z < 1 && x > -60 && x < innerWidth + 60 && y > 40; e.hidden = !nak; if (nak) e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; }
}

// --- Paneelit ---
let paneeli = null, ilmoitusT = 0; const ilmoita = (t, ms = 1500) => { const e = $('ilmoitus'); if (!t.trim()) return; e.textContent = t; e.classList.add('on'); clearTimeout(ilmoitusT); ilmoitusT = setTimeout(() => e.classList.remove('on'), ms); };
function avaa(id, otsikko, ...sisus) { const s = $('pSisus'), sama = paneeli === id, y = s.scrollTop; paneeli = id; $('verho').hidden = false; $('pOtsikko').textContent = otsikko; $('pSulje').hidden = id === 'tulos'; s.replaceChildren(...sisus.filter(Boolean)); s.scrollTop = sama ? y : 0; rahat(); if (!sama) { irti(); (id === 'tulos' ? s.querySelector('button') : $('pSulje')).focus({preventScroll: true}); } }
function sulje(hiljaa) { const p = paneeli; paneeli = null; $('verho').hidden = true; if (hiljaa !== true && p !== 'tulos' && O?.tulos) piirraTulos(); } $('pSulje').onclick = sulje; $('verho').addEventListener('pointerdown', e => { if (e.target === $('verho') && paneeli !== 'tulos') sulje(); });
const kasvot = u => { const c = el('canvas', {width: 12, height: 12}), g = c.getContext('2d'), p = (v, x, y, w = 1, h = 1) => { g.fillStyle = v; g.fillRect(x, y, w, h); }, iho = IHOT[u.iho], [m, tv] = u.tukka; p(iho, 1, 2, 10, 10); if (m !== 'kalju') { p(tv, 1, 1, 10, m === 'siili' ? 2 : 3); if (m === 'kihara') { p(tv, 1, 0, 10, 1); for (let i = 1; i < 11; i += 2) p(tv, i, 4); } if (m === 'nuttura') p(tv, 4, 0, 4, 1); if (m === 'pitka') { p(tv, 0, 2, 2, 10); p(tv, 10, 2, 2, 10); } else if (m !== 'siili') { p(tv, 1, 4, 1, 2); p(tv, 10, 4, 1, 2); } if (m === 'panta') p('#fff', 1, 3, 10, 1); } p('#fff', 3, 6, 2); p('#fff', 7, 6, 2); p('#1b1b26', 4, 6); p('#1b1b26', 7, 6); p(tumma(iho, .86), 5, 7, 2); if (u.parta) p(u.parta, 2, 9, 8, 3); p('#8c3b34', 5, 9, 2); return c; };
const taidot = (u, laji) => { const e = el('span', {className: 'taidot'}); for (const [k, v] of u.rooli === 'mv' ? [['T', u.t], ['N', u.n]] : [['N', u.n], [laji === 'koris' ? 'H' : 'L', u.l], ['T', u.t]]) { const i = el('i', {textContent: k}); i.style.setProperty('--p', `${v * 10}%`); e.append(i); } return e; };
let kLaji = 'futis', kPaikka = 1; const eka = l => LAJIT[l].mv ? 1 : 0;
function avaaKauppa(laji = kLaji) {
  if (laji !== kLaji) { kLaji = laji; kPaikka = eka(laji); } const D = LAJIT[laji], ko = kokoonpano(laji), u0 = URHEILIJAT[laji], rooli = u0.mv && kPaikka === 0 ? 'mv' : 'kentta', peli = O && !O.tulos ? O.M.laji : null;
  const lajit = el('div', {className: 'lajit'}, ...Object.entries(LAJIT).map(([k, d]) => { const b = el('button', {textContent: d.nimi, onclick: () => { kPaikka = eka(k); kLaji = k; avaaKauppa(k); }}); b.style.setProperty('--c', d.vari); b.setAttribute('aria-pressed', k === laji); return b; }));
  const kortti = (u, lisa, o) => { const b = el('button', {className: `kortti ${o.luokka || ''}`, onclick: o.f}, kasvot(u), el('span', {textContent: u.nimi}), taidot(u, laji), el('em', {}, ...lisa)); if (o.pain !== undefined) b.setAttribute('aria-pressed', o.pain); return b; };
  const paikat = ko.map((id, i) => kortti(KAIKKI.get(id), [u0.mv && !i ? 'Maalivahti' : D.koko > 1 ? `Kenttä ${u0.mv ? i : i + 1}` : 'Sinun urheilijasi'], {pain: i === kPaikka, f: () => { kPaikka = i; avaaKauppa(laji); }}));
  const lista = [...u0[rooli]].sort((a, b) => a.hinta - b.hinta).map(u => { const on = omistaa(u.id), k = ko.indexOf(u.id); return kortti(u, on ? [k >= 0 ? k === kPaikka ? 'Tässä paikassa' : 'Kentällä' : 'Valitse'] : [el('span', {className: 'hinta', textContent: u.hinta}), 'Osta'], {luokka: k >= 0 ? 'on' : !on && u.hinta > muisti.kolikot ? 'kallis' : '', f: () => { if (!on && !osta(u.hinta, () => muisti.omat.push(u.id), u.nimi)) return; const uusi = kokoonpano(laji), v = uusi.indexOf(u.id); if (v >= 0 && v !== kPaikka) uusi[v] = uusi[kPaikka]; uusi[kPaikka] = u.id; muisti.ko[laji] = kelpo(laji, uusi); talleta(); if (on) A.nappi(); jonoUusiksi(laji); avaaKauppa(laji); }}); });
  const voimat = LAJIVOIMAT[laji].map(([v, hinta]) => { const on = omaVoima(laji, v), val = valittuVoima(laji) === v, b = el('button', {className: `kortti voimaK ${val ? 'on' : !on && hinta > muisti.kolikot ? 'kallis' : ''}`, onclick: () => { if (!on && !osta(hinta, () => { (muisti.voimat[laji] ||= []).push(v); }, VOIMAT[v].nimi)) return; muisti.vo[laji] = v; talleta(); if (on) A.nappi(); if (O && O.M.laji === laji) laheta({t: 'varuste', vo: v}); jonoUusiksi(laji); avaaKauppa(laji); }}, el('b', {textContent: VOIMAT[v].nimi}), el('small', {textContent: VOIMAT[v].teksti}), el('em', {}, ...(on ? [val ? 'Käytössä' : 'Ota käyttöön'] : [el('span', {className: 'hinta', textContent: hinta}), 'Osta']))); b.style.setProperty('--c', VOIMAT[v].vari); return b; });
  avaa('kauppa', peli ? `Kauppa: ${D.nimi}` : 'Kauppa', peli ? el('p', {textContent: 'Uusi voima vaihtuu heti tähän otteluun, pelaajat vasta seuraavaan. Peli jatkuu koko ajan!'}) : lajit, el('h3', {textContent: D.koko > 1 ? 'Joukkueesi' : 'Urheilijasi'}), el('div', {className: 'ruudut'}, ...paikat), el('h3', {textContent: rooli === 'mv' ? 'Valitse maalivahti' : D.koko > 1 ? `Valitse pelaaja paikalle ${u0.mv ? kPaikka : kPaikka + 1}` : 'Valitse urheilija'}), el('p', {textContent: rooli === 'mv' ? 'T = torjunta, N = nopeus.' : `N = nopeus, ${laji === 'koris' ? 'H = heitto' : laji === 'ottelu' || laji === 'tennis' || laji === 'baseball' ? 'L = lyönti' : 'L = laukaus'}, T = taito.`}), el('div', {className: 'ruudut'}, ...lista), el('h3', {textContent: 'Voimat'}), el('p', {textContent: 'Voima latautuu ottelussa itsestään. Käytä se violetista napista.'}), el('div', {className: 'ruudut'}, ...voimat));
}
function jonoUusiksi(laji) { const j = omaJono(); if (j && j.slice(0, -1) === laji) jonoon(laji, +j.slice(-1)); }
function osta(hinta, f, n) { if (hinta > muisti.kolikot) { A.ei(); ilmoita(`Puuttuu ${hinta - muisti.kolikot} kolikkoa`, 1300); return false; } muisti.kolikot -= hinta; f(); talleta(); A.osto(); ilmoita(`${n}\non nyt sinun!`, 1300); return true; }
function qr(t) { const q = window.qrcode(0, 'M'); q.addData(t); q.make(); const d = el('div', {className: 'qr'}); d.innerHTML = q.createSvgTag({cellSize: 4, margin: 12, scalable: true}); d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'QR-koodi halliin'); return d; }
function avaaHuone() { const l = `${SIVU}#u-${net.code}`, k = el('button', {textContent: 'Kopioi linkki', onclick() { navigator.clipboard?.writeText(l).then(() => { k.textContent = 'Kopioitu!'; }, () => { k.textContent = l; }); }}); avaa('huone', 'Kutsu kavereita', el('p', {textContent: 'Kaverit pääsevät halliin tällä koodilla, linkillä tai kuvaamalla QR-koodin.'}), el('div', {className: 'koodi', textContent: net.code}), qr(l), k, el('p', {textContent: `Hallissa ${pelaajat.size + 1}/${PELAAJIA}: ${[muisti.nimi, ...[...pelaajat.values()].map(q => q.p.n)].join(', ')}`}), el('p', {textContent: net.mode === 'host' ? 'Sinä olet isäntä. Pidä peli auki, muuten halli sulkeutuu kaikilta.' : net.ping ? `Viive isäntään ${net.ping} ms, ${net.route === 'relay' ? 'välityspalvelimen kautta (hitaampi)' : 'suoraan laitteesta toiseen'}.` : ''}), el('button', {className: 'iso kelt', textContent: 'Pelaamaan', onclick: sulje})); }
function huone() { $('huone').textContent = net.code ? `${net.code} · ${pelaajat.size + 1}/${PELAAJIA}${net.ping ? ` · ${net.ping} ms` : ''}` : ''; if (paneeli === 'huone') avaaHuone(); if (tila === 'aula') piirraPiste(); } $('huone').onclick = avaaHuone;
const kokona = () => document.fullscreenElement || document.webkitFullscreenElement;
function avaaValikko() { const kyt = (n, k) => { const b = el('button', {textContent: `${n}: ${muisti[k] ? 'päällä' : 'pois'}`, onclick() { muisti[k] = !muisti[k]; aani.on = muisti.aani; aani.musiikki = muisti.musiikki; talleta(); avaaValikko(); }}); return b; }, r = document.documentElement, D = O && LAJIT[O.M.laji];
  avaa('valikko', 'Valikko', el('div', {className: 'rivi'}, el('button', {className: 'kelt', textContent: 'Jatka peliä', onclick: sulje}), O ? null : el('button', {textContent: 'Kutsu kavereita', onclick: avaaHuone}), O ? el('button', {className: 'puna', textContent: 'Luovuta ottelu', onclick: aulaan}) : el('button', {className: 'puna', textContent: net.mode === 'host' ? 'Sulje halli' : 'Lähde hallista', onclick: () => alkuun()})), el('div', {className: 'rivi'}, kyt('Äänet', 'aani'), kyt('Musiikki', 'musiikki'), r.requestFullscreen || r.webkitRequestFullscreen ? el('button', {textContent: kokona() ? 'Pois koko ruudulta' : 'Koko ruutu', onclick() { (kokona() ? document.exitFullscreen || document.webkitExitFullscreen : r.requestFullscreen || r.webkitRequestFullscreen).call(kokona() ? document : r)?.catch?.(() => {}); setTimeout(() => paneeli === 'valikko' && avaaValikko(), 400); }}) : null), D ? el('p', {textContent: D.ohje}) : null, el('h3', {textContent: 'Näppäimet'}), el('p', {textContent: `Liiku nuolilla tai WASD-näppäimillä. Napit ovat Z, X ja C (tai J, K ja L)${D ? `: ${[D.napit, D.ilman].filter(Boolean).map(q => q.join(', ').toLowerCase()).join(' / ')}` : ''}. Voima on V tai välilyönti.`}), el('p', {textContent: `Pelattu ${muisti.pelit} ottelua, voitettu ${muisti.voitot}.`})); }
$('valikko').onclick = avaaValikko; $('kauppa').onclick = () => avaaKauppa(O?.M.laji); $('alkuKauppa').onclick = () => avaaKauppa();
let hereilla = null; async function valvo() { try { if (!hereilla || hereilla.released) hereilla = await navigator.wakeLock?.request('screen'); } catch { /* ei tuettu */ } }

// --- Alkuruutu ---
$('nimi').value = muisti.nimi; $('nimi').onchange = $('nimi').oninput = e => { muisti.nimi = e.target.value.trim().slice(0, 12) || 'Pelaaja'; talleta(); };
for (const b of document.querySelectorAll('#hahmoRivi button')) b.onclick = () => { const k = b.dataset.h; muisti[k] = (muisti[k] + 1) % {v: VARIT.length, t: TUKAT.length, i: IHOT.length}[k]; talleta(); mina.p = profiili(); pue(mina); A.nappi(); };
async function yhdista(b, sana, f) { const v = b.textContent, l = [$('tee'), $('liity').lastElementChild, $('jatka')]; $('virhe').textContent = ''; l.forEach(q => { q.disabled = true; }); b.textContent = sana; try { await f(); mina.x = R() * 6 - 3; mina.z = 2.6 + R() * 2; mina.p = profiili(); sulje(true); nayta('aula'); } catch (e) { $('virhe').textContent = e.message; } l.forEach(q => { q.disabled = false; }); b.textContent = v; }
$('tee').onclick = () => yhdista($('tee'), 'Avataan…', async () => { I.nollaa(); palaajat.clear(); await host(); setTimeout(avaaHuone, 60); });
$('liity').onsubmit = e => { e.preventDefault(); yhdista($('liity').lastElementChild, 'Liitytään…', async () => sisaan(await join($('koodi').value, profiili()))); };
setInterval(() => { if (net.mode === 'guest') { huoneT(); if (silence() > 4000 && !uni) ilmoita('Yhteys pätkii…', 1500); } if (net.mode === 'host') try { sessionStorage.setItem('urheilu-isanta', JSON.stringify({koodi: net.code, aika: Date.now()})); } catch { /* ei muistia */ } }, 1000); const huoneT = () => { $('huone').textContent = `${net.code} · ${pelaajat.size + 1}/${PELAAJIA}${net.ping ? ` · ${net.ping} ms` : ''}`; };
document.addEventListener('visibilitychange', () => { nuku(document.hidden); if (!document.hidden && tila !== 'alku') valvo(); if (net.mode === 'host' && kosketus) broadcast({t: 'uni', on: document.hidden}); if (document.hidden) irti(); });
// Kun isännän välilehti on piilossa, otteluita lasketaan taustasäikeen kellolla.
try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'], {type: 'text/javascript'}))); let e = nyt(); w.onmessage = () => { const t = nyt(), dt = (t - e) / 1000; e = t; if (document.hidden && net.mode === 'host') { I.askella(Math.min(.2, dt)); if (O && !O.vieras && O.S.ph === 'loppu' && !O.valmis) { O.valmis = true; loppui(); } } }; } catch { /* ilman taustakelloa peli pysähtyy piilossa */ }

// --- Kuva ---
let edel = nyt(), aika = 0, ekaKuva = true, lah = 0, hidas = 0, mitattu = 0; const kohde = new T.Vector3();
function kuvaan(ms) {
  requestAnimationFrame(kuvaan); const raaka = Math.max(0, (ms - edel) / 1000), dt = Math.min(.05, raaka); edel = ms; aika += dt;
  if (raaka < .3 && !document.hidden && !window.__testi) { hidas += raaka; if (++mitattu >= 90) { const k = hidas / mitattu; if (k > .028) { if (aurinko.castShadow) aurinko.castShadow = false; else if (tarkkuus > .7) { tarkkuus -= .15; koko(); } } hidas = mitattu = 0; } }
  if (O) {
    ottelussa(Math.min(.2, raaka)); if (O) { O.nak.paivita(O.S, dt, aika); O.nak.kamera(O.S, kamera, dt, pysty); kamera.updateMatrixWorld(); hud(); const b = O.S.b || {x: 0, z: 0}; aurinko.target.position.set(Math.round(rajaa(b.x, -14, 14)), 0, Math.round(rajaa(b.z, -26, 4))); }
  } else {
    if (net.mode === 'host') I.askella(Math.min(.2, raaka)); if (tila === 'aula') aulassa(dt); if (O) return;
    A0.ela(aika, false); for (const q of pelaajat.values()) { const k = 1 - Math.exp(-dt * 12); q.x += ((q.tx ?? q.x) - q.x) * k; q.y += ((q.ty ?? 0) - q.y) * k; q.z += ((q.tz ?? q.z) - q.z) * k; q.r += kulma((q.tr || 0) - q.r) * k; q.v = q.tv || 0; } for (const q of [mina, ...pelaajat.values()]) { q.h.position.set(q.x, q.y, q.z); q.h.rotation.y = tila === 'alku' ? .35 + Math.sin(aika * .7) * .3 : q.r; liikuta(q.h, {v: tila === 'alku' ? 0 : q.v, a: 0, at: 0, t: aika + q.id, ilma: q.y > .1, tanssi: tila === 'alku' && aika % 9 > 6}, 'aula'); }
    for (const c of kolikot) { if (c.odota > 0) { c.odota -= dt; if (c.odota <= 0) { c.x = (R() * 2 - 1) * 23; c.z = (R() * 2 - 1) * 17; if (Math.abs(c.x) < 3.4 && Math.abs(c.z + 1.4) < 2.4) c.z = 4; } } c.m.visible = c.odota <= 0; c.m.position.set(c.x, .8 + Math.sin(aika * 3 + c.x) * .12, c.z); c.m.rotation.y = aika * 3; }
    if (tila === 'alku') { mina.x = 0; mina.z = 5; mina.y = 0; const s = Math.sin(aika * .3) * .4; kamera.fov = 42; kamera.position.set(pysty ? s : -1.6 + s, 2.6, pysty ? 13.4 : 11.4); kamera.lookAt(pysty ? 0 : -1.9, pysty ? .2 : 1.7, 4); } else { const k = ekaKuva ? 1 : 1 - Math.exp(-dt * 7); kohde.x += (rajaa(mina.x, -19, 19) - kohde.x) * k; kohde.z += (mina.z - kohde.z) * k; kamera.fov = pysty ? 52 : 42; kamera.position.set(kohde.x, pysty ? 12.5 : 9.6, kohde.z + (pysty ? 14.5 : 13)); kamera.lookAt(kohde.x, 1, kohde.z - 2.4); ekaKuva = false; } kamera.updateProjectionMatrix(); kamera.updateMatrixWorld(); aulaLappuja(); aurinko.target.position.set(Math.round(tila === 'alku' ? 0 : kohde.x), 0, Math.round(tila === 'alku' ? 0 : kohde.z));
  }
  if (net.mode !== 'solo' && (lah += raaka) > .08) { lah = 0; if (net.mode === 'guest') { if (!O) toHostFast({t: 'p', a: sij({...mina, id: net.id})}); } else { const p = [sij(mina), ...[...pelaajat.values()].map(q => [q.id, q.tx, q.ty, q.tz, q.tr, q.tv || 0])], m = {t: 'p', p}; for (const id of pelaajat.keys()) if (!I.pelaa(id)) toPlayerFast(id, m); } }
  const c = aurinko.target.position; aurinko.position.set(c.x - 16, 34, c.z + 18); hiukkaset(dt); piirturi.render(kohtaus, kamera);
}
function kaynnista() {
  pue(mina); rahat(); nayta('alku'); requestAnimationFrame(kuvaan); setTimeout(() => $('lataus').classList.add('pois'), 60);
  try { const v = JSON.parse(sessionStorage.getItem('urheilu-isanta') || 'null'); if (v && Date.now() - v.aika < 9e5) { const b = $('jatka'); b.hidden = false; b.textContent = `Jatka hallia ${v.koodi}`; b.onclick = () => yhdista(b, 'Avataan…', () => host(v.koodi)); } } catch { /* ei jatkettavaa */ }
  const linkki = () => { const m = location.hash.match(/^#u-([A-Z0-9]{5})$/i); if (m && net.mode === 'solo') { history.replaceState(null, '', location.pathname); $('koodi').value = cleanCode(m[1]); $('liity').lastElementChild.focus(); $('jatka').hidden = true; } }; linkki(); addEventListener('hashchange', linkki);
  window.__peli = {net, mina, pelaajat, muisti, sy, I, katkaise, paina, nosta, ohja, jonoon, kamera, get O() { return O; }, get jono() { return jono; }, get tila() { return tila; }, piirturi};
}
Promise.race([Promise.all([document.fonts.load('20px Jersey'), document.fonts.load('20px Jersey', 'ćčš')]), new Promise(r => setTimeout(r, 1500))]).then(kaynnista, kaynnista);
