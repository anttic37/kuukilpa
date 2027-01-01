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
const R = await Promise.all(Array.from({ length: 20 }, (_, i) => T('liity', { kutsu: k, pelaaja: 'P' + i }))), sis = R.filter(r => r[0] === 200); assert.equal(sis.length, MAXP - 2); let d = (await ok('tila', {}, A.koodi)).serveri; assert.equal(d.pl.length, MAXP); assert.equal(new Set(d.pl.map(p => p.id)).size, MAXP);
for (const [, r] of sis) assert.equal((await ok('tila', {}, r.koodi)).serveri.mina, r.serveri.mina); const p3 = sis[0][1], p4 = sis[1][1];
// haasteet
d = (await ok('haasta', { vs: s, maa: 0, tah: true }, A.koodi)).serveri; assert.equal(d.haasteet.length, 1); await ei(400, 'haasta', { vs: s, maa: 1, tah: true }, A.koodi); await ei(400, 'haasta', { vs: a }, A.koodi); await ei(400, 'haasta', { vs: 'eiole' }, A.koodi);
const h = d.haasteet[0].id; assert.equal((await ok('tila', {}, p3.koodi)).serveri.haasteet.length, 0); await ei(409, 'vastaa', { h }, p3.koodi); await ei(400, 'vastaa', { h }, A.koodi);
const g = await ok('vastaa', { h }, S.koodi); assert.deepEqual(g.serveri.pelit[0].maat, [a, s]); assert.equal(g.peli, g.serveri.pelit[0].id); await ei(409, 'vastaa', { h }, S.koodi);
// avoin haaste: viisi yrittää, yksi saa
const av = (await ok('haasta', { maa: null, tah: false }, A.koodi)).serveri.haasteet[0].id, Q = await Promise.all(sis.slice(0, 5).map(x => T('vastaa', { h: av }, x[1].koodi))); assert.equal(Q.filter(x => x[0] === 200).length, 1); assert.equal((await ok('tila', {}, A.koodi)).serveri.pelit.length, 2);
await ok('haasta', { vs: a, tah: true }, S.koodi); d = (await ok('tila', {}, A.koodi)).serveri; await ok('hylkaa', { h: d.haasteet[0].id }, p3.koodi); assert.equal((await ok('tila', {}, A.koodi)).serveri.haasteet.length, 1); assert.equal((await ok('hylkaa', { h: d.haasteet[0].id }, A.koodi)).serveri.haasteet.length, 0);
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
