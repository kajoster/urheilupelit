# Urheilupelit

Pikselinen 3D-urheilupeli kavereille netissä. Osa [Pierupoikien Pelihallia](https://kajoster.github.io/pierupeli/pelihalli/).

Pelaa: https://kajoster.github.io/urheilupelit/

- **Lajit:** futis (maalivahti ja 3 kenttäpelaajaa), koripallo (3), jääkiekko (maalivahti ja 5), vapaaottelu, tennis ja baseball.
- **Moninpeli:** 1 vastaan 1 tai 2 vastaan 2. Yksi avaa hallin, ja muut tulevat koodilla, linkillä tai QR-koodilla. Halliin mahtuu 10 pelaajaa, ja siellä voi olla monta ottelua yhtä aikaa.
- **Botit:** kolme tasoa. Bottia vastaan voi pelata yksin myös ilman hallia, ja 2 vastaan 2 -ottelun puuttuvat pelaajat voi täyttää boteilla. Joukkuelajeissa jokainen ohjaa yhtä pelaajaa ja botit pelaavat muilla. Ohjattavan pelaajan voi vaihtaa lennosta napista, napauttamalla pelaajaa tai numeronäppäimellä.
- **Kauppa:** otteluista saa kolikoita, ja niillä ostetaan pelaajia ja joka lajiin omia voimia. Oikeaa rahaa ei käytetä. Maalivahdin ja joka paikan pelaajan voi valita itse.
- **Puhelin:** vasen peukalo ohjaa, napit oikealla. **Tietokone:** nuolet tai WASD, napit Z, X ja C (tai J, K ja L), voima V tai välilyönti, pelaajan valinta 1–6 tai klikkaus.

Oikeiden urheilijoiden nimet ovat mukana fanipelin hengessä. Peli ei ole urheilijoiden, seurojen eikä liigojen tekemä tai hyväksymä, eikä siinä käytetä logoja tai valokuvia. Tenniksen ja baseballin pelaajat ovat keksittyjä.

## Muokkaaminen

Peli on pelkkiä staattisia tiedostoja, eikä sitä tarvitse kääntää. Kokeile omalla koneella: `python3 -m http.server`.

- `js/data.js`: pelaajat, taidot, voimat, hinnat ja palkkiot. Uusi pelaaja on yksi rivi.
- `js/lajit/`: lajien säännöt ilman grafiikkaa. `joukkue.js` on futis, koris ja jääkiekko. `pelit.js` kokoaa lajit yhteen.
- `js/hahmot.js`: pikselihahmot ja liikkeet. `js/kentat.js`: kentät, katsomot ja aula. `js/nakyma.js`: ottelun kamera ja tehosteet. `js/aanet.js`: äänet.
- `js/botti.js`: bottien napit, tasot ja kokoonpanot. Joukkuelajien tekoäly on tiedostossa `js/lajit/joukkue.js` (`BOTTI`, `kuljeta`, `karvaa`).
- `js/isanta.js`: jonot ja ottelut isännän laitteella. `js/verkko.js`: yhteydet. `js/main.js`: aula, valikot ja kauppa.
- `vendor/three.min.js` on [three.js](https://threejs.org/), josta on mukana vain pelin käyttämät osat.

## Moninpeli

Hallin avannut laite laskee kaikki ottelut ja lähettää niiden tilan pelaajille 20 kertaa sekunnissa. Pelaajan oma laite laskee samoja sääntöjä eteenpäin omilla napeilla, joten ohjaus ei tunnu viiveeltä. Jos yhteys katkeaa, ottelu odottaa 12 sekuntia. Kun viestit tai säännöt muuttuvat, kasvata `VERSIO`-numeroa tiedostossa `js/verkko.js`.

Testit: `node test/lajit.mjs` (säännöt) ja `node test/selain.js` (peli selaimessa, ohje tiedoston alussa).
