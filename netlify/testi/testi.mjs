// node netlify/testi/testi.mjs : serverin logiikan testit
import assert from 'node:assert/strict'; import { kasittele, MAXP } from '../logiikka.mjs'; import { muisti } from './palvelin.mjs';
const v = muisti(6), AV = 'hyvin-pitka-salasana', T = (teko, q = {}, koodi, yp) => kasittele(v, { teko, ...q }, { koodi, yp, ypAvain: AV }), ok = async (...a) => { const [s, r] = await T(...a); assert.equal(s, 200, JSON.stringify(r)); return r; }, ei = async (st, ...a) => { const [s, r] = await T(...a); assert.equal(s, st, JSON.stringify(r)); assert.ok(r.virhe); return r.virhe; };
const A = await ok('luo', { nimi: 'Antti ja pojat', pelaaja: 'Antti' }), k = A.serveri.kutsu; assert.match(k, /^KUU-\w{4}-\w{4}$/); assert.match(A.koodi, /^ANTTI-\w{4}-\w{4}-\w{4}$/);
assert.deepEqual(await ok('kurkista', { kutsu: k.toLowerCase() }), { n: 'Antti ja pojat', pl: ['Antti'], taynna: false });
await ei(400, 'liity', { kutsu: k, pelaaja: ' antti ' }); await ei(400, 'liity', { kutsu: k, pelaaja: '<>' }); await ei(404, 'liity', { kutsu: 'KUU-AAAA-AAAA', pelaaja: 'X' });
const S = await ok('liity', { kutsu: k, pelaaja: 'Sämi <b>' }); assert.equal(S.serveri.pl[1].n, 'Sämi b'); assert.match(S.koodi, /^SAMIB-/);
await ei(401, 'tila', {}, 'ANTTI-AAAA-AAAA-AAAA'); await ei(401, 'tila'); await ei(401, 'tila', {}, k); const a = A.serveri.mina, s = S.serveri.mina;
// salaisuudet eivät vuoda
for (const r of [await ok('tila', {}, S.koodi), await ok('tila', {}, A.koodi)]) assert.ok(!/"h":/.test(JSON.stringify(r))); assert.ok(![...v.M.values()].some(x => x[0].includes(A.koodi)), 'koodi tallessa selväkielisenä');
// kilpajuoksu: 20 liittyy yhtä aikaa, paikkoja 6
const R = await Promise.all(Array.from({ length: 30 }, (_, i) => T('liity', { kutsu: k, pelaaja: 'P' + i }))), sis = R.filter(r => r[0] === 200); assert.equal(sis.length, MAXP - 2); let d = (await ok('tila', {}, A.koodi)).serveri; assert.equal(d.pl.length, MAXP); assert.equal(new Set(d.pl.map(p => p.id)).size, MAXP);
for (const [, r] of sis) assert.equal((await ok('tila', {}, r.koodi)).serveri.mina, r.serveri.mina); const p3 = sis[0][1], p4 = sis[1][1];
// haasteet
d = (await ok('haasta', { vs: s, maa: 0, tah: true }, A.koodi)).serveri; assert.equal(d.haasteet.length, 1); await ei(400, 'haasta', { vs: s, maa: 1, tah: true }, A.koodi); await ei(400, 'haasta', { vs: a }, A.koodi); await ei(400, 'haasta', { vs: 'eiole' }, A.koodi);
const h = d.haasteet[0].id; assert.equal((await ok('tila', {}, p3.koodi)).serveri.haasteet.length, 0); await ei(409, 'vastaa', { h }, p3.koodi); await ei(400, 'vastaa', { h }, A.koodi);
const g = await ok('vastaa', { h }, S.koodi); assert.deepEqual(g.serveri.pelit[0].maat, [a, s]); assert.equal(g.peli, g.serveri.pelit[0].id); await ei(409, 'vastaa', { h }, S.koodi);
// avoin haaste: viisi yrittää, yksi saa
const av = (await ok('haasta', { maa: null, tah: false }, A.koodi)).serveri.haasteet[0].id, Q = await Promise.all(sis.slice(0, 5).map(x => T('vastaa', { h: av }, x[1].koodi))); assert.equal(Q.filter(x => x[0] === 200).length, 1); assert.equal((await ok('tila', {}, A.koodi)).serveri.pelit.length, 2);
await ok('haasta', { vs: a, tah: true }, S.koodi); d = (await ok('tila', {}, A.koodi)).serveri; await ok('hylkaa', { h: d.haasteet[0].id }, p3.koodi); assert.equal((await ok('tila', {}, A.koodi)).serveri.haasteet.length, 1); assert.equal((await ok('hylkaa', { h: d.haasteet[0].id }, A.koodi)).serveri.haasteet.length, 0);
// peli: vuorot, lennot, seuraava kausi, katselu ja tietokone
{ const gid = g.peli, a9 = (t, q, c) => ok(t, { g: gid, ...q }, c ? S.koodi : A.koodi), P2 = JSON.stringify({ t: 0, p: [{}, {}] }), vu = JSON.stringify({ p: { x: 1 } });
  await ei(404, 'peli', { g: gid }, p3.koodi); let x = await a9('peli', {}, 0); assert.equal(x.c, 0); assert.equal((await a9('peli', {}, 1)).c, 1); assert.equal(x.G.B, null);
  const [i1, i2] = await Promise.all([a9('alku', { B: P2 }, 0), a9('alku', { B: P2 }, 1)]); assert.equal(i1.G.s, i2.G.s); await ei(400, 'vuoro', { g: gid, t: 0, v: 'x' }, A.koodi);
  const nak = async c => (await ok('tila', {}, c ? S.koodi : A.koodi)).serveri.pelit.find(y => y.id === gid).vuoro; await a9('vuoro', { t: 0, v: vu }, 0); assert.deepEqual(await nak(0), [1, 0]); await ei(400, 'kone', { g: gid }, A.koodi);
  x = await a9('vuoro', { t: 0, v: JSON.stringify({ p: { x: 9 } }) }, 0); assert.equal(x.G.v[0].p.x, 1, 'vuoroa ei voi vaihtaa'); x = await a9('lennot', { t: 0, D: [] }, 0); assert.equal(x.G.l[0], null, 'ei lentoja ennen vuoroja'); await a9('vuoro', { t: 0, v: vu }, 1); assert.deepEqual(await nak(1), [0, 0]);
  await Promise.all([a9('lennot', { t: 0, D: [1, 0] }, 0), a9('lennot', { t: 0, D: [] }, 1)]); const B1 = JSON.stringify({ t: 1, p: [{}, {}] }), B2 = JSON.stringify({ t: 1, p: [{}, {}], toinen: 1 }); await ei(400, 'seuraava', { g: gid, t: 0, B: P2 }, A.koodi);
  const r9 = await Promise.all([a9('seuraava', { t: 0, B: B1 }, 0), a9('seuraava', { t: 0, B: B2 }, 1)]); assert.equal(r9[0].G.B, r9[1].G.B, 'vain yksi seuraava kausi'); assert.equal(r9[0].G.t, 1); assert.deepEqual(r9[0].G.ed.l, [[1, 0], []]); await a9('katsottu', { t: 0 }, 0); await a9('vuoro', { t: 1, v: vu }, 0);
  const D0 = Date.now; Date.now = () => D0() + 8 * 864e5; x = await a9('kone', {}, 0); Date.now = D0; assert.deepEqual(x.G.v[1], { kone: 1 }); await a9('lennot', { t: 1, D: [] }, 0); x = await a9('seuraava', { t: 1, B: JSON.stringify({ t: 2, p: [] }) }, 0); assert.deepEqual(x.G.v, [null, { kone: 1 }]); x = await a9('peli', {}, 1); assert.equal(x.G.kone, null);
  await a9('katsottu', { t: 1 }, 0); await a9('vuoro', { t: 2, v: vu }, 0); await a9('lennot', { t: 2, D: [] }, 0); x = await a9('seuraava', { t: 2, B: JSON.stringify({ t: 2, p: [] }), loppu: 1, voitti: 1 }, 0); assert.equal(x.G.voitti, 1); d = (await ok('tila', {}, A.koodi)).serveri; assert.equal(d.pl.find(p => p.id === s).v, 1); assert.equal(d.K[s + ':' + a], 1); }
