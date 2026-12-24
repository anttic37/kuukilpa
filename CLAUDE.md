# Kuukilpa
Selainpeli: uusi versio avaruuskilpapelistä (esikuvana Buzz Aldrin's Race Into Space). Omistaja Antti. Vastaa suomeksi, lyhyesti ja suoraan. Peli on suomeksi.

## Aloitus
`./aseta.sh` linkittää polut ja asentaa three.js r147:n ja testityökalut. Peli on kansiossa `peli/` ja toimii staattisena sivuna (Netlify: julkaise `peli/`).

## Rakenne
- `peli/index.html`: moottori (`/*ENGINE*/`–`/*UI*/`) ja käyttöliittymä. Tila `S`, pelaaja `P()`, vastustaja `O()`, ohjelmat `PR`, tavoitteet `GO`, lennot `MI`, jatko Kuun jälkeen `RA`/`RX`.
- `tv.js` + `tv/`: tv-uutiset kierroksen alussa. Osat tekee `uutiset()` (index.html). Uutistenlukija: `luk_*.jpg`, suun asennot `suu_*.jpg` (7 kuvaa: 6 suuta, räpäytys).
- `katso.js`, `valvomo.js`: 3D-kohtaukset ja lennonjohtosali. `valvomo.js` kootaan: `tee_valvomo.py` + `valvomo_osa.js` + `v2/index.html`.
- `hangaari.js`, `mallit.js`, `m/`: 3D-hangaari ja kaikki mallit.
- `gnmt/`, `puvut/`, `studio/`: ihmiset. GNM Body -tiedosto `gnm_body.npz` (79 Mt) ei ole repossa; pyydä Antilta, jos kasvoja pitää tehdä uusiksi. Polku on `gnmt/lib.py`:ssä.
- `tee_tv.py`, `tee_luk.py`: uutiskuvien kuvaus malleista.
- `saannot/`: alkuperäisen pelin säännöistä tehty kooste.

## Testit (kansiossa peli/)
Sulje ensin vanha palvelin: `pkill -f "http.server 8123"`.
- `node utest.js` uutiset tuhansista peleistä, `node sim2.js false` pelin tasapaino (noin 50/50)
- `python3 tvt.py` uutisten selaintesti, `python3 ui2.py` koko peli läpi, `kv.py` ja `kx.py` valvomo

## Periaatteet
- Uudelle ominaisuudelle aina testitila aloitussivulle.
- Mallit vastaavat oikeita laitteita ja suunnitelmia. Omat arviot merkitään sanalla "arvio".
- Ei kopioida alkuperäisen pelin grafiikkaa. Miehistön kuolema näytetään hillitysti (lippu puolitangossa).
- PC-peli: suunnittele ja testaa PC-resoluutioille (1280x720 ja 1920x1080). Puhelinasettelua ei hiota. Lisenssit: `peli/LISENSSIT.txt`.
- API-avaimia ei koskaan koodiin, repoon tai chattiin.

## Seuraava työ: avaruuskeskus pelin päänäkymäksi
Antin toive: päänäkymä on avaruuskeskus, joka kasvaa pelin mukana, kummallekin maalle oma. Esikuvana alkuperäisen pelin Cape- ja Baikonur-kartat, mutta omannäköinen, ei kopio: rakennukset ovat sitä, mitä meidän pelissä on, ja uusia tulee myös Kuun jälkeen.
- 3D-pienoismalli vinosta yläkulmasta, reaaliaikainen, kamera käännettävä. USA: rannikko, vihreä, valkoiset hallit, kokoonpanohalli. Neuvostoliitto: aro, hiekka, betoni, rautatie, tulppaanialusta.
- Rakennus avaa oman osansa nykyisestä vuoronäkymästä: Johto (tilanne, rahat), Rakettihalli (atl, tit, stn, tan, hu), Laitepaja (luotaimet, alukset), Astronautit (puvut, koulutus), Laukaisualustat (lento), Valvomo, Museo (kilpataulu), Hangaari. Vanha lista jää vaihtoehdoksi (testit käyttävät sitä).
- Kasvu tilasta: omistetut ohjelmat, varmuus, astronautit, saavutukset, budjetti. Alusta raketille, joka on ostettu; tuhoutunut alusta näkyy (`p.pad`). Rakenteilla olevassa nosturi. Muistokivi menetetyille miehistöille.
- Kuun jälkeen: r1 kiitorata ja sukkula, r2 valo Kuussa, r3 materiaalihalli, r4 vastaanotinkenttä, r5 rengas taivaalla, hu säiliökenttä.
- Uusi rakennus nousee maasta vuoron alussa. Testitila: maa ja vuosi liukusäätimellä.

## Sen jälkeen ehdolla
- Pelin oikeat laukaisut valvomon ruuduille (nyt vain testitila).
- Kuvapalvelulla tehdyt juontajat ja logot (avain ympäristön Network secrets -kohtaan, isäntä api.openai.com).
- Kävelevät hahmot, hiljaisten kierrosten lyhyemmät uutiset, testaus oikealla puhelimella.
