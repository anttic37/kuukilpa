/* Kuukilven äänet. Tehosteet, taustat ja musiikki lasketaan koodilla (Web Audio), puhe tulee paketeista a/puhe_<ryhmä>_<maa>.bin (tee_puhe.py) ja taustamusiikki tiedostoista a/mus_<maa>_<vuosikymmen>.mp3 (tee_musa.py).
   Aani.tila(nimi, {maa, v})    taustaääni ja musiikki: menu, uutiset, keskus, valvomo, hiljaa
   Aani.vaihe({...})            lennon vaiheen ääni; palauttaa lopettajan
   Aani.vika(näkymä), Aani.soi(nimi), Aani.puhu(ryhmä, maa, lauseet, {radio, kun})
   Aani.taso()                  puheen voimakkuus nyt (uutistenlukijan suu)
   Voimakkuudet 0–1: yht, teho, puhe, mus (localStorage kuukilpa_aani). Ääni käynnistyy vasta ensimmäisestä napautuksesta, koska selain vaatii sen. */
window.Aani = (() => {
  const VA = { yht: .8, teho: .8, puhe: .9, mus: .45 }; let as = { ...VA }; try { Object.assign(as, JSON.parse(localStorage.getItem('kuukilpa_aani') || '{}')); } catch (e) {}
  let ac = null, V = {}, koh = null, rus = null, tausta = null, nyt = { n: 'hiljaa', maa: 0, v: 1957 }, mus = null, an = null, puhuu = null;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), R = (a, b) => a + Math.random() * (b - a), T = () => ac.currentTime;
  const G = (v, ...o) => { const g = ac.createGain(); g.gain.value = v; o.forEach(x => g.connect(x)); return g; };
  const F = (ty, f, q, o) => { const b = ac.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = q; b.connect(o); return b; };
  // kohina: valkoinen ja ruskea, silmukka ilman saumaa
  const kohina = (ty) => { const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let x = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (ty) { x = (x + .02 * w) / 1.02; d[i] = x * 3.5; } else d[i] = w; } const h = ac.sampleRate * .1 | 0; for (let i = 0; i < h; i++) { const k = i / h; d[n - h + i] = d[n - h + i] * (1 - k) + d[i] * k; } return b; };
  const lahde = (buf, o, r = 1) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = .1; s.loopEnd = 4; s.playbackRate.value = r; s.connect(o); s.start(T(), R(.1, 3)); return s; };
  const kaiku = (sek, vai) => { const n = ac.sampleRate * sek | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** vai; } const c = ac.createConvolver(); c.buffer = b; return c; };
  const raita = (p, v, t = .4) => { p.cancelScheduledValues(T()); p.setTargetAtTime(v, T(), t / 3); };

  function kaynnista() {
    if (ac) { if (ac.state !== 'running' && !document.hidden) ac.resume(); return ac; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    const pur = ac.createDynamicsCompressor(); pur.threshold.value = -14; pur.ratio.value = 5; pur.attack.value = .004; pur.release.value = .22; pur.connect(ac.destination);
    V.yht = G(as.yht, pur); for (const k of ['teho', 'puhe', 'mus']) V[k] = G(as[k], V.yht); V.sali = kaiku(1.5, 2.6); V.sali.connect(G(.55, V.teho)); V.iso = kaiku(4.2, 2.2); V.iso.connect(G(.7, V.mus)); V.vais = G(1, V.mus);
    an = ac.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .5; an.connect(V.puhe); koh = kohina(0); rus = kohina(1); const n = nyt; nyt = { n: '' }; ac.resume(); tila(n.n, n); return ac;
  }
  const aseta = (k, v) => { as[k] = cl(+v); try { localStorage.setItem('kuukilpa_aani', JSON.stringify(as)); } catch (e) {} if (V[k]) raita(V[k].gain, as[k], .1); };
  const paalla = () => ac && ac.state === 'running' && as.yht > 0;

  /* lyhyet tehosteet: s(kohde, alku) */
  const savel = (o, f, t, d, v, ty = 'sine', f2) => { const x = ac.createOscillator(), g = G(0, o); x.type = ty; x.frequency.setValueAtTime(f, t); if (f2) x.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.012, d / 4)); g.gain.exponentialRampToValueAtTime(.0008, t + d); x.connect(g); x.start(t); x.stop(t + d + .05); return x; };
  const suhina = (o, t, d, v, ty, f, q = .7, f2, b = koh, a = .008) => { const s = ac.createBufferSource(), g = G(0), fi = F(ty, f, q, g); g.connect(o); s.buffer = b; s.loop = true; if (f2) { fi.frequency.setValueAtTime(f, t); fi.frequency.exponentialRampToValueAtTime(f2, t + d); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(fi); s.start(t, R(0, 3)); s.stop(t + d + .05); };
  const S = {
    klik: (o, t) => { savel(o, 1500, t, .035, .05, 'triangle', 700); suhina(o, t, .02, .04, 'highpass', 3000); },
    osta: (o, t) => { suhina(o, t, .09, .22, 'bandpass', 900, 1.2); savel(o, 180, t, .12, .18, 'triangle', 90); savel(o, 1320, t + .10, .5, .07); savel(o, 1980, t + .16, .6, .05); },
    rakenna: (o, t) => { for (const k of [0, .24, .46]) { suhina(o, t + k, .10, .3, 'bandpass', 1700, 2.5, 700); savel(o, 320, t + k, .16, .16, 'square', 210); savel(o, 2100 + k * 300, t + k, .2, .05, 'triangle'); } },
    nopat: (o, t) => { for (let i = 0; i < 9; i++) { const a = t + i * .055 + R(0, .03); suhina(o, a, .035, .22 * (1 - i / 12), 'bandpass', R(1800, 3600), 5); savel(o, R(500, 900), a, .04, .05, 'triangle'); } },
    // lennonjohdon avaus- ja lopetuspiippaus (2 525 Hz ja 2 475 Hz, 250 ms)
    piip: (o, t) => { const x = savel(o, 2525, t, .25, .045); x.frequency.setValueAtTime(2525, t); }, piipl: (o, t) => savel(o, 2475, t, .25, .045),
    onnistui: (o, t) => { savel(o, 660, t, .22, .06); savel(o, 990, t + .13, .4, .06); },
    halytys: (o, t) => { for (let i = 0; i < 6; i++) savel(o, i % 2 ? 780 : 1040, t + i * .2, .19, .075, 'square'); },
    kolahdus: (o, t) => { savel(o, 92, t, .5, .6, 'sine', 48); suhina(o, t, .16, .4, 'lowpass', 700, .8, 160); savel(o, 410, t + .015, .35, .10, 'triangle', 380); savel(o, 1130, t + .02, .22, .04, 'triangle'); suhina(o, t + .32, .06, .16, 'bandpass', 1300, 3); },
    tussaus: (o, t) => { for (const k of [0, .35, .6]) suhina(o, t + k, .16, .13, 'bandpass', 2400, .6, 1200); },
    rajahdys: (o, t) => { savel(o, 70, t, 1.6, .9, 'sine', 24); suhina(o, t, .5, .9, 'lowpass', 2600, .5, 220, koh, .002); suhina(o, t, 3.6, .9, 'lowpass', 520, .5, 60, rus, .01); for (let i = 0; i < 14; i++) suhina(o, t + .15 + R(0, 1.8), R(.03, .12), R(.05, .2), 'bandpass', R(600, 2600), 2); },
    romahdus: (o, t) => { savel(o, 60, t, .9, .7, 'sine', 30); suhina(o, t, .9, .7, 'lowpass', 900, .6, 120, rus, .003); for (let i = 0; i < 12; i++) { const a = t + .08 + R(0, 1.3); savel(o, R(240, 1500), a, R(.1, .4), R(.02, .08), 'triangle'); suhina(o, a, .06, R(.05, .2), 'bandpass', R(500, 2200), 3); } },
    vihellys: (o, t) => { suhina(o, t, 2.6, .30, 'bandpass', 3400, 3, 1500, koh, .05); suhina(o, t, 2.6, .10, 'highpass', 5200, .5, 3800); },
    sahko: (o, t) => { savel(o, 130, t, 1.5, .22, 'sawtooth', 24); for (let i = 0; i < 9; i++) suhina(o, t + R(0, 1), .03, .2, 'highpass', R(1800, 4200), 1); savel(o, 1900, t + 1.2, .06, .05, 'square'); },
    rasa: (o, t) => suhina(o, t, 1.9, .22, 'bandpass', 1800, .4, 1500, koh, .01),
    // taputukset: satoja lyhyitä läpsäyksiä, jotka harvenevat
    taputus: (o, t) => { for (let i = 0; i < 230; i++) { const a = R(0, 1) ** 1.35 * 4.4; suhina(o, t + a, R(.012, .03), R(.02, .085) * cl(a * 6) * (1 - a / 5.2), 'bandpass', R(900, 2300), R(1, 2.4)); } },
    kello: (o, t) => { for (const [f, v, d] of [[196, .22, 5], [392, .10, 3.6], [466, .07, 3], [587, .05, 2.4], [988, .02, 1.2]]) savel(o, f, t, d, v); },
    uutistunnus: (o, t) => { [[392, 0], [523, .17], [659, .34], [784, .55]].forEach(([f, k]) => { for (const q of [1, 2, 3]) savel(o, f * q, t + k, .5 / q + (k > .5 ? .9 : 0), .10 / q, 'triangle'); }); for (let i = 0; i < 18; i++) suhina(o, t + i * .06, .02, .05, 'bandpass', 2600, 4); },
    kaukolahto: (o, t) => { suhina(o, t, 3.4, .8, 'lowpass', 240, .7, 90, rus, .5); suhina(o, t, 2.6, .10, 'bandpass', 700, .5, 300, koh, .5); },
    kone: (o, t) => suhina(o, t, .02, .05, 'bandpass', R(1800, 3000), 5),
  };
  // tasot mitattu nauhoittamalla (puhe noin -20 dB, räjähdys -13 dB, taustat -34 dB)
  const VO = { klik: 1.6, nopat: 3, onnistui: 1.8, halytys: 2.2, tussaus: 2.6, taputus: 12, rajahdys: .62, romahdus: .75, kolahdus: .8, piip: 1.4, kaukolahto: .8 }, JV = { raketti: .5, hengitys: 4, luotain: 2.6, sali: 1.7, keskus: 2.3, tuuli: 1.7, vuoto: .6, tv: 2, paluu: .8 };
  const soi = (n, v = 1, viive = 0) => { if (!kaynnista() || !S[n]) return; const o = G(v * (VO[n] || 1), V.teho); if (/onn|piip|tapu|haly|kola|raja|roma|kello/.test(n)) o.connect(V.sali); S[n](o, T() + .01 + viive); setTimeout(() => o.disconnect(), 9000 + viive * 1000); };

  /* jatkuvat äänet: {o, lopeta(sek)} */
  const jatkuva = (v, nousu = .5) => { const o = G(0, V.teho), L = [], aj = []; raita(o.gain, v, nousu); return { o, L, aj, taso(x, s = .5) { raita(o.gain, x, s); }, lopeta(s = .6) { raita(o.gain, 0, s); aj.forEach(clearInterval); setTimeout(() => { L.forEach(x => { try { x.stop(); } catch (e) {} }); o.disconnect(); }, s * 1000 + 300); } }; };
  // taustasilmukka: loppu ristiinhäivytetään alkuun, joten saumaa ei kuulu
  let tvHil = false; const POH = .30, PO = {}, pohja = n => PO[n] ??= fetch(`a/pohja_${n}.mp3`).then(q => { if (!q.ok) throw q.status; return q.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { const sr = b.sampleRate, a = Math.round(.08 * sr), X = Math.round(1.2 * sr), D = b.getChannelData(0), n9 = D.length - 2 * a - X, u = ac.createBuffer(1, n9, sr), U = u.getChannelData(0); for (let i = 0; i < n9; i++) { const k = i / X; U[i] = k < 1 ? D[a + i] * Math.sin(k * Math.PI / 2) + D[a + n9 + i] * Math.cos(k * Math.PI / 2) : D[a + i]; } return u; }).catch(e => { delete PO[n]; throw e; });
  const JA = {
    // raketti: matala jyly, rungon kumina ja pakokaasun räiske. kau = etäisyys 0–1
    raketti(v = 1, kau = 0) { const j = jatkuva(v, 1.1), lp = F('lowpass', 420 - 250 * kau, .7, j.o), mp = F('bandpass', 900, .5, G(.32 * (1 - kau), j.o)); j.L.push(lahde(rus, lp, .7), lahde(rus, F('lowpass', 95, 1.2, G(1.5, j.o)), .5), lahde(koh, mp, .8)); const g = G(.5 * (1 - .7 * kau), j.o), ra = F('bandpass', 1500, .8, g); j.aj.push(setInterval(() => { if (!paalla()) return; const t = T(); for (let i = 0; i < 7; i++) suhina(ra, t + R(0, .22), R(.012, .05), R(.1, .75) ** 2, 'highpass', R(300, 900), .4); }, 210)); const l = ac.createOscillator(); l.frequency.value = 5.3; l.connect(G(60, lp.frequency)); l.start(); j.L.push(l); return j; },
    // moottori aluksen rungon läpi
    moottori(v = 1) { const j = jatkuva(v * .55, .25); j.L.push(lahde(rus, F('lowpass', 210, .8, j.o), .8), lahde(koh, F('bandpass', 330, 2, G(.10, j.o)))); const x = ac.createOscillator(); x.type = 'triangle'; x.frequency.value = 54; x.connect(G(.10, j.o)); x.start(); j.L.push(x); return j; },
    paluu(v = 1) { const j = jatkuva(v * .7, 1.6), b = F('bandpass', 260, .4, j.o); j.L.push(lahde(koh, b, .6), lahde(rus, F('lowpass', 300, .6, G(.9, j.o)))); const l = ac.createOscillator(); l.frequency.value = .7; l.connect(G(120, b.frequency)); l.start(); j.L.push(l); b.frequency.setTargetAtTime(620, T(), 2.4); return j; },
    tuuli(v = 1) { const j = jatkuva(v * .3, 1.4), b = F('bandpass', 420, 1.1, j.o); j.L.push(lahde(koh, b, .5)); const l = ac.createOscillator(); l.frequency.value = .13; l.connect(G(190, b.frequency)); l.start(); j.L.push(l); return j; },
    // hengitys puvun sisällä
    hengitys(v = 1, ta = 3.6) { const j = jatkuva(v * .5, .3), h = () => { if (!paalla()) return; const t = T() + .02; suhina(j.o, t, ta * .34, .16, 'bandpass', 1500, .9, 2100, koh, ta * .18); suhina(j.o, t + ta * .45, ta * .42, .13, 'bandpass', 900, .8, 560, koh, ta * .10); }; h(); j.aj.push(setInterval(h, ta * 1000)); j.L.push(lahde(koh, F('bandpass', 5200, .5, G(.012, j.o)))); return j; },
    vuoto(v = 1) { const j = jatkuva(v * .16, .1); j.L.push(lahde(koh, F('highpass', 3600, .8, j.o))); return j; },
    // laitteet ja kaukomittaus: tasainen sähkön humina ja harvat piippaukset
    luotain(v = 1) { const j = jatkuva(v, .6); [118, 177.4].forEach((f, i) => { const x = ac.createOscillator(); x.type = 'sine'; x.frequency.value = f; x.connect(G(.014 - i * .005, j.o)); x.start(); j.L.push(x); }); const p = () => { if (paalla()) { const t = T(); savel(j.o, 1180, t, .07, .018); if (Math.random() < .5) savel(j.o, 1480, t + .14, .05, .013); } }; j.aj.push(setInterval(p, 900)); return j; },
    sali() { const j = jatkuva(1, 1.5); j.L.push(lahde(rus, F('lowpass', 170, .7, G(.10, j.o))), lahde(koh, F('bandpass', 760, .5, G(.007, j.o)))); for (const [f, v] of [[60, .012], [120, .008], [240, .003]]) { const x = ac.createOscillator(); x.frequency.value = f; x.connect(G(v, j.o)); x.start(); j.L.push(x); }
      const pu = G(.05, j.o), pf = F('lowpass', 900, .7, pu); j.aj.push(setInterval(() => { if (!paalla()) return; const t = T(); if (Math.random() < .35) for (let i = 0, n = R(3, 9) | 0; i < n; i++) suhina(j.o, t + i * R(.06, .11), .016, .022, 'bandpass', R(1700, 2700), 5); if (Math.random() < .12) savel(j.o, R(700, 1300), t, .09, .009); if (Math.random() < .5) for (let i = 0, n = R(3, 8) | 0; i < n; i++) savel(pf, R(120, 190), t + i * R(.14, .22), R(.09, .16), R(.05, .14), 'sawtooth', R(100, 170)); }, 1300)); return j; },
    keskus(maa, v) { const j = jatkuva(1, 2.2), vai = v < 1960 ? 0 : 1; if (maa) { const b = F('bandpass', 360, .8, G(.075, j.o)); j.L.push(lahde(koh, b, .5)); const l = ac.createOscillator(); l.frequency.value = .09; l.connect(G(170, b.frequency)); l.start(); j.L.push(l); } else { const g = G(.05, j.o), b = F('lowpass', 620, .3, g); j.L.push(lahde(koh, b, .6)); const l = ac.createOscillator(); l.frequency.value = .11; l.connect(G(.034, g.gain)); l.start(); j.L.push(l); }
      j.aj.push(setInterval(() => { if (!paalla()) return; const t = T(), x = Math.random(), p = ac.createStereoPanner ? ac.createStereoPanner() : G(1); if (p.pan) p.pan.value = R(-.8, .8); p.connect(j.o); setTimeout(() => p.disconnect(), 8000);
        if (x < .26) { if (maa) for (let i = 0, n = R(2, 5) | 0; i < n; i++) savel(p, R(2600, 3300), t + i * .16, .10, .012, 'sine', R(3300, 4000)); else for (let i = 0, n = R(2, 4) | 0; i < n; i++) savel(p, R(1150, 1350), t + i * .34, .28, .014, 'triangle', R(760, 860)); } else if (x < .44) for (let i = 0, n = R(3, 6) | 0; i < n; i++) { suhina(p, t + i * .42, .05, .035, 'bandpass', 1900, 4); savel(p, 620, t + i * .42, .12, .010, 'triangle'); } else if (x < .56) suhina(p, t, 5, .05, 'lowpass', 190, 1, 130, rus, 1.8); else if (x < .60 && vai) { savel(p, 440, t, .5, .010, 'square'); savel(p, 440, t + .7, .5, .010, 'square'); } }, 3400)); return j; },
    // televisio: hiljainen kohina ja verkkohurina, pohjalla toimituksen puheensorina (a/pohja_<maa>_<1–3>.mp3, tee_pohja.py) television kaiuttimesta
    tv(maa = 0, v = 1957) { const j = jatkuva(tvHil ? 0 : 1, .3), P = G(0, F('highpass', 170, .7, F('lowpass', v < 1964 ? 3600 : v < 1980 ? 5200 : 9000, .7, j.o))); j.L.push(lahde(koh, F('highpass', 4000, .4, G(.0035, j.o))), lahde(rus, F('lowpass', 130, .7, G(.02, j.o)))); j.P = P; pohja(`${maa ? 'su' : 'us'}_${v < 1970 ? 1 : v < 1990 ? 2 : 3}`).then(b => { if (tausta !== j) return; const x = ac.createBufferSource(); x.buffer = b; x.loop = true; x.connect(P); x.start(T(), Math.random() * b.duration); j.L.push(x); raita(P.gain, POH, 1.2); }).catch(() => {}); return j; },
  };

  for (const k in JV) { const f = JA[k]; JA[k] = (...a) => { const V0 = V.teho, g = G(JV[k], V0); V.teho = g; const j = f(...a); V.teho = V0; const l = j.lopeta; j.lopeta = s => { l(s); setTimeout(() => g.disconnect(), (s ?? .6) * 1000 + 600); }; return j; }; }

  /* taustamusiikki: hidas sointukierto pehmeillä äänillä ja harvat pianon sävelet. Oma asteikko kummallekin maalle; suru omansa */
  const N = m => 440 * 2 ** ((m - 69) / 12), KI = { menu0: [[38, 57, 62, 66, 69], [35, 54, 59, 62, 69], [43, 55, 59, 62, 66], [40, 55, 59, 64, 66]], menu1: [[38, 57, 62, 65, 69], [34, 53, 58, 62, 65], [43, 55, 58, 62, 67], [45, 57, 61, 64, 69]], suru: [[33, 52, 57, 60, 64], [29, 53, 57, 60, 65], [31, 50, 55, 59, 62], [33, 52, 57, 60, 64]] };
  // vuosikymmenen kappale (tee_musa.py): a/mus_<maa>_<50…90>.mp3. Kohta muistetaan, joten musiikki jatkuu laukaisun jälkeen siitä, mihin jäi. Jos tiedosto puuttuu, soi laskettu musiikki
  const biisi = (maa, v) => `${maa ? 'su' : 'us'}_${v < 1960 ? 50 : v < 1970 ? 60 : v < 1980 ? 70 : v < 1990 ? 80 : 90}`, LEVY = { n: null, b: null }, KOHTA = {};
  function levy(n, v, vara) {
    const o = G(0, V.vais), me = mus = { k: n, o, aj: 0, x: null }; raita(o.gain, v, 2);
    const soi = b => { if (mus !== me) return; const x = me.x = ac.createBufferSource(), a = (KOHTA[n] || 0) < b.duration - 6 ? KOHTA[n] || 0 : 0; x.buffer = b; x.connect(o); x.start(0, a); me.t0 = T() - a; x.onended = () => { if (mus !== me) return; KOHTA[n] = 0; me.aj = setTimeout(() => soi(b), 14000); }; };
    (LEVY.n === n ? Promise.resolve(LEVY.b) : fetch(`a/mus_${n}.mp3`).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { LEVY.n = n; return LEVY.b = b; })).then(soi).catch(() => { if (mus === me) { mus = null; o.disconnect(); musiikki(vara, v * .6); } });
  }
  function musiikki(k, v, vara) {
    if (mus?.k === k) { raita(mus.o.gain, v, 1.5); return; } if (mus) { const m = mus; raita(m.o.gain, 0, 1.6); clearInterval(m.aj); if (m.x) { KOHTA[m.k] = T() - m.t0; setTimeout(() => { try { m.x.stop(); } catch (e) {} }, 1900); } setTimeout(() => m.o.disconnect(), m.x ? 2200 : 9000); mus = null; } if (!k) return;
    if (vara) return levy(k, v, vara);
    const o = G(0, V.vais), kk = G(.55, V.iso); o.connect(kk); raita(o.gain, v, 3); const ta = k === 'suru' ? 9 : 8, C = KI[k]; let i = 0, sq = T() + .1;
    const soita = () => { while (sq < T() + 2.5) { const c = C[i % C.length], t = sq, lp = F('lowpass', 750, .6, o); lp.frequency.setValueAtTime(420, t); lp.frequency.linearRampToValueAtTime(980, t + ta * .5); lp.frequency.linearRampToValueAtTime(420, t + ta); c.forEach((m, q) => { for (const dt of [-5, 4]) { const x = ac.createOscillator(), g = G(0, lp); x.type = q ? 'sawtooth' : 'triangle'; x.frequency.value = N(m); x.detune.value = dt + R(-1, 1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(q ? .017 : .07, t + ta * .36); g.gain.linearRampToValueAtTime(0, t + ta * 1.22); x.connect(g); x.start(t); x.stop(t + ta * 1.25); } });
      const PI = k === 'suru' ? [.12, .5] : [.06, .19, .37, .5, .68, .81]; PI.forEach((q, n) => { if (Math.random() < (k === 'suru' ? .9 : .62)) { const m = c[1 + (Math.random() * (c.length - 1) | 0)] + 12, a = t + q * ta; for (const [h, w] of [[1, .055], [2, .016], [3, .006]]) savel(o, N(m) * h, a, 3.2 / h, w * R(.6, 1)); } }); i++; sq += ta; } };
    soita(); mus = { k, o, aj: setInterval(() => ac.state === 'running' && soita(), 700) };
  }

  /* mitä ruudulla on nyt */
  function tila(n, x = {}) {
    const u = { n, maa: x.maa || 0, v: x.v || 1957 }; if (nyt.n === n && nyt.maa === u.maa && (!/^(keskus|menu)$/.test(n) || biisi(0, nyt.v) === biisi(0, u.v))) { nyt = u; return; } nyt = u; if (!ac) return; if (n !== 'menu') paketti('lj', u.maa).catch(() => {}); if (n === 'uutiset' || n === 'menu') paketti('uut', u.maa).catch(() => {});
    tausta?.lopeta(1.2); tausta = n === 'keskus' ? JA.keskus(u.maa, u.v) : n === 'valvomo' ? JA.sali() : n === 'uutiset' ? JA.tv(u.maa, u.v) : null; if (n !== 'uutiset' && n !== 'valvomo') hiljenna();
    if (n === 'menu' || n === 'keskus') musiikki(biisi(u.maa, u.v), n === 'keskus' ? .75 : 1, 'menu' + u.maa); else musiikki(n === 'suru' ? 'suru' : null, 1);
  }

  /* lennon vaiheen ääni. l = vikaluokka (lau, moo, las, nou, pal, mai, tel, kav, kuk…), kesto sekunteina, mie = miehistö */
  let va = null;
  function vaihe({ l, kesto = 6, mie, nopea, maa }) {
    if (!kaynnista()) return () => {}; va?.(); const J = [], t9 = []; const aj = (f, s) => t9.push(setTimeout(f, s * 1000));
    if (l === 'lau') { const r = JA.raketti(.95); J.push(r); aj(() => r.taso(.45, 2.5), kesto * .55); } else if (l === 'nou' || l === 'npa') J.push(JA.moottori(1.2)); else if (l === 'moo' || l === 'kie') { const m = JA.moottori(1); J.push(m); aj(() => m.taso(0, .3), kesto * .8); } else if (l === 'lav') { J.push(JA.tuuli(1)); aj(() => { if (!nopea) soi('kolahdus', .5); }, kesto * .92); } else if (l === 'las') { const m = JA.moottori(.8); J.push(m); aj(() => { m.taso(0, .2); if (!nopea) soi('kolahdus', .5); }, kesto * .92); }
    else if (l === 'pal') J.push(JA.paluu(1)); else if (l === 'mai') { J.push(JA.tuuli(1)); aj(() => soi('tussaus', .7), .2); } else if (l === 'tel') { J.push(JA.luotain(1)); aj(() => soi('tussaus', .8), kesto * .3); } else if (l === 'kav' || l === 'kuk') J.push(JA.hengitys(1)); else J.push(JA.luotain(1));
    const pois = (s = .8) => { J.splice(0).forEach(j => j.lopeta(s)); t9.forEach(clearTimeout); if (va === pois) va = null; }; va = pois; pois.tel = l === 'tel'; return pois;
  }
  const VI = { alusta: 'rajahdys', rajahtaa: 'rajahdys', rajahdys: 'rajahdys', kallistuu: 'rajahdys', karkaa: 'rajahdys', putoaa: 'rajahdys', nojaa: 'romahdus', nokka: 'romahdus', torma: 'romahdus', tipahtaa: 'romahdus', keikka: 'romahdus', kaatuu: 'romahdus', irtoaa: 'romahdus', pyorii: 'tussaus', sammuu: 'sahko', sammui: 'sahko', eilahde: 'sahko', eisyty: 'sahko', pimea: 'sahko', vuoto: 'vihellys', happi: 'vihellys', nauha: 'vihellys', sotku: 'vihellys', eiaukea: 'vihellys', kompastuu: 'romahdus', eilukitu: 'kolahdus', ohi: 'tussaus', hiljaa: 'rasa', irti: 'rasa', kuumenee: 'rasa', vino: 'rasa' };
  const vika = k => { soi(VI[k] || 'rasa', .9); soi('halytys', .8, .9); };

  /* puhe: paketista lause kerrallaan jonoon. radio = lennonjohdon kaistanrajoitus ja piippaukset */
  const PA = {}, paketti = (r, maa) => { const n = `${r}_${maa ? 'su' : 'us'}`; return PA[n] ??= fetch(`a/puhe_${n}.bin`).then(q => { if (!q.ok) throw q.status; return q.arrayBuffer(); }).then(b => { const L = new DataView(b).getUint32(0, true); return { b, a: 4 + L, i: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, L))), d: {} }; }).catch(e => { delete PA[n]; throw e; }); };
  const pala = (p, s) => p.i[s] && (p.d[s] ??= ac.decodeAudioData(p.b.slice(p.a + p.i[s][0], p.a + p.i[s][0] + p.i[s][1])));
  function hiljenna(s = .08) { if (!puhuu) return; const p = puhuu; puhuu = null; p.pois = 1; raita(p.o.gain, 0, s); if (V.vais) raita(V.vais.gain, 1, 1); setTimeout(() => { p.L.forEach(x => { try { x.stop(); } catch (e) {} }); p.o.disconnect(); }, s * 1000 + 200); }
  // lukijan mumina lauseen jälkeen: vaimea ja tukkoinen, sanoista ei saa selvää (a/mumina_<maa>.mp3, tee_mumina.py). me.an = suun liikkeen mittaus ennen vaimennusta
  const MUA = {}, mumina = maa => { const n = maa ? 'su' : 'us'; return MUA[n] ??= fetch(`a/mumina_${n}.mp3`).then(q => { if (!q.ok) throw q.status; return q.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(e => { delete MUA[n]; throw e; }); };
  async function mumise(me, maa, t) { try { const b = await mumina(maa); if (me.pois) return; t = Math.max(t, T() + .05); const x = ac.createBufferSource(), q = ac.createAnalyser(), g = G(0, F('lowpass', 520, .5, F('lowpass', 620, .6, me.o))); q.fftSize = 512; q.smoothingTimeConstant = .5; x.buffer = b; x.loop = true; x.connect(q); x.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.31, t + .5); x.start(t, Math.random() * b.duration * .8); me.L.push(x); me.an = q; me.mt = t; me.loppu = 1e9; } catch (e) {} }
  async function puhu(r, maa, lauseet, { radio, kun, jono, jatko } = {}) {
    if (!kaynnista() || !as.puhe) return 0; if (jono && puhuu) { const p = puhuu, t0 = T(); while (puhuu === p && T() - t0 < 14) await new Promise(q => setTimeout(q, 80)); if (puhuu || p.pois) return 0; } hiljenna(); const me = puhuu = { o: G(1, an), L: [], loppu: 0 };
    try { const p = await paketti(r, maa), B = (await Promise.all([].concat(lauseet).map(s => pala(p, s)))).filter(Boolean); if (me.pois || !B.length) { if (jatko && !me.pois) mumise(me, maa, 0); else if (puhuu === me) puhuu = null; return 0; }
      let o = me.o, t = T() + .05; if (radio) { const w = ac.createWaveShaper(); w.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 2.6) * .62); w.connect(me.o); o = F('highpass', 420, .8, F('lowpass', 2700, .9, w)); if (radio === 1) { S.piip(V.teho, t); t += .3; } const kes = B.reduce((a, b) => a + b.duration + .12, 0), h = lahde(koh, F('bandpass', 1700, .5, G(.012, me.o))); h.stop(t + kes + .2); me.L.push(h); }
      if (V.vais) raita(V.vais.gain, .3, .4); for (const b of B) { const x = ac.createBufferSource(); x.buffer = b; x.connect(o); x.start(t); me.L.push(x); t += b.duration + (radio ? .12 : .22); } if (radio === 1) { S.piipl(V.teho, t); t += .25; } me.loppu = t; kun?.(t - T()); if (jatko) { mumise(me, maa, t + .15); return t - T(); }
      setTimeout(() => { if (puhuu === me) { puhuu = null; raita(V.vais.gain, 1, 1.5); } }, (t - T()) * 1000 + 80); return t - T(); } catch (e) { if (puhuu === me) puhuu = null; return 0; }
  }
  const D9 = new Float32Array(512), taso = () => { if (!an || !puhuu || !puhuu.loppu) return 0; an.getFloatTimeDomainData(D9); let s = 0; for (const x of D9) s += x * x; return cl(Math.sqrt(s / 512) * 3.6); };
  /* suun asento puheesta: a = avautuma 0–1 (voimakkuus suhteessa puheen omaan tasoon), s = muoto −1 pyöreä (matala sointi) … 1 leveä (korkea sointi). Vokaalien toinen formantti ja sihinä erottuvat taajuuskaistoista */
  let F9 = null, huip = .1; const suu = () => { if (!an || !puhuu || !puhuu.loppu) return null; const q9 = puhuu.an && T() > puhuu.mt ? puhuu.an : an; F9 ??= new Uint8Array(an.frequencyBinCount); q9.getByteFrequencyData(F9); q9.getFloatTimeDomainData(D9); let e = 0; for (const x of D9) e += x * x; e = Math.sqrt(e / D9.length); huip = Math.max(e, huip * .997, .03);
    const hz = ac.sampleRate / an.fftSize, ka = (a, b) => { let s = 0, n = 0; for (let i = Math.max(1, Math.round(a / hz)); i <= b / hz; i++, n++) s += (F9[i] / 255) ** 2; return s / (n || 1); }, m = ka(250, 850), k = ka(850, 1500), y = ka(1750, 3000), h = ka(4200, 8000), S9 = m + k + y + .02;
    let a = cl((e / huip - .07) / .62) ** .75; const sih = h / (h + m + .01); if (sih > .55) a = Math.min(a, .3); return { a, s: sih > .55 ? .6 : cl(cl((y - k * .55) / S9 * 3.2 - .25, -1, 1) - (m > .12 && y < m * .16 && k < m * .5 ? .8 : 0), -1, 1) }; };
  const tvHiljaa = x => { tvHil = !!x; if (nyt.n === 'uutiset') tausta?.taso(tvHil ? 0 : 1, .3); };

  // selain sallii äänen vasta napautuksesta. Piilossa oleva välilehti on hiljaa
  for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, kaynnista, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  return { tila, vaihe, vika, soi, puhu, hiljenna, taso, suu, tvHiljaa, aseta, paketti, kaynnista, seis: () => va?.(.3), get as() { return as; }, get nyt() { return nyt; }, get puhuu() { return !!puhuu; }, get levy() { return mus && { k: mus.k, soi: !!mus.x, kohta: mus.x ? T() - mus.t0 : 0 }; }, _: { S, JA, V, get ac() { return ac; }, set ac(x) { ac = x; } } };
})();
