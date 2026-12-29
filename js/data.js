// Lajit, voimat, kaupan pelaajat ja hinnat. Uusi pelaaja = yksi rivi oikeaan taulukkoon.
// Taidot ovat 1–10: n = nopeus, l = laukaus (heitto, lyönti, voima), t = taito (maalivahdilla torjunta).
// Ulkonäkö: iho 0–4, tukka = [malli, väri], parta = väri. Hahmot ovat pikselipalikoita, eivät oikeita kuvia.
export const LAJIT = {
  futis: {nimi: 'Futis', koko: 4, mv: true, vari: '#3a9d43', aika: 120, ohje: 'Häkkifutista: maalivahti ja 3 kenttäpelaajaa. Eniten maaleja kahdessa minuutissa voittaa.', napit: ['SYÖTÄ', 'LAUKO', 'VAIHDA'], ilman: ['RIISTÄ', 'TAKLAA', 'VAIHDA']},
  koris: {nimi: 'Koripallo', koko: 3, vari: '#d9782d', aika: 120, ohje: 'Kolme vastaan kolme. Pidä HEITÄ pohjassa ja päästä irti, kun mittari on vihreällä. Lähellä koria tulee donkki.', napit: ['SYÖTÄ', 'HEITÄ', 'VAIHDA'], ilman: ['RIISTÄ', 'TORJU', 'VAIHDA']},
  latka: {nimi: 'Jääkiekko', koko: 6, mv: true, vari: '#5fb4e8', aika: 120, ohje: 'Maalivahti ja 5 kenttäpelaajaa. Jää liukuu, joten käännä ajoissa.', napit: ['SYÖTÄ', 'LAUKO', 'VAIHDA'], ilman: ['RIISTÄ', 'TAKLAA', 'VAIHDA']},
  ottelu: {nimi: 'Vapaaottelu', koko: 1, vari: '#c2323a', aika: 45, ohje: 'Kaksi erävoittoa ratkaisee. SUOJAA pysäyttää iskut, mutta suoja pohjassa painettu LYÖ on heitto, joka menee suojan läpi.', napit: ['LYÖ', 'POTKI', 'SUOJAA']},
  tennis: {nimi: 'Tennis', koko: 1, vari: '#c9682f', aika: 0, ohje: 'Lyö, kun pallo on lähellä, ja tähtää ohjaimella. Kaksi peliä voittaa ottelun.', napit: ['LYÖ', 'NOSTO', 'LYHYT']},
  baseball: {nimi: 'Baseball', koko: 1, vari: '#2f8f5b', aika: 0, ohje: 'Kaksi vuoroparia. Lyö, kun pallo on kohdalla, ja pidä JUOKSE pohjassa, jos haluat jatkaa seuraavalle pesälle.', napit: ['SUORA', 'KIERRE', 'HIDAS'], ilman: ['LYÖ', 'TÄYSI', 'NÄPPY'], juoksu: ['JUOKSE', 'JUOKSE', 'JUOKSE'], kentta: ['HEITÄ', 'HEITÄ', 'VAIHDA']},
  kasis: {nimi: 'Käsipallo', koko: 7, mv: true, vari: '#2f7fb8', aika: 120, ohje: 'Maalivahti ja 6 kenttäpelaajaa. Maalin eteen ei saa astua, joten hyppää ja heitä kaaren takaa.', napit: ['SYÖTÄ', 'HEITÄ', 'VAIHDA'], ilman: ['RIISTÄ', 'TORJU', 'VAIHDA']},
  lentis: {nimi: 'Lentopallo', koko: 4, vari: '#e0a21c', aika: 0, ohje: 'Neljä vastaan neljä. Vastaanotto, passi ja isku: paina LYÖ, kun pallo on kohdalla. Ensimmäisenä 11 pistettä voittaa.', napit: ['LYÖ', 'PUDOTA', 'VAIHDA'], ilman: ['LYÖ', 'TORJU', 'VAIHDA'], aloitus: ['ALOITA', 'KOVA', 'KOVA']},
  pilkut: {nimi: 'Pilkkukisa', koko: 4, mv: true, roster: 'futis', vari: '#43803a', aika: 0, ohje: 'Viisi pilkkua kumpikin, sitten jatketaan, kunnes toinen voittaa. Vuorotellen laukojana ja maalivahtina. Pelaajat tulevat futisjoukkueestasi.', napit: ['LAUKO', 'LAUKO', 'LAUKO'], ilman: ['SYÖKSY', 'SYÖKSY', 'SYÖKSY']}
};
export const roster = laji => LAJIT[laji].roster || laji; // pilkkukisa käyttää futisjoukkuetta
// Tilastot pelaajittain: [lyhenne, selite]. Sarakkeiden järjestys on sama kuin lajin laskennassa (tilasto-funktio).
const MAALIPELI = [['M', 'maalit'], ['S', 'syötöt'], ['L', 'laukaukset'], ['R', 'riistot'], ['T', 'torjunnat']];
export const TILASTOT = {
  futis: MAALIPELI, latka: MAALIPELI, kasis: MAALIPELI,
  koris: [['P', 'pisteet'], ['S', 'syötöt'], ['LP', 'levypallot'], ['R', 'riistot'], ['T', 'torjutut heitot'], ['3P', 'kolmoset']],
  ottelu: [['E', 'erävoitot'], ['TY', 'tyrmäykset'], ['O', 'osumat'], ['H', 'heitot']],
  tennis: [['G', 'pelivoitot'], ['P', 'pisteet'], ['Ä', 'ässät'], ['V', 'voittolyönnit']],
  baseball: [['L', 'lyönnit pesälle'], ['KU', 'kunnarit'], ['J', 'juoksut'], ['LJ', 'lyödyt juoksut'], ['K', 'syöttäjän kolmannet lyönnit']],
  lentis: [['P', 'pisteet'], ['I', 'iskupisteet'], ['T', 'torjuntapisteet'], ['Ä', 'ässät'], ['S', 'passit pisteeseen']],
  pilkut: [['M', 'maalit'], ['L', 'laukaukset'], ['T', 'torjunnat']]
};
export const JOUKKUELAJIT = ['futis', 'koris', 'latka', 'kasis', 'lentis'], OMAMAALI = ['futis', 'latka', 'kasis'];
export const VOIMAT = {
  turbo: {nimi: 'Turbojalat', kesto: 5, teksti: 'Juokset puolet kovempaa 5 sekuntia.', vari: '#ffd400'},
  tuli: {nimi: 'Tulilaukaus', kesto: 7, teksti: 'Laukaukset lähtevät tulisina ja maalivahti myöhästyy.', vari: '#ff6a1f'},
  jaa: {nimi: 'Jäädytys', kesto: 2.5, teksti: 'Vastustajat jähmettyvät hetkeksi.', vari: '#7fe0ff'},
  muuri: {nimi: 'Muuri', kesto: 7, teksti: 'Oma maalivahti tai torjunta pitää melkein kaiken.', vari: '#b0b7c6'},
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
  baseball: [['turbo', 0], ['jatti', 200], ['tulipallo', 250], ['haamu', 350]],
  kasis: [['turbo', 0], ['magneetti', 150], ['tuli', 250], ['jaa', 350], ['muuri', 400]],
  lentis: [['turbo', 0], ['jatti', 150], ['tykki', 250], ['muuri', 350]],
  pilkut: [['tuli', 0], ['muuri', 200]]
};
export const IHOT = ['#f6cfa8', '#e5ad7d', '#c4844f', '#8f5a34', '#5f3a24'];
const p = (id, nimi, hinta, n, l, t, iho, malli, vari, parta) => ({id, nimi, hinta, n, l, t, iho, tukka: [malli, vari], parta});
const M = '#1d1714', R = '#5a3a20', V = '#d9b25c', P = '#a4501f', H = '#8d8d92';
// tukkamallit: kalju, lyhyt, kihara, pitka, siili, nuttura, panta
export const URHEILIJAT = {
  futis: {
    mv: [
      p('fg0', 'Hanska-Heikki', 0, 6, 4, 6, 0, 'lyhyt', R), p('fg01', 'Tolppa-Tiina', 0, 7, 4, 5, 1, 'pitka', M), p('fg1', 'Lukáš Hrádecký', 150, 5, 5, 7, 0, 'lyhyt', R, R), p('fg2', 'Alisson Becker', 260, 5, 5, 8, 1, 'lyhyt', R, R),
      p('fg3', 'David Raya', 300, 6, 6, 8, 1, 'lyhyt', M), p('fg4', 'Thibaut Courtois', 380, 5, 5, 9, 0, 'lyhyt', R, R), p('fg5', 'Gianluigi Donnarumma', 450, 6, 5, 10, 1, 'lyhyt', M, M), p('fg6', 'Jan Oblak', 340, 5, 5, 9, 0, 'lyhyt', R),
      p('fg7', 'Manuel Neuer', 320, 5, 7, 8, 0, 'lyhyt', V), p('fg8', 'Mike Maignan', 330, 7, 5, 8, 3, 'siili', M, M), p('fg9', 'Emiliano Martínez', 360, 6, 5, 9, 1, 'lyhyt', M, R), p('fg10', 'Cata Coll', 300, 7, 5, 8, 0, 'nuttura', R)
    ],
    kentta: [
      p('f0', 'Potku-Pete', 0, 4, 4, 4, 0, 'lyhyt', V), p('f01', 'Nappula-Niko', 0, 5, 3, 4, 2, 'kihara', M), p('f02', 'Kierre-Kalle', 0, 4, 5, 3, 1, 'siili', R),
      p('f1', 'Joel Pohjanpalo', 150, 5, 7, 5, 0, 'lyhyt', V, V), p('f2', 'Mohamed Salah', 420, 9, 9, 8, 2, 'kihara', M, M), p('f3', 'Vinícius Júnior', 460, 10, 8, 9, 3, 'siili', M),
      p('f4', 'Kylian Mbappé', 550, 10, 10, 9, 3, 'siili', M), p('f5', 'Erling Haaland', 480, 8, 10, 6, 0, 'nuttura', V), p('f6', 'Lamine Yamal', 520, 9, 8, 10, 2, 'kihara', V),
      p('f7', 'Harry Kane', 420, 6, 10, 8, 0, 'lyhyt', R, R), p('f8', 'Jude Bellingham', 380, 8, 8, 8, 2, 'siili', M), p('f9', 'Lionel Messi', 600, 7, 9, 10, 1, 'lyhyt', R, R),
      p('f10', 'Cristiano Ronaldo', 500, 7, 10, 8, 1, 'lyhyt', M), p('f11', 'Ousmane Dembélé', 440, 10, 8, 9, 3, 'siili', M, M), p('f12', 'Rodri', 320, 5, 7, 9, 0, 'lyhyt', M, M),
      p('f13', 'Khvicha Kvaratskhelia', 430, 9, 8, 9, 0, 'lyhyt', M, R), p('f14', 'Michael Olise', 420, 8, 9, 9, 2, 'kihara', M), p('f15', 'Achraf Hakimi', 360, 10, 6, 8, 2, 'lyhyt', M, M), p('f16', 'Vitinha', 340, 7, 7, 9, 1, 'lyhyt', M),
      p('f17', 'Declan Rice', 330, 7, 8, 8, 0, 'lyhyt', R, R), p('f18', 'Lautaro Martínez', 380, 7, 9, 7, 1, 'lyhyt', M, M), p('f19', 'Luis Díaz', 360, 9, 8, 7, 3, 'lyhyt', M), p('f20', 'Bruno Fernandes', 350, 6, 9, 9, 0, 'lyhyt', M, M),
      p('f21', 'Virgil van Dijk', 280, 6, 7, 8, 2, 'nuttura', M, M), p('f22', 'William Saliba', 270, 8, 4, 8, 3, 'siili', M, M), p('f23', 'Pau Cubarsí', 250, 7, 4, 9, 0, 'lyhyt', R), p('f24', 'Robert Lewandowski', 360, 5, 10, 8, 0, 'lyhyt', R, R),
      p('f25', 'Bukayo Saka', 370, 9, 8, 8, 3, 'siili', M), p('f26', 'Pedri', 340, 7, 6, 10, 0, 'lyhyt', M), p('f27', 'Glen Kamara', 120, 6, 5, 7, 3, 'siili', M), p('f28', 'Oliver Antman', 140, 8, 6, 6, 0, 'lyhyt', V),
      p('f29', 'Alexia Putellas', 400, 7, 8, 10, 0, 'nuttura', V), p('f30', 'Aitana Bonmatí', 400, 8, 7, 10, 0, 'nuttura', R), p('f31', 'Khadija Shaw', 380, 8, 10, 7, 4, 'nuttura', M), p('f32', 'Caroline Graham Hansen', 380, 9, 8, 9, 0, 'pitka', V)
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
      p('lg0', 'Torjunta-Tarmo', 0, 6, 4, 6, 0, 'lyhyt', R), p('lg01', 'Räpylä-Riikka', 0, 7, 4, 5, 0, 'pitka', V), p('lg1', 'Juuse Saros', 260, 6, 5, 8, 0, 'lyhyt', V), p('lg2', 'Jeremy Swayman', 280, 5, 5, 8, 0, 'lyhyt', R),
      p('lg3', 'Ilja Sorokin', 340, 6, 5, 9, 0, 'lyhyt', R), p('lg4', 'Connor Hellebuyck', 400, 5, 5, 9, 0, 'lyhyt', R, R), p('lg5', 'Andrei Vasilevski', 450, 6, 5, 10, 0, 'lyhyt', R), p('lg6', 'Igor Šestjorkin', 420, 6, 5, 9, 0, 'lyhyt', R, R),
      p('lg7', 'Sergei Bobrovski', 320, 6, 5, 8, 0, 'lyhyt', M, M), p('lg8', 'Jake Oettinger', 300, 6, 5, 8, 0, 'lyhyt', R, R), p('lg9', 'Ukko-Pekka Luukkonen', 240, 5, 5, 8, 0, 'lyhyt', V), p('lg10', 'Kevin Lankinen', 180, 6, 5, 7, 0, 'lyhyt', R)
    ],
    kentta: [
      p('l0', 'Kiekko-Keke', 0, 4, 4, 4, 0, 'lyhyt', R), p('l01', 'Luistin-Lasse', 0, 5, 3, 4, 0, 'siili', V), p('l02', 'Rysty-Reetta', 0, 4, 5, 3, 1, 'pitka', R), p('l03', 'Jää-Jaska', 0, 4, 4, 4, 0, 'lyhyt', P), p('l04', 'Maila-Mira', 0, 5, 4, 3, 0, 'pitka', V),
      p('l1', 'Aleksander Barkov', 380, 7, 8, 10, 0, 'lyhyt', R, R), p('l2', 'Mikko Rantanen', 360, 7, 9, 8, 0, 'lyhyt', V, V), p('l3', 'Sebastian Aho', 300, 8, 8, 8, 0, 'lyhyt', V), p('l4', 'Miro Heiskanen', 320, 9, 6, 9, 0, 'lyhyt', V), p('l5', 'Patrik Laine', 180, 5, 9, 5, 0, 'pitka', V, V),
      p('l6', 'Connor McDavid', 600, 10, 9, 10, 0, 'lyhyt', R), p('l7', 'Nathan MacKinnon', 560, 10, 9, 9, 0, 'lyhyt', V, V), p('l8', 'Nikita Kutšerov', 500, 8, 9, 10, 0, 'lyhyt', R), p('l9', 'Macklin Celebrini', 480, 9, 9, 9, 0, 'lyhyt', R), p('l10', 'Cale Makar', 500, 10, 8, 9, 0, 'lyhyt', V),
      p('l11', 'Leon Draisaitl', 480, 7, 10, 9, 0, 'lyhyt', R, R), p('l12', 'David Pastrňák', 440, 8, 10, 8, 0, 'pitka', R, R), p('l13', 'Kirill Kaprizov', 430, 9, 9, 8, 0, 'lyhyt', R), p('l14', 'Auston Matthews', 440, 7, 10, 8, 1, 'lyhyt', M, M), p('l15', 'Sidney Crosby', 420, 7, 8, 10, 0, 'lyhyt', M),
      p('l16', 'Quinn Hughes', 460, 10, 7, 10, 0, 'lyhyt', M), p('l17', 'Jack Hughes', 430, 10, 8, 9, 0, 'lyhyt', M), p('l18', 'Zach Werenski', 400, 8, 9, 8, 0, 'lyhyt', R, R), p('l19', 'Jack Eichel', 430, 9, 8, 9, 0, 'kihara', R, R),
      p('l20', 'Rasmus Dahlin', 390, 8, 8, 9, 0, 'lyhyt', V), p('l21', 'Mitch Marner', 390, 8, 7, 10, 0, 'lyhyt', R), p('l22', 'Matthew Tkachuk', 380, 7, 8, 9, 0, 'kihara', R, R), p('l23', 'William Nylander', 390, 9, 9, 8, 0, 'pitka', V, V),
      p('l24', 'Connor Bedard', 360, 8, 9, 8, 0, 'lyhyt', R), p('l25', 'Matthew Schaefer', 340, 10, 7, 8, 0, 'lyhyt', R), p('l26', 'Lane Hutson', 330, 9, 6, 9, 0, 'lyhyt', R), p('l27', 'Tim Stützle', 340, 9, 8, 8, 0, 'lyhyt', V),
      p('l28', 'Cole Caufield', 340, 8, 10, 6, 0, 'lyhyt', R), p('l29', 'Kyle Connor', 340, 9, 9, 6, 0, 'lyhyt', M), p('l30', 'Tage Thompson', 330, 7, 10, 7, 0, 'lyhyt', V), p('l31', 'Aleksandr Ovetškin', 400, 5, 10, 8, 0, 'lyhyt', H, H),
      p('l32', 'Roope Hintz', 280, 9, 8, 7, 0, 'lyhyt', V), p('l33', 'Anton Lundell', 220, 7, 7, 8, 0, 'lyhyt', V), p('l34', 'Artturi Lehkonen', 210, 8, 7, 7, 0, 'lyhyt', V), p('l35', 'Teuvo Teräväinen', 170, 7, 6, 8, 0, 'lyhyt', V),
      p('l36', 'Esa Lindell', 170, 6, 6, 8, 0, 'lyhyt', V), p('l37', 'Eetu Luostarinen', 160, 7, 6, 7, 0, 'lyhyt', V), p('l38', 'Kaapo Kakko', 150, 7, 7, 6, 0, 'lyhyt', R), p('l39', 'Eeli Tolvanen', 150, 6, 8, 6, 0, 'lyhyt', R)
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
  tennis: {kentta: [
    p('t0', 'Verkko-Veikko', 0, 5, 4, 4, 0, 'panta', R), p('t01', 'Ässä-Aino', 0, 5, 4, 4, 1, 'nuttura', R),
    p('t10', 'Jannik Sinner', 560, 9, 10, 9, 0, 'kihara', P), p('t11', 'Carlos Alcaraz', 580, 10, 9, 10, 1, 'siili', M), p('t12', 'Alexander Zverev', 520, 8, 10, 8, 0, 'pitka', V, V), p('t13', 'Novak Đoković', 520, 8, 8, 10, 0, 'lyhyt', M),
    p('t14', 'Ben Shelton', 420, 8, 10, 7, 2, 'kihara', M), p('t15', 'Daniil Medvedev', 380, 8, 7, 9, 0, 'lyhyt', R), p('t16', 'Taylor Fritz', 360, 7, 9, 7, 0, 'panta', R), p('t17', 'Frances Tiafoe', 340, 9, 8, 7, 3, 'panta', M, M), p('t18', 'Flavio Cobolli', 340, 9, 8, 7, 1, 'lyhyt', M), p('t19', 'Arthur Fils', 350, 8, 9, 7, 3, 'kihara', M),
    p('t20', 'Elena Rybakina', 540, 8, 10, 9, 0, 'nuttura', V), p('t21', 'Aryna Sabalenka', 550, 8, 10, 9, 0, 'nuttura', V), p('t22', 'Mirra Andreeva', 500, 9, 8, 10, 0, 'nuttura', V), p('t23', 'Coco Gauff', 500, 10, 8, 8, 3, 'nuttura', M), p('t24', 'Iga Świątek', 520, 9, 9, 9, 0, 'pitka', R),
    p('t25', 'Jessica Pegula', 360, 7, 8, 8, 0, 'nuttura', R), p('t26', 'Elina Svitolina', 340, 8, 7, 8, 0, 'nuttura', V), p('t27', 'Otto Virtanen', 150, 6, 8, 5, 0, 'lyhyt', V), p('t28', 'Emil Ruusuvuori', 160, 7, 6, 7, 0, 'lyhyt', V)
  ]},
  baseball: {kentta: [
    p('b0', 'Räpylä-Raimo', 0, 4, 4, 5, 0, 'lyhyt', R), p('b01', 'Kunnari-Kerttu', 0, 5, 4, 4, 2, 'pitka', M),
    p('b10', 'Shohei Ohtani', 600, 8, 10, 10, 1, 'lyhyt', M), p('b11', 'Aaron Judge', 580, 6, 10, 9, 2, 'siili', M), p('b12', 'Bobby Witt Jr.', 500, 10, 8, 9, 0, 'lyhyt', V), p('b13', 'Juan Soto', 500, 6, 9, 10, 2, 'siili', M, M),
    p('b14', 'Yordan Alvarez', 460, 4, 10, 9, 3, 'siili', M, M), p('b15', 'Junior Caminero', 420, 6, 10, 7, 3, 'kihara', M), p('b16', 'Pete Crow-Armstrong', 420, 10, 8, 7, 0, 'pitka', V), p('b17', 'Brice Turang', 360, 9, 7, 8, 0, 'lyhyt', R),
    p('b18', 'Ronald Acuña Jr.', 480, 10, 9, 8, 3, 'kihara', M, M), p('b19', 'Vladimir Guerrero Jr.', 440, 4, 10, 8, 3, 'pitka', M, M), p('b20', 'Mookie Betts', 420, 8, 8, 9, 3, 'kihara', M, M), p('b21', 'José Ramírez', 420, 9, 8, 8, 2, 'pitka', M, M),
    p('b22', 'Paul Skenes', 460, 5, 10, 9, 0, 'lyhyt', R, R), p('b23', 'Tarik Skubal', 440, 5, 10, 9, 0, 'lyhyt', R, R), p('b24', 'Yoshinobu Yamamoto', 420, 6, 9, 9, 1, 'lyhyt', M), p('b25', 'Chris Sale', 380, 5, 9, 9, 0, 'pitka', R, R)
  ]},
  kasis: {
    mv: [
      p('hg0', 'Käsi-Kaapo', 0, 6, 4, 6, 0, 'lyhyt', R), p('hg01', 'Venytys-Venla', 0, 7, 4, 5, 0, 'nuttura', V), p('hg1', 'Emil Nielsen', 440, 7, 5, 10, 0, 'lyhyt', R, R), p('hg2', 'Andreas Wolff', 400, 6, 5, 9, 0, 'lyhyt', R, R), p('hg3', 'Niklas Landin', 380, 6, 5, 9, 0, 'lyhyt', V),
      p('hg4', 'Johanna Bundsen', 340, 7, 5, 8, 0, 'nuttura', V), p('hg5', 'Anna Kristensen', 340, 7, 5, 8, 0, 'nuttura', V), p('hg6', 'Joonas Klama', 160, 6, 5, 7, 0, 'lyhyt', R)
    ],
    kentta: [
      p('h0', 'Pihka-Pertti', 0, 4, 4, 4, 0, 'lyhyt', R), p('h01', 'Laita-Laura', 0, 6, 3, 4, 0, 'nuttura', V), p('h02', 'Kaari-Kari', 0, 4, 5, 3, 1, 'siili', R), p('h03', 'Heitto-Henna', 0, 4, 5, 4, 2, 'nuttura', M), p('h04', 'Viiva-Ville', 0, 3, 4, 5, 0, 'kalju', H, R), p('h05', 'Kontra-Kaisu', 0, 6, 4, 3, 0, 'pitka', P),
      p('h1', 'Mathias Gidsel', 580, 10, 9, 10, 0, 'lyhyt', V), p('h2', 'Simon Pytlick', 500, 9, 10, 8, 0, 'lyhyt', V), p('h3', 'Juri Knorr', 460, 9, 8, 10, 0, 'nuttura', V), p('h4', 'Dika Mem', 480, 8, 10, 9, 3, 'siili', M, M), p('h5', 'Francisco Costa', 460, 9, 9, 9, 0, 'lyhyt', M), p('h6', 'Elohim Prandi', 420, 7, 10, 7, 3, 'kihara', M, M),
      p('h7', 'Gísli Kristjánsson', 430, 10, 7, 9, 0, 'lyhyt', V), p('h8', 'Felix Claar', 380, 8, 8, 9, 0, 'lyhyt', V), p('h9', 'Magnus Saugstrup', 360, 7, 8, 8, 0, 'lyhyt', V, V), p('h10', 'Johannes Golla', 340, 6, 8, 8, 0, 'lyhyt', V, V), p('h11', 'Ludovic Fabregas', 340, 7, 8, 8, 3, 'siili', M, M), p('h12', 'Aleix Gómez', 360, 9, 9, 7, 0, 'lyhyt', M),
      p('h13', 'Henny Reistad', 540, 9, 9, 10, 0, 'nuttura', V), p('h14', 'Anna Vjahireva', 480, 8, 10, 9, 0, 'nuttura', R), p('h15', 'Kristina Jørgensen', 360, 7, 8, 9, 0, 'pitka', R), p('h16', 'Emily Vogel', 350, 7, 9, 7, 0, 'nuttura', V), p('h17', 'Benjamin Helander', 180, 8, 7, 6, 0, 'lyhyt', V), p('h18', 'Max Granlund', 170, 7, 8, 6, 0, 'lyhyt', V)
    ]
  },
  lentis: {kentta: [
    p('v0', 'Passi-Pauli', 0, 5, 3, 5, 0, 'lyhyt', R), p('v01', 'Isku-Iida', 0, 4, 5, 3, 0, 'nuttura', V), p('v02', 'Verkko-Valtteri', 0, 4, 5, 4, 2, 'siili', M), p('v03', 'Hiekka-Helmi', 0, 6, 3, 4, 1, 'pitka', R),
    p('v1', 'Alessandro Michieletto', 540, 8, 9, 10, 0, 'lyhyt', R), p('v2', 'Wilfredo León', 540, 8, 10, 8, 3, 'siili', M, M), p('v3', 'Simone Giannelli', 500, 8, 7, 10, 0, 'lyhyt', M, M), p('v4', 'Aleksandar Nikolov', 500, 8, 10, 8, 0, 'lyhyt', M, M), p('v5', 'Yuji Nishida', 460, 10, 9, 8, 1, 'lyhyt', M), p('v6', 'Ran Takahashi', 440, 9, 8, 9, 1, 'lyhyt', M),
    p('v7', 'Jakub Kochanowski', 380, 6, 9, 9, 0, 'lyhyt', R, R), p('v8', 'Fabio Balaso', 340, 10, 3, 10, 0, 'lyhyt', M, M), p('v9', 'Earvin N’Gapeth', 440, 7, 9, 9, 3, 'kihara', M, M), p('v10', 'Simeon Nikolov', 420, 8, 8, 9, 0, 'lyhyt', M),
    p('v11', 'Paola Egonu', 540, 8, 10, 9, 4, 'nuttura', M), p('v12', 'Melissa Vargas', 540, 8, 10, 9, 2, 'nuttura', V), p('v13', 'Ekaterina Antropova', 440, 7, 10, 7, 0, 'nuttura', V), p('v14', 'Gabriela Guimarães', 460, 9, 8, 10, 2, 'nuttura', M), p('v15', 'Kiera Van Ryk', 360, 7, 9, 7, 0, 'nuttura', V), p('v16', 'Julia Kudiess', 340, 7, 8, 8, 1, 'nuttura', M),
    p('v17', 'Eemi Tervaportti', 170, 6, 5, 8, 0, 'lyhyt', V, V), p('v18', 'Joonas Jokela', 170, 6, 8, 6, 0, 'lyhyt', V), p('v19', 'Voitto Köykkä', 150, 8, 3, 7, 0, 'lyhyt', V)
  ]}
};
export const KAIKKI = new Map(); // tunnus -> urheilija
for (const [laji, r] of Object.entries(URHEILIJAT)) for (const [rooli, l] of Object.entries(r)) for (const u of l) KAIKKI.set(u.id, Object.assign(u, {laji, rooli}));
URHEILIJAT.pilkut = URHEILIJAT.futis;
export const POISTETUT = {t1: 150, t2: 280, t3: 320, t4: 450, b1: 150, b2: 280, b3: 320, b4: 450}; // vanhat keksityt pelaajat: ostajat saavat kolikot takaisin
export const vakio = laji => { const r = URHEILIJAT[laji], n = LAJIT[laji].koko; return r.mv ? [r.mv[0].id, ...r.kentta.slice(0, n - 1).map(u => u.id)] : r.kentta.slice(0, n).map(u => u.id); };
// Netistä tullut kokoonpano kelpaa vain, jos jokainen pelaaja on oikeassa paikassa eikä kukaan ole kahdesti.
export function kelpo(laji, l) { const v = vakio(laji); return Array.isArray(l) && l.length === v.length && new Set(l).size === l.length && l.every((id, i) => { const u = KAIKKI.get(id), o = KAIKKI.get(v[i]); return u && u.laji === roster(laji) && u.rooli === o.rooli; }) ? l : v; }
export const kelpoVoima = (laji, v) => LAJIVOIMAT[laji].some(q => q[0] === v) ? v : LAJIVOIMAT[laji][0][0];
export const PALKKIO = {voitto: 120, tasa: 80, tappio: 50, maali: 10, botti: [1, .4, .6, .9]};
export const VARIT = ['#ffd400', '#ff6a1f', '#e8344e', '#ff6fb5', '#9b5de5', '#2f7de1', '#19b5a5', '#4fb83d'];
export const TUKAT = [['lyhyt', V], ['lyhyt', R], ['kihara', M], ['pitka', R], ['pitka', V], ['nuttura', M], ['siili', M], ['kihara', P], ['panta', R], ['kalju', H]];
