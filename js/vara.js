// Varareitti moninpelille: kun laitteet eivät saa yhteyttä suoraan, viestit kulkevat julkisen MQTT-viestipalvelun kautta (WebSocket, ei tiliä).
// Osoite ja salausavain arvotaan joka kerta ja annetaan isännälle PeerJS:n esittelyviestissä, joten viestipalvelu näkee vain salattua dataa.
// Tästä tulee PeerJS-yhteyden näköinen olio, joten verkko.js käyttää molempia samalla tavalla.
const PALVELUT = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const PELI = 'urheilupelit', TAHTI = 60, UUSINTA = 900; // TAHTI = kuinka usein viestit lähtevät (ms)
const heksa = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
export const arvoVara = () => ({a: heksa(16), k: heksa(16)});
export const onVara = v => /^[0-9a-f]{32}$/.test(v?.a) && /^[0-9a-f]{32}$/.test(v?.k);
const enc = new TextEncoder(), dec = new TextDecoder();
const jono = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
function paketti(tyyppi, alku, data = []) { let n = alku.length + data.length; const p = [tyyppi]; do { p.push((n & 127) | (n > 127 ? 128 : 0)); n >>= 7; } while (n); const u = new Uint8Array(p.length + alku.length + data.length); u.set(p); u.set(alku, p.length); u.set(data, p.length + alku.length); return u; }

function palvelu(url, kuuntele, saatu) { // yksi MQTT 3.1.1 -yhteys, joka avautuu itsestään uudestaan
  let ws, puskuri = new Uint8Array(0), loppu = false, elossa, tauko = 1000; const o = {valmis: false};
  const avaa = () => {
    if (loppu) return; try { ws = new WebSocket(url, 'mqtt'); } catch { return; } ws.binaryType = 'arraybuffer'; puskuri = new Uint8Array(0);
    ws.onopen = () => ws.send(paketti(0x10, [...jono('MQTT'), 4, 2, 0, 60, ...jono(heksa(10))]));
    ws.onmessage = e => {
      const u = new Uint8Array(e.data), b = new Uint8Array(puskuri.length + u.length); b.set(puskuri); b.set(u, puskuri.length); puskuri = b;
      for (;;) {
        let n = 0, i = 1, k; do { if (i >= puskuri.length) return; k = puskuri[i]; n += (k & 127) * 2 ** (7 * (i - 1)); i++; } while (k & 128 && i < 5);
        if (n > 200000) { ws.close(); return; } if (puskuri.length < i + n) return; const t = puskuri[0] >> 4, d = puskuri.slice(i, i + n); puskuri = puskuri.slice(i + n);
        if (t === 2) { if (d[1]) { ws.close(); return; } ws.send(paketti(0x82, [0, 1, ...jono(kuuntele), 0])); } else if (t === 9) { o.valmis = d[2] !== 128; tauko = 1000; } else if (t === 3) saatu(d.slice(2 + d[0] * 256 + d[1]), o);
      }
    };
    ws.onclose = () => { o.valmis = false; if (!loppu) { setTimeout(avaa, tauko); tauko = Math.min(tauko * 2, 15000); } };
  };
  elossa = setInterval(() => { if (o.valmis) ws.send(new Uint8Array([0xc0, 0])); }, 25000);
  o.laheta = (aihe, data) => { if (o.valmis && ws.bufferedAmount < 60000) ws.send(paketti(0x30, jono(aihe), data)); };
  o.sulje = () => { loppu = true; clearInterval(elossa); try { ws?.close(); } catch { /* jo kiinni */ } }; avaa(); return o;
}

export function varayhteys({a, k}, isanta) {
  const kuulijat = {}, laukaise = (n, x) => { for (const f of kuulijat[n] || []) f(x); }, oma = `${PELI}/${a}/${isanta ? 'h' : 'g'}`, muu = `${PELI}/${a}/${isanta ? 'g' : 'h'}`;
  const nopeat = new Map(); let varmat = [], nro = 0, lahetetty = 0, saatu = 0, kuitattu = 0, valittu = null, loppu = false, avain, laatta = 0, tuorein = 0, ketju = Promise.resolve();
  const c = {
    vara: true, open: false, on(n, f) { (kuulijat[n] ||= []).push(f); },
    send(m) { if (!loppu) varmat.push([++nro, m]); }, // varma: lähetetään uudestaan, kunnes toinen kuittaa
    close() { if (loppu) return; pumppaa(true); lopeta(); }
  };
  c.fast = {get readyState() { return c.open ? 'open' : 'closed'; }, bufferedAmount: 0, send(s) { const m = JSON.parse(s); nopeat.set(m.t, m); }}; // nopea: vain uusin kutakin lajia
  const lopeta = () => { if (loppu) return; loppu = true; clearInterval(kello); ketju.finally(() => setTimeout(() => palvelut.forEach(p => p.sulje()), 300)); c.open = false; setTimeout(() => laukaise('close')); };
  const pumppaa = kiinni => {
    const auki = palvelut.filter(q => q.valmis), p = valittu?.valmis ? valittu : auki[c.open ? 0 : tuorein % auki.length]; if (!p || !avain) return; const t = performance.now();
    let r = varmat.filter(q => q[0] > lahetetty); if (varmat[0]?.[2] < t - UUSINTA) r = varmat; r = r.slice(0, 40);
    const tervehdys = !c.open && !isanta && t - laatta > 400; if (!r.length && !nopeat.size && kuitattu === saatu && !kiinni && !tervehdys) return;
    laatta = t; if (r.length) { for (const q of r) q[2] = t; lahetetty = Math.max(lahetetty, r.at(-1)[0]); } kuitattu = saatu;
    const b = enc.encode(JSON.stringify({n: ++tuorein, a: saatu, r: r.map(q => q.slice(0, 2)), f: [...nopeat.values()], ...(tervehdys ? {t: 1} : {}), ...(kiinni ? {x: 1} : {})})); nopeat.clear();
    ketju = ketju.then(async () => { const iv = crypto.getRandomValues(new Uint8Array(12)), s = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv, additionalData: enc.encode(muu)}, avain, b)), u = new Uint8Array(12 + s.length); u.set(iv); u.set(s, 12); p.laheta(muu, u); }).catch(() => {});
  };
  let luku = Promise.resolve(), viimeN = 0;
  const vastaan = (u, p) => { luku = luku.then(async () => {
    if (loppu || !avain || u.length < 29) return; const m = JSON.parse(dec.decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: u.slice(0, 12), additionalData: enc.encode(oma)}, avain, u.slice(12)))); if (loppu) return;
    valittu = p; if (!c.open) { c.open = true; laukaise('open'); }
    varmat = varmat.filter(q => q[0] > m.a); for (const [n, d] of m.r) if (n === saatu + 1) { saatu = n; laukaise('data', d); } if (m.r.length || m.t) kuitattu = -1; // vastataan aina
    if (m.n > viimeN) { viimeN = m.n; for (const d of m.f) laukaise('data', d); } if (m.x) lopeta();
  }).catch(() => { /* rikkinäinen viesti ohitetaan */ }); };
  const palvelut = (globalThis.VARA_PALVELUT || PALVELUT).map(u => palvelu(u, oma, vastaan)), kello = setInterval(pumppaa, TAHTI, false);
  crypto.subtle?.importKey('raw', Uint8Array.from(k.match(/../g), q => parseInt(q, 16)), 'AES-GCM', false, ['encrypt', 'decrypt']).then(q => { avain = q; });
  return c;
}
