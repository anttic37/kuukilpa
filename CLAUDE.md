# Kuukilpa
Selainpeli: uusi versio avaruuskilpapelistä (esikuvana Buzz Aldrin's Race Into Space). Omistaja Antti. Vastaa suomeksi, lyhyesti ja suoraan. Peli on suomeksi.

## Aloitus
`./aseta.sh` linkittää polut ja asentaa three.js r147:n ja testityökalut. Peli on kansiossa `peli/` ja toimii staattisena sivuna (Netlify: julkaise `peli/`).

## Rakenne
- `peli/index.html`: moottori (`/*ENGINE*/`–`/*UI*/`) ja käyttöliittymä. Tila `S`, pelaaja `P()`, vastustaja `O()`, ohjelmat `PR`, tavoitteet `GO`, lennot `MI`, jatko Kuun jälkeen `RA`/`RX`, kaukolennot `PL`. Ks. Säännöt.
- `tv.js` + `tv/`: tv-uutiset kierroksen alussa. Osat tekee `uutiset()` (index.html). Lentojen kuva tulee suorana 3D-kohtauksista: nimet kuten `l_atl_us`, `x_su`, `ran_us` ovat otoksia (`Katso.otos(nimi)`, `Katso.kuvaa(...)`, taulukko `otosmaar` katso.js:ssä), ei kuvatiedostoja. Uutistenlukija: `luk_*.jpg`, suun asennot `suu_*.jpg` (7 kuvaa: 6 suuta, räpäytys). Grafiikkaosien taustat `bg_*.jpg`. Itse televisio on valokuva `tv_{a,b,c}.jpg` (kolme aikakautta); kuvaputken muoto `tvm_*.png`, lasin heijastukset `tvh_*.jpg`, ruudun paikka `RUUTU` tv.js:ssä.
- `katso.js`, `valvomo.js`: 3D-kohtaukset ja lennonjohtosali. Pelin oikea laukaisu näkyy valvomossa: `valvoPeli()` (index.html) antaa vaiheet ja otokset (`otosV`), `Katso.peli({...tila})` näyttää ne salin ruuduilla laukaisunäkymän vasemmassa laidassa. Aloitussivulta voi valita pelkän mittarin; lista käyttää aina sitä. Testi: uutisten testitilan nappi "Laukaise valvomossa". `valvomo.js` kootaan: `tee_valvomo.py` + `valvomo_osa.js` + `v2/index.html`.
- Astronautit pinnalla (katso.js): `ukko(id, maa, suunnitelma, {g})` antaa puvulle luurangon (`rigi`, nivelet `LUU`) ja liikkeen ajasta laskettuna: `loikka`, `hyppy`, `kaanny`, `seiso`, käsien asennot `KADET`. Pöly `askelpoly`, jäljet `askeljaljet`, mallien pienet hahmot `elavoita`, avaruuskävely `kelluja`. Esikuvana Apollo-filmit. Ei liikkumattomia hahmoja kohtauksiin.
- `hangaari.js`, `mallit.js`, `m/`: 3D-hangaari ja kaikki mallit. Kun mallin muoto muuttuu, aja `python3 tee_ao.py <id>` (laskee varjostuksen `m/ao/<id>.bin` uudelleen).
- `gnmt/`, `puvut/`, `studio/`: ihmiset. GNM Body -tiedosto `gnm_body.npz` (79 Mt) ei ole repossa; pyydä Antilta, jos kasvoja pitää tehdä uusiksi. Polku on `gnmt/lib.py`:ssä.
- `saannot/`: alkuperäisen pelin säännöistä tehty kooste.

## Testit (kansiossa peli/)
Sulje ensin vanha palvelin: `pkill -f "http.server 8123"`.
- `node utest.js` uutiset tuhansista peleistä, `node sim2.js 700` pelin tasapaino (W noin 50/50, RY = reitit; `node sim2.js 300 lor,suo` pakottaa reitit)
- `python3 tvt.py` uutisten selaintesti, `python3 ui2.py` koko peli läpi (lista), `python3 kes.py` avaruuskeskus ja laukaisu valvomossa, `kv.py` ja `kx.py` valvomo, `lennot.py 0|1|2` jokainen lento testitilassa. `ui2.py` ja `kes.py` pelaavat `pelaa.py`:n avulla

- Katselun testitila (`kz…`, index.html, `#katselu`): jokainen lento, vaihe ja vika listasta, haku, alus- ja rakettivalinta, liukusäädin, hidastus, sarjatoisto. Lista syntyy tauluista `MI` ja `VIK`, joten uusi lento tai vika tulee siihen itsestään; uusi vikaluokka tarvitsee nimen `KZV`:hen. Testikoukku `window.KZ`. Vaiheiden kestot: `otosKe`.

## Periaatteet
- Uudelle ominaisuudelle aina testitila aloitussivulle.
- Lentojen ja valvomon kuva tulee aina pelin 3D-kohtauksista suorana, ei valmiista kuvista. Kuvassa on lento itse: ei toimittajia eikä katsojia. Kohtausten pitää näyttää oikeilta: valolla on suunta ja varjot, maasto kumpuilee, tähdet ja Maa ovat oikeat (`TAHDET`, `v/earth.jpg`). Kuvatiedostoja saavat olla studio, tunnukset, grafiikan taustat, televisio ja maasto.
- Mallit vastaavat oikeita laitteita ja suunnitelmia. Omat arviot merkitään sanalla "arvio".
- Ei kopioida alkuperäisen pelin grafiikkaa. Miehistön kuolema näytetään hillitysti (lippu puolitangossa).
- PC-peli: suunnittele ja testaa PC-resoluutioille (1280x720 ja 1920x1080). Puhelinasettelua ei hiota. Lisenssit: `peli/LISENSSIT.txt`.
- API-avaimia ei koskaan koodiin, repoon tai chattiin.

## Säännöt (moottori)
- Suunnittelu ja laukaisupaikka kuten alkuperäisessä: kolme alustaa (`p.pads`, lisäalusta 20 M, tuhoutunut korjataan), lento varataan kaudeksi eteenpäin (`p.fut` → `p.now`), kiirehtiminen 3 M ja −3 %/kk (`ki`), samalla kaudella aiempi kuukausi on ensimmäinen, yhteislento (`two`) vie kaksi alustaa.
- Lennon vaiheessa `R` on lennon raketti ja `A` alus. `valinta(p,m)` etsii parhaan yhdistelmän: raketin luokka `RL`, aluksen vaatima luokka `AP`. Uusi laite: rivi `PR`:ään, edeltäjät `EH`, tekniikan siirtyminen `SI`, kuva `HG`/`PKI` (`m/pikku.webp`), otos katso.js:n `HGM`/`RKM`, paikka puussa (`X`, funktio `puuS`).
- Kaukolennoilla (`dq`) iso alus odottaa koottuna radalla, joten miehistön siirtoon riittää keskiraskas raketti (`r:2`), ja sukkula käy. Reitit Kuuhun (`rt`): `lor` kuumoduuli, `suo` jättiraketti, `tan` tankkaus, `kak` kaksi laukaisua. Kuun jälkeen lisäksi Venus, Mars ja Saturnus.
- Pitkät lennot: kestoportaat `DU` (viikko – 6 vuotta), väliin jätetty porras −5 %. Vaiheen neljäs luku on odotus vuoroina: lento jää matkalle (`p.fly`) ja jatkuu kauden alussa.
- Alku: pieni keskus (vain johto) ja 60 M. Pelaaja rakentaa itse: rakettitehdas, laitepaja, tutka-asema, valvomo ja astronauttikeskus (`TAL`, `p.rk`, `onT(p,x)`, `rakenna`, ostolupa `saaO`). Ilman tutkaa joka vaihe −10 % (`TUR`); valvomo vaaditaan ihmislennolle. Rakentamaton paikka näkyy 3D:ssä paalutettuna tonttina (`tila.tontit`), kylän täyte kasvaa rakennusten mukana (`tila.rakn`). Vanhassa tallennuksessa `p.rk` puuttuu: kaikki on rakennettu. Alusta rakennetaan (`alH(p)`, ensimmäinen 10 M) ja raketti ostetaan. Pikkuraketti `red` on vapaaehtoinen: mittauslento ja hyppy avaruuden rajalle. Järjestys: satelliitti, sitten eläin (`ela`), sitten ihminen (`puut`). Ihminen ilman eläintä edeltä: −8 % joka vaiheeseen (`ELR`).
- Satelliittikilpa: satelliitti vaatii raketin `atl`, joka alkaa heikkona ja saa ensilennolla −20 % (`ENSI`, `uusiR`, `p.at`). Koelento `rko` poistaa sen. Pelaaja näkee laatikossa `uhka()` mahdollisuuden kolmelle kaudelle ja vastustajan julkiset teot. Tietokoneen uskallus on `p.uho`. Alun jännitys on se, kumpi uskaltaa ensin.
- Viat: jokainen vaihe voi pettää (varmuus enintään 99 %), ja matkalla oleva lento voi saada vian joka kausi (`MATR` %). `vikaA(m,i)` arpoo taulukosta `VIK` näkymän, hetken vaiheesta, siemenluvun ja tekstin (`L.v={k,u,s,t}`, raportissa `r.v`). Sama vika näkyy valvomossa (`lvTila().vika`), uutisissa (otos `nimi!näkymä!siemen!hetki!miehistö`, `vikaN`) ja tekstissä. 3D: `f.vika(k,s,u,q)` ja `katkos()` katso.js:ssä. Uusi vaihe: tarkista `vikL`. Vika ei ole aina räjähdys: taulukossa on noin 70 erilaista (kurssilta karkaaminen, moottori sammuu, nousumoottori ei syty, puku pettää, varjo ei aukea, telakointi epäonnistuu…), lisää sinne vapaasti. Vaiheiden omat kohtaukset katso.js:n `GEN`: `nousu` (`n_`), `telak` (`d_A_B`), `paluu` (`p_`), `varjo` (`v_`). Puvun viassa kävelijä uupuu (`ryh.uupuu`). Liikkeet lasketaan voimista, ei piirretä käyrillä: `murtuma` (jäykät kappaleet, joiden osat katkeavat kuormasta tai osumasta), `kaadu` (laskeutujat ja kulkijat), `harha` (raketin lento vian jälkeen), telakoinnin osuma `telak`-kohtauksessa, kuvaajan seuranta `jousi`, pehmeä pysähdys `liuku`. Malli jaetaan paloiksi funktiolla `pirsto` (jalat `jalat`, lohkeamat `lohkot`), palat näytetään `palat`-oliolla alkuperäisen tilalla. Mikään ei saa nousta ehjän jalan päälle: tuki katkeaa. Kierto alkaa vasta osumasta. Aika kulkee yhdellä kellolla (`kello`): lento ja vika jatkuvat samasta hetkestä samalla nopeudella (`f.k0`, `f.dk`, `f.span` = kohtauksen sekunteja vaiheessa), ja `varaa` laskee vian etukäteen. Tarkista liike pelin kellolla (nopeushypyt kuvaruudulla) ja tiheänä kuvasarjana, ei parista ruudusta. Plasma `plasmavirta`. Räjähdys on tilavuus yhdeksästä lohkosta (`tulipallo`, 3D-kohina, `G.akseli` = rungon suunta), avaruudessa vain välähdys ja sirpaleet; pintaan osuessa `iskupoly` ja `sirut`. Kapselin ja miehistön räjähdyksissä kuva katkeaa ennen tuhoa. Laukaisu odottaa kuvaa (`kuvaValmis`). Testi: uutisten testitila, tulos Epäonnistui ja "Laukaise valvomossa".
- Peli jatkuu Kuun jälkeen 30 vuotta (`JK` = 60 kautta). Rakennelmien valmistuminen riippuu ajasta enemmän kuin lentojen määrästä.
- Luotaimet (`lu`, tavoitteet `LU`): Kuun kulkija ja näyte, kaikki planeetat, tähtiluotain `tah` (15 vuotta, sitten `TAH` mainetta joka kausi). Luotain edeltä helpottaa ihmisten kaukolentoa (`ed`). Välietapin maine tulee heti (`end:'via'`).
- Rahtilennot: rakennelmat `RX` ja kaukoalukset `PL` kootaan osista (`KMO`: tehdas 15, aurinkovoimala 25, siirtokunta 30). Sarja varataan kaudeksi eteenpäin (`p.sarF` → `p.sar`), lähtee funktiossa `sarja(p)` rahtialustoilta (`p.rp`, enintään 7, rikki `p.rr`) ja vapailta alustoilta A–C. `KER` = lentoja alustaa kohti kaudessa. Yhteenveto kaikista (perillä, varattu, puuttuu, vastustaja): `rkSe()`, keskuksen osio "Rakennelmat"; testitila `rkTesti()` aloitussivulta. 3D: `Keskus.sarja(i,ok,raketti)`, testitilan nappi "Laukaise 24 rahtilentoa".
- Rakennelmien hyödyt: raha `TU`, tekstit `HYO`, voimala nostaa budjettia (`VOB`) ja katon (`KAT(p)`: 180 → 230), kuutukikohta puolittaa kaukoalusten osat. Siirtokunta (`p.vak` asukasta) ottaa rahtia valmiinakin (`jaaK`), maine rajoista `VAR`. Mars-tukikohta `mtu` (vaatii `mrs`) tarvitsee huoltolennon `huolla(p)` `MHU` kauden välein, muuten tyhjenee (`p.mt`). Järjestys: `edel(k)`.
- Rakennelma kootaan 3D:ssä paloista: otos `ko_<laite>_<osia>_<maa>` (`GEN.kokoa`, `f.osia`, `f.uusia`, `f.ta`), näkyy Rakennelmat-osiossa ja rahtisarjan tuloksessa (`rkKuva`, `rkKay`).
- Uudet kohteet: asteroidi (`aet`, `akm`, malmista rahaa `m.rah`), Europa (`eur`, elämä arvotaan kerran pelissä `S.el`), teleskooppi (`tku` on aina sumea, `lko` korjaa), tähtialus `ark` (50 osaa siirtokunnan jälkeen). Ensimmäinen tähtilento voittaa pelin (`S.ark`).
- Jumiin jäänyt miehistö (`end:'jumi'`, `S.jum`, todennäköisyys `JUM`): aikaa seuraavan kauden loppuun, sitten `jumiAika()`. Pelastuslento `pel`/`pek`/`pep` on hätälähtö ilman varausta (`hata(p,j)`), myös vastustajan miehistölle. Yhteislento `yht`: `kutsu`, `vastaa`, sopimus `S.yht`.
- Testitilat: `peTesti()` ja `rkTesti()` ovat pelattavia tilanteita (`S.testi===2`, ei tallenneta); `S.testi===1` on yksi lento tai lähetys.
- Astronautit: kuusi hakijaa kaudessa, 5 M kukin, kaksi lukua (`o` ohjaus, `k` kunto). Kasvot `m/kasvot_{us,su}.webp`, järjestys sama kuin `NM`. Pidetään yksinkertaisena.
- Muiden kuin alkuperäisen pelin laitteiden hinnat ja varmuudet ovat arvioita.

## Avaruuskeskus (päänäkymä)
- `keskus.js`: 3D-maisema kummallekin maalle, horisonttiin asti (`Keskus.liita(el,tila,opt)`, osat taulukossa `OSAT.us/su`). Tilan tekee `kTila(c)` (index.html): rakennusten tasot, alustat, työmaat, tuhoutunut alusta, muistokivet, Kuun jälkeiset osat.
- Uusi rakennus on vuoron työmaana ja nousee seuraavan vuoron alussa (`p.ks`). Rakennus avaa oman osansa vuoronäkymästä oikeaan laitaan. Lista jää vaihtoehdoksi (aloitussivun valinta; `ui2.py` ja `tvt.py` käyttävät listaa).
- Viisi kehitysvaihetta (`keskus_rak.js`): hökkelikylä, tukikohta, kuuohjelma, sukkula-aika, tulevaisuus. Vaiheen päättää `kAste(p)` (index.html, tila `osat.aste`), ja se vaihtaa tiet, tonttien täytteen (`TAY`), liikenteen ja maamerkit (`MERKIT`). Päärakennuksista (`RA`) on viisi versiota, jotka korvaavat toisensa. Kasaajan pinnat: `ma(0)` maali, `ma(1)` lasi, `ma(2)` valo. Vaihe 5 on arvio. Testitilassa jokaiselle vaiheelle on oma nappi.
- Hautausmaa (`hautausmaa()`, osa `kivi`): tulee ensimmäisestä kuolemasta, jokaiselle oma nimikivi. Tiedot `p.hau=[{t,m,n}]`, luku `haudat(c)`. Testitila: "Onnettomuuden jälkeen".
- Realismi: pintojen kuluma ja saumat tulevat `MAT`-materiaalin varjostimesta, kasvit valokuvista `m/puut_{us,su}.webp` (taulukko `PUUT`), teiden lika `kohina()`.
- Planeettojen kuvat lentokohtauksissa: `v/{merkurius,venus,mars,jupiter,saturnus,uranus,neptunus}.jpg`, taulukko `PLAN` katso.js:ssä; luotainten otokset `LUOT`.
- Keskuksen raketit ja sukkulat ovat hangaarin malleja kevennettyinä: `m/rak_{us,su}.bin`, tekee `python3 tee_lod.py [us|su]`. Aja se, kun raketin malli muuttuu. Omia keksittyjä raketteja ei piirretä.
- Laaja maasto `m/laaja_{us,su}.jpg` (2,7 km, keskellä sama ranta tai joki kuin lähimaastossa) ja taivas `m/taivas_{us,su}.jpg` (horisontti kuvan alareunassa).
- Maasto: `m/maa_{us,su}.jpg` (kuvapalvelu, viitteenä `Keskus.viite(m)`); tiet ja kentät piirtää koodi päälle. Jos kuva puuttuu, maasto piirretään koodilla.
- Testitila: aloitussivun nappi tai `index.html#keskus`. Testi: `python3 kes.py`.
- Alustat A, B ja C ovat paikoilla `p_atl`, `p_tit` ja `p_stn`; torni ja raketti vaihtuvat lennon mukaan (`tila.alu=[{r,x}]`).

## Kuvapalvelu
- `tee_kuva.py`: `tee(ulos, kehote, ref=[viitekuvat])`, malli gpt-image-2. Avain on ympäristön Network secrets -kohdassa (isäntä api.openai.com); koodi lähettää vain paikkamerkin. Läpinäkyvää taustaa malli ei tue: tee tasaiselle taustalle ja irrota.
- Tyyli: realistinen valokuva, ei sarjakuva. Koodilla tehty viite kertoo sommittelun; pyydä oikeaa valokuvaa (ympäristö, valo, kuluma, heijastukset), älä tasaisen kaavion kopiota. Peitettävä alue (esim. tv-ruutu): tee ensin valokuva ja pyydä sitten muokkaus, jossa vain se alue on vihreä; muokkaus osuu kuvapisteen tarkkuudella.
- Tapa: tee viitekuva koodilla (3D-kuvaus tai piirros) ja anna se generaattorille. Uutistenlukija: pohjakuva + 6 muokkausta (5 suuta, räpäytys), `tee_juontaja.py` kokoaa ja tulostaa suun paikan (`SUUR` tv.js:ssä).

## Sen jälkeen ehdolla
- Vakoilu, valintatapahtumat ja vaikeustasot. Kävelevät hahmot, hiljaisten kierrosten lyhyemmät uutiset, testaus oikealla puhelimella.
