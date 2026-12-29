// Vapaaottelu: 1v1 tai 2v2, kaksi erävoittoa ratkaisee.
import {DT, rajaa, arvo, tapahtuu, tilasto, pohja, yksikko, painettu, pohjassa, voima, voimat, vauhti, liiku, kaanna, tyonna, vali, loppu} from './yhteinen.js';
export const KEHA = 5.6;
// Liikkeet: 1 vasen, 2 oikea, 3 potku, 4 koukku, 5 heitto, 6 suoja, 7 matossa, 8 osuma, 9 tyrmätty, 10 tuuletus
const ISKUT = {1: [.09, .27, 1.35, 3.6, 5], 2: [.09, .27, 1.35, 3.6, 5], 4: [.16, .5, 1.4, 7, 9], 3: [.19, .55, 1.75, 7.2, 13], 5: [.2, .7, 1.3, 11, 22]}; // osumahetki, kesto, matka, vahinko, voimien kulutus
export function uusi(M) { const S = pohja(M, M.u.map(u => ({...yksikko(u.j, 0, 0), hp: 100, vo: 100, yh: 0, ya: 0, os: 0}))); S.er = 1; asetelma(S); return S; }
function asetelma(S) { const n = [0, 0], koko = S.u.length / 2; S.u.forEach((u, i) => { const s = u.j ? 1 : -1, k = n[u.j]++; Object.assign(u, {x: s * 2.4, z: koko > 1 ? (k ? 1.4 : -1.4) : 0, y: 0, vx: 0, vz: 0, vy: 0, a: 0, at: 0, st: 0, hp: 100, vo: 100, os: 0, r: -s * Math.PI / 2}); }); const v = [0, 0]; S.pl.forEach(p => { const l = S.u.map((u, i) => i).filter(i => S.u[i].j === p.j); p.o = l[v[p.j]++]; }); S.kl = 45; }
const lahinVihu = (S, u) => { let q = null, d = 1e9; for (const v of S.u) if (v.j !== u.j && v.a !== 9) { const e = vali(u, v); if (e < d) { d = e; q = v; } } return q; };
export function askel(M, S, I) {
  S.t++; if (S.ph === 'loppu') return;
  if (S.ph !== 'peli') {
    S.pt -= DT; S.pl.forEach((p, i) => { for (let k = 0; k < 4; k++) painettu(p, I[i], k); }); for (const u of S.u) { liiku(u, 0, 0, 0, 6); u.at += DT; if (S.ph === 'maali' && u.a !== 9 && u.a !== 10 && u.j === S.mj && u.at > .5) { u.a = 10; u.at = 0; } }
    if (S.pt <= 0) { if (S.ph === 'maali') { if (Math.max(...S.pis) > 1 || S.er >= 5) return loppu(S); S.er++; asetelma(S); S.ph = 'alku'; S.pt = 1.6; } else { S.ph = 'peli'; tapahtuu(S, 'kello'); } } return;
  }
  S.kl -= DT; voimat(S, I, p => S.u[p.o]);
  S.pl.forEach((p, i) => {
    const q = I[i], u = S.u[p.o], U = M.u[p.o], v = lahinVihu(S, u), A = painettu(p, q, 0), B = painettu(p, q, 1); painettu(p, q, 2); if (u.a === 9 || !v) return;
    u.st = Math.max(0, u.st - DT); u.ya -= DT; const jaassa = voima(S, 1 - p.j, 'jaa'); if (u.a) u.at += DT;
    if (u.a === 7 && u.at > 1.1 || u.a === 8 && u.at > .28 || ISKUT[u.a] && u.at > ISKUT[u.a][1]) { u.a = 0; u.at = 0; }
    const vapaa = !jaassa && u.st <= 0 && (!u.a || u.a === 6), suoja = vapaa && pohjassa(q, 2) && u.vo > 0;
    if (suoja && u.a !== 6) { u.a = 6; u.at = 0; } else if (!suoja && u.a === 6) u.a = 0;
    if (vapaa && (A || B)) { let a = B ? 3 : pohjassa(q, 2) ? 5 : 0; if (!a) { u.yh = u.ya > 0 ? u.yh + 1 : 1; u.ya = .75; a = u.yh === 3 ? 4 : u.yh % 2 ? 1 : 2; if (u.yh >= 3) u.yh = 0; } if (u.vo > 3) { u.a = a; u.at = 0; u.os = 0; u.vo = Math.max(0, u.vo - ISKUT[a][4] * (1.15 - U.t * .03)); tapahtuu(S, 'huitaisu', u.x, 1.3, u.z, a); } }
    if (ISKUT[u.a] && !u.os && u.at >= ISKUT[u.a][0]) { // osuuko isku
      u.os = 1; const [, , matka, vah] = ISKUT[u.a], d = vali(u, v), ed = ((v.x - u.x) * Math.sin(u.r) + (v.z - u.z) * Math.cos(u.r)) / (d || 1);
      if (d < matka && ed > .4 && v.a !== 7) {
        const suojassa = v.a === 6 && u.a !== 5, kilpi = voima(S, v.j, 'kilpi'); let w = vah * (.72 + U.l * .055) * (.92 + arvo(S) * .16) * (voima(S, u.j, 'raivo') ? 1.75 : 1) * (u.vo < 8 ? .6 : 1) * (suojassa ? .18 : 1) * (kilpi ? 0 : 1);
        if (suojassa) v.vo = Math.max(0, v.vo - vah * 1.6); v.hp = Math.max(0, v.hp - w); if (!suojassa && !kilpi) tilasto(S, p.o, u.a === 5 ? 3 : 2); const k = suojassa ? 1.2 : u.a === 3 ? 5 : u.a === 4 ? 6 : u.a === 5 ? 3 : 1.8; v.vx += Math.sin(u.r) * k; v.vz += Math.cos(u.r) * k;
        tapahtuu(S, suojassa || kilpi ? 'torjuttu' : u.a === 5 ? 'matto' : 'isku', (u.x + v.x) / 2, u.a === 3 ? 1.1 : 1.5, (u.z + v.z) / 2, Math.round(w));
        if (v.hp <= 0) { v.a = 9; v.at = 0; v.vx *= 1.6; v.vz *= 1.6; tilasto(S, p.o, 1); tapahtuu(S, 'tyrmays', v.x, 1, v.z, u.j); } else if (u.a === 5 && !kilpi) { v.a = 7; v.at = 0; } else if (!suojassa && !kilpi) { if (!ISKUT[v.a] || u.a > 2) { v.a = 8; v.at = 0; } v.st = u.a > 2 ? .3 : .16; }
      }
    }
    u.vo = Math.min(100, u.vo + (u.a === 6 ? -7 : u.a ? 5 : 17) * DT);
    const nurin = u.a === 7 || u.st > 0, l = Math.max(1, Math.hypot(q.x, q.z)); let nop = (2.9 + U.n * .13) * vauhti(S, u.j) * (u.a === 6 ? .45 : ISKUT[u.a] ? .45 : 1) * (u.vo < 8 ? .7 : 1);
    liiku(u, nurin ? 0 : q.x / l, nurin ? 0 : q.z / l, nop, nurin ? 5 : 12); if (!nurin) kaanna(u, v.x - u.x, v.z - u.z, ISKUT[u.a] ? 4 : 14);
  });
  for (const u of S.u) if (u.a === 9) { u.at += DT; liiku(u, 0, 0, 0, 3); }
  tyonna(S.u.filter(u => u.a !== 9 && u.a !== 7), .85); for (const u of S.u) { const d = Math.hypot(u.x, u.z); if (d > KEHA - .4) { u.x *= (KEHA - .4) / d; u.z *= (KEHA - .4) / d; } }
  const hp = [0, 1].map(j => S.u.filter(u => u.j === j).reduce((a, u) => a + u.hp, 0));
  if (!hp[0] || !hp[1] || S.kl <= 0) { S.kl = Math.max(0, S.kl); S.ph = 'maali'; S.pt = 3; const d = hp[0] - hp[1]; S.mj = Math.abs(d) < .01 ? -1 : d > 0 ? 0 : 1; if (S.mj >= 0) { S.pis[S.mj]++; S.u.forEach((u, i) => { if (u.j === S.mj) tilasto(S, i, 0); }); } tapahtuu(S, 'era', 0, 1, 0, S.mj); }
}
