// Lajit, voimat, kaupan pelaajat ja hinnat. Uusi pelaaja = yksi rivi oikeaan taulukkoon.
// Taidot ovat 1–10: n = nopeus, l = laukaus (heitto, lyönti, voima), t = taito (maalivahdilla torjunta).
// Ulkonäkö: iho 0–4, tukka = [malli, väri], parta = väri. Hahmot ovat pikselipalikoita, eivät oikeita kuvia.
export const LAJIT = {
  futis: {nimi: 'Futis', koko: 4, mv: true, vari: '#3a9d43', aika: 120, ohje: 'Häkkifutista: maalivahti ja 3 kenttäpelaajaa. Eniten maaleja kahdessa minuutissa voittaa.', napit: ['SYÖTÄ', 'LAUKO', 'VAIHDA'], ilman: ['RIISTÄ', 'TAKLAA', 'VAIHDA']},
  koris: {nimi: 'Koripallo', koko: 3, vari: '#d9782d', aika: 120, ohje: 'Kolme vastaan kolme. Pidä HEITÄ pohjassa ja päästä irti, kun mittari on vihreällä. Lähellä koria tulee donkki.', napit: ['SYÖTÄ', 'HEITÄ', 'VAIHDA'], ilman: ['RIISTÄ', 'TORJU', 'VAIHDA']},
  latka: {nimi: 'Jääkiekko', koko: 6, mv: true, vari: '#5fb4e8', aika: 120, ohje: 'Maalivahti ja 5 kenttäpelaajaa. Jää liukuu, joten käännä ajoissa.', napit: ['SYÖTÄ', 'LAUKO', 'VAIHDA'], ilman: ['RIISTÄ', 'TAKLAA', 'VAIHDA']},
  ottelu: {nimi: 'Vapaaottelu', koko: 1, vari: '#c2323a', aika: 45, ohje: 'Kaksi erävoittoa ratkaisee. SUOJAA pysäyttää iskut, mutta suoja pohjassa painettu LYÖ on heitto, joka menee suojan läpi.', napit: ['LYÖ', 'POTKI', 'SUOJAA']},
  tennis: {nimi: 'Tennis', koko: 1, vari: '#c9682f', aika: 0, ohje: 'Lyö, kun pallo on lähellä, ja tähtää ohjaimella. Kaksi peliä voittaa ottelun.', napit: ['LYÖ', 'NOSTO', 'LYHYT']},
  baseball: {nimi: 'Baseball', koko: 1, vari: '#2f8f5b', aika: 0, ohje: 'Kaksi vuoroparia. Lyö, kun pallo on kohdalla, ja pidä JUOKSE pohjassa, jos haluat jatkaa seuraavalle pesälle.', napit: ['SUORA', 'KIERRE', 'HIDAS'], ilman: ['LYÖ', 'TÄYSI', 'NÄPPY'], juoksu: ['JUOKSE', 'JUOKSE', 'JUOKSE'], kentta: ['HEITÄ', 'HEITÄ', 'VAIHDA']}
};
export const JOUKKUELAJIT = ['futis', 'koris', 'latka'];
export const VOIMAT = {
  turbo: {nimi: 'Turbojalat', kesto: 5, teksti: 'Juokset puolet kovempaa 5 sekuntia.', vari: '#ffd400'},
  tuli: {nimi: 'Tulilaukaus', kesto: 7, teksti: 'Laukaukset lähtevät tulisina ja maalivahti myöhästyy.', vari: '#ff6a1f'},
  jaa: {nimi: 'Jäädytys', kesto: 2.5, teksti: 'Vastustajat jähmettyvät hetkeksi.', vari: '#7fe0ff'},
  muuri: {nimi: 'Muuri', kesto: 7, teksti: 'Oma maalivahti torjuu kaiken 7 sekuntia.', vari: '#b0b7c6'},
  magneetti: {nimi: 'Magneetti', kesto: 5, teksti: 'Irtopallo tulee itsestään sinulle.', vari: '#ff4fa0'},
  kuuma: {nimi: 'Kuuma käsi', kesto: 6, teksti: 'Jokainen heitto uppoaa.', vari: '#ff6a1f'},
  hyppy: {nimi: 'Superhyppy', kesto: 6, teksti: 'Donkkaa vaikka vapaaheittoviivalta.', vari: '#a5f04c'},
  raivo: {nimi: 'Raivo', kesto: 5, teksti: 'Iskut tekevät melkein tuplavahingon.', vari: '#ff3b30'},
  kilpi: {nimi: 'Kilpi', kesto: 3, teksti: 'Mikään ei satu 3 sekuntiin.', vari: '#7fe0ff'},
  parannus: {nimi: 'Parannus', kesto: 1, teksti: 'Saat 30 voimapistettä takaisin.', vari: '#5ee06a'},
  tykki: {nimi: 'Tykkilyönti', kesto: 8, teksti: 'Lyönnit lähtevät tykin suusta.', vari: '#ff6a1f'},
  jatti: {nimi: 'Jättimaila', kesto: 9, teksti: 'Osut palloon paljon helpommin.', vari: '#ffd400'},
  tulipallo: {nimi: 'Tulipallo', kesto: 9, teksti: 'Syöttö on salamannopea.', vari: '#ff6a1f'},
  haamu: {nimi: 'Haamupallo', kesto: 9, teksti: 'Syöttö katoaa näkyvistä kesken matkan.', vari: '#c9b8ff'}
};
// [voima, hinta]. Ensimmäinen on kaikilla ilmaiseksi.
export const LAJIVOIMAT = {
  futis: [['turbo', 0], ['magneetti', 150], ['tuli', 250], ['jaa', 350], ['muuri', 400]],
  koris: [['turbo', 0], ['magneetti', 150], ['hyppy', 250], ['jaa', 350], ['kuuma', 400]],
  latka: [['turbo', 0], ['magneetti', 150], ['tuli', 250], ['jaa', 350], ['muuri', 400]],
  ottelu: [['turbo', 0], ['parannus', 150], ['raivo', 250], ['jaa', 350], ['kilpi', 400]],
  tennis: [['turbo', 0], ['jatti', 150], ['tykki', 250], ['jaa', 350]],
  baseball: [['turbo', 0], ['jatti', 200], ['tulipallo', 250], ['haamu', 350]]
};
export const IHOT = ['#f6cfa8', '#e5ad7d', '#c4844f', '#8f5a34', '#5f3a24'];
const p = (id, nimi, hinta, n, l, t, iho, malli, vari, parta) => ({id, nimi, hinta, n, l, t, iho, tukka: [malli, vari], parta});
const M = '#1d1714', R = '#5a3a20', V = '#d9b25c', P = '#a4501f', H = '#8d8d92';
// tukkamallit: kalju, lyhyt, kihara, pitka, siili, nuttura, panta
export const URHEILIJAT = {
  futis: {
    mv: [
      p('fg0', 'Hanska-Heikki', 0, 4, 4, 4, 0, 'lyhyt', R), p('fg1', 'Lukáš Hrádecký', 150, 5, 5, 7, 0, 'lyhyt', R, R), p('fg2', 'Alisson Becker', 260, 5, 5, 8, 1, 'lyhyt', R, R),
      p('fg3', 'David Raya', 300, 6, 6, 8, 1, 'lyhyt', M), p('fg4', 'Thibaut Courtois', 380, 5, 5, 9, 0, 'lyhyt', R, R), p('fg5', 'Gianluigi Donnarumma', 450, 6, 5, 10, 1, 'lyhyt', M, M)
    ],
    kentta: [
      p('f0', 'Potku-Pete', 0, 4, 4, 4, 0, 'lyhyt', V), p('f01', 'Nappula-Niko', 0, 5, 3, 4, 2, 'kihara', M), p('f02', 'Kierre-Kalle', 0, 4, 5, 3, 1, 'siili', R),
      p('f1', 'Joel Pohjanpalo', 150, 5, 7, 5, 0, 'lyhyt', V, V), p('f2', 'Mohamed Salah', 420, 9, 9, 8, 2, 'kihara', M, M), p('f3', 'Vinícius Júnior', 460, 10, 8, 9, 3, 'siili', M),
      p('f4', 'Kylian Mbappé', 550, 10, 10, 9, 3, 'siili', M), p('f5', 'Erling Haaland', 480, 8, 10, 6, 0, 'nuttura', V), p('f6', 'Lamine Yamal', 520, 9, 8, 10, 2, 'kihara', V),
      p('f7', 'Harry Kane', 420, 6, 10, 8, 0, 'lyhyt', R, R), p('f8', 'Jude Bellingham', 380, 8, 8, 8, 2, 'siili', M), p('f9', 'Lionel Messi', 600, 7, 9, 10, 1, 'lyhyt', R, R),
      p('f10', 'Cristiano Ronaldo', 500, 7, 10, 8, 1, 'lyhyt', M), p('f11', 'Ousmane Dembélé', 440, 10, 8, 9, 3, 'siili', M, M), p('f12', 'Rodri', 320, 5, 7, 9, 0, 'lyhyt', M, M)
    ]
  },
  koris: {
    kentta: [
      p('k0', 'Pomppu-Pasi', 0, 4, 4, 4, 0, 'lyhyt', R), p('k01', 'Kori-Kaisa', 0, 5, 4, 3, 1, 'nuttura', M), p('k02', 'Levypallo-Leo', 0, 4, 3, 5, 3, 'siili', M),
      p('k1', 'Lauri Markkanen', 220, 7, 8, 7, 0, 'lyhyt', V, V), p('k2', 'LeBron James', 550, 8, 8, 10, 3, 'panta', M, M), p('k3', 'Stephen Curry', 550, 8, 10, 9, 2, 'siili', M, R),
      p('k4', 'Nikola Jokić', 560, 5, 9, 10, 0, 'lyhyt', R, R), p('k5', 'Shai Gilgeous-Alexander', 540, 9, 9, 9, 3, 'kihara', M), p('k6', 'Victor Wembanyama', 540, 8, 8, 10, 3, 'kihara', M),
      p('k7', 'Giannis Antetokounmpo', 520, 9, 7, 10, 3, 'siili', M, M), p('k8', 'Luka Dončić', 500, 6, 10, 9, 0, 'lyhyt', R, R), p('k9', 'Anthony Edwards', 420, 9, 9, 7, 3, 'siili', M),
      p('k10', 'Kevin Durant', 480, 7, 10, 8, 3, 'siili', M, M), p('k11', 'Jalen Brunson', 380, 8, 9, 7, 2, 'siili', M, M), p('k12', 'Cade Cunningham', 360, 7, 8, 8, 2, 'kihara', M, M)
    ]
  },
  latka: {
    mv: [
      p('lg0', 'Torjunta-Tarmo', 0, 4, 4, 4, 0, 'lyhyt', R), p('lg1', 'Juuse Saros', 260, 6, 5, 8, 0, 'lyhyt', V), p('lg2', 'Jeremy Swayman', 280, 5, 5, 8, 0, 'lyhyt', R),
      p('lg3', 'Ilja Sorokin', 340, 6, 5, 9, 0, 'lyhyt', R), p('lg4', 'Connor Hellebuyck', 400, 5, 5, 9, 0, 'lyhyt', R, R), p('lg5', 'Andrei Vasilevski', 450, 6, 5, 10, 0, 'lyhyt', R)
    ],
    kentta: [
      p('l0', 'Kiekko-Keke', 0, 4, 4, 4, 0, 'lyhyt', R), p('l01', 'Luistin-Lasse', 0, 5, 3, 4, 0, 'siili', V), p('l02', 'Rysty-Reetta', 0, 4, 5, 3, 1, 'pitka', R), p('l03', 'Jää-Jaska', 0, 4, 4, 4, 0, 'lyhyt', P), p('l04', 'Maila-Mira', 0, 5, 4, 3, 0, 'pitka', V),
      p('l1', 'Aleksander Barkov', 380, 7, 8, 10, 0, 'lyhyt', R, R), p('l2', 'Mikko Rantanen', 360, 7, 9, 8, 0, 'lyhyt', V, V), p('l3', 'Sebastian Aho', 300, 8, 8, 8, 0, 'lyhyt', V), p('l4', 'Miro Heiskanen', 320, 9, 6, 9, 0, 'lyhyt', V), p('l5', 'Patrik Laine', 180, 5, 9, 5, 0, 'pitka', V, V),
      p('l6', 'Connor McDavid', 600, 10, 9, 10, 0, 'lyhyt', R), p('l7', 'Nathan MacKinnon', 560, 10, 9, 9, 0, 'lyhyt', V, V), p('l8', 'Nikita Kutšerov', 500, 8, 9, 10, 0, 'lyhyt', R), p('l9', 'Macklin Celebrini', 480, 9, 9, 9, 0, 'lyhyt', R), p('l10', 'Cale Makar', 500, 10, 8, 9, 0, 'lyhyt', V),
      p('l11', 'Leon Draisaitl', 480, 7, 10, 9, 0, 'lyhyt', R, R), p('l12', 'David Pastrňák', 440, 8, 10, 8, 0, 'pitka', R, R), p('l13', 'Kirill Kaprizov', 430, 9, 9, 8, 0, 'lyhyt', R), p('l14', 'Auston Matthews', 440, 7, 10, 8, 1, 'lyhyt', M, M), p('l15', 'Sidney Crosby', 420, 7, 8, 10, 0, 'lyhyt', M)
    ]
  },
  // Suomalaisia vapaaottelijoita
  ottelu: {
    kentta: [
      p('o0', 'Nyrkki-Nestori', 0, 5, 4, 4, 0, 'lyhyt', R), p('o01', 'Potku-Pirkko', 0, 4, 5, 4, 1, 'nuttura', M),
      p('o1', 'Theo Kolehmainen', 420, 8, 10, 8, 0, 'siili', V), p('o2', 'Abdul ”Abba” Hussein', 450, 10, 8, 9, 2, 'lyhyt', M, M), p('o3', 'Makwan Amirkhani', 360, 8, 7, 9, 1, 'lyhyt', M, M),
      p('o4', 'Olli Santalahti', 300, 7, 7, 9, 0, 'lyhyt', R, R), p('o5', 'Teemu Packalén', 260, 7, 7, 8, 0, 'siili', R, R), p('o6', 'Anton Kuivanen', 240, 7, 7, 7, 0, 'siili', R),
      p('o7', 'Tom Niinimäki', 240, 6, 7, 8, 0, 'siili', R, R), p('o8', 'Suvi Salmimies', 240, 8, 7, 7, 0, 'nuttura', V), p('o9', 'Minna Grusander', 220, 8, 6, 7, 0, 'nuttura', R)
    ]
  },
  // Näiden lajien urheilijat ovat keksittyjä
  tennis: {kentta: [
    p('t0', 'Verkko-Veikko', 0, 5, 4, 4, 0, 'panta', R), p('t01', 'Ässä-Aino', 0, 5, 4, 4, 1, 'nuttura', R), p('t1', 'Rysty-Risto', 150, 7, 6, 6, 0, 'pitka', V), p('t2', 'Tuisku-Tuuli', 280, 9, 7, 7, 3, 'nuttura', M), p('t3', 'Jyrä-Jyri', 320, 6, 10, 7, 2, 'kalju', M, M), p('t4', 'Mestari-Meri', 450, 9, 9, 9, 0, 'pitka', P)
  ]},
  baseball: {kentta: [
    p('b0', 'Räpylä-Raimo', 0, 4, 4, 5, 0, 'lyhyt', R), p('b01', 'Kunnari-Kerttu', 0, 5, 4, 4, 2, 'pitka', M), p('b1', 'Pesä-Pekka', 150, 6, 6, 7, 0, 'lyhyt', P, P), p('b2', 'Salama-Salla', 280, 10, 5, 8, 1, 'nuttura', V), p('b3', 'Jytky-Jore', 320, 5, 10, 7, 3, 'kalju', M, M), p('b4', 'Kapteeni Kaisla', 450, 8, 9, 9, 0, 'pitka', R)
  ]}
};
export const KAIKKI = new Map(); // tunnus -> urheilija
for (const [laji, r] of Object.entries(URHEILIJAT)) for (const [rooli, l] of Object.entries(r)) for (const u of l) KAIKKI.set(u.id, Object.assign(u, {laji, rooli}));
export const vakio = laji => { const r = URHEILIJAT[laji], n = LAJIT[laji].koko; return r.mv ? [r.mv[0].id, ...r.kentta.slice(0, n - 1).map(u => u.id)] : r.kentta.slice(0, n).map(u => u.id); };
// Netistä tullut kokoonpano kelpaa vain, jos jokainen pelaaja on oikeassa paikassa eikä kukaan ole kahdesti.
export function kelpo(laji, l) { const v = vakio(laji); return Array.isArray(l) && l.length === v.length && new Set(l).size === l.length && l.every((id, i) => { const u = KAIKKI.get(id), o = KAIKKI.get(v[i]); return u && u.laji === laji && u.rooli === o.rooli; }) ? l : v; }
export const kelpoVoima = (laji, v) => LAJIVOIMAT[laji].some(q => q[0] === v) ? v : LAJIVOIMAT[laji][0][0];
export const PALKKIO = {voitto: 120, tasa: 80, tappio: 50, maali: 10, botti: [1, .4, .6, .9]};
export const VARIT = ['#ffd400', '#ff6a1f', '#e8344e', '#ff6fb5', '#9b5de5', '#2f7de1', '#19b5a5', '#4fb83d'];
export const TUKAT = [['lyhyt', V], ['lyhyt', R], ['kihara', M], ['pitka', R], ['pitka', V], ['nuttura', M], ['siili', M], ['kihara', P], ['panta', R], ['kalju', H]];