// tekijän työt
await ei(403, 'poista', { p: p4.serveri.mina }, S.koodi); await ei(403, 'vaihdaKutsu', {}, S.koodi); await ei(403, 'uusiKoodi', { p: a }, S.koodi); await ok('poista', { p: p4.serveri.mina }, A.koodi); await ei(401, 'tila', {}, p4.koodi);
const k2 = (await ok('vaihdaKutsu', {}, A.koodi)).serveri.kutsu; await ei(404, 'kurkista', { kutsu: k }); await ok('kurkista', { kutsu: k2 }); await ok('sulje', { kiinni: 1 }, A.koodi); await ei(404, 'liity', { kutsu: k2, pelaaja: 'Uusi' }); await ok('sulje', { kiinni: 0 }, A.koodi); await ok('liity', { kutsu: k2, pelaaja: 'Uusi' });
const u = await ok('uusiKoodi', { p: s }, A.koodi); await ei(401, 'tila', {}, S.koodi); assert.equal((await ok('tila', {}, u.koodi)).serveri.mina, s); const u2 = await ok('uusiKoodi', {}, u.koodi); await ei(401, 'tila', {}, u.koodi);
await ei(400, 'nimea', { nimi: 'ANTTI' }, u2.koodi); assert.equal((await ok('nimea', { nimi: 'Sami' }, u2.koodi)).serveri.pl.find(p => p.id === s).n, 'Sami');
// ylläpito
await ei(401, 'y:lista'); await ei(401, 'y:lista', {}, null, 'vaara'); assert.equal((await kasittele(v, { teko: 'y:lista' }, { yp: '', ypAvain: '' }))[0], 503); assert.equal((await kasittele(v, { teko: 'y:lista' }, { yp: undefined, ypAvain: undefined }))[0], 503);
const L = (await ok('y:lista', {}, null, AV)).serverit; assert.equal(L[0].kutsu, k2); const y = await ok('y:koodi', { s: L[0].id, p: a }, null, AV); await ei(401, 'tila', {}, A.koodi); await ok('tila', {}, y.koodi);
await ei(404, 'constructor', {}, y.koodi); await ei(404, 'y:constructor', {}, null, AV); assert.equal((await kasittele(v, null))[0], 400);
assert.equal((await ok('y:poista', { s: L[0].id }, null, AV)).serverit.length, 0); await ei(401, 'tila', {}, y.koodi); console.log('serverin testit ok, jäljellä avaimia', [...v.M.keys()]);
