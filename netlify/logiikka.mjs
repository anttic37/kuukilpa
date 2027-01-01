// Nettipelin "serveri": nimetty paikka kaveriporukalle (Antin päätös 1.1.2027). Pelkkä logiikka, tallennus annetaan ulkoa:
// v.hae(avain) -> {d, e} tai null, v.pane(avain, d, {e} | {uusi:1}) -> true/false (false = joku muu ehti väliin), v.pois(avain), v.lista(alku) -> [avain]
// srv/<id>  serveri: pelaajat, haasteet ja pelit. kutsu/<koodi> -> id. oma/<tiiviste> -> {s, p}. Omia koodeja ei tallenneta, vain niiden tiivisteet
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';

export const MAXP = 16, MAXH = 40, MAXG = 80, KONEA = 7 * 864e5, MAXT = 4e5;
const AAK = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ei I, O, 0 eikä 1, jotka sekoittuvat
const arpa = (n, m) => Array.from({ length: n }, () => Array.from({ length: m }, () => AAK[randomInt(AAK.length)]).join('')).join('-');
const tiiv = s => createHash('sha256').update('kuukilpa:' + s).digest('hex');
export const siistiK = s => String(s ?? '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40);
export const siistiN = (s, n = 16) => String(s ?? '').replace(/[<>&"'`\\{}$\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, n).trim();
export class Virhe extends Error { constructor(t, st = 400) { super(t); this.st = st; } }
const virhe = (t, st) => { throw new Virhe(t, st); };
const sama = (a, b) => { const x = Buffer.from(tiiv(a)), y = Buffer.from(tiiv(b)); return timingSafeEqual(x, y); };

// muuttaa serveriä niin, ettei kaksi yhtäaikaista pyyntöä pyyhi toistensa muutoksia
async function muuta(v, s, f) {
  for (let i = 0; i < 20; i++) {
    const q = await v.hae('srv/' + s); if (!q) virhe('Serveriä ei enää ole.', 404);
    const r = await f(q.d); if (await v.pane('srv/' + s, q.d, { e: q.e })) return [q.d, r];
    await new Promise(r => setTimeout(r, 10 + Math.random() * 40 * (i + 1)));
  }
  virhe('Serverillä on ruuhkaa. Yritä uudestaan.', 503);
}
const uusiOma = async (v, s, p, nimi) => { const k = `${siistiK(nimi.normalize('NFD')).replace(/-/g, '').slice(0, 6) || 'OMA'}-${arpa(3, 4)}`; await v.pane('oma/' + tiiv(k), { s, p }, { uusi: 1 }); return k; };
const uusiKutsu = async (v, s) => { for (;;) { const k = 'KUU-' + arpa(2, 4); if (await v.pane('kutsu/' + k, { s }, { uusi: 1 })) return k; } };
const nimiOk = (d, n, omaId) => { if (!n) virhe('Kirjoita nimi.'); if (d?.pl.some(p => p.id !== omaId && p.n.toLowerCase() === n.toLowerCase())) virhe('Nimi on jo käytössä tällä serverillä.'); return n; };
const auki = d => d.pl.filter(p => !p.pois);

// kuka kysyy: oma koodi -> serveri ja pelaaja. Vanhentunut koodi ei kelpaa (p.h = voimassa olevan koodin tiiviste)
async function kuka(v, koodi) {
  const h = tiiv(siistiK(koodi)), o = koodi && await v.hae('oma/' + h); if (!o) virhe('Koodi ei kelpaa.', 401);
  const q = await v.hae('srv/' + o.d.s), p = q?.d.pl.find(p => p.id === o.d.p); if (!p || p.pois || p.h !== h) virhe('Koodi ei kelpaa enää.', 401);
  return { s: o.d.s, p: p.id, d: q.d };
}
const omistaja = (d, p) => { if (d.om !== p) virhe('Vain serverin tekijä voi tehdä tämän.', 403); };

// mitä pelaaja saa nähdä. Muiden koodeja tai tiivisteitä ei koskaan lähetetä
export function nakyma(d, p) {
  const T = Object.fromEntries(d.pl.map(x => [x.id, { v: 0, n: 0 }])), K = {};
  for (const g of d.pelit) if (g.voitti != null) { const [a, b] = g.maat; T[a].n++; T[b].n++; if (g.voitti >= 0) { const w = g.maat[g.voitti], l = g.maat[1 - g.voitti]; T[w].v++; K[w + ':' + l] = (K[w + ':' + l] || 0) + 1; } }
  return { id: d.id, n: d.n, mina: p, om: d.om, max: MAXP, kutsu: d.kiinni ? null : d.kutsu, kiinni: !!d.kiinni,
    pl: d.pl.filter(x => !x.pois || d.pelit.some(g => g.maat.includes(x.id))).map(x => ({ id: x.id, n: x.n, pois: !!x.pois, v: T[x.id].v, p: T[x.id].n })), K,
    haasteet: d.haa.filter(h => !h.vs || h.vs === p || h.a === p).map(({ id, a, vs, maa, tah, t }) => ({ id, a, vs, maa, tah, t })),
    pelit: d.pelit.map(g => ({ id: g.id, maat: g.maat, tah: g.tah, t: g.t, vuoro: g.vuoro, voitti: g.voitti ?? null, kone: g.kone ?? null, pv: g.pv })) };
}

const T = {
  async luo(v, q) {
    const n = siistiN(q.nimi, 28) || virhe('Anna serverille nimi.'), pn = nimiOk(null, siistiN(q.pelaaja)), s = arpa(1, 12), p = arpa(1, 6), kutsu = await uusiKutsu(v, s), koodi = await uusiOma(v, s, p, pn);
    const d = { id: s, n, om: p, kutsu, kiinni: 0, luotu: Date.now(), pv: Date.now(), pl: [{ id: p, n: pn, h: tiiv(koodi), t: Date.now() }], haa: [], pelit: [] };
    await v.pane('srv/' + s, d, { uusi: 1 }); return { koodi, serveri: nakyma(d, p) };
  },
  // pelkkä linkin avaaminen ei vielä liitä ketään
  async kurkista(v, q) { const d = await kutsulla(v, q.kutsu); return { n: d.n, pl: auki(d).map(p => p.n), taynna: auki(d).length >= MAXP }; },
  async liity(v, q) {
    const d0 = await kutsulla(v, q.kutsu), pn = siistiN(q.pelaaja), p = arpa(1, 6); nimiOk(d0, pn);
    const koodi = await uusiOma(v, d0.id, p, pn), h = tiiv(koodi);
    try {
      const [d] = await muuta(v, d0.id, d => { if (d.kiinni || d.kutsu !== siistiK(q.kutsu)) virhe('Kutsu ei ole enää voimassa.', 404); if (auki(d).length >= MAXP) virhe(`Serveri on täynnä: ${MAXP} pelaajaa.`, 409); nimiOk(d, pn); d.pl.push({ id: p, n: pn, h, t: Date.now() }); d.pv = Date.now(); });
      return { koodi, serveri: nakyma(d, p) };
    } catch (e) { await v.pois('oma/' + h); throw e; }
  },
  async tila(v, q, k) { return { serveri: nakyma(k.d, k.p) }; },
  async haasta(v, q, k) {
    const maa = q.maa === 0 || q.maa === 1 ? q.maa : null, vs = q.vs || null, tah = !!q.tah;
    return teko(v, k, d => {
      if (vs === k.p || vs && !auki(d).some(p => p.id === vs)) virhe('Pelaajaa ei löydy.');
      if (d.haa.length >= MAXH) virhe('Avoimia haasteita on liikaa. Peru jokin ensin.');
      if (d.haa.some(h => h.a === k.p && h.vs === vs && h.tah === tah)) virhe('Sama haaste odottaa jo vastausta.');
      d.haa.push({ id: arpa(1, 6), a: k.p, vs, maa, tah, t: Date.now() });
    });
  },
  async vastaa(v, q, k) {
    let id; const r = await teko(v, k, d => {
      const h = d.haa.find(h => h.id === q.h); if (h?.a === k.p) virhe('Tämä on oma haasteesi.'); if (!h || h.vs && h.vs !== k.p) virhe('Joku muu ehti ottaa haasteen, tai se on peruttu.', 409);
      if (d.pelit.filter(g => g.voitti == null).length >= MAXG) virhe('Keskeneräisiä pelejä on liikaa.');
      const c = h.maa ?? randomInt(2), maat = []; maat[c] = h.a; maat[1 - c] = k.p; d.haa = d.haa.filter(x => x !== h);
      d.pelit.unshift({ id: id = arpa(1, 10), maat, tah: h.tah, t: 0, vuoro: [0, 0], voitti: null, luotu: Date.now(), pv: Date.now() });
    }); return { ...r, peli: id };
  },
  // oma haaste perutaan, itselle tullut hylätään
  async hylkaa(v, q, k) { return teko(v, k, d => { const h = d.haa.find(h => h.id === q.h && (h.a === k.p || h.vs === k.p)); if (h) d.haa = d.haa.filter(x => x !== h); }); },
  async nimea(v, q, k) { return teko(v, k, d => { d.pl.find(p => p.id === k.p).n = nimiOk(d, siistiN(q.nimi), k.p); }); },
  // serverin tekijän työt
  async vaihdaKutsu(v, q, k) { omistaja(k.d, k.p); const uusi = await uusiKutsu(v, k.s); let v0; const r = await teko(v, k, d => { v0 = d.kutsu; d.kutsu = uusi; d.kiinni = 0; }); await v.pois('kutsu/' + v0); return r; },
  async sulje(v, q, k) { omistaja(k.d, k.p); return teko(v, k, d => { d.kiinni = q.kiinni ? 1 : 0; }); },
  async poista(v, q, k) { omistaja(k.d, k.p); if (q.p === k.p) virhe('Et voi poistaa itseäsi.'); let h0; const r = await teko(v, k, d => { const p = d.pl.find(p => p.id === q.p); if (!p) return; h0 = p.h; p.pois = 1; p.h = null; d.haa = d.haa.filter(h => h.a !== p.id && h.vs !== p.id); }); if (h0) await v.pois('oma/' + h0); return r; },
  async uusiKoodi(v, q, k) { if (q.p && q.p !== k.p) omistaja(k.d, k.p); return vaihdaOma(v, k.s, q.p || k.p); },
};
// ---- itse peli. peli/<id> = { t kausi, B kauden alun tila (JSON), v vuorot, l päätökset lennoilla, ed edellinen kausi katselua varten, k viimeksi katsottu kausi, kone maa jonka tietokone pelaa }
// Pelin säännöt ovat pelaajien koneilla: serveri vain säilyttää vuorot ja pitää huolen järjestyksestä
const KONEV = { kone: 1 };
export const tyo = (G, c) => G.voitti != null ? (G.k[c] < G.ed?.t ? 'katso' : 'loppu') : G.ed && G.k[c] < G.ed.t ? 'katso' : !G.v[c] ? 'vuoro' : !G.v[1 - c] ? 'odota' : !G.l[c] ? 'lenna' : G.l[1 - c] ? 'lenna' : 'odota';
const yhteenveto = G => ({ t: G.t, vuoro: [0, 1].map(c => /odota|loppu/.test(tyo(G, c)) ? 1 : 0), voitti: G.voitti, kone: G.kone, pv: G.pv, n: G.n });
async function pelaa(v, q, k, f) {
  const g = k.d.pelit.find(g => g.id === q.g), c = g ? g.maat.indexOf(k.p) : -1; if (c < 0) virhe('Peliä ei löydy.', 404);
  for (let i = 0; i < 20; i++) {
    const x = await v.hae('peli/' + g.id), G = x?.d || { id: g.id, tah: g.tah, s: arpa(2, 8), t: 0, B: null, v: [null, null], l: [null, null], ed: null, k: [-1, -1], kone: null, voitti: null, n: 0 }, ennen = JSON.stringify(G);
    await f?.(G, c); if (x && ennen === JSON.stringify(G)) return { c, G };
    G.n++; G.pv = Date.now(); if (!await v.pane('peli/' + g.id, G, x ? { e: x.e } : { uusi: 1 })) { await new Promise(r => setTimeout(r, 15 + Math.random() * 40 * (i + 1))); continue; }
    const Y = yhteenveto(G); await muuta(v, k.s, d => { const h = d.pelit.find(h => h.id === g.id); if (h && (h.n ?? -1) < Y.n) Object.assign(h, Y); d.pv = Date.now(); }); return { c, G };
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
const teko = async (v, k, f) => { const [d] = await muuta(v, k.s, d => { f(d); d.pv = Date.now(); }); return { serveri: nakyma(d, k.p) }; };
async function kutsulla(v, kutsu) { const o = await v.hae('kutsu/' + siistiK(kutsu)), q = o && await v.hae('srv/' + o.d.s); if (!q || q.d.kiinni || q.d.kutsu !== siistiK(kutsu)) virhe('Kutsu ei ole voimassa. Pyydä kaverilta uusi.', 404); return q.d; }
// uusi oma koodi: vanha lakkaa toimimasta
async function vaihdaOma(v, s, pid) {
  const q = await v.hae('srv/' + s), p = q?.d.pl.find(p => p.id === pid); if (!p || p.pois) virhe('Pelaajaa ei löydy.', 404);
  const koodi = await uusiOma(v, s, pid, p.n), h = tiiv(koodi); let h0; await muuta(v, s, d => { const p = d.pl.find(p => p.id === pid); h0 = p.h; p.h = h; }); if (h0) await v.pois('oma/' + h0); return { koodi, n: p.n };
}
// koko sivun ylläpito (Antti): avain on Netlifyn ympäristömuuttujassa, ei koskaan koodissa eikä repossa
const Y = {
  async lista(v) { const L = (await Promise.all((await v.lista('srv/')).map(k => v.hae(k)))).filter(Boolean).map(q => q.d).sort((a, b) => b.pv - a.pv); return { serverit: L.map(d => ({ id: d.id, n: d.n, kutsu: d.kutsu, kiinni: !!d.kiinni, om: d.om, luotu: d.luotu, pv: d.pv, pelit: d.pelit.length, kesken: d.pelit.filter(g => g.voitti == null).length, pl: auki(d).map(p => ({ id: p.id, n: p.n })) })) }; },
  async koodi(v, q) { return vaihdaOma(v, q.s, q.p); },
  async poista(v, q) { const x = await v.hae('srv/' + q.s); if (x) { for (const g of x.d.pelit) await v.pois('peli/' + g.id); for (const p of x.d.pl) if (p.h) await v.pois('oma/' + p.h); await v.pois('kutsu/' + x.d.kutsu); await v.pois('srv/' + q.s); } return Y.lista(v); },
};

// pyyntö -> [tila, vastaus]
export async function kasittele(v, q, { koodi, yp, ypAvain } = {}) {
  try {
    if (!q || typeof q !== 'object') virhe('Virheellinen pyyntö.');
    if (String(q.teko).startsWith('y:')) { if (!ypAvain || ypAvain.length < 12) virhe('Ylläpito ei ole käytössä. Lisää Netlifyyn ympäristömuuttuja YLLAPITO (vähintään 12 merkkiä).', 503); if (!yp || !sama(yp, ypAvain)) virhe('Väärä ylläpidon salasana.', 401); const f = Object.hasOwn(Y, q.teko.slice(2)) && Y[q.teko.slice(2)]; return f ? [200, await f(v, q)] : virhe('Tuntematon pyyntö.', 404); }
    const f = Object.hasOwn(T, q.teko) && T[q.teko]; if (!f) virhe('Tuntematon pyyntö.', 404);
    return [200, await f(v, q, /^(luo|kurkista|liity)$/.test(q.teko) ? null : await kuka(v, koodi))];
  } catch (e) { if (e instanceof Virhe) return [e.st, { virhe: e.message }]; console.error(e); return [500, { virhe: 'Serveri ei vastaa juuri nyt. Yritä hetken päästä uudestaan.' }]; }
}
