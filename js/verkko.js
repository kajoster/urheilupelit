// Moninpeli WebRTC:llä, pohjana Juhlapelin js/verkko.js. Yksi laite on isäntä, ja muut yhdistävät suoraan siihen,
// joten peli ei tarvitse omaa palvelinta. PeerJS:n ilmainen palvelu vain esittelee laitteet toisilleen.
// Yhteydessä on kaksi kaistaa: varma tapahtumille ja nopea sijainneille. Nopea ei jää odottamaan kadonnutta pakettia.
// Kun viestit muuttuvat, kasvata VERSIO-numeroa.
import {arvoVara, onVara, varayhteys} from './vara.js';
export const PELAAJIA = 10, VERSIO = 3;
const PREFIX = 'urheilupelit-halli-', LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789';
export const net = {mode: 'solo', code: '', id: 0, on: {}, count: 1, ping: 0, route: ''};
const OLD = 'Teillä on pelistä eri versiot. Sulkekaa peli kaikilla ja avatkaa uudestaan.';
// Tästä isäntä tunnistaa palaavan pelaajan: vanha kuollut yhteys pois heti, ja pisteet säilyvät.
const ME = Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('');
let peer, conns = new Map(), hostConn, nextId = 1, lastHeard = 0, gen = 0, varat = new Set();
// Reitit: ensin suoraan laitteesta toiseen. Jos wifi ei päästä laitteita juttelemaan keskenään, viestit kulkevat varareittiä (vara.js).
// PeerJS:n omat välityspalvelimet (turn.peerjs.com) on suljettu, joten niitä ei enää kysytä.
const ICE = [{urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478']}];
const opts = () => ({debug: 0, config: {iceServers: ICE}, ...(globalThis.URHEILU_PEER || {})});
const SUORA = 7000, VARA = 15000, YRITA = 2; // kuinka kauan suoraa reittiä ja varareittiä odotetaan, ja montako kertaa isäntää etsitään
const FAST = {negotiated: true, id: 100, ordered: false, maxRetransmits: 0};
function openFast(c, heard) {
  if (c.vara) return;
  try {
    c.fast = c.peerConnection.createDataChannel('fast', FAST);
    c.fast.onmessage = e => { try { if (typeof e.data === 'string' && e.data.length < 16000) heard(JSON.parse(e.data)); } catch { /* rikkinäinen paketti ohitetaan */ } };
  } catch { c.fast = null; }
}
function sendFast(c, m) {
  const f = c.fast;
  // Hitaalla linjalla sijainti jätetään väliin, etteivät vanhat kasaannu viiveeksi.
  if (f?.readyState === 'open') { if (f.bufferedAmount < 6000) try { f.send(JSON.stringify(m)); } catch { /* seuraava korvaa sen */ } }
  else if (c.open && !(c.dataChannel?.bufferedAmount > 6000)) send(c, m);
}
const send = (c, m) => { try { if (c.open) c.send(m); } catch { /* katkos hoidetaan muualla */ } };

export const cleanCode = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
export function broadcast(m, except) { for (const [id, c] of conns) if (id !== except) send(c, m); }
export function toHost(m) { if (hostConn) send(hostConn, m); }
export function toPlayer(id, m) { const c = conns.get(id); if (c) send(c, m); }
export function toHostFast(m) { if (hostConn) sendFast(hostConn, m); }
export function toPlayerFast(id, m) { const c = conns.get(id); if (c) sendFast(c, m); }
export const silence = () => net.mode === 'guest' ? performance.now() - lastHeard : 0;

export function katkaise() { try { hostConn?.close(); } catch { /* jo poikki */ } } // vain testille: yhteys poikki ilman hyvästejä
export function leave() {
  if (net.mode === 'host') broadcast({t: 'closed'});
  gen++; const p = peer; peer = hostConn = null; conns = new Map();
  Object.assign(net, {mode: 'solo', code: '', id: 0, count: 1, ping: 0, route: ''});
  for (const v of varat) v.close(); varat = new Set();
  // Hetken odotus, jotta hyvästit ehtivät perille.
  if (p) setTimeout(() => { try { p.destroy(); } catch { /* jo kiinni */ } }, 150);
}
const explain = e => ({
  'peer-unavailable': 'Koodilla ei löydy hallia. Tarkista koodi ja pyydä kaveria pitämään peli auki ruudulla.',
  'browser-incompatible': 'Tämä selain ei tue moninpeliä.'
}[e?.type] || 'Yhteyttä ei saatu. Tarkista netti ja yritä uudestaan.');

// vanha = koodi, jolla isäntä avaa saman hallin uudestaan (sivu latautui kesken kaiken)
export function host(vanha = '', tries = 0) {
  leave(); const my = gen;
  if (!window.Peer) return Promise.reject(new Error(explain()));
  const code = vanha || Array.from(crypto.getRandomValues(new Uint8Array(5)), n => LETTERS[n % LETTERS.length]).join('');
  return new Promise((ok, bad) => {
    const p = peer = new window.Peer(PREFIX + code, opts());
    const timer = setTimeout(() => fail(), 15000);
    const fail = e => {
      clearTimeout(timer); if (my !== gen) return;
      leave();
      if (e?.type === 'unavailable-id' && tries < (vanha ? 12 : 3)) setTimeout(() => gen === my + 1 ? host(vanha, tries + 1).then(ok, bad) : bad(new Error('')), vanha ? 3000 : 0); else bad(new Error(explain(e)));
    };
    p.on('error', e => { if (my === gen && net.mode !== 'host') fail(e); });
    p.on('open', () => {
      if (my !== gen) return;
      clearTimeout(timer); nextId = 1; Object.assign(net, {mode: 'host', code, id: 0, count: 1}); ok(code);
    });
    // Esittelypalvelun katoaminen ei pysäytä peliä, mutta uudet kaverit tarvitsevat sen.
    p.on('disconnected', () => setTimeout(() => { if (my === gen && !p.destroyed && p.disconnected) p.reconnect(); }, 3000));
    p.on('connection', c => {
      ota(c); const v = c.metadata?.vara; if (!onVara(v)) return;
      setTimeout(() => { if (my !== gen || c.liittyi || varat.size > 20) return; const w = varayhteys(v, true); varat.add(w); w.on('close', () => varat.delete(w)); ota(w); }, SUORA - 2500); // suora reitti ei auennut
    });
    const ota = c => {
      let id = 0, heard = performance.now();
      const drop = () => {
        clearInterval(watch); if (!id || !conns.has(id)) return;
        conns.delete(id); net.count = conns.size + 1; const gone = id; id = 0; net.on.left?.(gone);
      };
      c.drop = drop;
      let tick = performance.now();
      const watch = setInterval(() => {
        const now = performance.now(), slept = now - tick > 6000; tick = now;
        if (my !== gen) clearInterval(watch);
        else if (slept) heard = now; // tämä puhelin nukkui, joten kaikki saavat uuden mahdollisuuden
        else if (now - heard > (c.vara && !id ? 25000 : 15000)) { c.close(); drop(); }
      }, 3000);
      const take = m => {
        if (my !== gen || !m || typeof m !== 'object') return;
        heard = performance.now();
        if (m.t === 'ping') { sendFast(c, {t: 'pong', c: m.c}); return; }
        if (id) { if (m.t !== 'join') net.on.fromPlayer?.(id, m); return; }
        if (m.t !== 'join') return; c.liittyi = true;
        if (m.v !== VERSIO) { send(c, {t: 'old'}); setTimeout(() => c.close(), 800); return; }
        c.who = String(m.k || ''); if (c.who) for (const o of [...conns.values()]) if (o.who === c.who) { o.drop(); o.close(); }
        if (conns.size + 1 >= PELAAJIA) { send(c, {t: 'full'}); setTimeout(() => c.close(), 800); return; }
        id = nextId++; conns.set(id, c); net.count = conns.size + 1; net.on.joined?.(id, m, c.who);
      };
      c.on('data', take); c.on('open', () => openFast(c, take));
      c.on('close', drop); c.on('error', drop);
    };
  });
}
// Kun isäntä palaa peliin esimerkiksi lähetettyään koodin viestillä, esittelypalvelun yhteys on voinut kuolla huomaamatta. Se avataan uudestaan.
let piilossa = 0;
globalThis.document?.addEventListener('visibilitychange', () => {
  if (document.hidden) { piilossa = performance.now(); return; } const p = peer; if (!p || p.destroyed || net.mode !== 'host') return;
  try { if (!p.disconnected && performance.now() - piilossa > 8000) p.disconnect(); if (p.disconnected) p.reconnect(); } catch { /* 'disconnected' yrittää uudestaan */ }
});

export function join(raw, profile) {
  const code = cleanCode(raw);
  if (code.length !== 5) return Promise.reject(new Error('Koodissa on 5 kirjainta tai numeroa.'));
  leave(); const my = gen;
  if (!window.Peer) return Promise.reject(new Error(explain()));
  return new Promise((ok, bad) => {
    const p = peer = new window.Peer(opts()), avaimet = arvoVara(); let c, timer, etsinta = 0, loytyi = false;
    const fail = msg => { clearTimeout(timer); if (my !== gen) return bad(new Error('')); leave(); bad(new Error(msg)); };
    timer = setTimeout(() => fail('Yhteyspalveluun ei saatu yhteyttä. Tarkista netti ja yritä uudestaan.'), 15000);
    const lost = closed => { if (my !== gen || net.mode !== 'guest') return; leave(); net.on.lost?.(code, closed === true); };
    const take = m => {
      if (my !== gen || !m || typeof m !== 'object') return;
      lastHeard = performance.now();
      if (m.t === 'full') return fail('Halli on täynnä. Mukaan mahtuu 10 pelaajaa.');
      if (m.t === 'old' || (m.t === 'welcome' && m.v !== VERSIO)) return fail(OLD);
      if (m.t === 'pong') { const d = performance.now() - m.c; if (d >= 0) net.ping = Math.round(net.ping ? net.ping * .7 + d * .3 : d); return; }
      if (m.t === 'welcome') { if (net.mode === 'guest') return; clearTimeout(timer); Object.assign(net, {mode: 'guest', code, id: m.id}); ok(m); return; }
      if (m.t === 'closed') return lost(true);
      if (net.mode === 'guest') net.on.fromHost?.(m);
    };
    const kuuntele = d => {
      d.on('open', () => { if (d !== c || my !== gen) return; hostConn = d; if (d.vara) net.route = 'relay'; openFast(d, m => { if (d === c) take(m); }); send(d, {t: 'join', v: VERSIO, k: ME, p: profile}); });
      const poikki = () => { if (d !== c || my !== gen) return; if (net.mode === 'guest') lost(); else if (!d.vara) varalle(d); };
      d.on('data', m => { if (d === c) take(m); }); d.on('close', poikki); d.on('error', poikki);
    };
    async function varalle(d) { // suora reitti ei auennut: sama peli varareittiä pitkin
      if (d !== c || my !== gen || net.mode === 'guest') return; clearTimeout(timer); const v = c = varayhteys(avaimet, false); varat.add(v); kuuntele(v);
      timer = setTimeout(() => fail(`Halliin ei saatu yhteyttä. Yritä uudestaan tai kokeilkaa toista nettiä. (${loytyi ? 'kaveri löytyi' : 'kaveri ei vastaa'}, ${v.open ? 'varareitti auki' : 'varareitti ei aukea'})`), VARA); try { d.close(); } catch { /* jo kiinni */ }
    }
    function yhdista() {
      const d = c = p.connect(PREFIX + code, {reliable: true, serialization: 'json', metadata: {vara: avaimet}}); if (!d) return fail(explain()); clearTimeout(timer); timer = setTimeout(() => { if (loytyi) varalle(d); else timer = setTimeout(() => varalle(d), 4000); }, SUORA); // esittelypalvelu kertoo väärästä koodista vasta noin 6 sekunnin päästä
      d.peerConnection?.addEventListener('signalingstatechange', () => { if (d.peerConnection?.remoteDescription) loytyi = true; }); kuuntele(d);
    }
    p.on('error', e => {
      if (net.mode === 'guest' || my !== gen || c?.vara) return;
      if (e?.type === 'peer-unavailable' && ++etsinta < YRITA) { clearTimeout(timer); const d = c; c = null; try { d?.close(); } catch { /* jo kiinni */ } timer = setTimeout(() => { if (my === gen) yhdista(); }, 1500); return; } // isäntä voi olla juuri palaamassa peliin
      if (c && ['webrtc', 'negotiation-failed', 'connection-closed'].includes(e?.type)) return; // varalle() hoitaa
      fail(explain(e));
    });
    p.on('open', () => {
      if (my !== gen || c) return; yhdista();
      const watch = setInterval(() => {
        if (my !== gen) clearInterval(watch);
        else if (net.mode === 'guest') { if (performance.now() - lastHeard > 15000) lost(); else { sendFast(c, {t: 'ping', c: performance.now()}); if (!c.vara) route(c.peerConnection); } }
      }, 1000);
    });
  });
}

async function route(pc) { // suoraan laitteesta toiseen vai välityspalvelimen kautta?
  if (net.route) return;
  try {
    const all = await pc.getStats(); let pair;
    all.forEach(q => { if (q.type === 'candidate-pair' && q.state === 'succeeded' && (q.nominated || q.selected)) pair = q; });
    if (pair) net.route = [pair.localCandidateId, pair.remoteCandidateId].some(i => all.get(i)?.candidateType === 'relay') ? 'relay' : 'direct';
  } catch { /* pelkkä lisätieto */ }
}
