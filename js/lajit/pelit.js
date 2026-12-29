// Lajien kokoelma ja tilan pakkaus verkkoa varten.
import * as joukkue from './joukkue.js';
import * as ottelu from './ottelu.js';
import * as tennis from './tennis.js';
import * as baseball from './baseball.js';
import * as lentis from './lentis.js';
import * as pilkut from './pilkut.js';
import {kokoonpano} from './yhteinen.js';
export const PELIT = {futis: joukkue, koris: joukkue, latka: joukkue, kasis: joukkue, ottelu, tennis, baseball, lentis, pilkut};
export const valmistele = M => { M.u = kokoonpano(M); return M; };
// Yksiköt kulkevat pelkkinä lukuina, jotta tila mahtuu yhteen pakettiin.
const pyor = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v;
export function pakkaa(S) { const k = Object.keys(S.u[0]), o = {...S, k, u: S.u.map(u => k.map(q => pyor(u[q]))), b: S.b && Object.fromEntries(Object.entries(S.b).map(([a, v]) => [a, pyor(v)])), pl: S.pl.map(p => ({...p, vn: [...p.vn], la: pyor(p.la), cd: pyor(p.cd), va: pyor(p.va), vt: pyor(p.vt)}))}; for (const q of ['kl', 'pt', 'f', 'tx']) if (q in S) o[q] = pyor(S[q]); return o; }
export function pura(o) { const S = {...o, u: o.u.map(a => Object.fromEntries(o.k.map((q, i) => [q, a[i]])))}; delete S.k; return S; }
