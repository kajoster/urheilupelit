// Yhdistyvätkö pelit, kun wifi ei päästä laitteita juttelemaan suoraan? Käynnistää itse kaikki palvelimet:
// npm i playwright peer aedes ws, ja sitten node test/reitti.js (tarvittaessa NODE_PATH ja PORTTI ympäristöstä)
const {chromium} = require('playwright'), assert = require('assert'), http = require('http'), fs = require('fs'), path = require('path');
const {PeerServer} = require('peer'), {Aedes} = require('aedes'), {WebSocketServer, createWebSocketStream} = require('ws');
const P = +process.env.PORTTI || 8200, JUURI = process.env.JUURI || path.join(__dirname, '..'), URL0 = `http://localhost:${P}/`;
const TYYPIT = {html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', webmanifest: 'application/manifest+json'};
const NIMI = 'URHEILU_PEER', VAARA = 'BCDFG';
const isanta = async p => { await p.waitForFunction(() => window.__peli); await p.click('#tee'); await p.waitForSelector('.koodi'); const k = await p.textContent('.koodi'); await p.click('#pSulje'); return k; };
const liity = async (p, k) => { await p.waitForFunction(() => window.__peli); await p.fill('#koodi', k); await p.click('#liity button'); };
const mukana = (p, timeout = 30000) => p.waitForFunction(() => __peli.net.mode !== 'solo' && __peli.pelaajat.size === 1, null, {timeout});
const kierto = p => p.evaluate(() => __peli.net.route === 'relay'), virhe = (p, re) => p.waitForFunction(re => re.test(document.querySelector('#virhe').textContent), re, {timeout: 40000});
async function pelaa(h, g) { // ottelu alkaa, ja vieraan ohjaus liikuttaa pelaajaa myös isännällä
  for (const p of [h, g]) await p.evaluate(() => __peli.jonoon('futis', 1)); for (const p of [h, g]) await p.waitForFunction(() => __peli.O?.S.ph === 'peli');
  const missa = () => h.evaluate(() => { const S = __peli.O.S, u = S.u[S.pl[1 - __peli.O.i].o]; return [u.x, u.z]; }), a = await missa(); await g.evaluate(() => { __peli.ohja.z = 1; }); await g.waitForTimeout(1500); const c = await missa(); await g.evaluate(() => { __peli.ohja.z = 0; }); assert(Math.hypot(c[0] - a[0], c[1] - a[1]) > 1, `isäntä ei näe liikettä ${a} ${c}`);
}
(async () => {
  http.createServer((q, r) => { const f = path.join(JUURI, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, {'content-type': TYYPIT[f.split('.').pop()] || 'application/octet-stream'}); r.end(d); }); }).listen(P);
  PeerServer({port: P + 1, host: '0.0.0.0', path: '/'}); const mqtt = await Aedes.createBroker(), wss = new WebSocketServer({port: P + 2}); wss.on('connection', w => mqtt.handle(createWebSocketStream(w)));
  let viesteja = 0, selkoa = 0, hukkaa = 0; mqtt.on('publish', (p, c) => { if (c) { viesteja++; if (/"t":|"r":/.test(p.payload.toString('latin1'))) selkoa++; } });
  mqtt.authorizeForward = (c, p) => Math.random() < hukkaa ? null : p; // osa viesteistä katoaa matkalla
  const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']});
  const sivu = async (poikki, vara = true) => { // poikki = suora reitti ei aukea, vara = viestipalvelu vastaa
    const x = await b.newContext({viewport: {width: 480, height: 320}}), p = await x.newPage(); p.setDefaultTimeout(30000); p.on('pageerror', e => { console.error(e.stack); process.exitCode = 1; });
    await p.addInitScript(([P, poikki, vara, NIMI]) => {
      window.__testi = 1; window[NIMI] = {host: 'localhost', port: P + 1, path: '/', secure: false, config: {iceServers: []}}; window.VARA_PALVELUT = [`ws://localhost:${P + 9}`, ...(vara ? [`ws://localhost:${P + 2}`] : [])]; // ensimmäinen ei vastaa
      if (poikki) RTCPeerConnection.prototype.addIceCandidate = () => Promise.resolve();
    }, [P, poikki, vara, NIMI]);
    await p.goto(URL0); return p;
  };
  const sulje = async () => { hukkaa = 0; for (const x of b.contexts()) await x.close(); };
  const osat = {
    async suora() { const h = await sivu(false), k = await isanta(h), g = await sivu(false); viesteja = 0; await liity(g, k); await mukana(g); await mukana(h); await g.waitForTimeout(6000); assert.equal(viesteja, 0); assert.equal(await kierto(g), false); console.log('ok suora reitti, varareittiä ei avata'); },
    async varareitti(hukka = 0) { hukkaa = hukka; const h = await sivu(true), k = await isanta(h), g = await sivu(true), alku = Date.now(); await liity(g, k); await mukana(g); const aika = Date.now() - alku; await mukana(h); await pelaa(h, g); assert.equal(await kierto(g), true); const v0 = viesteja; await g.waitForTimeout(17000); await mukana(g, 3000); await mukana(h, 3000); assert.equal(selkoa, 0); console.log(`ok varareitti (hukka ${hukka}): mukana ${aika} ms, ${Math.round((viesteja - v0) / 17)} viestiä/s`); },
    hukka: () => osat.varareitti(.25),
    async poissa() { const h = await sivu(true, false), k = await isanta(h), g = await sivu(true, false); await liity(g, k); await virhe(g, /ei saatu yhteyttä|could not connect to each other/); console.log('ok virheilmoitus, kun kumpikaan reitti ei aukea'); },
    async palaa() { // isäntä käy lähettämässä koodin toisessa sovelluksessa ja palaa
      const h = await sivu(false), k = await isanta(h), nakyy = v => h.evaluate(v => { Object.defineProperty(document, 'hidden', {configurable: true, value: !v}); document.dispatchEvent(new Event('visibilitychange')); }, v);
      await nakyy(false); await h.waitForTimeout(8500); await nakyy(true); const g = await sivu(false); await liity(g, k); await mukana(g); await mukana(h); console.log('ok isäntä palasi, koodi toimii yhä'); },
    async vaara() { const g = await sivu(false); await liity(g, VAARA); await virhe(g, /ei löydy|No world with/); console.log('ok koodia ei löydy'); }
  };
  for (const n of process.argv[2]?.split(',') || Object.keys(osat)) { await osat[n](); await sulje(); }
  await b.close(); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
