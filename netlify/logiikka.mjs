// Nettipeli: yksi yhteinen serveri kavereille (Antin päätös 1.1.2027). Pelkkä logiikka, tallennus annetaan ulkoa:
// v.hae(avain) -> {d, e} tai null, v.pane(avain, d, {e} | {uusi:1}) -> true/false (false = joku muu ehti väliin), v.pois(avain)
// yksi = pelaajat, avoimet pelit ja pelit. Pelaaja kirjautuu nimellä ja 4 numeron PINillä; PINistä tallennetaan vain tiiviste
import { randomBytes, randomInt, scryptSync, createHash, timingSafeEqual } from 'node:crypto';

export const MAXP = 20, OMAT = 4, KONEA = 7 * 864e5, MAXT = 4e5, MAXV = 120, VAARA = 10, LUKKO = 5 * 6e4;
const AAK = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', arpa = n => Array.from({ length: n }, () => AAK[randomInt(AAK.length)]).join('');
const tiiv = (pin, suola) => scryptSync(pin, suola, 24, { N: 1024 }).toString('hex'), uusiPin = pin => { const s = randomBytes(8).toString('hex'); return { s, h: tiiv(pin, s) }; };
const sama = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());
export const siistiN = (s, n = 16) => String(s ?? '').replace(/[<>&"'`\\{}$\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, n).trim();
export class Virhe extends Error { constructor(t, st = 400) { super(t); this.st = st; } }
const virhe = (t, st) => { throw new Virhe(t, st); }, pinOk = p => /^\d{4}$/.test(p ?? '') ? p : virhe('PINissä on 4 numeroa.');
const TYHJA = () => ({ pl: [], av: [], pelit: [], vanhat: {}, vk: {} });

// muuttaa serveriä niin, ettei kaksi yhtäaikaista pyyntöä pyyhi toistensa muutoksia
async function muuta(v, f) {
  for (let i = 0; i < 24; i++) {
    const q = await v.hae('yksi'), d = q?.d || TYHJA(), r = f(d); if (await v.pane('yksi', d, q ? { e: q.e } : { uusi: 1 })) return [d, r];
    await new Promise(r => setTimeout(r, 10 + Math.random() * 30 * (i + 1)));
  }
  virhe('Serverillä on ruuhkaa. Yritä uudestaan.', 503);
}
const nimella = (d, n) => d.pl.find(p => p.n.toLowerCase() === n.toLowerCase()), kesken = g => g.voitti == null;
// oikea PIN. Kymmenen väärää yritystä lukitsee nimen viideksi minuutiksi
async function tunnista(v, nimi, pin) {
  const n = siistiN(nimi), d = (await v.hae('yksi'))?.d, p = d && n && nimella(d, n); if (!p) return null;
  if (p.lk > Date.now()) virhe('Liian monta väärää PINiä. Odota viisi minuuttia.', 423);
  if (sama(tiiv(String(pin ?? ''), p.s), p.h)) { if (p.vr || p.lk) await muuta(v, d => { const q = d.pl.find(q => q.id === p.id); if (q) { q.vr = 0; q.lk = 0; } }); return { p: p.id, d }; }
  await muuta(v, d => { const q = d.pl.find(q => q.id === p.id); if (!q) return; q.vr = (q.vr || 0) + 1; if (q.vr >= VAARA) { q.vr = 0; q.lk = Date.now() + LUKKO; } }); virhe('Väärä PIN.', 401);
}

// mitä pelaaja saa nähdä
export function nakyma(d, p) {
  const T = {}, K = { ...d.vk }, li = (i, v, n) => { const t = T[i] ??= { v: 0, n: 0 }; t.v += v; t.n += n; }; for (const [i, [v, n]] of Object.entries(d.vanhat)) li(i, v, n);
  for (const g of d.pelit) if (!kesken(g)) { g.maat.forEach((i, c) => li(i, g.voitti === c ? 1 : 0, 1)); if (g.voitti >= 0) { const k = g.maat[g.voitti] + ':' + g.maat[1 - g.voitti]; K[k] = (K[k] || 0) + 1; } }
  return { mina: p, max: MAXP, omat: OMAT, luotu: luotuja(d, p), K, pl: d.pl.map(x => ({ id: x.id, n: x.n, v: T[x.id]?.v || 0, p: T[x.id]?.n || 0, k: d.pelit.filter(g => kesken(g) && g.maat.includes(x.id)).length, t: x.t })),
    av: d.av.map(({ id, a, maa, tah }) => ({ id, a, maa, tah })), pelit: d.pelit.map(g => ({ id: g.id, maat: g.maat, nimet: g.nimet, tah: g.tah, t: g.t, vuoro: g.vuoro, voitti: g.voitti ?? null, kone: g.kone ?? null, pv: g.pv })) };
}
const luotuja = (d, p) => d.av.filter(h => h.a === p).length + d.pelit.filter(g => kesken(g) && g.luoja === p).length;
// vanhimmat päättyneet pelit tiivistetään voittolukuihin. Palauttaa poistettavat pelit
function karsi(d) { const P = d.pelit.filter(g => !kesken(g)), pois = P.slice(MAXV); for (const g of pois) { g.maat.forEach((i, c) => { const q = d.vanhat[i] ??= [0, 0]; q[0] += g.voitti === c ? 1 : 0; q[1]++; }); if (g.voitti >= 0) { const k = g.maat[g.voitti] + ':' + g.maat[1 - g.voitti]; d.vk[k] = (d.vk[k] || 0) + 1; } } d.pelit = d.pelit.filter(g => !pois.includes(g)); return pois.map(g => g.id); }

const T = {
  // sisään nimellä ja PINillä. Uusi nimi vahvistetaan ensin (q.uusi), ettei kirjoitusvirhe tee toista pelaajaa
  async sisaan(v, q) {
    const n = siistiN(q.nimi) || virhe('Kirjoita nimi.'), pin = pinOk(q.pin), k = await tunnista(v, n, pin); if (k) return { serveri: nakyma(k.d, k.p) };
    if (!q.uusi) return { tuntematon: n }; const id = arpa(6), h = uusiPin(pin);
    const [d] = await muuta(v, d => { if (nimella(d, n)) virhe('Nimi ehti jo mennä toiselle. Keksi toinen.', 409); if (d.pl.length >= MAXP) virhe(`Serveri on täynnä: ${MAXP} pelaajaa.`, 409); d.pl.push({ id, n, ...h, t: Date.now() }); }); return { serveri: nakyma(d, id) };
  },
  async tila(v, q, k) { return { serveri: nakyma(k.d, k.p) }; },
  // uusi peli jää odottamaan vastustajaa. maa 0, 1 tai null = arvotaan
  async luo(v, q, k) { return teko(v, k, d => { if (luotuja(d, k.p) >= OMAT) virhe(`Sinulla on jo ${OMAT} luomaasi peliä kesken.`); d.av.push({ id: arpa(6), a: k.p, maa: q.maa === 0 || q.maa === 1 ? q.maa : null, tah: !!q.tah }); }); },
  async peru(v, q, k) { return teko(v, k, d => { d.av = d.av.filter(h => h.id !== q.h || h.a !== k.p); }); },
  async liity(v, q, k) {
    const id = arpa(10); let pois = []; const r = await teko(v, k, d => {
      const h = d.av.find(h => h.id === q.h); if (!h) virhe('Joku muu ehti liittyä, tai peli on peruttu.', 409); if (h.a === k.p) virhe('Tämä on oma pelisi.');
      const c = h.maa ?? randomInt(2), maat = []; maat[c] = h.a; maat[1 - c] = k.p; d.av = d.av.filter(x => x !== h);
      d.pelit.unshift({ id, luoja: h.a, maat, nimet: maat.map(i => d.pl.find(p => p.id === i).n), tah: h.tah, t: 0, vuoro: [0, 0], voitti: null, pv: Date.now() }); pois = karsi(d);
    }); for (const g of pois) await v.pois('peli/' + g); return { ...r, peli: id };
  },
};
const teko = async (v, k, f) => { const [d] = await muuta(v, d => { const p = d.pl.find(p => p.id === k.p); if (!p) virhe('Pelaajaa ei enää ole.', 401); f(d); p.t = Date.now(); }); return { serveri: nakyma(d, k.p) }; };
// ---- itse peli. peli/<id> = { t kausi, B kauden alun tila (JSON), v vuorot, l päätökset lennoilla, ed edellinen kausi katselua varten, k viimeksi katsottu kausi, kone maa jonka tietokone pelaa }
// Pelin säännöt ovat pelaajien koneilla: serveri vain säilyttää vuorot ja pitää huolen järjestyksestä
const KONEV = { kone: 1 };
export const tyo = (G, c) => G.voitti != null ? (G.k[c] < G.ed?.t ? 'katso' : 'loppu') : G.ed && G.k[c] < G.ed.t ? 'katso' : !G.v[c] ? 'vuoro' : !G.v[1 - c] ? 'odota' : !G.l[c] ? 'lenna' : G.l[1 - c] ? 'lenna' : 'odota';
const yhteenveto = G => ({ t: G.t, vuoro: [0, 1].map(c => /odota|loppu/.test(tyo(G, c)) ? 1 : 0), voitti: G.voitti, kone: G.kone, pv: G.pv, n: G.n });
async function pelaa(v, q, k, f) {
  const g = k.d.pelit.find(g => g.id === q.g), c = g ? g.maat.indexOf(k.p) : -1; if (c < 0) virhe('Peliä ei löydy.', 404);
  for (let i = 0; i < 20; i++) {
    const x = await v.hae('peli/' + g.id), G = x?.d || { id: g.id, tah: g.tah, s: arpa(16), t: 0, B: null, v: [null, null], l: [null, null], ed: null, k: [-1, -1], kone: null, voitti: null, n: 0 }, ennen = JSON.stringify(G);
    await f?.(G, c); if (x && ennen === JSON.stringify(G)) return { c, G };
    G.n++; G.pv = Date.now(); if (!await v.pane('peli/' + g.id, G, x ? { e: x.e } : { uusi: 1 })) { await new Promise(r => setTimeout(r, 15 + Math.random() * 40 * (i + 1))); continue; }
    const Y = yhteenveto(G); await muuta(v, d => { const h = d.pelit.find(h => h.id === g.id), p = d.pl.find(p => p.id === k.p); if (h && (h.n ?? -1) < Y.n) Object.assign(h, Y); if (p) p.t = Date.now(); }); return { c, G };
  }
  virhe('Serverillä on ruuhkaa. Yritä uudestaan.', 503);
}
const tila9 = (s, mita) => { if (typeof s !== 'string' || s.length > MAXT) virhe(`Virheellinen ${mita}.`); try { const o = JSON.parse(s); if (!o || typeof o !== 'object') throw 0; return o; } catch { virhe(`Virheellinen ${mita}.`); } };
Object.assign(T, {
  // avaaminen ottaa maan takaisin tietokoneelta seuraavasta kaudesta alkaen
  async peli(v, q, k) { return pelaa(v, q, k, (G, c) => { if (G.kone === c) G.kone = null; }); },
  async alku(v, q, k) { const o = tila9(q.B, 'tila'); if (o.t !== 0 || !Array.isArray(o.p)) virhe('Virheellinen tila.'); return pelaa(v, q, k, G => { G.B ??= q.B; }); },
  async vuoro(v, q, k) { const o = tila9(q.v, 'vuoro'); if (!o.p) virhe('Virheellinen vuoro.'); return pelaa(v, q, k, (G, c) => { if (G.t === q.t && !G.v[c] && G.B && G.voitti == null) G.v[c] = { p: o.p, kut: o.kut ? 1 : 0, ans: o.ans ?? null }; }); },
  async lennot(v, q, k) { const D = Array.isArray(q.D) ? q.D.slice(0, 60).map(x => x | 0) : virhe('Virheelliset lennot.'); return pelaa(v, q, k, (G, c) => { if (G.t === q.t && G.v[0] && G.v[1] && !G.l[c]) G.l[c] = D; }); },
  // kumpi tahansa laskee seuraavan kauden, kun molemmat ovat lentäneet: tulos on sama, ja ensimmäinen jää voimaan
  async seuraava(v, q, k) {
    const o = tila9(q.B, 'tila'), w = q.voitti === 0 || q.voitti === 1 || q.voitti === -1 ? q.voitti : null, loppu = !!q.loppu; if (!Array.isArray(o.p) || loppu && w == null) virhe('Virheellinen tila.');
    return pelaa(v, q, k, G => { if (G.t !== q.t || G.voitti != null || !G.l[0] || !G.l[1]) return; if (!loppu && o.t !== G.t + 1) virhe('Virheellinen kausi.'); G.ed = { t: G.t, B: G.B, v: G.v, l: G.l }; G.B = q.B; if (loppu) { G.voitti = w; G.v = [null, null]; G.l = [null, null]; return; } G.t++; G.v = [0, 1].map(c => G.kone === c ? KONEV : null); G.l = [0, 1].map(c => G.kone === c ? [] : null); if (G.kone != null) G.k[G.kone] = G.ed.t; });
  },
  async katsottu(v, q, k) { return pelaa(v, q, k, (G, c) => { if (G.ed && q.t === G.ed.t) G.k[c] = G.ed.t; }); },
  // kaveri on kadonnut: hänen maansa pelaa tietokone, kunnes hän palaa
  async kone(v, q, k) { return pelaa(v, q, k, (G, c) => { const o = 1 - c; if (G.voitti != null || !G.B || tyo(G, c) !== 'odota') virhe('Nyt ei odoteta kaveria.'); if (Date.now() - G.pv < KONEA) virhe('Tietokone voi ottaa maan, kun kaveria on odotettu viikko.'); G.kone = o; if (G.ed) G.k[o] = G.ed.t; if (!G.v[o]) G.v[o] = KONEV; G.l[o] ??= []; }); },
});
// ylläpito (Antti): salasana on Netlifyn ympäristömuuttujassa YLLAPITO, ei koskaan koodissa eikä repossa
const Y = {
  async lista(v) { const d = (await v.hae('yksi'))?.d || TYHJA(), s = nakyma(d, null); return { pl: s.pl, pelit: s.pelit, av: s.av, max: MAXP }; },
  async pin(v, q) { const pin = String(randomInt(10000)).padStart(4, '0'), h = uusiPin(pin), [, n] = await muuta(v, d => { const p = d.pl.find(p => p.id === q.p) || virhe('Pelaajaa ei löydy.', 404); Object.assign(p, h, { vr: 0, lk: 0 }); return p.n; }); return { pin, n }; },
  // pelaajan mukana lähtevät hänen avoimet ja kesken olevat pelinsä; päättyneet jäävät tilastoon
  async poista(v, q) { const [, pois] = await muuta(v, d => { const L = d.pelit.filter(g => kesken(g) && g.maat.includes(q.p)); d.pl = d.pl.filter(p => p.id !== q.p); d.av = d.av.filter(h => h.a !== q.p); d.pelit = d.pelit.filter(g => !L.includes(g)); return L.map(g => g.id); }); for (const g of pois) await v.pois('peli/' + g); return Y.lista(v); },
  async poistaPeli(v, q) { await muuta(v, d => { d.pelit = d.pelit.filter(g => g.id !== q.g); d.av = d.av.filter(h => h.id !== q.g); }); await v.pois('peli/' + q.g); return Y.lista(v); },
};

// pyyntö -> [tila, vastaus]
export async function kasittele(v, q, { nimi, pin, yp, ypAvain } = {}) {
  try {
    if (!q || typeof q !== 'object') virhe('Virheellinen pyyntö.');
    if (String(q.teko).startsWith('y:')) { if (!ypAvain || ypAvain.length < 12) virhe('Ylläpito ei ole käytössä. Lisää Netlifyyn ympäristömuuttuja YLLAPITO (vähintään 12 merkkiä).', 503); if (!yp || !sama(yp, ypAvain)) virhe('Väärä ylläpidon salasana.', 401); const f = Object.hasOwn(Y, q.teko.slice(2)) && Y[q.teko.slice(2)]; return f ? [200, await f(v, q)] : virhe('Tuntematon pyyntö.', 404); }
    const f = Object.hasOwn(T, q.teko) && T[q.teko]; if (!f) virhe('Tuntematon pyyntö.', 404);
    return [200, await f(v, q, q.teko === 'sisaan' ? null : await tunnista(v, nimi, pin) || virhe('Kirjaudu uudestaan.', 401))];
  } catch (e) { if (e instanceof Virhe) return [e.st, { virhe: e.message }]; console.error(e); return [500, { virhe: 'Serveri ei vastaa juuri nyt. Yritä hetken päästä uudestaan.' }]; }
}
