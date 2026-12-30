/* Avaruuskeskus: pelin päänäkymä. Pyöreä 3D-pienoismalli, joka kasvaa pelin mukana, kummallekin maalle oma.
   Keskus.liita(el, tila, {valitse, nimet}), Keskus.kohde(id), Keskus.irti()
   tila = { maa:'us'|'su', osat:{id:{lv,tyo}}, alu:[{r: raketti, x: tuhoutunut}], haudat:[{v, u, n:[nimet]}], nay:[], autot, kuussa }
   Mitat metreinä. Rakettien ja hallien koot ovat oikeat, etäisyydet on puristettu pienoismalliin (arvio).
   Maasto: m/maa_{us,su}.jpg, jos on, ja sen päälle tiet ja kentät koodilla. */
window.Keskus = (() => {
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.147.0/', R = 340, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const load = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.charset = 'utf-8'; s.onload = ok; s.onerror = () => { s.remove(); no(Error(u)); }; document.head.append(s); });
let T, rnd, scene, cam, ctl, el, raf = 0, dirty = true, MAT, o = {}, tila = null, maa = null, maailma, ositus = {}, lisat = {}, PINNAT, RAKM, tayteR, kulku = [], laaja, laajak = {}, lcv2, otex, meri, taivas, taiv = {}, aste = 1, tontit = {}, kasvit, levy, gtex, gcv, kuu, kuuvalo, kuulippu, rengas, aurinko, kohde = null, lento = null, anim = [], nimet = [], maakuva = {}, savut = [];
const nahty = {}, hidas = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const CSS = `#kes3{position:absolute;inset:0;overflow:hidden;touch-action:pan-y;background:radial-gradient(ellipse at 50% 42%,#2b5c68,#0f2c34 78%)}#kes3 canvas{display:block;position:absolute;inset:0;width:100%!important;height:100%!important;outline:0}
#kes3 .km{position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:20px;color:#b3cbc8}
#kes3 .kn{position:absolute;left:0;top:0;min-height:44px;min-width:44px;padding:0;background:none!important;border:0;display:grid;place-items:center;transform-origin:0 0;will-change:transform;cursor:pointer;color:#eef3ea}
#kes3 .kn span{background:#0f2c34e0;border-radius:5px;padding:3px 8px;font:600 16px/1.15 'Sofia Sans Condensed','Arial Narrow',sans-serif;white-space:nowrap;box-shadow:0 0 0 1px #2c5963}#kes3 .kn.ty span{box-shadow:0 0 0 1px #ffd866}#kes3 .kn:hover span,#kes3 .kn:focus-visible span{background:#eef3ea;color:#0f2c34}#kes3.yksi .kn{display:none}`;

/* ---------- geometrian kasaaja: yksi verkko, värit kärjissä ---------- */
const lin = h => new T.Color(h).convertSRGBToLinear();
function Kasa() {
  const S = [0, 1, 2].map(() => ({ P: [], N: [], C: [] })), st = []; let M = new T.Matrix4(), mi = 0;
  const put = (g, col) => { if (g.index) { const q = g.toNonIndexed(); g.dispose(); g = q; } g.applyMatrix4(M); const { P, N, C } = S[mi], p = g.attributes.position.array, n = g.attributes.normal.array, c = lin(col); for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } for (let i = 0; i < p.length; i += 3) C.push(c.r, c.g, c.b); g.dispose(); return A; };
  const A = {
    // pinta: 0 maali ja betoni, 1 lasi, 2 valo
    ma(i) { mi = i; return A; },
    torus(x, y, z, R, r, col, seg = 32, ry) { const g = new T.TorusGeometry(R, r, 8, seg); ry === undefined ? g.rotateX(PI / 2) : g.rotateY(ry); g.translate(x, y, z); return put(g, col); },
    box(x, y, z, w, h, d, col, ry) { const g = new T.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y + h / 2, z); return put(g, col); },
    cyl(x, y, z, r0, r1, h, col, seg = 16) { const g = new T.CylinderGeometry(r1, r0, h, seg); g.translate(x, y + h / 2, z); return put(g, col); },
    pallo(x, y, z, r, col, seg = 16) { const g = new T.SphereGeometry(r, seg, Math.max(6, seg * .6 | 0)); g.translate(x, y, z); return put(g, col); },
    kupu(x, y, z, r, h, col, seg = 20) { const g = new T.SphereGeometry(r, seg, 8, 0, 2 * PI, 0, PI / 2); g.scale(1, h / r, 1); g.computeVertexNormals(); g.translate(x, y, z); return put(g, col); },
    // harjakatto: harja z-akselin suuntaan
    harja(x, y, z, w, h, d, col, ry) { const a = w / 2, b = d / 2, v = [[-a, 0, b], [a, 0, b], [0, h, b], [a, 0, -b], [-a, 0, -b], [0, h, -b], [a, 0, b], [a, 0, -b], [0, h, -b], [a, 0, b], [0, h, -b], [0, h, b], [-a, 0, -b], [-a, 0, b], [0, h, b], [-a, 0, -b], [0, h, b], [0, h, -b]].flat(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); if (ry) g.rotateY(ry); g.translate(x, y, z); return put(g, col); },
    // kaarikatto: kaari x-suunnassa, pituus z
    kaari(x, y, z, w, h, d, col, ry) { const g = new T.CylinderGeometry(1, 1, d, 20, 1, false, -PI / 2, PI); g.rotateX(-PI / 2); g.scale(w / 2, h, 1); g.computeVertexNormals(); if (ry) g.rotateY(ry); g.translate(x, y, z); return put(g, col); },
    palkki(a, b, w, col, w2) { const va = new T.Vector3(...a), vb = new T.Vector3(...b), d = vb.clone().sub(va), l = d.length(), g = new T.BoxGeometry(w, l, w2 || w); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return put(g, col); },
    putki(a, b, r0, r1, col, seg = 12) { const va = new T.Vector3(...a), vb = new T.Vector3(...b), d = vb.clone().sub(va), l = d.length(), g = new T.CylinderGeometry(r1, r0, l, seg); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return put(g, col); },
    // ristikkotorni: neljä pylvästä, vaakakehät ja vinot
    ristikko(x, y, z, w, d, h, col, n, t) { n ||= Math.max(2, Math.round(h / Math.max(w, d) / 1.1)); t ||= Math.max(.35, Math.min(w, d) * .07); const a = w / 2, b = d / 2, q = [[-a, -b], [a, -b], [a, b], [-a, b]]; for (const [u, v] of q) A.box(x + u, y, z + v, t * 1.4, h, t * 1.4, col); for (let i = 0; i <= n; i++) { const yy = y + h * i / n; for (let j = 0; j < 4; j++) { const [u, v] = q[j], [u2, v2] = q[(j + 1) % 4]; A.palkki([x + u, yy, z + v], [x + u2, yy, z + v2], t, col); if (i < n) { const y2 = y + h * (i + 1) / n; (i + j) % 2 ? A.palkki([x + u, yy, z + v], [x + u2, y2, z + v2], t * .8, col) : A.palkki([x + u2, yy, z + v2], [x + u, y2, z + v], t * .8, col); } } } return A; },
    lathe(x, y, z, pts, col, seg = 18) { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg); g.translate(x, y, z); return put(g, col); },
    at(x, y, z, ry, f) { st.push(M); M = M.clone().multiply(new T.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z)); f(A); M = st.pop(); return A; },
    kallista(x, y, z, rx, rz, f) { st.push(M); M = M.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, 0, rz)).setPosition(x, y, z)); f(A); M = st.pop(); return A; },
    // litteä kuvio: vaaka (x, z) tai pysty (x, y), paksuus h
    muoto(pts, h, x, y, z, col, pysty) { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], pysty ? p[1] : -p[1]))), g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); if (!pysty) g.rotateX(-PI / 2); g.translate(x, y, z); return put(g, col); },
    // silta tai rata kahden pisteen välillä samassa tasossa
    silta(a, b, y, w, h, col) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new T.BoxGeometry(w, h, l); g.rotateY(Math.atan2(b[0] - a[0], b[1] - a[1])); g.translate((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); return put(g, col); },
    suurenna(s, f) { st.push(M); M = M.clone().multiply(new T.Matrix4().makeScale(s, s, s)); f(A); M = st.pop(); return A; },
    // kaareva vanne: leveys, korkeus, paksuus
    vanne(x, y, z, w, h, t, col) { const g = new T.TorusGeometry(1, t / Math.max(w / 2, h), 6, 44, PI); g.scale(w / 2, h, Math.max(w / 2, h)); g.computeVertexNormals(); g.translate(x, y, z); return put(g, col); },
    // valmis verkko: P paikat, N normaalit, C yksi väri kolmiota kohti
    verkko({ P, N, C }) { const S0 = S[mi], v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(M); for (let i = 0; i < P.length; i += 3) { v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(M); S0.P.push(v.x, v.y, v.z); v.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize(); S0.N.push(v.x, v.y, v.z); const c = (i / 9 | 0) * 3; S0.C.push(C[c], C[c + 1], C[c + 2]); } return A; },
    mesh() { const g = new T.BufferGeometry(), yh = k => { const a = new Float32Array(S.reduce((n, q) => n + q[k].length, 0)); let o = 0; for (const q of S) { a.set(q[k], o); o += q[k].length; } return new T.BufferAttribute(a, 3); }; g.setAttribute('position', yh('P')); g.setAttribute('normal', yh('N')); g.setAttribute('color', yh('C')); let o = 0; S.forEach((q, i) => { const n = q.P.length / 3; if (n) g.addGroup(o, n, i); o += n; }); const m = new T.Mesh(g, S[1].P.length || S[2].P.length ? PINNAT : MAT); m.castShadow = m.receiveShadow = true; return m; },
    get n() { return S[0].P.length + S[1].P.length + S[2].P.length; }
  };
  return A;
}

/* ---------- värit ---------- */
const V = { val: 0xeeeee6, vaa: 0xd9d6cb, har: 0xa9aaa6, tum: 0x5b6165, mus: 0x2c2f33, ikk: 0x2b4656, bet: 0xbdb8aa, pun: 0xc5402c, ora: 0xd9762b, kel: 0xe2b93b, sin: 0x2f5f8f, ter: 0xc9ccd0, vih: 0x56795a, khaki: 0x8d977f, tii: 0xa6634a, okra: 0xd3b77c, hie: 0xc8ab78, puu: 0x6a4a34, ruo: 0x5d8c4c, tvi: 0x3f6a3d, lip: 0xb3261e };

/* ---------- raketit: hangaarin omat mallit kevennettyinä (m/rak_us.bin ja m/rak_su.bin, tekee tee_lod.py) ---------- */
// red, atl, tit, stn, nov, suk ja uus seisovat pystyssä, sukkula on vaakatasossa nokka +z
const RAK = { us: {}, su: {} }, RKOKO = { us: {}, su: {} };
async function raketit(m) {
  const r = await fetch(`m/rak_${m}.bin`); if (!r.ok) throw Error('raketit ' + m); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  for (const id in H) { const [tr, sk, al] = H[id], q = new Int16Array(b, 4 + n + al, tr * 9), c = new Uint8Array(b, 4 + n + al + tr * 18, tr * 3); let v; const hae = () => v ??= pinta(q, c, sk);
    let h = 0; for (let i = 1; i < q.length; i += 3) h = Math.max(h, q[i]); RKOKO[m][id] = h * sk;
    if (id === 'orb') RAK[m].sukkula = k => k.at(0, 4, 0, 0, k => k.kallista(0, 0, 0, PI / 2, 0, k => k.at(0, -h * sk / 2, 0, PI, k => k.verkko(hae())))).cyl(0, 0, 13, .5, .5, 1.4, 0x2c2f33, 8).cyl(-3.2, 0, -7, .6, .6, 1.4, 0x2c2f33, 8).cyl(3.2, 0, -7, .6, .6, 1.4, 0x2c2f33, 8);
    else RAK[m][id] = id === 'suk' ? k => k.at(0, 0, -6, 0, k => k.verkko(hae())) : k => k.verkko(hae()); }
}
// normaalit: pehmeä kaarevilla pinnoilla, terävä yli 40 asteen kulmissa
function pinta(q, c, sk) {
  const n = q.length / 9, P = new Float32Array(q.length), N = new Float32Array(q.length), F = new Float32Array(n * 3), C = new Float32Array(c.length), K = new Map();
  for (let i = 0; i < q.length; i++) P[i] = q[i] * sk; for (let i = 0; i < c.length; i++) C[i] = Math.pow(c[i] / 255, 2.2);
  const av = j => (q[j] + 32768) * 4294967296 + (q[j + 1] + 32768) * 65536 + q[j + 2] + 32768;
  for (let i = 0; i < n; i++) { const a = i * 9, x = P[a + 3] - P[a], y = P[a + 4] - P[a + 1], z = P[a + 5] - P[a + 2], u = P[a + 6] - P[a], v = P[a + 7] - P[a + 1], w = P[a + 8] - P[a + 2]; F[i * 3] = y * w - z * v; F[i * 3 + 1] = z * u - x * w; F[i * 3 + 2] = x * v - y * u; for (let j = 0; j < 3; j++) { const k = av(a + j * 3), L = K.get(k); L ? L.push(i) : K.set(k, [i]); } }
  const pit = i => Math.hypot(F[i * 3], F[i * 3 + 1], F[i * 3 + 2]) || 1, L = Float32Array.from({ length: n }, (_, i) => pit(i));
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = i * 9 + j * 3; let x = 0, y = 0, z = 0; for (const o of K.get(av(a))) if (F[i * 3] * F[o * 3] + F[i * 3 + 1] * F[o * 3 + 1] + F[i * 3 + 2] * F[o * 3 + 2] > .77 * L[i] * L[o]) { x += F[o * 3]; y += F[o * 3 + 1]; z += F[o * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; N[a] = x / l; N[a + 1] = y / l; N[a + 2] = z / l; }
  return { P, N, C };
}

/* ---------- pienet apurit ---------- */
// laatikkotalo: katto, ikkunanauhat
const talo = (k, x, z, w, h, d, col, q = {}) => { k.box(x, 0, z, w, h, d, col).box(x, h, z, w + .8, .7, d + .8, q.katto || V.har); if (q.ikk !== 0) for (let y = q.y0 || 2.6; y < h - 1.6; y += q.dy || 3.6) k.box(x, y, z, w + .25, q.ih || 1.5, d + .25, q.ikkv || V.ikk); if (q.ovi) k.box(x + (q.ovi[0] || 0), 0, z + d / 2 + .15, q.ovi[1] || 4, q.ovi[2] || 3, .4, V.tum); return k; };
const lippu = (k, x, z, h, m, puoli) => { k.cyl(x, 0, z, .22, .14, h, V.val, 6).pallo(x, h, z, .3, V.kel, 6); const y = puoli ? h * .5 : h - 3.4; if (m === 'us') { k.box(x + 2.6, y, z, 5, 3, .15, V.val).box(x + 2.6, y + 2.3, z, 5, .7, .16, V.lip).box(x + 2.6, y + .9, z, 5, .7, .16, V.lip).box(x + 2.6, y - .2, z, 5, .5, .16, V.lip).box(x + 1.1, y + 1.5, z, 2, 1.5, .18, V.sin); } else { k.box(x + 2.6, y, z, 5, 3, .15, V.lip).box(x + 1, y + 2, z, .9, .6, .18, V.kel); } };
const auto = (k, x, z, ry, col) => k.at(x, 0, z, ry, k => k.box(0, .3, 0, 1.9, .8, 4.4, col).box(0, 1.1, -.2, 1.7, .7, 2.2, V.ikk));
const AV = [0xb8402f, 0x3f6f8f, 0xe8e4d6, 0x2f3a3f, 0xd8b23c, 0x7f9a8a, 0x8a5a3c];
const lautanen = (k, x, z, r, h, ry = .5) => { k.cyl(x, 0, z, r * .34, r * .22, h * .55, V.val, 10).box(x, h * .55, z, r * .5, r * .3, r * .5, V.har); k.kallista(x, h * .55 + r * .25, z, -.7, 0, k => k.at(0, 0, 0, ry, k => { k.lathe(0, 0, 0, [[.01, 0], [r * .5, r * .08], [r * .8, r * .22], [r, r * .38]], V.val, 20).lathe(0, 0, 0, [[r, r * .38], [r * .8, r * .2], [r * .5, r * .06], [.01, -.02]], V.vaa, 20); for (let i = 0; i < 3; i++) k.palkki([cos(i * 2.1) * r * .6, r * .14, sin(i * 2.1) * r * .6], [0, r * .75, 0], r * .03, V.har); k.cyl(0, r * .7, 0, r * .07, r * .05, r * .12, V.har, 8); })); };
const nosturi = k => { k.box(0, 0, 0, 5, .8, 5, V.bet).ristikko(0, .8, 0, 1.8, 1.8, 38, V.kel, 12, .22).box(0, 38.8, 0, 2.6, 2.4, 2.6, V.kel); };
const puomi = k => { k.ristikko(0, 0, 0, 1.2, 1.2, 0.01, V.kel, 1, .2); k.palkki([0, 1.2, 0], [26, 1.2, 0], .7, V.kel).palkki([0, 1.2, 0], [-9, 1.2, 0], .9, V.kel).box(-8, -.6, 0, 3, 2.2, 2, V.har).palkki([0, 6, 0], [24, 1.6, 0], .2, V.tum).palkki([0, 6, 0], [-8, 1.6, 0], .2, V.tum).box(0, 1.2, 0, .8, 5, .8, V.kel).palkki([17, 1, 0], [17, -13, 0], .14, V.tum).box(17, -14.2, 0, 1, 1.2, 1, V.mus); };
const sailio = (k, x, z, r, col = V.val) => { k.pallo(x, r * 1.15, z, r, col, 18); for (let i = 0; i < 6; i++) k.palkki([x + cos(i) * r * .8, 0, z + sin(i) * r * .8], [x + cos(i) * r * .75, r * .9, z + sin(i) * r * .75], r * .08, V.har); };

/* ---------- osat: paikka [x, z, kierto], säde, tasot, maan maalaus ---------- */
const OSAT = { us: {}, su: {} };
{
  const U = OSAT.us, S = OSAT.su, tie = (g, P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  const kentta = (g, x, z, w, d, c) => { g.fillStyle = c; g.fillRect(x - w / 2, z - d / 2, w, d); }, ymp = (g, x, z, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
  const BET = '#c9c4b6', ASF = '#565b5e', SBET = '#b7b09f', ruudut = (g, x, z, w, d, n) => { g.strokeStyle = '#ffffff55'; g.lineWidth = .25; g.beginPath(); for (let i = 0; i <= n; i++) { const xx = x - w / 2 + w * i / n; g.moveTo(xx, z - d / 2); g.lineTo(xx, z + d / 2); } g.stroke(); };
  const parkki = (k, n, x0, z0, m) => { for (let i = 0; i < n; i++) auto(k, x0 + (i % 7) * 3.4, z0 + (i / 7 | 0) * 7, 0, m === 'su' ? [0x2f3a3f, 0x6d7f6a, 0xd9d5c8, 0x7d2f26][i % 4] : AV[(i * 3) % 7]); };

  /* ===== Yhdysvallat: rannikko, vihreä, valkoiset hallit ===== */
  U.johto = { p: [-190, -25, 0], r: 46, n: [30, -22], lv: [
    k => { talo(k, 0, 0, 38, 8.5, 13, V.val, { ovi: [0, 5, 3.4] }); lippu(k, -14, 16, 16, 'us'); },
    k => { talo(k, -26, -6, 14, 16, 46, V.val, { ovi: 0 }); k.box(-26, 16.7, -18, 6, 2.6, 8, V.har); },
    k => { talo(k, 8, -24, 22, 34, 20, V.val, { katto: V.sin }); k.box(8, 34.7, -24, 8, 3, 8, V.har).cyl(8, 37.7, -24, .25, .1, 12, V.pun, 6); }],
    maa(g, lv) { kentta(g, 4, 22, 54, 20, ASF); ruudut(g, 4, 22, 48, 16, 14); kentta(g, 0, 9.5, 12, 5, BET); },
    lisa: { autot: { avain: t => t.autot, tee: (k, t) => parkki(k, t.autot, -18, 18.5, 'us') } } };
  U.halli = { p: [-100, -185, 0], r: 78, n: [-66, 40], lv: [
    k => { k.box(-40, 0, 34, 34, 11, 44, V.vaa).kaari(-40, 11, 34, 34, 7, 44, V.ter).box(-40, 0, 56.2, 22, 10, .5, V.tum); },
    k => { talo(k, 30, 36, 64, 30, 42, V.val, { dy: 9, y0: 20, ih: 1 }); k.box(62.2, 0, 36, .5, 24, 20, V.tum); },
    k => { k.box(0, 0, -18, 104, 160, 66, V.val).box(0, 160, -18, 106, 1.5, 68, V.har).box(0, 0, -18, 104.6, 10, 66.6, V.har); for (const z of [-34, -2]) k.box(52.2, 0, z, .6, 139, 22, V.tum).box(52.5, 139, z, .6, 3, 24, V.har); for (const z of [-34, -2]) k.box(-52.2, 0, z, .6, 139, 22, V.tum); k.box(30, 161.5, -18, 14, 5, 14, V.har).box(52.4, 96, 21, .5, 30, 18, V.sin).box(52.5, 110, 21, .5, 3, 18, V.lip).box(52.5, 102, 21, .5, 3, 18, V.val); }],
    maa(g, lv) { kentta(g, -40, 66, 40, 20, BET); if (lv > 1) kentta(g, 78, 30, 30, 60, BET); if (lv > 2) { kentta(g, 70, -18, 40, 76, BET); kentta(g, 0, 26, 120, 22, BET); } } };
  U.paja = { p: [-80, -12, 0], r: 48, n: [34, -24], lv: [
    k => talo(k, -14, 4, 40, 10, 22, V.val, { ovi: [0, 5, 3.4] }),
    k => { talo(k, 22, -4, 30, 24, 38, V.val, { dy: 10, y0: 15, ih: .9 }); k.box(22, 0, 15.2, 14, 16, .5, V.tum); },
    k => { talo(k, -14, -22, 44, 18, 14, V.val); k.cyl(42, 0, -18, 3, 3, 30, V.val, 10).cyl(42, 30, -18, 3.4, 3.4, 1, V.pun, 10); }],
    maa(g, lv) { kentta(g, 0, 24, 70, 16, ASF); ruudut(g, 0, 24, 60, 12, 16); if (lv > 1) kentta(g, 22, 22, 22, 14, BET); },
    lisa: { autot: { avain: t => Math.min(10, t.autot), tee: (k, t) => parkki(k, Math.min(10, t.autot), -26, 21, 'us') } } };
  U.astro = { p: [-175, 95, 0], r: 44, n: [-30, -24], lv: [
    k => { talo(k, 0, 0, 26, 7, 12, V.vaa, { katto: V.tii, ovi: [0, 3, 3] }); },
    k => { k.box(-22, 0, -24, 24, 9, 34, V.val).kaari(-22, 9, -24, 24, 6, 34, V.sin); k.box(14, 0, 22, 18, .5, 9, V.sin).box(14, .5, 22, 16.6, .1, 7.6, 0x6fc3d6); },
    k => { k.cyl(20, 0, -22, 15, 15, 9, V.val, 28).kupu(20, 9, -22, 15, 5, V.ter, 28).box(20, 0, -6.8, 5, 4, .5, V.tum); }],
    maa(g, lv) { kentta(g, 0, 10, 30, 8, BET); if (lv > 1) kentta(g, 14, 22, 24, 14, BET); if (lv > 2) ymp(g, 20, -22, 19, BET); } };
  U.valvomo = { p: [32, -118, 0], r: 42, n: [-30, 20], lv: [
    k => { k.kupu(-16, 0, 10, 11, 8, V.bet, 20).box(-16, 0, 20, 5, 4, 4, V.bet).box(-16, 0, 22.1, 2.4, 3, .3, V.tum).cyl(-22, 5, 6, .12, .12, 9, V.har, 5); },
    k => { talo(k, 12, 6, 34, 15, 26, V.val, { ikk: 0, ovi: [0, 5, 3.4] }); k.box(12, 6, 19.2, 30, 1.2, .4, V.ikk); k.cyl(24, 15.7, 0, .15, .1, 12, V.har, 5); },
    k => { talo(k, 10, -22, 50, 19, 18, V.val, { dy: 4.5 }); k.box(10, 19.7, -22, 44, 4, 8, V.har); }],
    maa(g, lv) { ymp(g, -16, 10, 16, BET); if (lv > 1) { kentta(g, 12, 26, 40, 12, ASF); ruudut(g, 12, 26, 36, 9, 10); } } };
  U.antenni = { p: [84, -112, 0], r: 40, lv: [k => lautanen(k, 0, 0, 13, 18, .6)], maa(g) { ymp(g, 0, 0, 12, BET); } };
  U.museo = { p: [-80, 190, 0], r: 46, n: [-30, -26], lv: [
    k => { k.cyl(0, 0, 0, 13, 13, 6, 0x9fc0cc, 24).cyl(0, 6, 0, 15.5, 15.5, .9, V.val, 24).cyl(0, 6.9, 0, 6, 5, 1.6, V.val, 16); for (let i = 0; i < 12; i++) k.box(cos(i * PI / 6) * 13, 0, sin(i * PI / 6) * 13, .6, 6, .6, V.val, -i * PI / 6); lippu(k, 22, 22, 16, 'us'); }],
    maa(g) { ymp(g, 0, 0, 19, BET); g.fillStyle = BET; g.beginPath(); g.ellipse(10, -4, 44, 30, 0, -.9, 1.5); g.lineTo(0, 0); g.fill(); },
    lisa: { nay: { avain: t => t.nay.join(), tee: (k, t) => nayttely(k, t, 'us') } } };
  U.hangaari = { p: [60, 150, 0], r: 40, n: [30, -22], lv: [
    k => { k.box(0, 0, 0, 46, 12, 34, 0xcfd8c8).harja(0, 12, 0, 48, 7, 36, V.har, PI / 2).box(0, 0, 17.2, 34, 10.5, .5, V.tum); for (let i = -3; i < 4; i++) k.box(i * 4.6, 0, 17.5, .25, 10.5, .2, V.har); k.box(-27, 0, 4, 8, 6, 20, 0xcfd8c8).box(-27, 6, 4, 8.6, .5, 20.6, V.har); }],
    maa(g) { kentta(g, 0, 30, 58, 26, BET); ruudut(g, 0, 30, 58, 26, 6); } };
  U.asema = { p: [-150, 240, 0], r: 46, n: [34, -20], lv: [
    k => { talo(k, 0, 0, 60, 26, 34, V.val, { dy: 11, y0: 17, ih: 1, katto: V.sin }); k.box(0, 7, 0, 60.4, 2.2, 34.4, V.sin).box(-12, 0, 17.2, 18, 18, .5, V.tum).box(22, 0, 17.2, 8, 5, .5, V.ikk); talo(k, 40, 6, 18, 9, 22, V.val); }],
    maa(g) { kentta(g, 4, 28, 80, 20, BET); } };
  U.mat = { p: [52, 32, 0], r: 34, n: [-26, -18], lv: [
    k => { for (let i = -2; i < 3; i++) for (const z of [-12, 12]) k.box(i * 9, 0, z, .7, 14, .7, V.pun); for (let i = -2; i < 3; i++) k.palkki([i * 9, 14, -12], [i * 9, 14, 12], .6, V.pun); for (const z of [-12, 12]) k.palkki([-18, 14, z], [18, 14, z], .6, V.pun); k.box(0, 0, 0, 40, .6, 28, V.bet); },
    k => { k.box(0, 0, 0, 38, 13.5, 25, V.vaa); for (let i = -2; i < 2; i++) k.at(i * 9.5 + 4.75, 13.5, 0, 0, k => k.harja(0, 0, 0, 9.5, 3.2, 25, V.sin, 0)); k.cyl(24, 0, -6, 1.3, 1, 26, V.har, 10).cyl(24, 26, -6, 1.2, 1.2, 1.2, V.pun, 10).cyl(-25, 0, 6, 3.2, 3.2, 9, V.val, 14).kupu(-25, 9, 6, 3.2, 2, V.val, 14); }],
    maa(g) { kentta(g, 0, 2, 54, 40, BET); } };
  U.tankit = { p: [100, -22, 0], r: 26, n: [-18, 14], lv: [k => { for (const z of [-7, 7]) k.at(0, 4.2, z, 0, k => k.putki([-11, 0, 0], [11, 0, 0], 3.6, 3.6, V.val, 16).pallo(-11, 0, 0, 3.6, V.val, 12).pallo(11, 0, 0, 3.6, V.val, 12)).box(-7, 0, z, 1.4, 2.4, 6, V.bet).box(7, 0, z, 1.4, 2.4, 6, V.bet); sailio(k, 15, 16, 4.5); k.palkki([-14, 1, -7], [-14, 1, 16], .5, V.har).palkki([-14, 1, 16], [15, 1, 16], .5, V.har); }],
    maa(g) { kentta(g, 2, 3, 44, 40, BET); } };
  U.hu = { p: [30, -280, 0], r: 44, n: [-34, 22], lv: [
    k => { sailio(k, -20, 0, 9); sailio(k, 4, -8, 9); k.box(22, 0, 10, 12, 5, 8, V.vaa); },
    k => { sailio(k, 26, -12, 9); sailio(k, -8, 18, 7); sailio(k, 14, 16, 7, 0xdfe7ea); for (const x of [-30, -24]) k.cyl(x, 0, 22, 2.4, 2.4, 17, V.val, 12).kupu(x, 17, 22, 2.4, 2, V.val, 12); k.palkki([-20, 1.2, 0], [26, 1.2, -12], .6, V.har).palkki([4, 1.2, -8], [14, 1.2, 16], .6, V.har).ristikko(34, 0, 12, 2.4, 2.4, 22, V.pun, 6).palkki([34, 22, 12], [34, 28, 12], .2, V.pun); }],
    maa(g) { g.fillStyle = BET; g.beginPath(); g.ellipse(0, 4, 44, 30, 0, 0, 7); g.fill(); g.strokeStyle = '#8f8a7c'; g.lineWidth = 1; g.stroke(); } };
  U.kiito = { p: [-285, 5, 0], r: 0, sade: 30, n: [22, 96], lv: [
    k => { k.box(2, 0, 90, 4, 2.6, 7, V.kel).box(2, 2.6, 91, 3, 1.6, 3, V.kel).box(-6, 0, 60, 3.4, 2.4, 6, V.ora).cyl(-6, .2, 56.6, 1.3, 1.3, 3.2, V.tum, 10); for (let i = 0; i < 5; i++) k.cyl(-10 + i * 5, 0, 40, .5, .1, 1.2, V.ora, 6); },
    k => { k.at(0, 0, 96, PI, k => RAK.us.sukkula(k)); k.box(20, 0, 60, 10, 5, 14, V.val).box(20, 5, 60, 10.6, .5, 14.6, V.har); k.ristikko(20, 0, 20, 3, 3, 14, V.pun, 4).box(20, 14, 20, 5, 3, 5, V.val).box(20, 14.6, 20, 5.2, 1.4, 5.2, V.ikk); }],
    maa(g, lv) { const a = lv > 1 ? -138 : 30; g.fillStyle = '#b3aa98'; g.fillRect(-16, a - 4, 32, 146 - a + 8); g.fillStyle = '#4c5154'; g.fillRect(-12, a, 24, 142 - a); g.strokeStyle = '#f2f2ec'; g.lineWidth = .7; g.setLineDash([9, 7]); g.beginPath(); g.moveTo(0, a + 8); g.lineTo(0, 136); g.stroke(); g.setLineDash([]); g.fillStyle = '#f2f2ec'; for (let i = -4; i < 5; i++) { g.fillRect(i * 2.4 - .6, 128, 1.2, 9); if (lv > 1) g.fillRect(i * 2.4 - .6, -134, 1.2, 9); } if (lv > 1) { g.fillStyle = BET; g.fillRect(12, 40, 22, 40); } } };
  U.rect = { p: [92, 266, 0], r: 54, n: [-40, -34], lv: [
    k => rectenna(k, 0, .45), k => rectenna(k, .45, 1)],
    maa(g, lv) { g.fillStyle = '#6f8a5e'; g.beginPath(); g.ellipse(0, 0, 56, 44, 0, 0, 7); g.fill(); g.fillStyle = '#3f4f47'; g.beginPath(); g.ellipse(0, 0, 52, 40, 0, PI / 2, lv > 1 ? PI * 2.5 : PI / 2 + PI * 2 * .45); g.lineTo(0, 0); g.fill(); } };
  U.kivi = hautausmaa('us', [-228, 176, 0]);
  U.majakka = { p: [203, 186, 0], r: 12, lv: [k => { for (let i = 0; i < 5; i++) k.cyl(0, i * 8, 0, 3.6 - i * .4, 3.2 - i * .4, 8, i % 2 ? V.mus : V.val, 14); k.cyl(0, 40, 0, 2.6, 2.6, .6, V.mus, 14).cyl(0, 40.6, 0, 1.5, 1.5, 3, 0xf4e7a0, 10).cyl(0, 43.6, 0, 2, .2, 2, V.mus, 10); k.box(8, 0, 6, 8, 4, 6, V.val).harja(8, 4, 6, 9, 2.4, 7, V.tii, PI / 2); }], maa(g) { ymp(g, 0, 0, 8, '#d9cfa9'); } };
  // alustat
  U.p_atl = { p: [175, 70, 0], r: 34, n: [-26, 20], lv: [k => { k.box(0, 0, 0, 12, 4, 9, V.bet).box(-14, 0, 0, 16, 2, 6, V.bet).palkki([-22, 0, 0], [-8, 4, 0], 6, V.bet, 1).box(9, 0, 0, 6, 1.5, 7, V.tum).kupu(-34, 0, -22, 8, 5.5, V.bet, 16); },
      k => { valom(k, 14, 14); valom(k, 14, -14); valom(k, -16, 14); k.box(-18, 0, -16, 9, 3.5, 6, V.val).box(-18, 3.5, -16, 9.4, .3, 6.4, V.har); sailio(k, 23, -20, 3.2); sailio(k, 23, 20, 3.2, 0xdfe7ea); },
      k => { ukkosm(k, -8, 25, 48); ukkosm(k, 24, -8, 48); vesit(k, -27, 23, 20, 4.5); valli(k, -27, -12, 1.4, 14); }],
    maa(g) { ymp(g, 0, 0, 27, BET); kentta(g, -20, 0, 30, 9, BET); tie(g, [[6, 0], [26, 0]], 6, '#3a3d3f'); tie(g, [[0, -14], [0, -24]], 2.6, '#77706a'); },
    lisa: { torni: { avain: t => t.tuho === 'atl' ? 'x' : 'o', tee: (k, t) => t.tuho === 'atl' ? raunio(k, 30, V.pun, 6) : k.ristikko(0, 0, -19, 7, 7, 34, V.pun, 9).box(0, 34, -19, 8, 2, 8, V.pun).box(0, 0, -19, 9, 1.2, 9, V.tum).ristikko(5, 4, 3.6, 1.2, 1.2, 25, V.har, 10, .16).palkki([5, 26, 3.6], [1.4, 24, .6], .3, V.har) },
      rak: { avain: t => t.tuho !== 'atl' && t.rak.atl ? 1 : '', pop: 1, tee: k => k.at(0, 5.2, 0, 0, RAK.us.atl) } } };
  U.p_tit = { p: [170, -60, 0], r: 34, n: [-26, -20], lv: [k => { k.box(0, 0, 0, 13, 4.5, 11, V.bet).box(0, 0, 14, 8, 2, 20, V.bet).box(-11, 0, 0, 9, 1.5, 7, V.tum); k.box(-30, 0, 20, 12, 4, 8, V.bet).box(-30, 4, 20, 12.5, .4, 8.5, V.har); },
      k => { valom(k, 16, -12); valom(k, -14, -16); valom(k, 17, 24); sailio(k, 25, 6, 3.4); sailio(k, 25, -4, 3.4, 0xdfe7ea); k.box(-30, 0, 8, 10, 3.5, 6, V.val).box(-30, 3.5, 8, 10.4, .3, 6.4, V.har); },
      k => { ukkosm(k, 12, -25, 52); ukkosm(k, -16, 29, 52); vesit(k, 27, 23, 20, 4.5); valli(k, -22, -12, 1.4, 10); }],
    maa(g) { ymp(g, 0, 0, 27, BET); kentta(g, 0, 18, 12, 30, BET); tie(g, [[-6, 0], [-26, 0]], 6, '#3a3d3f'); },
    lisa: { torni: { avain: t => t.tuho === 'tit' ? 'x' : 'o', tee: (k, t) => t.tuho === 'tit' ? raunio(k, 34, V.val, 7) : (() => { for (let i = 0; i < 6; i++) k.ristikko(0, 4.5 + i * 6.2, 7, 6, 5, 6.2, i % 2 ? V.val : V.pun, 2, .3); k.box(0, 41.7, 6, 7, 2, 7, V.pun).ristikko(-5.5, 4.5, -3, 1.6, 1.6, 29, V.har, 10, .18).palkki([-5.5, 30, -3], [-1.6, 28, -.6], .3, V.har); })() },
      rak: { avain: t => t.tuho !== 'tit' && t.rak.tit ? 1 : '', pop: 1, tee: k => k.at(0, 5.9, 0, 0, RAK.us.tit) } } };
  U.p_stn = { p: [122, -218, 0], r: 62, n: [44, 36], lv: [k => { k.cyl(0, 0, 0, 56, 36, 12, V.bet, 8); k.box(0, 0, 0, 16, 12.2, 110, V.tum).box(0, 12, -9, 36, .4, 50, 0xa7a294); },
      k => { sailio(k, -46, 46, 8); sailio(k, 44, 48, 6.5, 0xdfe7ea); valom(k, -52, -30, 40); valom(k, 52, -30, 40); valom(k, -59, 10, 40); valom(k, 59, 12, 40); },
      k => { ukkosm(k, 48, -44, 150); ukkosm(k, -48, -44, 150); ukkosm(k, -20, 58, 150); vesit(k, 24, 57, 34, 7); }],
    maa(g) { ymp(g, 0, 0, 62, '#bdb39a'); tie(g, [[0, -60], [0, 62]], 16, '#4a4743'); },
    lisa: { torni: { avain: t => t.tuho === 'stn' ? 'x' : 'o', tee: (k, t) => t.tuho === 'stn' ? k.at(0, 12, -14, 0, k => raunio(k, 60, V.pun, 12)) : k.at(0, 12, 0, 0, k => { k.box(0, 0, -8, 40, 8, 48, V.har).box(0, 8, -8, 40.6, .5, 48.6, V.tum); for (const [x, z] of [[-16, -28], [16, -28], [-16, 12], [16, 12]]) k.box(x, -12, z, 5, 12, 5, V.tum); k.ristikko(0, 8.5, -22, 11, 11, 108, V.pun, 18, .55); for (let i = 0; i < 9; i++) k.box(0, 8.5 + 9 + i * 11, -22, 12, .8, 12, V.har).palkki([0, 8.5 + 12 + i * 11, -16.5], [0, 8.5 + 12 + i * 11, -5 - (i > 5 ? 2.5 : 0)], 1.6, V.pun, 2.4); k.box(0, 116.5, -22, 9, 4, 9, V.pun).palkki([0, 120.5, -22], [0, 126, 4], 1.4, V.pun).palkki([0, 120.5, -22], [0, 124, -34], 1.4, V.pun).cyl(0, 120.5, -22, .2, .1, 14, V.har, 5); }) },
      rak: { avain: t => t.tuho !== 'stn' && t.rak.stn ? 1 : '', pop: 1, tee: k => k.at(0, 23.6, 0, 0, RAK.us.stn) } } };
  U.tontti = { p: [172, 0, 0], r: 22, lv: [k => { for (const [x, z] of [[-14, -10], [14, -10], [-14, 10], [14, 10]]) k.cyl(x, 0, z, .18, .18, 2.2, V.pun, 5).box(x + .7, 1.5, z, 1.4, .7, .1, V.ora); k.box(0, 0, 0, 5, 2.4, 3, V.vaa).box(0, 2.4, 0, 5.4, .3, 3.4, V.har); auto(k, 9, 4, .4, 0x3f6f8f); }], maa(g) { kentta(g, 0, 0, 30, 22, '#cdbb8e'); } };
  U.tiet = { runko: [[[-20, 340], [-20, 110], [-20, -60], [-55, -118]], [[-20, 20], [-205, 20]], [[-20, -60], [132, -60]]],
    johto: [[[-190, 20], [-190, 6]]], paja: [[[-80, 20], [-80, 12]]], astro: [[[-150, 20], [-150, 70], [-170, 80]]], museo: [[[-20, 190], [-58, 190]]], hangaari: [[[-20, 178], [60, 178]]], asema: [[[-20, 268], [-146, 268]]], mat: [[[-20, 60], [52, 60], [52, 52]]], valvomo: [[[-20, -60], [20, -88]]], antenni: [[[60, -60], [84, -96]]], tankit: [[[100, -60], [100, -44]]],
    p_tit: [[[132, -60], [146, -60]]], p_atl: [[[132, -60], [132, 70], [150, 70]]], p_stn: [[[132, -60], [132, -150]]], hu: [[[60, -210], [40, -250]]], kiito: [[[-205, 20], [-262, 20]]], rect: [[[60, 178], [80, 216]]], kivi: [[[-205, 20], [-242, 58], [-240, 120], [-228, 146]]], majakka: [[[132, 70], [132, 150], [196, 180]]], tontti: [[[132, -60], [132, 0], [156, 0]]],
    erik: { p_stn: g => { const P = [[-45, -203], [30, -203], [70, -215], [118, -216]]; tie(g, P, 34, '#cbbd97'); tie(g, P, 9, '#789a5e'); } } };

  /* ===== Neuvostoliitto: aro, hiekka, betoni, rautatie ===== */
  const KEL = 0xd9c58e, HAR = 0xbfbcae, PAN = 0xcfc8b4;
  S.johto = { p: [-178, 140, 0], r: 46, n: [30, -24], lv: [
    k => { k.box(0, 0, 0, 34, 8, 12, KEL).harja(0, 8, 0, 14, 4, 36, V.tii, PI / 2); for (let y = 2.4; y < 7; y += 3.2) k.box(0, y, 0, 34.25, 1.4, 12.25, V.ikk); for (let i = -2; i < 3; i++) k.cyl(i * 2.6, 0, 6.8, .4, .4, 6.5, V.val, 8); k.box(0, 6.5, 6.8, 13, 1.2, 1.6, V.val); lippu(k, -14, 16, 15, 'su'); },
    k => { talo(k, -28, -4, 13, 15, 46, PAN, { dy: 3.1 }); },
    k => { talo(k, 6, -24, 26, 30, 18, KEL, { dy: 3.4 }); k.box(6, 30.7, -24, 12, 8, 10, KEL).box(6, 38.7, -24, 6, 6, 6, KEL).cyl(6, 44.7, -24, 1.6, .15, 12, KEL, 8).pallo(6, 57.2, -24, .9, V.lip, 8); }],
    maa(g) { kentta(g, 2, 22, 50, 18, SBET); ruudut(g, 2, 22, 50, 18, 10); },
    lisa: { autot: { avain: t => Math.round(t.autot * .6), tee: (k, t) => parkki(k, Math.round(t.autot * .6), -14, 19, 'su') } } };
  S.halli = { p: [-60, -22, 0], r: 82, n: [70, 30], lv: [
    k => { k.box(40, 0, 0, 52, 14, 24, 0xb9a98c).harja(40, 14, 0, 25, 5, 53, V.tum, PI / 2).box(66.2, 0, 0, .5, 11, 9, V.tum); for (let i = 0; i < 6; i++) k.box(18 + i * 8.6, 6, 0, 3, 5, 24.3, V.ikk); },
    k => { k.box(-22, 0, 0, 72, 24, 34, PAN).box(-22, 24, 0, 73, 1, 35, V.har).box(-22, 16, 0, 72.3, 4, 34.3, V.ikk).box(-22, 25, 0, 60, 3, 10, PAN).box(-22, 25.6, 0, 60.3, 1.6, 10.3, V.ikk).box(14.2, 0, 8, .5, 18, 12, V.tum); },
    k => { k.box(-108, 0, -6, 96, 58, 52, PAN).box(-108, 58, -6, 97, 1.2, 53, V.har); for (const y of [20, 38]) k.box(-108, y, -6, 96.3, 5, 52.3, V.ikk); k.box(-108, 0, 30, 96, 16, 22, 0xb9b3a2).box(-108, 16, 30, 97, .8, 23, V.har).box(-156.2, 0, -6, .5, 44, 30, V.tum).box(-108, 59.2, -6, 70, 5, 12, PAN).box(-108, 60.4, -6, 70.3, 2.4, 12.3, V.ikk); }],
    maa(g, lv) { kentta(g, 44, 18, 60, 12, SBET); if (lv > 1) kentta(g, -22, 24, 78, 14, SBET); if (lv > 2) kentta(g, -168, -6, 26, 60, SBET); } };
  S.paja = { p: [-60, 66, 0], r: 44, n: [-34, -8], lv: [
    k => talo(k, -12, 0, 38, 9, 18, PAN, { ovi: [0, 5, 3.2] }),
    k => { k.box(24, 0, -4, 28, 22, 30, PAN).box(24, 22, -4, 29, .8, 31, V.har).box(24, 14, -4, 28.3, 4, 30.3, V.ikk).box(24, 0, 11.2, 12, 14, .5, V.tum); },
    k => { talo(k, -14, 20, 42, 16, 14, KEL, { dy: 3.3 }); k.cyl(40, 0, 18, 1.6, 1.2, 28, 0xa6634a, 10); }],
    maa(g) { kentta(g, 0, 8, 76, 44, SBET); ruudut(g, 0, 8, 76, 44, 9); } };
  S.astro = { p: [-88, 204, 0], r: 44, n: [30, -26], lv: [
    k => { k.box(0, 0, 0, 16, 5, 11, 0x7fa086).harja(0, 5, 0, 13, 4, 18, V.tii, PI / 2).box(0, 0, 5.7, 2.2, 3, .3, V.val).box(-5, 2, 5.7, 2.4, 1.6, .2, V.val).box(5, 2, 5.7, 2.4, 1.6, .2, V.val); },
    k => { talo(k, -26, -8, 40, 12, 13, KEL, { dy: 3.4 }); k.box(-26, 0, -1.2, 8, 4, 1.6, V.val); },
    k => { k.cyl(22, 0, -20, 14, 14, 11, PAN, 24).cyl(22, 11, -20, 14.6, 13, 2.4, V.har, 24).box(22, 6, -20, 28.4, 2, 6, V.ikk).box(22, 0, -5.8, 5, 4, .5, V.tum); }],
    maa(g, lv) { kentta(g, 0, 10, 26, 8, SBET); if (lv > 2) ymp(g, 22, -20, 18, SBET); } };
  S.valvomo = { p: [72, 104, 0], r: 42, n: [-30, -22], lv: [
    k => { k.kupu(-14, 0, 8, 14, 5, 0xb9a36f, 16).box(-14, 0, 18, 8, 4, 8, V.bet).box(-14, 0, 22.1, 3, 3, .3, V.tum); for (const x of [-18, -10]) k.cyl(x, 4, 6, .25, .25, 4, V.tum, 6).box(x, 8, 6, 1, .6, .6, V.tum); },
    k => { talo(k, 14, 4, 30, 9, 16, PAN, { ovi: [0, 4, 3] }); k.ristikko(26, 9.7, 0, 1.6, 1.6, 22, V.pun, 8, .16); for (let i = 0; i < 3; i++) k.palkki([23, 22 + i * 3.4, 0], [29, 22 + i * 3.4, 0], .14, V.har); },
    k => { talo(k, 12, -20, 44, 15, 14, KEL, { dy: 3.4 }); }],
    maa(g, lv) { ymp(g, -14, 8, 17, '#b9a877'); if (lv > 1) kentta(g, 14, 16, 36, 8, SBET); } };
  S.antenni = { p: [2, -112, 0], r: 40, lv: [k => lautanen(k, 0, 0, 13, 18, 2.4)], maa(g) { ymp(g, 0, 0, 12, SBET); } };
  S.museo = { p: [-236, 44, 0], r: 46, n: [26, 28], lv: [
    k => { k.box(0, 0, 0, 26, 7, 14, KEL).harja(0, 7, 0, 16, 4.4, 28, V.vih, PI / 2); for (let i = -2; i < 3; i++) k.cyl(i * 3, 0, 8, .45, .45, 6.4, V.val, 8); k.box(0, 6.4, 8, 15, 1, 2, V.val); lippu(k, -18, 18, 15, 'su'); }],
    maa(g) { kentta(g, 8, 16, 56, 26, SBET); ruudut(g, 8, 16, 56, 26, 8); },
    lisa: { nay: { avain: t => t.nay.join(), tee: (k, t) => nayttely(k, t, 'su') } } };
  S.hangaari = { p: [36, 236, 0], r: 40, n: [-32, -20], lv: [
    k => { k.kaari(0, 0, 0, 44, 15, 36, 0x9aa79a, 0).box(0, 0, 18.1, 28, 10.5, .4, V.tum); for (let i = -4; i < 5; i++) k.kaari(0, 0, i * 4, 44.5, 15.2, .5, 0x7d8a80, 0); k.box(28, 0, 0, 10, 5, 16, PAN).box(28, 5, 0, 10.6, .5, 16.6, V.har); }],
    maa(g) { kentta(g, 0, 30, 54, 26, SBET); ruudut(g, 0, 30, 54, 26, 6); } };
  S.asema = { p: [-236, -92, 0], r: 46, n: [34, 24], lv: [
    k => { k.box(0, 0, 0, 56, 28, 36, PAN).box(0, 28, 0, 57, 1, 37, V.har).box(0, 18, 0, 56.3, 5, 36.3, V.ikk).box(0, 7, 0, 56.4, 2, 36.4, V.lip).box(10, 0, 18.2, 18, 18, .5, V.tum); talo(k, -38, 8, 16, 9, 20, KEL); }],
    maa(g) { kentta(g, 0, 28, 80, 20, SBET); } };
  S.mat = { p: [22, 128, 0], r: 32, n: [-24, 18], lv: [
    U.mat.lv[0],
    k => { k.box(0, 0, 0, 38, 13.5, 25, PAN); for (let i = -2; i < 2; i++) k.at(i * 9.5 + 4.75, 13.5, 0, 0, k => k.harja(0, 0, 0, 9.5, 3.2, 25, V.tum, 0)); k.cyl(24, 0, -6, 1.5, 1.1, 30, 0xa6634a, 10).cyl(-25, 0, 6, 3.2, 3.2, 9, V.har, 14).kupu(-25, 9, 6, 3.2, 2, V.har, 14); }],
    maa(g) { kentta(g, 0, 2, 54, 40, SBET); } };
  S.tankit = { p: [150, -84, 0], r: 26, n: [-18, 16], lv: [k => { for (const z of [-7, 7]) k.at(0, 4, z, 0, k => k.putki([-11, 0, 0], [11, 0, 0], 3.4, 3.4, HAR, 16).pallo(-11, 0, 0, 3.4, HAR, 12).pallo(11, 0, 0, 3.4, HAR, 12)).box(-7, 0, z, 1.4, 2.2, 6, V.bet).box(7, 0, z, 1.4, 2.2, 6, V.bet); for (let i = 0; i < 3; i++) k.at(-16 + i * 9, 0, 17, 0, k => k.box(0, 1, 0, 8, 2.6, 2.8, V.vih).cyl(0, 1.4, 0, 1.3, 1.3, .01, V.vih).putki([-3.6, 2.6, 0], [3.6, 2.6, 0], 1.5, 1.5, 0x6d7a6f, 10)); }],
    maa(g) { kentta(g, 0, 3, 44, 40, SBET); } };
  S.hu = { p: [232, -122, 0], r: 44, n: [-34, 22], lv: [
    k => { sailio(k, -20, 0, 9, HAR); sailio(k, 4, -8, 9, HAR); k.box(22, 0, 10, 12, 5, 8, PAN); },
    k => { sailio(k, 26, -12, 9, HAR); sailio(k, -8, 18, 7, HAR); sailio(k, 14, 16, 7, V.val); for (const x of [-30, -24]) k.cyl(x, 0, 22, 2.4, 2.4, 17, HAR, 12).kupu(x, 17, 22, 2.4, 2, HAR, 12); k.palkki([-20, 1.2, 0], [26, 1.2, -12], .6, V.tum).palkki([4, 1.2, -8], [14, 1.2, 16], .6, V.tum).ristikko(34, 0, 12, 2.4, 2.4, 22, V.pun, 6); }],
    maa(g) { g.fillStyle = SBET; g.beginPath(); g.ellipse(0, 4, 44, 30, 0, 0, 7); g.fill(); } };
  S.kiito = { p: [-292, 0, 0], r: 0, sade: 30, n: [22, 96], lv: [
    U.kiito.lv[0],
    k => { k.at(0, 0, 96, PI, k => RAK.su.sukkula(k)); k.box(20, 0, 60, 12, 6, 16, PAN).box(20, 6, 60, 12.6, .5, 16.6, V.har); k.box(20, 0, 20, 5, 12, 5, PAN).box(20, 12, 20, 7, 3, 7, PAN).box(20, 12.6, 20, 7.2, 1.4, 7.2, V.ikk); }],
    maa(g, lv) { const a = lv > 1 ? -140 : 30; g.fillStyle = '#b8ad95'; g.fillRect(-15, a - 3, 30, 146 - a + 6); g.strokeStyle = '#8c8475'; g.lineWidth = .3; g.beginPath(); for (let z = a; z < 143; z += 6) { g.moveTo(-15, z); g.lineTo(15, z); } g.moveTo(0, a); g.lineTo(0, 143); g.stroke(); g.fillStyle = '#f2f2ec'; for (let i = -4; i < 5; i++) { g.fillRect(i * 2.4 - .6, 128, 1.2, 9); if (lv > 1) g.fillRect(i * 2.4 - .6, -134, 1.2, 9); } if (lv > 1) { g.fillStyle = SBET; g.fillRect(12, 40, 24, 40); } } };
  S.rect = { p: [212, 196, 0], r: 54, n: [-40, -34], lv: [k => rectenna(k, 0, .45), k => rectenna(k, .45, 1)], maa(g, lv) { g.fillStyle = '#b79f6f'; g.beginPath(); g.ellipse(0, 0, 56, 44, 0, 0, 7); g.fill(); g.fillStyle = '#4a4a40'; g.beginPath(); g.ellipse(0, 0, 52, 40, 0, PI / 2, lv > 1 ? PI * 2.5 : PI / 2 + PI * 2 * .45); g.lineTo(0, 0); g.fill(); } };
  S.kivi = hautausmaa('su', [126, 218, 0]);
  S.vesitorni = { p: [-200, 222, 0], r: 12, lv: [k => { k.ristikko(0, 0, 0, 6, 6, 20, V.tum, 5, .3).cyl(0, 20, 0, 4.6, 5.6, 7, 0xa9a08a, 12).cyl(0, 27, 0, 5.8, .3, 3, 0x8c3b2c, 12); for (let i = 0; i < 7; i++) k.at(-40 + i * 9, 0, 34 + (i % 2) * 5, 0, k => k.cyl(0, 0, 0, .3, .2, 3, V.puu, 5).cyl(0, 2.4, 0, 1.6, .2, 9, 0x6f8f4f, 7)); }], maa() { } };
  // Gagarinin alusta: tulppaani ja liekkikuilu
  S.p_atl = { p: [168, 40, 0], r: 46, n: [-30, -34], lv: [k => { k.box(-22, 0, 0, 44, 9, 16, V.bet).palkki([-64, 0, 0], [-44, 9, 0], 9, V.bet, 16).box(8, 0, 0, 22, 9, 30, V.bet).box(8, 9, 0, 22, .5, 30, 0xa9a394); k.palkki([19, 9, 0], [62, .3, 0], 1, 0x9b9482, 30).box(40, 0, -15.5, 44, 7, 1, V.bet).box(40, 0, 15.5, 44, 7, 1, V.bet); k.kupu(-70, 0, 28, 10, 4, 0xb9a36f, 14); },
      k => { valom(k, -30, 22, 26); valom(k, -30, -22, 26); valom(k, 30, 27, 26); valom(k, 30, -27, 26); sailio(k, -46, 22, 3.6); k.box(-48, 0, -20, 12, 4, 8, V.bet).box(-48, 4, -20, 12.4, .3, 8.4, V.tum); },
      k => { for (const z of [-34, 34]) ukkosm(k, -6, z, 60); vesit(k, -40, -37, 22, 5); k.kupu(-36, 0, 38, 7, 4, V.bet, 14); }],
    maa(g) { kentta(g, -6, 0, 86, 22, SBET); g.fillStyle = '#6f6a5e'; g.beginPath(); g.moveTo(18, -15); g.lineTo(64, -22); g.lineTo(64, 22); g.lineTo(18, 15); g.fill(); g.fillStyle = '#3b3833'; g.beginPath(); g.ellipse(34, 0, 14, 11, 0, 0, 7); g.fill(); },
    lisa: { torni: { avain: t => t.tuho === 'atl' ? 'x' : 'o', tee: (k, t) => t.tuho === 'atl' ? k.at(12, 9, 0, 0, k => raunio(k, 30, V.vih, 8)) : k.at(12, 9, 0, 0, k => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * PI / 2 + PI / 4, k => { k.palkki([9.5, 0, 0], [2.6, 19, 0], 1.5, V.vih, 2.6).palkki([9.5, 0, 1.6], [2.6, 19, 0], .4, V.vih).palkki([9.5, 0, -1.6], [2.6, 19, 0], .4, V.vih).box(9.5, 0, 0, 3.4, 1.6, 4.4, V.tum).box(2.9, 18.6, 0, 1.6, 1.2, 3.6, V.vih); }); k.ristikko(-6.4, 0, 0, 2.2, 2.2, 31, V.vih, 9, .22).palkki([-6.4, 30, 0], [-1.5, 31, 0], .4, V.vih).ristikko(0, 0, 7.4, 1.8, 1.8, 16, V.vih, 5, .2); }) },
      rak: { avain: t => t.tuho !== 'atl' && t.rak.atl ? 1 : '', pop: 1, tee: k => k.at(12, 10.4, 0, 0, RAK.su.atl) } } };
  S.p_tit = { p: [90, -200, 0], r: 44, n: [36, 26], lv: [k => { k.box(0, 0, 0, 22, 5, 22, V.bet).box(0, 5, 0, 12, .4, 12, V.tum); k.box(-34, 0, 22, 12, 5, 9, V.bet); },
      k => { valom(k, 26, -12, 28); valom(k, -24, -34, 28); valom(k, -24, 6, 28); valom(k, 20, 23, 28); sailio(k, 35, 5, 3.8); sailio(k, 35, -6, 3.8, 0xdfe7ea); },
      k => { for (const [x, z] of [[-30, -30], [30, 30]]) ukkosm(k, x, z, 96); vesit(k, -12, 37, 22, 5); k.kupu(27, 0, -35, 7, 4, V.bet, 14); }],
    maa(g) { ymp(g, 0, 0, 34, SBET); for (const a of [.6, 2.7, 4.8]) { g.save(); g.rotate(a); g.fillStyle = '#5b574d'; g.fillRect(8, -5, 38, 10); g.restore(); } },
    lisa: { torni: { avain: t => t.tuho === 'tit' ? 'x' : 'o', tee: (k, t) => t.tuho === 'tit' ? k.at(0, 5, -16, 0, k => raunio(k, 50, 0x8fa3ad, 10)) : k.at(0, 0, -19, 0, k => { k.box(0, 0, 0, 20, 4, 14, V.tum).ristikko(-6.5, 4, 0, 6, 12, 58, 0x8fa3ad, 9, .4).ristikko(6.5, 4, 0, 6, 12, 58, 0x8fa3ad, 9, .4); for (let i = 1; i < 6; i++) k.box(0, 4 + i * 10.5, 4, 19, .7, 16, V.har); k.box(0, 62, 0, 20, 3, 13, 0x8fa3ad).palkki([0, 65, 0], [0, 68, 16], 1.2, V.kel); }) },
      rak: { avain: t => t.tuho !== 'tit' && t.rak.tit ? 1 : '', pop: 1, tee: k => k.at(0, 6.6, 0, 0, RAK.su.tit) } } };
  S.p_stn = { p: [-128, -186, 0], r: 60, n: [46, 40], lv: [k => { k.cyl(0, 0, 0, 30, 26, 6, V.bet, 24).cyl(0, 6, 0, 11, 11, .5, V.tum, 24); k.box(46, 0, 0, 10, 5, 14, V.bet); },
      k => { valom(k, 36, -22, 40); valom(k, -38, 24, 40); valom(k, 20, 38, 40); valom(k, -8, -42, 40); sailio(k, 52, 24, 6); sailio(k, 53, -24, 6, 0xdfe7ea); },
      k => { for (const [x, z] of [[-44, -44], [44, -44], [-44, 44], [44, 44]]) ukkosm(k, x, z, 150); vesit(k, -57, 6, 30, 6); k.kupu(0, 0, 55, 9, 5, V.bet, 16); }],
    maa(g) { ymp(g, 0, 0, 52, SBET); for (const a of [PI / 2, PI / 2 + 2.094, PI / 2 + 4.189]) { g.save(); g.rotate(a); g.fillStyle = '#5b574d'; g.beginPath(); g.moveTo(10, -7); g.lineTo(56, -11); g.lineTo(56, 11); g.lineTo(10, 7); g.fill(); g.restore(); } },
    lisa: { torni: { avain: t => t.tuho === 'stn' ? 'x' : 'o', tee: (k, t) => t.tuho === 'stn' ? k.at(-20, 6, -8, 0, k => raunio(k, 70, 0x9aa79a, 14)) : k.at(-24, 0, -10, .4, k => { k.box(0, 0, 0, 22, 6, 22, V.tum).ristikko(0, 6, 0, 16, 16, 118, 0x9aa79a, 14, .6); for (let i = 1; i < 10; i++) k.box(5, 6 + i * 12, 3, 20, .8, 16, V.har); k.box(0, 124, 0, 18, 5, 18, 0x9aa79a).palkki([0, 129, 0], [16, 134, 6], 1.4, V.kel); }) },
      rak: { avain: t => t.tuho !== 'stn' && t.rak.stn ? 1 : '', pop: 1, tee: k => k.at(0, 8, 0, 0, RAK.su.stn) } } };
  S.tontti = { p: [150, -20, 0], r: 22, lv: [k => { for (const [x, z] of [[-14, -10], [14, -10], [-14, 10], [14, 10]]) k.cyl(x, 0, z, .18, .18, 2.2, V.pun, 5); k.box(0, 0, 0, 6, 2.6, 3, 0x7fa086).harja(0, 2.6, 0, 3.4, 1, 6.4, V.tum, PI / 2); auto(k, 9, 4, .4, 0x6d7f6a); }], maa(g) { kentta(g, 0, 0, 30, 22, '#c4a86f'); } };
  const rata = (g, P) => { tie(g, P, 6.4, '#a89878'); g.setLineDash([.9, 1.7]); tie(g, P, 4.4, '#5f5142'); g.setLineDash([]); tie(g, P, 2.6, '#3b3632'); tie(g, P, 1.8, '#a89878'); };
  S.tiet = { runko: [[[-130, 340], [-130, 150], [-60, 96], [-60, 4]], [[-130, 150], [-160, 150]]],
    johto: [[[-160, 150], [-176, 158]]], astro: [[[-130, 214], [-96, 214]]], museo: [[[-130, 150], [-200, 76], [-224, 62]]], hangaari: [[[-130, 268], [36, 268]]], valvomo: [[[-60, 96], [50, 112]]], asema: [[[-130, 150], [-196, 20], [-232, -62]]], mat: [[[-60, 96], [20, 150]]], kivi: [[[36, 268], [100, 268], [126, 246]]], kiito: [[[-224, 62], [-268, 50]]], rect: [[[50, 112], [170, 180]]], hu: [[[150, -62], [200, -110]]], tankit: [[[92, -22], [150, -62]]], antenni: [[[-10, -40], [0, -98]]], vesitorni: [[[-160, 150], [-196, 214]]],
    erik: { runko: g => rata(g, [[-8, -22], [92, -22]]), halli: (g, lv) => { if (lv > 1) rata(g, [[-74, 4], [-74, 52]]); }, p_atl: g => rata(g, [[92, -22], [112, -14], [124, 40], [168, 40]]), p_tit: g => rata(g, [[60, -22], [78, -60], [86, -180]]), p_stn: g => { rata(g, [[-226, -28], [-226, -150], [-190, -186], [-150, -186]]); rata(g, [[-218, -28], [-218, -146], [-186, -178], [-150, -178]]); }, tontti: g => rata(g, [[92, -22], [136, -20]]), paja: g => rata(g, [[-8, -22], [10, 10], [-30, 62]]) } };
}
// alustat A, B ja C: torni ja raketti vaihtuvat lennon mukaan, alustan runko pysyy. Siirto = [x, y] oman tornin nollakohtaan
{ const LK = { red: 'atl', atlb: 'atl', titb: 'tit', nov: 'stn', suk: 'stn', uus: 'stn' }, SI = { us: { p_atl: [0, 4], p_tit: [0, 4.5], p_stn: [0, 12] }, su: { p_atl: [12, 9], p_tit: [0, 5], p_stn: [0, 6] } }, YR = { us: { p_atl: [0, 5.2], p_tit: [0, 5.9], p_stn: [0, 23.6] }, su: { p_atl: [12, 10.4], p_tit: [0, 6.6], p_stn: [0, 8] } };
  for (const m of ['us', 'su']) { const D = OSAT[m], IDS = ['p_atl', 'p_tit', 'p_stn'], TOR = Object.fromEntries(IDS.map(i => [i.slice(2), D[i].lisa.torni.tee])); IDS.forEach((id, i) => { const oma = id.slice(2), lk = t => { const r = t.alu?.[i]?.r; return LK[r] || r || oma; }, ero = (t, A) => { const a = 'p_' + lk(t); return [A[m][id][0] - A[m][a][0], A[m][id][1] - A[m][a][1]]; };
    D[id].lisa = { torni: { avain: t => t.alu?.[i]?.x ? 'x' : lk(t), tee: (k, t) => { if (t.alu?.[i]?.x) return TOR[oma](k, { tuho: oma }); const c = lk(t), [x, y] = ero(t, SI); if (t.alu[i].r === 'uus' && m === 'us') return k; if (t.alu[i].r === 'red' && m === 'su') { const y0 = YR.su.p_atl[1] + SI.su[id][1] - SI.su.p_atl[1], X = SI.su[id][0]; return k.cyl(X, 0, 0, 5, 4.2, y0 - 1.2, V.bet, 20).cyl(X, y0 - 1.2, 0, 2.2, 1.3, 1.2, V.tum, 12).ristikko(X - 4.2, 0, 0, 1.8, 1.8, y0 + 21, 0x2f6b45, 14, .2).palkki([X - 4.2, y0 + 17, 0], [X - 1, y0 + 17, 0], .5, 0x2f6b45, .5).box(X + 9, 0, 6, 5, 3, 7, V.khaki); } k.at(x, y, 0, 0, k => TOR[c](k, { tuho: null })); } },
      rak: { avain: t => t.alu?.[i]?.x ? '' : t.alu?.[i]?.r || '', pop: 1, tee: (k, t) => { const c = 'p_' + lk(t), r = t.alu[i].r, y = YR[m][c][1] + SI[m][id][1] - SI[m][c][1]; k.at(SI[m][id][0], r === 'uus' && m === 'us' ? SI[m][id][1] : y, 0, 0, RAK[m][r]); } } }; }); } }
// vastaanotinkenttä: ruudukko vinoja verkkopaneeleita, osuus a..b
function rectenna(k, a, b) { let n = 0; const P = []; for (let z = -36; z <= 36; z += 6) for (let x = -48; x <= 48; x += 6) if ((x / 50) ** 2 + (z / 38) ** 2 < 1) P.push([x, z]); P.sort((p, q) => Math.atan2(p[0], p[1]) - Math.atan2(q[0], q[1])); P.slice(P.length * a | 0, P.length * b | 0).forEach(([x, z]) => { k.box(x, 0, z, .3, 2.6, .3, V.har).palkki([x, 1.4, z + 2], [x, 3.6, z - 2], 5.4, 0x6f7480, .22); }); if (b >= 1) k.box(0, 0, 0, 6, 4, 5, V.val).box(0, 4, 0, 6.4, .4, 5.4, V.har); }
// museon piha: näyttelyesine jokaisesta saavutuksesta
function nayttely(k, t, m) { const us = m === 'us', on = g => t.nay.includes(g), jal = (x, z, r = 2.2) => k.cyl(x, 0, z, r, r, 1.2, V.bet, 12), P = us ? [[26, -16], [36, -2], [38, 14], [28, 26], [14, 32]] : [[-12, 22], [2, 24], [16, 24], [30, 22], [22, 8]];
  if (on('sat')) { const [x, z] = P[0]; jal(x, z); k.cyl(x, 1.2, z, .15, .15, 5, V.har, 6); if (us) k.kallista(x, 7, z, .5, .3, k => k.cyl(0, -1, 0, .28, .28, 2, V.ter, 10).cyl(0, 1, 0, .28, .05, .6, V.mus, 10)); else { k.pallo(x, 7, z, 1, V.ter, 14); for (let i = 0; i < 4; i++) k.palkki([x, 7, z], [x + cos(i * 1.57 + .5) * 3, 5.2, z + sin(i * 1.57 + .5) * 3], .08, V.ter); } }
  if (on('orb')) { const [x, z] = P[1]; jal(x, z, 2.6); if (us) k.cyl(x, 1.2, z, .95, .35, 2.4, V.mus, 14).cyl(x, 3.6, z, .35, .28, .8, V.mus, 10); else k.cyl(x, 1.2, z, 1.2, 1, .8, V.har, 12).pallo(x, 3.2, z, 1.25, V.ter, 16); }
  if (on('pin')) { const [x, z] = P[2]; jal(x, z, 2.6); k.cyl(x, 2.2, z, .7, .7, 1.2, V.ter, 10).cyl(x, 3.4, z, .1, .1, 2, V.har, 5).box(x, 5.2, z, 2, .1, 1.4, V.sin); for (let i = 0; i < 3; i++) k.palkki([x, 2.4, z], [x + cos(i * 2.1) * 1.9, 1.25, z + sin(i * 2.1) * 1.9], .14, V.har); }
  if (on('kav')) { const [x, z] = P[3]; jal(x, z, 1.8); k.cyl(x, 1.2, z, .32, .25, .95, V.val, 8).cyl(x, 2.15, z, .42, .36, .8, V.val, 8).pallo(x, 3.25, z, .34, V.val, 10).box(x, 3.25, z + .25, .4, .3, .2, V.kel); }
  if (on('las')) { const [x, z] = P[4]; jal(x, z, 3.4); k.cyl(x, 2.4, z, 1.7, 1.7, 1.3, V.kel, 8).cyl(x, 3.7, z, 1.3, 1.1, 1.6, V.ter, 10); for (let i = 0; i < 4; i++) k.palkki([x + cos(i * 1.57 + .8) * 1.5, 2.8, z + sin(i * 1.57 + .8) * 1.5], [x + cos(i * 1.57 + .8) * 3, 1.25, z + sin(i * 1.57 + .8) * 3], .16, V.kel); k.cyl(x + 4.6, 0, z + 2, .08, .08, 4, V.val, 5).box(x + 5.5, 3, z + 2, 1.8, 1.1, .08, us ? V.sin : V.lip); }
}
// hautausmaa: jokaiselle menehtyneelle oma kivi, nimi ja vuosi. Hillitty; lippu puolitangossa
function hautausmaa(m, p) { const us = m === 'us'; return { p, r: 36, lv: [k => hautapiha(k, m)], maa(g) { g.fillStyle = us ? '#6f9348' : '#8b9a58'; g.beginPath(); g.rect(-29, -23, 58, 46); g.fill(); g.strokeStyle = us ? '#d8d2c0' : '#c9bd9c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 27); g.lineTo(0, -12); g.moveTo(-22, 17); g.lineTo(22, 17); g.stroke(); },
  lisa: { haudat: { avain: t => (t.haudat || []).map(q => q.v + q.n.join() + q.u).join('|'), tee: (k, t) => hautaL(t).forEach((q, i) => hautakivi(k, i, q, m)) } } }; }
const hautaL = t => (t.haudat || []).flatMap(q => q.n.map(n => ({ n, v: q.v, u: q.u }))).slice(-32);
// kivet kahdessa korttelissa käytävän molemmin puolin, vanhimmat edessä
const hautaP = i => { const s = i % 8, x = [-5.4, 5.4, -11, 11, -16.6, 16.6, -22.2, 22.2][s]; return [x, 9.5 - (i / 8 | 0) * 6.6]; };
function hautakivi(k, i, q, m) { const [x, z] = hautaP(i), c = m === 'us' ? 0xf0efe8 : 0x74777a; k.at(x, 0, z, 0, k => { k.box(0, 0, 0, 3.9, .35, 1.7, 0xb9b6aa); if (m === 'us') k.box(0, .3, 0, 3.2, 3, .7, c).at(0, 3.3, 0, 0, k => k.muoto(Array.from({ length: 13 }, (_, i) => [cos(i * PI / 12) * 1.6, sin(i * PI / 12) * 1.1]), .7, 0, 0, -.35, c, 1)); else k.box(0, .3, 0, 3.2, 4, .8, c).muoto(Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, r = i % 2 ? .24 : .58; return [cos(a) * r, sin(a) * r]; }), .12, 0, 3.55, .4, V.lip, 1);
  k.box(0, 0, 2.3, 2.6, .25, 2.8, m === 'us' ? 0x64873f : 0x7d7466); if (q.u) for (let j = 0; j < 9; j++) k.pallo(cos(j * 2.4) * .28 * Math.sqrt(j), .5, 1.5 + sin(j * 2.4) * .28 * Math.sqrt(j), .24, [0xc23a3a, 0xf3efe6, 0xe3b63c][j % 3], 6); else k.pallo(.9, .4, 1.3, .22, m === 'us' ? 0xf3efe6 : 0xc23a3a, 6); }); }
function hautapiha(k, m) { const us = m === 'us', mu = us ? 0xdad6ca : 0x9c958a; for (const [x, z, w, d] of [[0, -23, 58, .9], [-29, 0, .9, 46], [29, 0, .9, 46], [-17, 23, 24, .9], [17, 23, 24, .9]]) k.box(x, 0, z, w, 1.5, d, mu).box(x, 1.5, z, w + .5, .3, d + .5, us ? 0xc2beb2 : 0x857e74); for (const s of [-1, 1]) k.box(s * 4.6, 0, 23, 1.7, 4.4, 1.7, mu).box(s * 4.6, 4.4, 23, 2.2, .5, 2.2, us ? 0xc2beb2 : 0x857e74);
  if (us) { k.box(0, 0, -18, 18, .7, 5, 0xc9c5b8).box(0, .7, -18.6, 15, 6.4, 1.3, 0x35393d).box(0, .7, -18.6, 16.4, .8, 2.2, 0x4b4f52).box(0, 7.1, -18.6, 15.6, .4, 1.8, 0x4b4f52); k.cyl(0, .7, -15.8, 1.3, 1.6, .8, 0x9a968a, 16).ma(2).cyl(0, 1.5, -15.8, .4, .04, 1.4, 0xffb445, 8).ma(0); }
  else { k.box(0, 0, -17.5, 11, 1, 7, 0x8f887c).box(0, 1, -17.5, 6.5, 1.4, 4.6, 0x7a746a).cyl(0, 2.4, -17.5, 1.7, 1, 15, 0x9aa0a3, 4).cyl(0, 17.4, -17.5, 1, .02, 1.8, 0xc9cdd0, 4).ma(2).cyl(0, 1, -13.2, .5, .04, 1.4, 0xffb445, 8).ma(0); }
  lippu(k, us ? 11 : 9, -16, 15, m, 1); for (const [x, z] of [[-25, -19], [-18, -19.5], [22, -19.5], [25.5, -14], [-25.5, 19], [25, 19]]) us ? k.cyl(x, 0, z, .35, .25, 3, V.puu, 6).pallo(x, 5.4, z, 3, 0x436c34, 9).pallo(x + 1.3, 6.8, z + .6, 2, 0x4d7a3a, 8) : k.cyl(x, 0, z, .28, .16, 8, 0xe2ded2, 6).kupu(x, 3.6, z, 1.9, 7, 0x6f8f4f, 9); }
// nimet kiviin
function hautanimet(g) { const v = g.children.find(c => c.userData.nimet), av = JSON.stringify(hautaL(tila)); if (v?.userData.nimet === av) return; if (v) { g.remove(v); v.geometry.dispose(); v.material.map.dispose(); v.material.dispose(); } const L = hautaL(tila); if (!L.length) return; const us = maa === 'us', c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'), P = [], U = [], I = []; x.textAlign = 'center'; x.fillStyle = us ? '#2c2e30' : '#f1eee4';
  L.forEach((q, i) => { const cx = i % 4 * 256 + 128, cy = (i / 4 | 0) * 128, [hx, hz] = hautaP(i), y = us ? 1.95 : 1.8, z = hz + (us ? .37 : .42), n = P.length / 3; let f = 58; do x.font = `600 ${f}px Georgia,serif`; while (x.measureText(q.n || 'Astronautti').width > 236 && --f > 20); x.fillText(q.n || 'Astronautti', cx, cy + 58); x.font = '40px Georgia,serif'; x.fillText(us ? '✦ ' + q.v : q.v, cx, cy + 108); P.push(hx - 1.5, y - .75, z, hx + 1.5, y - .75, z, hx + 1.5, y + .75, z, hx - 1.5, y + .75, z); const u0 = i % 4 / 4, v1 = 1 - (i / 4 | 0) / 8; U.push(u0, v1 - .125, u0 + .25, v1 - .125, u0 + .25, v1, u0, v1); I.push(n, n + 1, n + 2, n, n + 2, n + 3); });
  const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); ge.setIndex(I); const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; const me = new T.Mesh(ge, new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); me.userData = { koriste: 1, nimet: av }; me.renderOrder = 4; g.add(me); }
// alustan kehitys (vaiheet 2 ja 3): valonheitinmasto, ukkosmasto, sammutusveden torni, suojavalli. Sijoittelu on arvio.
const valom = (k, x, z, h = 24) => { k.ristikko(x, 0, z, 1.3, 1.3, h, V.har, Math.max(4, Math.round(h / 4)), .14).box(x, h, z, 5, 1.8, 1.2, 0xf6efc8).box(x, h + 1.8, z, 5.4, .3, 1.6, V.tum); };
const ukkosm = (k, x, z, h) => { k.ristikko(x, 0, z, h / 44, h / 44, h, V.har, Math.round(h / 6), h / 500).cyl(x, h, z, .2, .05, h * .1, V.har, 5); };
const vesit = (k, x, z, h = 22, r = 5) => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.palkki([x + cos(a) * r * .9, 0, z + sin(a) * r * .9], [x + cos(a) * r * .6, h, z + sin(a) * r * .6], .5, V.har); } k.cyl(x, 0, z, .5, .5, h, V.har, 6).cyl(x, h, z, r, r, r * .9, V.val, 14).cyl(x, h + r * .9, z, r, .4, r * .5, V.val, 14); };
const valli = (k, x, z, w, d) => k.box(x, 0, z, w, 3.2, d, V.bet).box(x, 3.2, z, w * .7, .3, d * .96, V.tum);
// tuhoutunut alusta: kaatunut, palanut torni ja romua
function raunio(k, h, col, w) { const c = new T.Color(col).lerp(new T.Color(0x1d1c1b), .72).getHex(); k.kallista(0, 0, -w * 1.6, .95, .18, k => k.ristikko(0, 0, 0, w, w, h * .55, c, 5)); k.ristikko(w * .2, 0, -w * 2.4, w, w, h * .16, c, 2); for (let i = 0; i < 9; i++) k.box(cos(i * 2.4) * (4 + i * 1.5), 0, sin(i * 2.4) * (4 + i * 1.5), 1 + i % 3, .6 + i % 2, 2.2, i % 2 ? c : 0x2a2826, i); return k; }

/* ---------- maasto ---------- */
/* kasvit valokuvista: m/puut_{us,su}.webp (kuvapalvelu). [x0, y0, x1, y1 kuvan osuuksina, korkeus m, osuus]; korkeudet ovat arvioita */
const PUUT = /*PUUT*/{us: [[0.0191, 0.072, 0.224, 0.9453, 14, 0.2, [1.5, 1.9, 1]], [0.217, 0.378, 0.5208, 0.9434, 11, 0.42, [1.5, 2.1, .85]], [0.5208, 0.69, 0.7309, 0.9434, 3.4, 0.32, [1.1, 1.25, .8]], [0.7943, 0.12, 0.9583, 0.9453, 17, 0.06, [1.4, 1.8, .9]]], su: [[0.0534, 0.4697, 0.2389, 0.9502, 3.2, 0.36], [0.3073, 0.7061, 0.5117, 0.9502, 2.2, 0.3], [0.61, 0.8418, 0.7031, 0.9551, 0.9, 0.3], [0.7826, 0.1006, 0.9577, 0.9521, 11, 0.04]]}/*PUUT*/, puutex = {}, puumat = {};
let sd = 11; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, sr = s => { sd = s; };
const ranta = z => 232 + 15 * sin(z / 78) + 5 * sin(z / 23 + 1), joki = x => 296 + 16 * sin(x / 95 + .6);
const vedessa = (m, x, z) => m === 'us' ? x > ranta(z) - 16 : z > joki(x) - 26;
// luonto: tämä on myös kuvageneraattorin viitekuva (Keskus.viite)
function luonto(g, m) {
  sr(m === 'us' ? 5 : 9);
  if (m === 'us') { g.fillStyle = '#5f8f4e'; g.fillRect(-R, -R, 2 * R, 2 * R); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#557f47', '#6b9a57', '#4c7742', '#7aa35f'][i % 4] + '55'; g.beginPath(); g.ellipse(rn() * 2 * R - R, rn() * 2 * R - R, 3 + rn() * 14, 2 + rn() * 8, rn() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 9; i++) { g.fillStyle = '#3f7f8f'; const x = rn() * 380 - 300, z = rn() * 600 - 300; if (Math.hypot(x + 60, z) < 250 && 0) { g.beginPath(); g.ellipse(x, z, 8 + rn() * 14, 5 + rn() * 7, rn() * 3, 0, 7); g.fill(); } }
    const P = []; for (let z = -R; z <= R; z += 6) P.push([ranta(z), z]); g.strokeStyle = '#e6dab0'; g.lineWidth = 34; g.lineJoin = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    const gr = g.createLinearGradient(225, 0, R, 0); gr.addColorStop(0, '#3d93a8'); gr.addColorStop(.25, '#2b7d98'); gr.addColorStop(1, '#1d6383'); g.fillStyle = gr; g.beginPath(); g.moveTo(R + 5, -R); P.forEach(p => g.lineTo(p[0] + 6, p[1])); g.lineTo(R + 5, R); g.fill();
    g.strokeStyle = '#ffffffb0'; g.lineWidth = 1.6; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0] + 6, p[1]) : g.moveTo(p[0] + 6, p[1])); g.stroke(); g.strokeStyle = '#ffffff40'; g.lineWidth = 1; for (const d of [16, 30, 48]) { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0] + 6 + d + 3 * sin(p[1] / 17 + d), p[1]) : g.moveTo(p[0] + 6 + d, p[1])); g.stroke(); }
  } else { g.fillStyle = '#c9ad7a'; g.fillRect(-R, -R, 2 * R, 2 * R); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#bb9c66', '#d6bf8e', '#b39460', '#cfb583'][i % 4] + '66'; g.beginPath(); g.ellipse(rn() * 2 * R - R, rn() * 2 * R - R, 4 + rn() * 18, 2 + rn() * 7, rn() * .5, 0, 7); g.fill(); }
    for (let i = 0; i < 7; i++) { g.fillStyle = '#e6dcc355'; g.beginPath(); g.ellipse(rn() * 2 * R - R, rn() * 2 * R - R, 20 + rn() * 30, 10 + rn() * 16, rn() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = '#8a8a5599'; g.beginPath(); g.arc(rn() * 2 * R - R, rn() * 2 * R - R, .6 + rn() * 1.2, 0, 7); g.fill(); }
    const P = []; for (let x = -R; x <= R; x += 6) P.push([x, joki(x)]); const s = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }; s(64, '#a9a871'); s(48, '#8ea260'); s(30, '#d8c9a0'); s(22, '#5f93a6'); s(12, '#4f8298'); }
}
// kuluma maalattuihin pintoihin: laikkuja, rakeisuutta ja halkeamia toistuvana kuviona
let kohinakuva, lcv;
function kohina() { if (kohinakuva) return kohinakuva; const c = kohinakuva = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), d = g.createImageData(512, 512); sr(41); for (let i = 0; i < d.data.length; i += 4) { const v = rn(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > .5 ? 255 : 0; d.data[i + 3] = Math.abs(v - .5) * 46; } g.putImageData(d, 0, 0);
  for (let i = 0; i < 150; i++) { g.fillStyle = i % 3 ? `rgba(20,16,10,${.03 + rn() * .07})` : `rgba(255,250,235,${.03 + rn() * .06})`; g.beginPath(); g.ellipse(rn() * 512, rn() * 512, 6 + rn() * 46, 4 + rn() * 26, rn() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(25,20,14,.16)'; g.lineWidth = .8; for (let i = 0; i < 26; i++) { let x = rn() * 512, y = rn() * 512; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += rn() * 40 - 20; y += rn() * 40 - 20; g.lineTo(x, y); } g.stroke(); } return c; }
function maalaa() {
  const g0 = gcv.getContext('2d'), W = gcv.width, s = W / (2 * R), D = OSAT[maa], lv = id => naky[id] || 0; g0.setTransform(1, 0, 0, 1, 0, 0); g0.clearRect(0, 0, W, W); const im = maakuva[maa];
  if (im && im.complete && im.naturalWidth) g0.drawImage(im, 0, 0, W, W); else { g0.setTransform(s, 0, 0, s, W / 2, W / 2); luonto(g0, maa); }
  if (!lcv) { lcv = document.createElement('canvas'); lcv.width = lcv.height = W; } const g = lcv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, W);
  g.setTransform(s, 0, 0, s, W / 2, W / 2);
  const us = maa === 'us', tv = us ? '#50565a' : '#aaa391', tie = (P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  const Tt = D.tiet, on = id => id === 'runko' || lv(id) > 0 || tyot[id], tiev = (tie, P, ru) => { const w = ru ? 1 : .78; if (aste === 1) { tie(P, 7.6 * w, us ? '#b79c68cc' : '#b89a68aa'); const s = ru ? 1.1 : .9; for (const d of [-s, s]) tie(P.map(q => [q[0] + d, q[1] + d * .6]), 1.1, us ? '#6f5938cc' : '#7d6038cc'); } else if (aste === 2) { tie(P, 8 * w, us ? '#a39570' : '#ab9468'); tie(P, 6.4 * w, us ? '#bdae8a' : '#c2ab7c'); } else if (aste < 5) { tie(P, 9.4 * w, us ? '#8a8c84' : '#93886f'); tie(P, 7.8 * w, tv); if (us || aste > 3) { g.setLineDash([3, 4]); tie(P, .35, '#e9e4c8'); g.setLineDash([]); } } else { tie(P, 12 * w, '#7fa35a'); tie(P, 9.4 * w, '#e3e7e6'); tie(P, 7.4 * w, '#b9c1c3'); tie(P, .7, us ? '#62d2e4' : '#f0c25e'); } };
  if (aste > 2) for (const id in D) { const q = D[id]; if (!q.korvaa && !['mat', 'asema', 'kivi'].includes(id) || !lv(id)) continue; const a = q.r * 1.15, gr = g.createRadialGradient(q.p[0], q.p[1], a * .5, q.p[0], q.p[1], a); const c = us ? '96,138,62' : '122,140,74'; gr.addColorStop(0, `rgba(${c},${[0, 0, 0, .5, .7, .9][aste]})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.beginPath(); g.arc(q.p[0], q.p[1], a, 0, 7); g.fill(); }
  tonttiL(maa).forEach(([x, z, h], i) => { if (!tontilla(i)) return; g.fillStyle = aste === 1 ? (us ? '#b09a6c88' : '#b89c6888') : aste === 2 ? (us ? '#b3a583' : '#b9a478') : aste < 5 ? (us ? '#bfbbae' : '#b5ad9a') : '#dde2e0'; g.beginPath(); if (aste === 1) g.ellipse(x, z, 16 + h * 14, 12 + h * 8, h * 3, 0, 7); else if (aste < 5) g.rect(x - 19, z - 13, 38, 27); else g.arc(x, z, 17.5, 0, 7); g.fill(); });
  for (const id in Tt) if (id !== 'erik' && on(id)) for (const P of Tt[id]) tiev(tie, P, id === 'runko');
  for (const id in Tt.erik) if (on(id)) Tt.erik[id](g, lv(id));
  for (const id in D) { const q = D[id]; if (!q.p || !q.maa) continue; const l = lv(id); if (!l && !tyot[id]) continue; g.save(); g.translate(q.p[0], q.p[1]); g.rotate(-q.p[2]); if (l) q.maa(g, l); else { g.fillStyle = us ? '#c9b98c' : '#bfa56f'; g.beginPath(); g.arc(0, 0, Math.min(q.r || q.sade, 30), 0, 7); g.fill(); } g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(kohina(), 'repeat'); g.fillRect(0, 0, W, W); g.globalCompositeOperation = 'source-over';
  g0.setTransform(1, 0, 0, 1, 0, 0); g0.save(); g0.shadowColor = 'rgba(40,33,22,.55)'; g0.shadowBlur = W / 300; g0.globalAlpha = .95; g0.drawImage(lcv, 0, 0); g0.restore(); g0.setTransform(s, 0, 0, s, W / 2, W / 2); { const g = g0;
  if (tuhoId()) { const q = D['p_' + tuhoId()]; if (q) { const gr = g.createRadialGradient(q.p[0], q.p[1], 4, q.p[0], q.p[1], q.r * .95); gr.addColorStop(0, '#120f0cdd'); gr.addColorStop(.6, '#1a1612aa'); gr.addColorStop(1, '#1a161200'); g.fillStyle = gr; g.beginPath(); g.arc(q.p[0], q.p[1], q.r, 0, 7); g.fill(); } } }
  // reunat häipyvät laajaan maastoon
  g0.setTransform(1, 0, 0, 1, 0, 0); g0.globalCompositeOperation = 'destination-in'; for (const [a, b] of [[W, 0], [0, W]]) { const q = g0.createLinearGradient(0, 0, a, b); q.addColorStop(0, '#0000'); q.addColorStop(.09, '#000'); q.addColorStop(.91, '#000'); q.addColorStop(1, '#0000'); g0.fillStyle = q; g0.fillRect(0, 0, W, W); } g0.globalCompositeOperation = 'source-over';
  { const g = lcv2.getContext('2d'), L = laajak[maa], s2 = 2048 / 2720; g.setTransform(1, 0, 0, 1, 0, 0); if (L && L.complete && L.naturalWidth) g.drawImage(L, 0, 0, 2048, 2048); else { g.fillStyle = us ? '#66743c' : '#a99468'; g.fillRect(0, 0, 2048, 2048); if (us) { g.fillStyle = '#0f527c'; g.fillRect(1205, 0, 843, 2048); } } g.setTransform(s2, 0, 0, s2, 1024, 1024); const tie2 = (P, w, c) => { g.strokeStyle = c; g.lineWidth = Math.max(1.4, w); g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }; for (const P of Tt.runko) for (const p of [P[0], P[P.length - 1]]) if (Math.abs(p[1]) === R) tiev(tie2, [[p[0], p[1] - Math.sign(p[1]) * 70], [p[0], Math.sign(p[1]) * 1360]], 1); otex.needsUpdate = true; }
  gtex.needsUpdate = true;
}
// kasvit: palmuja ja pensaita, arolla saksaulia; ei rakennusten, teiden tai veden päälle
function kasvita() {
  if (kasvit) { kasvit.geometry.dispose(); maailma.remove(kasvit); } const k = Kasa(), D = OSAT[maa], us = maa === 'us', est = [], seg = [];
  for (const id in D) { const q = D[id]; if (q.p && ((naky[id] || 0) > 0 || tyot[id])) { if (q.r) est.push([q.p[0], q.p[1], q.r]); else for (let z = -140; z <= 140; z += 28) est.push([q.p[0], q.p[1] + z, q.sade]); } }
  for (const id of tila.tontit || []) if (!naky[id] && !tyot[id] && D[id]?.p) est.push([D[id].p[0], D[id].p[1], 22]);
  for (const id in D.tiet) if (id !== 'erik' && (id === 'runko' || (naky[id] || 0) > 0 || tyot[id])) for (const P of D.tiet[id]) for (let i = 1; i < P.length; i++) seg.push([P[i - 1], P[i]]);
  if (us && naky.p_stn) seg.push([[-45, -203], [30, -203]], [[30, -203], [118, -216]]); if (!us) { seg.push([[-8, -22], [92, -22]]); if (naky.p_atl) seg.push([[92, -22], [124, 40]], [[124, 40], [168, 40]]); if (naky.p_tit) seg.push([[60, -22], [86, -180]]); if (naky.p_stn) seg.push([[-222, -28], [-222, -150]], [[-222, -150], [-150, -182]]); }
  const dseg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
  const tx = puutex[maa], L = PUUT[maa], QP = [], QU = [], QN = [], QC = [], QI = [];
  sr(us ? 77 : 31); const N = tx ? (us ? 3400 : 2000) : us ? 520 : 240, TL = tonttiL(maa).filter((q, i) => tontilla(i));
  for (let i = 0; i < N; i++) { const a = rn() * 7, r = Math.pow(rn(), .6) * (tx ? 1150 : R - 8), x = cos(a) * r, z = sin(a) * r, t = rn(), s = (tx ? 1 : .8) + rn() * .8; if (vedessa(maa, x, z) || TL.some(q => Math.hypot(x - q[0], z - q[1]) < 21) || est.some(e => Math.hypot(x - e[0], z - e[1]) < e[2] + 5) || seg.some(q => dseg(x, z, q[0], q[1]) < 11)) continue;
    if (tx) { let c = 0, j = 0; for (; j < L.length - 1; j++) { c += L[j][5]; if (t < c) break; } if (!us && j === 3 && z < joki(x) - 90) j = 0; const [x0, y0, x1, y1, hm] = L[j], h = hm * s, w = h * (x1 - x0) * 1.5 / (y1 - y0), v = 1.55 + rn() * .5; for (const b of [a, a + PI / 3, a + 2 * PI / 3]) { const dx = cos(b) * w / 2, dz = sin(b) * w / 2, n = QP.length / 3; QP.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + dx, h, z + dz, x - dx, h, z - dz); QU.push(x0, 1 - y1, x1, 1 - y1, x1, 1 - y0, x0, 1 - y0); for (let q = 0; q < 4; q++) { QN.push(0, 1, 0); { const c = L[j][6]; c ? QC.push(c[0] * v * .5, c[1] * v * .5, c[2] * v * .5) : QC.push(v, v, v * .97); } } QI.push(n, n + 1, n + 2, n, n + 2, n + 3, n, n + 2, n + 1, n, n + 3, n + 2); } continue; }
    if (us) { if (t < .4) { k.cyl(x, 0, z, .35 * s, .22 * s, 7 * s, V.puu, 5); for (let j = 0; j < 5; j++) k.palkki([x, 7 * s, z], [x + cos(j * 1.26 + a) * 3.4 * s, 6.3 * s, z + sin(j * 1.26 + a) * 3.4 * s], .9 * s, j % 2 ? 0x4f8a45 : 0x3f7a3d, .2); } else if (t < .75) k.pallo(x, 1.2 * s, z, 2.6 * s, [0x3f6f3a, 0x4c8044, 0x35622f][i % 3], 6); else { k.cyl(x, 0, z, .3, .25, 3 * s, V.puu, 5).pallo(x, 5 * s, z, 3.2 * s, 0x3c7038, 6); } }
    else { if (t < .8) k.pallo(x, .5 * s, z, 1.7 * s, [0x8a8a52, 0x9a9460, 0x7a7d4a][i % 3], 5); else k.box(x, 0, z, 2.4 * s, 1 * s, 1.8 * s, 0xa9966a, a); } }
  if (QI.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(QP, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(QU, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(QN, 3)); g.setAttribute('color', new T.Float32BufferAttribute(QC, 3)); g.setIndex(QI);
    const pm = puumat[maa] ??= { m: new T.MeshLambertMaterial({ map: tx, alphaTest: .5, vertexColors: true }), d: new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tx, alphaTest: .5, side: T.DoubleSide }) };
    // kaukana läpinäkyvyys keskiarvoistuu, joten raja terävöitetään pikselin mukaan: muuten puut katoavat näkyvistä
    pm.m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a = (diffuseColor.a - .3) / max(fwidth(diffuseColor.a), .02) + .5; if (diffuseColor.a < .5) discard; diffuseColor.a = 1.;'); };
    kasvit = new T.Mesh(g, pm.m); kasvit.customDepthMaterial = pm.d; kasvit.castShadow = true; kasvit.userData.koriste = 1; maailma.add(kasvit); return; }
  if (!k.n) return (kasvit = null); kasvit = k.mesh(); kasvit.userData.koriste = 1; maailma.add(kasvit);
}

/* ---------- näkymä ---------- */
let naky = {}, tyot = {};
function alusta3() {
  T = THREE; rnd = new T.WebGLRenderer({ antialias: true, alpha: true }); rnd.debug.checkShaderErrors = false; rnd.outputEncoding = T.sRGBEncoding; rnd.toneMapping = T.ACESFilmicToneMapping; rnd.toneMappingExposure = 1; rnd.shadowMap.enabled = true; rnd.shadowMap.type = T.PCFSoftShadowMap; rnd.setClearColor(0xc3cbc9, 1); rnd.shadowMap.autoUpdate = false; rnd.domElement.setAttribute('aria-hidden', 'true'); el.prepend(rnd.domElement);
  scene = new T.Scene(); MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: .03 });
  // pinnat eivät ole tasavärisiä: laikut, sadeveden valumat seinissä, levysaumat ja tummuminen maan rajassa (maailman koordinaateista, ei tekstuureja)
  MAT.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(modelMatrix)*objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWp;varying vec3 vWn;
float kh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float kn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace('#include <color_fragment>', `#include <color_fragment>
{float sei=1.-abs(vWn.y),n=kn(vWp*.2)*.5+kn(vWp*1.1)*.3+kn(vWp*4.5)*.2,va=kn(vec3(vWp.x*1.7,vWp.y*.08,vWp.z*1.7));
vec2 uv=vec2(dot(vWp.xz,normalize(vec2(-vWn.z,vWn.x)+1e-4)),vWp.y),w=fwidth(uv),f=abs(fract(uv/vec2(3.6,3.))-.5);
float sa=max(smoothstep(.47-w.x*.3,.5,f.x),smoothstep(.47-w.y*.3,.5,f.y))*clamp(1.-max(w.x,w.y)*1.1,0.,1.);
diffuseColor.rgb*=.84+.26*n;diffuseColor.rgb*=mix(1.,.74+.36*va,sei*.9);diffuseColor.rgb*=1.-.2*sa*sei;
diffuseColor.rgb*=mix(.62,1.,clamp(smoothstep(0.,3.5,vWp.y)+(1.-sei)*.6,0.,1.));
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.9,.86,.78),(1.-sei)*.5*n);}`);
  };
  PINNAT = [MAT, new T.MeshStandardMaterial({ vertexColors: true, roughness: .13, metalness: .72 }), new T.MeshBasicMaterial({ vertexColors: true })];
  scene.fog = new T.FogExp2(0xc3cbc9, .00034); scene.add(new T.HemisphereLight(0xc4daf4, 0x5a5444, .30)); aurinko = new T.DirectionalLight(0xffeccc, 1.95); aurinko.position.set(430, 430, 300); aurinko.castShadow = true; aurinko.shadow.mapSize.set(4096, 4096); const c = aurinko.shadow.camera; c.left = c.bottom = -R - 140; c.right = c.top = R + 140; c.near = 20; c.far = 1700; aurinko.shadow.bias = -.00025; aurinko.shadow.normalBias = .22; scene.add(aurinko, aurinko.target);
  cam = new T.PerspectiveCamera(34, 1, 8, 12000); scene.add(cam); ctl = new T.OrbitControls(cam, rnd.domElement); ctl.enableDamping = true; ctl.dampingFactor = .12; ctl.enablePan = false; ctl.minPolarAngle = .35; ctl.maxPolarAngle = 1.4; ctl.rotateSpeed = .7; ctl.zoomSpeed = .8; ctl.addEventListener('change', () => dirty = true); ctl.addEventListener('start', () => { lento = null; }); rnd.domElement.style.touchAction = 'pan-y';
  // levy
  gcv = document.createElement('canvas'); gcv.width = gcv.height = 2048; gtex = new T.CanvasTexture(gcv); gtex.encoding = T.sRGBEncoding; gtex.anisotropy = 8;
  // lähimaasto (680 m) häivytetään reunoilta laajaan maastoon (2,7 km), joka jatkuu peilattuna usvaan asti
  const top = new T.Mesh(new T.PlaneGeometry(2 * R, 2 * R), new T.MeshStandardMaterial({ map: gtex, roughness: .95, metalness: 0, transparent: true })); top.rotation.x = -PI / 2; top.receiveShadow = true; top.renderOrder = 1; top.userData.maa = 1;
  lcv2 = document.createElement('canvas'); lcv2.width = lcv2.height = 2048; otex = new T.CanvasTexture(lcv2); otex.encoding = T.sRGBEncoding; otex.anisotropy = 8; otex.wrapS = otex.wrapT = T.MirroredRepeatWrapping;
  laaja = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: otex, roughness: 1, metalness: 0 })); laaja.rotation.x = -PI / 2; laaja.position.y = -.35; laaja.receiveShadow = true;
  laaja.material.onBeforeCompile = sh => { sh.uniforms.det = laaja.userData.det = { value: null }; sh.uniforms.meriX = laaja.userData.meriX = { value: 9e9 }; laaja.userData.aseta?.(); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMx;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMx=(modelMatrix*vec4(transformed,1.)).xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMx;uniform sampler2D det;uniform float meriX;').replace('#include <map_fragment>', '#include <map_fragment>\n{vec3 d=texture2D(det,vMx/230.).rgb,e=texture2D(det,vMx/230.,7.).rgb;float k=1.-smoothstep(meriX-60.,meriX-20.,vMx.x);diffuseColor.rgb*=mix(vec3(1.),clamp(d/max(e,vec3(.01)),.35,2.2),k*.9);}'); };
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256), h = (x, y) => { let s = 0; for (const [a, b, f] of [[3, 5, 1], [7, -4, .7], [-11, 9, .45], [17, 13, .3], [-6, 19, .3], [23, -15, .2]]) s += f * sin(2 * PI * (a * x + b * y) / 256 + a * 1.7 + sin(2 * PI * (b * x + a * y) / 256)); return s; }; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = (y * 256 + x) * 4; d.data[i] = 128 + (h(x + 1, y) - h(x - 1, y)) * 60; d.data[i + 1] = 128 + (h(x, y + 1) - h(x, y - 1)) * 60; d.data[i + 2] = 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); const n = new T.CanvasTexture(c); n.wrapS = n.wrapT = T.RepeatWrapping; n.repeat.set(110, 220); n.anisotropy = 8;
    meri = new T.Mesh(new T.PlaneGeometry(6600, 13200), new T.MeshStandardMaterial({ color: lin(0x1c5f86), roughness: .22, metalness: .1, transparent: true, opacity: .5, normalMap: n, normalScale: new T.Vector2(.5, .5), depthWrite: false })); meri.rotation.x = -PI / 2; meri.position.set(3300 + 286, .1, 0); meri.renderOrder = 2; }
  taivas = new T.Mesh(new T.CylinderGeometry(9000, 9000, 7200, 64, 1, true), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, color: 0xffffff, toneMapped: false })); taivas.renderOrder = -1;
  levy = new T.Group(); levy.add(top, laaja, meri, taivas); scene.add(levy);
  RAKM = window.KeskusRak?.({ T, V, OSAT, RAK, RKOKO, talo, lippu, auto, lautanen, sailio, Kasa, rn, sr }) || null;
  // Kuu: tavoite on aina näkyvissä
  kuu = new T.Group(); const km = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ transparent: true, opacity: .93, fog: false, depthWrite: false })); new T.TextureLoader().load('v/moondisc.webp', q => { q.encoding = T.sRGBEncoding; km.material.map = q; km.material.needsUpdate = true; dirty = true; }); km.renderOrder = 3; kuu.add(km);
  kuuvalo = new T.Mesh(new T.SphereGeometry(.05, 10, 8), new T.MeshBasicMaterial({ color: 0xffe9a6, fog: false })); kuuvalo.position.set(.28, .18, .945); const halo = new T.Mesh(new T.SphereGeometry(.13, 12, 8), new T.MeshBasicMaterial({ color: 0xffd866, transparent: true, opacity: .35, depthWrite: false, fog: false })); kuuvalo.add(halo); kuu.add(kuuvalo);
  kuulippu = new T.Mesh(new T.SphereGeometry(.03, 8, 6), new T.MeshBasicMaterial({ color: 0xff7a55, fog: false })); kuulippu.position.set(-.16, .12, .98); kuu.add(kuulippu);
  rengas = new T.Mesh(new T.TorusGeometry(1, .12, 10, 64), new T.MeshStandardMaterial({ color: lin(0xdfe4e6), roughness: .45, metalness: .5, fog: false })); rengas.rotation.set(1.15, .5, 0); const napa = new T.Mesh(new T.CylinderGeometry(.09, .09, .5, 10), rengas.material); napa.rotation.x = PI / 2; rengas.add(napa); for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.CylinderGeometry(.025, .025, 2, 6), rengas.material); p.rotation.z = i * PI / 3; rengas.add(p); }
  cam.add(kuu, rengas); const kl = new T.DirectionalLight(0xffffff, 0); cam.add(kl);
  new ResizeObserver(koko).observe(el); osoitin();
}
function koko() { if (!rnd || !el.isConnected) return; const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; rnd.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(3.2e6 / (w * h))) * tark); rnd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const v = Math.tan(cam.fov * PI / 360), d = 60, s = Math.min(1, cam.aspect) * d * v; kuu.position.set(v * cam.aspect * d - s * .3, v * d - s * .3, -d); kuu.scale.setScalar(s * .062); kuu.position.x += s * .16; kuu.position.y += s * .215; kuu.userData.y = Math.atan(kuu.position.y / d); rengas.position.set(v * cam.aspect * d - s * .38, v * d - s * .1, -d); rengas.scale.setScalar(s * .055); if (!kohde && !lento) yleis(true); dirty = true; }
const etais = () => { const v = Math.tan(cam.fov * PI / 360); return (Math.max(R * .98 / (v * cam.aspect), R * .62 / v) + 110) * [1, .72, .8, .9, .95, 1][aste]; };
function yleis(heti) { const D = etais(), suunta = new T.Vector3(maa === 'su' ? .6 : -.6, cam.aspect < .8 ? 1.2 : cam.aspect < 1.1 ? .7 : .275, 1).normalize(), c = maa === 'su' ? new T.Vector3(-14, [0, 72, 80, 94, 98, 100][aste], 20) : new T.Vector3(-18, [0, 72, 80, 98, 102, 104][aste], [0, 40, 34, 20, 14, 8][aste]); ctl.minDistance = 90; ctl.maxDistance = D * 1.25; lenna(c, c.clone().addScaledVector(suunta, D), heti); }
function lenna(t, p, heti) { if (heti || hidas()) { ctl.target.copy(t); cam.position.copy(p); ctl.update(); lento = null; dirty = true; return; } lento = { t0: performance.now(), a: [ctl.target.clone(), cam.position.clone()], b: [t, p] }; }
function kohdista(heti) { if (!rnd || !maailma) return; el.classList.toggle('yksi', !!kohde); if (kohde === 'rahti') { const us = maa === 'us', P = lahtoP(), yk = P.some(p => p[1] < -320); ctl.minDistance = 60; return yk ? lenna(us ? new T.Vector3(128, 62, -590) : new T.Vector3(180, 60, -350), us ? new T.Vector3(372, 112, -205) : new T.Vector3(40, 120, 90), heti) : yleis(heti); } const g = kohde && (ositus[kohde] || ositus[{ alustat: ['p_atl', 'p_tit', 'p_stn'].find((i, j) => naky[i] && tila?.alu?.[j]?.r) || ['p_stn', 'p_tit', 'p_atl', 'tontti'].find(i => ositus[i]?.visible !== false && (naky[i] || tyot[i])) }[kohde]]); if (!g) return yleis(heti); const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), v = Math.tan(cam.fov * PI / 360), r = Math.max(s.x, s.z) * .5 + 16, D = kohde === 'kivi' ? 76 : Math.max(r / (v * Math.min(cam.aspect, 1.3)) * 1.5, (s.y * .8 + 30) / v, g.userData.ton ? 130 : 250), d = cam.position.clone().sub(ctl.target); d.y = d.length() * .5; d.setLength(1); d.x *= .86; d.z *= .86; d.normalize(); if (kohde === 'kivi') { d.set(maa === 'su' ? .3 : -.3, .42, 1).normalize(); c.z += 2; } c.y = s.y * .42; ctl.minDistance = 40;
  // toinen laukaisutorni ei saa jäädä kameran eteen: kierretään, kunnes näkymä on vapaa
  const esteet = ['p_atl', 'p_tit', 'p_stn'].filter(i => naky[i] && ositus[i] && ositus[i] !== g).map(i => new T.Box3().setFromObject(ositus[i]).getCenter(new T.Vector3())), vapaa = q => esteet.every(e => { const ex = e.x - c.x, ez = e.z - c.z, L = Math.hypot(q.x, q.z), t = Math.max(0, Math.min(D * L * 1.15, (ex * q.x + ez * q.z) / L)); return Math.hypot(ex - q.x / L * t, ez - q.z / L * t) > 62; });
  if (/^(alustat|p_)/.test(kohde)) for (const w of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.7, -1.7]) { const q = d.clone().applyAxisAngle(new T.Vector3(0, 1, 0), w); if (vapaa(q)) { d.copy(q); break; } }
  lenna(c, c.clone().addScaledVector(d, D), heti); }

// rakentaa tai päivittää maailman tilan mukaan
function sovita(uusi) {
  const m = tila.maa, D = OSAT[m];
  if (m !== maa || !maailma) { if (maailma) { scene.remove(maailma); maailma.traverse(q => { if (q.isMesh) q.geometry.dispose(); }); } maa = m; maailma = new T.Group(); scene.add(maailma); ositus = {}; lisat = {}; kasvit = null; tayteR = null; rahtiR = null; kulku = []; naky = {}; tyot = {}; savut = []; anim = anim.filter(a => !a.osa); uusi = true; if (maakuva[m] === undefined) { const im = new Image(); maakuva[m] = im; im.onload = () => { if (maa === m && tila) { maalaa(); yksityis(m); dirty = true; } }; im.onerror = () => { maakuva[m] = null; }; im.src = `m/maa_${m}.jpg`; } maisema(m);
    aurinko.position.set(m === 'su' ? -430 : 430, 430, 300); if (puutex[m] === undefined) { puutex[m] = null; new T.TextureLoader().load(`m/puut_${m}.webp`, t => { t.encoding = T.sRGBEncoding; t.anisotropy = 4; puutex[m] = t; if (maa === m && tila) { kasvita(); varjo(); } }, undefined, () => { puutex[m] = false; }); } }
  const a0 = aste; aste = Math.max(1, Math.min(5, tila.osat.aste?.lv || 1)); const asteU = uusi || a0 !== aste;
  const ennen = uusi ? (nahty[m] || null) : naky, tul = {}, ty = {}; let muut = uusi, viive = 0; const osat = { ...tila.osat }; for (const id of ['majakka', 'vesitorni']) if (D[id]) osat[id] = { lv: 1 }; if (!['p_atl', 'p_tit', 'p_stn'].some(i => osat[i]?.lv || osat[i]?.tyo)) osat.tontti = { lv: 1 }; osat.kivi = { lv: hautaL(tila).length ? 1 : 0 };
  for (const id in D) { const q = D[id]; if (!q.p) continue; const w = osat[id] || { lv: 0 }, lv = Math.min(w.lv || 0, q.lv.length), ton = !lv && !w.tyo && !!tila.tontit?.includes(id), on = lv > 0 || w.tyo || ton; let g = ositus[id];
    if (!on) { if (g) { maailma.remove(g); g.traverse(x => x.isMesh && x.geometry.dispose()); delete ositus[id]; delete lisat[id]; muut = true; } continue; }
    if (!g) { g = ositus[id] = new T.Group(); g.position.set(q.p[0], 0, q.p[1]); g.rotation.y = q.p[2]; g.userData = { id, lv: 0 }; maailma.add(g); }
    if (q.korvaa ? g.userData.lv && g.userData.lv !== lv : g.userData.lv > lv) { [...g.children].forEach(c => { if (c.userData.taso) { g.remove(c); c.geometry.dispose(); } }); g.userData.lv = 0; muut = true; }
    const vanha = ennen ? Math.min(ennen[id] || 0, lv) : lv;
    for (let L = q.korvaa ? (g.userData.lv === lv ? lv + 1 : lv) : g.userData.lv + 1; L > 0 && L <= lv; L++) { const k = Kasa(); q.lv[L - 1](k); const me = k.mesh(); me.userData.taso = L; g.add(me); if (L > vanha && !hidas()) { nouse(me, viive); viive += 260; } muut = true; } g.userData.lv = lv; tul[id] = lv;
    // rakentamaton tontti: paalut, naru ja kyltti
    if (ton !== !!g.userData.ton) { if (ton) { const k = Kasa(), a = 15, b = 11, Q = [[-a, -b], [a, -b], [a, b], [-a, b]]; Q.forEach(([x, z], i) => { const [u, v] = Q[(i + 1) % 4]; k.cyl(x, 0, z, .2, .2, 2.2, V.pun, 6).palkki([x, 1.8, z], [u, 1.8, v], .12, V.ora); }); k.box(0, 0, 0, 2 * a, .08, 2 * b, m === 'us' ? 0xc2ad7c : 0xbfa268).cyl(-2, 0, b - 1, .14, .14, 3, V.puu, 5).cyl(2, 0, b - 1, .14, .14, 3, V.puu, 5).box(0, 1.6, b - 1, 5.4, 2, .2, V.val); const me = k.mesh(); g.add(me); g.userData.ton = me; } else { g.remove(g.userData.ton); g.userData.ton.geometry.dispose(); g.userData.ton = null; } muut = true; }
    // työmaa: nosturi
    const tm = !!w.tyo || (q.kesken && lv === 1); if (w.tyo) ty[id] = 1; if (tm && !g.userData.nos) { const a = q.n || [q.r * .6, q.r * .5], n = new T.Group(), k = Kasa(), k2 = Kasa(); nosturi(k); puomi(k2); const p = k2.mesh(); p.position.y = 37.6; p.userData.puomi = 1; n.add(k.mesh(), p); if (!lv) { const k3 = Kasa(); for (let i = 0; i < 4; i++) k3.box(cos(i * 1.57) * 7 - a[0] * .5, 0, sin(i * 1.57) * 7 - a[1] * .5, 5, 1.6, 3, i % 2 ? V.bet : V.puu, i); k3.box(-a[0] * .5, 0, -a[1] * .5, 16, .5, 12, V.bet); n.add(k3.mesh()); } n.position.set(a[0], 0, a[1]); n.userData.kulma = id.length; g.add(n); g.userData.nos = n; muut = true; } else if (!tm && g.userData.nos) { const n = g.userData.nos; g.remove(n); n.traverse(x => x.isMesh && x.geometry.dispose()); g.userData.nos = null; muut = true; }
    // lisät: tilasta suoraan riippuvat (raketti alustalla, tuhottu torni, näyttely, autot, kivet)
    if (id === 'kivi') hautanimet(g); if (q.lisa && lv > 0) { const L = lisat[id] ??= {}; for (const n in q.lisa) { const d = q.lisa[n], av = String(d.avain(tila)), o = L[n]; if (o && o.av === av) continue; if (o?.me) { g.remove(o.me); o.me.geometry.dispose(); } let me = null; if (av && av !== '0') { const k = Kasa(); d.tee(k, tila); if (k.n) { me = k.mesh(); g.add(me); if (!hidas() && (o ? o.av !== av && (d.pop || !o.me) : !uusi || (ennen && (ennen[id] || 0) < lv))) d.pop ? ponnahda(me) : nouse(me, viive); } } L[n] = { av, me }; muut = true; } }
  }
  const s0 = JSON.stringify([naky, tyot, tuhoId()]); naky = tul; tyot = ty; nahty[m] = { ...tul };
  if (rahti()) muut = true;
  const raU = tila.rakn !== raknV; raknV = tila.rakn; if (asteU || !tayteR || raU && aste === 1) { tayta(!uusi); muut = true; } if (!kohde && (uusi || a0 !== aste)) yleis(uusi);
  if (asteU || raU || s0 !== JSON.stringify([naky, tyot, tuhoId()])) { maalaa(); kasvita(); } varjo();
  // savu tuhotulta alustalta
  savut.forEach(s => { maailma.remove(s); s.geometry.dispose(); s.material.dispose(); }); savut = []; if (tuhoId() && ositus['p_' + tuhoId()]) { const p = D['p_' + tuhoId()].p, mm = new T.MeshBasicMaterial({ color: 0x2a2623, transparent: true, opacity: .5, depthWrite: false }); for (let i = 0; i < 6; i++) { const s = new T.Mesh(new T.SphereGeometry(1, 8, 6), mm.clone()); s.userData = { x: p[0] + (i % 3 - 1) * 5, z: p[1] - 10 + (i % 2) * 6, f: i / 6 }; savut.push(s); maailma.add(s); } savu(0); }
  // taivas
  const lvk = tila.osat.kuu?.lv || 0, lvr = tila.osat.rengas?.lv || 0; kuuvalo.visible = lvk > 1; kuulippu.visible = !!tila.kuussa && lvk < 2; rengas.visible = lvr > 0; if (rengas.userData.lv !== lvr) { rengas.userData.lv = lvr; rengas.geometry.dispose(); rengas.geometry = new T.TorusGeometry(1, .12, 10, 64, lvr > 1 ? 2 * PI : 2.3); rengas.children.forEach((c, i) => c.visible = lvr > 1 || i === 0); }
  merkit(); dirty = true; return muut;
}
const tuhoId = () => ['atl', 'tit', 'stn'].find((k, i) => tila.alu?.[i]?.x) || null, varjo = () => { if (rnd) rnd.shadowMap.needsUpdate = true; dirty = kaukU = true; };
// laaja maasto, meri, usva ja taivas maan mukaan
function maisema(m) {
  const us = m === 'us', B = 1360, X = us ? [-7 * B, B, 7 * B] : [-7 * B, 0, 7 * B], g = new T.PlaneGeometry(2, 14 * B, 2, 1), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = X[i % 3]; p.setX(i, x); u.setXY(i, us && x >= B ? .9995 : (x + B) / (2 * B), (p.getY(i) + B) / (2 * B)); } laaja.geometry.dispose(); laaja.geometry = g; g.computeBoundingSphere();
  { const w = new T.PlaneGeometry(2, 13200, 2, 1), q = w.attributes.position, c = []; for (let i = 0; i < q.count; i++) { q.setX(i, [300, 520, 9000][i % 3]); c.push(1, 1, 1, i % 3 ? 1 : 0); } w.setAttribute('color', new T.Float32BufferAttribute(c, 4)); w.computeBoundingSphere(); meri.geometry.dispose(); meri.geometry = w; meri.position.x = 0; meri.material.vertexColors = true; meri.visible = us; }
  yksityis(m); const uc = lin(us ? 0xc9d9e0 : 0xe0ddd4).multiplyScalar(1.25); scene.fog.color.copy(uc); scene.fog.density = us ? .00030 : .00046;
  if (laajak[m] === undefined) { const im = new Image(); laajak[m] = im; im.onload = () => { if (maa === m && tila) { maalaa(); dirty = true; } }; im.onerror = () => { laajak[m] = null; }; im.src = `m/laaja_${m}.jpg`; }
  const tv = q => { taivas.material.map = q; taivas.material.color.setScalar(1.25); taivas.material.needsUpdate = true; if (!q.userData?.env) { const pm = new T.PMREMGenerator(rnd), s2 = new T.Scene(), sk = new T.Mesh(taivas.geometry, new T.MeshBasicMaterial({ map: q, side: T.BackSide })); sk.scale.setScalar(.005); sk.position.y = 15; s2.add(sk); s2.background = lin(us ? 0x4f86b8 : 0x5f86ad); const mm = new T.Mesh(new T.CircleGeometry(60, 24), new T.MeshBasicMaterial({ color: lin(us ? 0x55663c : 0x9c875c) })); mm.rotation.x = -PI / 2; mm.position.y = -3; s2.add(mm); q.userData = { env: pm.fromScene(s2, .01).texture }; pm.dispose(); } PINNAT[1].envMap = meri.material.envMap = q.userData.env; PINNAT[1].needsUpdate = meri.material.needsUpdate = true; dirty = true; };
  if (taiv[m]) tv(taiv[m]); else if (taiv[m] === undefined) { taiv[m] = null; new T.TextureLoader().load(`m/taivas_${m}.jpg`, q => { q.encoding = T.sRGBEncoding; q.wrapS = T.MirroredRepeatWrapping; q.repeat.set(4, 1); q.anisotropy = 4; taiv[m] = q; if (maa === m) tv(q); }); }
}
const detk = {}; function yksityis(m) { const im = maakuva[m]; if (!im || !im.complete || !im.naturalWidth) return; if (!detk[m]) { const c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(im, 40, 60, 700, 700, 0, 0, 1024, 1024); const q = detk[m] = new T.CanvasTexture(c); q.encoding = T.sRGBEncoding; q.wrapS = q.wrapT = T.MirroredRepeatWrapping; q.anisotropy = 8; } laaja.userData.aseta = () => { if (laaja.userData.det) { laaja.userData.det.value = detk[maa] || null; laaja.userData.meriX.value = maa === 'us' ? 225 : 9e9; } }; laaja.userData.aseta(); }
const janaE = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
// tontit: vapaat paikat, joihin mikään rakennus tai tie ei tule missään vaiheessa. Samat koko pelin ajan
function tonttiL(m) {
  if (tontit[m]) return tontit[m]; const D = OSAT[m], est = [], seg = [], L = []; for (const id in D) { const q = D[id]; if (!q.p || id === 'tontti') continue; if (q.r) est.push([q.p[0], q.p[1], q.r]); else for (let z = -140; z <= 140; z += 28) est.push([q.p[0], q.p[1] + z, q.sade]); }
  for (const id in D.tiet) if (id !== 'erik') for (const P of D.tiet[id]) for (let i = 1; i < P.length; i++) seg.push([P[i - 1], P[i]]); if (m === 'us') seg.push([[-45, -203], [30, -203]], [[30, -203], [118, -216]]); else seg.push([[-8, -22], [92, -22]], [[92, -22], [124, 40]], [[124, 40], [168, 40]], [[60, -22], [86, -180]], [[-222, -28], [-222, -150]], [[-222, -150], [-150, -182]]);
  const ok = (x, z, v) => Math.abs(x) < R + 120 && z > -R - 60 && z < R - 34 && !vedessa(m, x + 26, z) && !vedessa(m, x, z + 20) && !est.some(e => Math.hypot(x - e[0], z - e[1]) < e[2] + 15) && !seg.some(q => janaE(x, z, q[0], q[1]) < 21) && !L.some(q => Math.hypot(x - q[0], z - q[1]) < v);
  sr(m === 'us' ? 17 : 23); for (const [a, b] of seg) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (let d = 14; d < l; d += 17) for (const s of [-1, 1]) { const x = a[0] + (b[0] - a[0]) * d / l + nx * s * 25, z = a[1] + (b[1] - a[1]) * d / l + nz * s * 25; if (ok(x, z, 37)) L.push([x, z, rn(), rn()]); } }
  for (let i = 0; i < 2600 && L.length < 74; i++) { const x = rn() * 2 * (R + 100) - R - 100, z = rn() * 2 * R - R; if (ok(x, z, 42)) L.push([x, z, rn(), rn()]); } return tontit[m] = L;
}
let raknV; const OSUUS = [0, .34, .5, .7, .82, 1], tontilla = i => tonttiL(maa)[i][2] < (aste === 1 && tila?.rakn != null ? .04 + .06 * tila.rakn : OSUUS[aste]);
// rahtialustat D–J: jono rannalla (USA) tai arolla (Neuvostoliitto). Raketit seisovat alustoilla, kun sarja on lähdössä
const RAHP = { us: Array.from({ length: 7 }, (_, i) => [152 - i * 5, -350 - i * 88]), su: Array.from({ length: 7 }, (_, i) => [-20 + i * 84, -350 - (i % 2) * 22]) };
let rahtiR = null, rahAv = '';
function rahti() {
  const q = tila.rah || { n: 0 }, av = [maa, q.n, q.x, q.r, Math.min(q.l || 0, 7)].join(); if (av === rahAv && rahtiR?.parent === maailma) return false; rahAv = av; if (rahtiR) { rahtiR.parent?.remove(rahtiR); rahtiR.traverse(x => x.isMesh && x.geometry.dispose()); } rahtiR = new T.Group(); rahtiR.userData.koriste = 1; maailma.add(rahtiR); if (!q.n) return true;
  const k = Kasa(), us = maa === 'us', BE = us ? 0xc9c4b6 : 0xb7b09f, L = RAHP[maa].slice(0, q.n); L.forEach(([x, z], i) => { const rik = i >= q.n - (q.x || 0); k.at(x, 0, z, us ? .06 : 0, k => { k.cyl(0, -.3, 0, 33, 31, 1, BE, 40).box(0, .6, 0, 22, 4.4, 22, 0xa7a294).box(0, .7, 16, 9, .5, 20, 0x4a4743).box(-22, .7, -14, 10, 5, 8, V.val).box(-22, 5.7, -14, 10.6, .5, 8.6, V.har); sailio(k, 24, -12, 4.2, 0xdfe7ea); if (rik) k.at(0, 5, -8, 0, k => raunio(k, 46, V.pun, 9)); else k.ristikko(0, 5, -15, 7, 7, 66, us ? V.pun : 0x9aa79a, 11, .4).palkki([0, 58, -12], [0, 58, -5], 1.4, V.har, 2); }); if (i) { const [a, b] = L[i - 1]; k.silta([a - (us ? 34 : 0), b + (us ? 0 : 36)], [x - (us ? 34 : 0), z + (us ? 0 : 36)], .1, 8, .4, us ? 0x5b6063 : 0xa39b88); } });
  const me = k.mesh(); me.userData.koriste = 1; rahtiR.add(me); if (q.r) for (let i = 0; i < Math.min(q.l || 0, q.n - (q.x || 0)); i++) rahtiR.add(rakM(q.r, L[i][0], L[i][1])); return true;
}
const rakG = {}, rakM = (R0, x, z) => { const me = new T.Mesh(rakG[maa + R0] ??= (() => { const k = Kasa(); RAK[maa][R0](k); return k.mesh().geometry; })(), MAT); me.castShadow = me.receiveShadow = true; me.position.set(x, 5.6, z); me.userData.koriste = me.userData.rak = 1; return me; };
// paikat, joilta sarja lähtee: ehjät rahtialustat ja vapaat alustat A–C
const lahtoP = () => { const q = tila.rah || {}, L = RAHP[maa].slice(0, Math.max(0, (q.n || 0) - (q.x || 0))); ['p_atl', 'p_tit', 'p_stn'].forEach((id, i) => { if (tila.osat[id]?.lv && !tila.alu?.[i]?.x && !tila.alu?.[i]?.r) L.push(OSAT[maa][id].p); }); return L.length ? L : [OSAT[maa].p_stn.p]; };
let tuliM, savuM;
// yksi rahtilento: nousu, liekki ja savu; epäonnistunut räjähtää
function sarja(i, ok, R0) {
  if (!valmis || !maailma || !RAK[maa][R0]) return; const P = lahtoP(), [x, z] = P[i % P.length], vanha = rahtiR?.children.find(c => c.userData.rak && c.position.x === x && c.position.z === z), me = vanha || rakM(R0, x, z); if (!vanha) maailma.add(me);
  tuliM ??= new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u; varying float r; void main(){ u = uv; vec4 p = modelViewMatrix * vec4(position, 1.); r = abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec2 u; varying float r; uniform float t; void main(){ float a = 1. - u.y, k = .5 + .5 * sin(a * 34. - t * 40.) * sin(u.x * 12.566 + t * 9.); a = clamp(a + (k - .5) * .14, 0., 1.); vec3 c = mix(vec3(1., .97, .86), vec3(1., .72, .3), smoothstep(.05, .45, a)); c = mix(c, vec3(.95, .36, .1), smoothstep(.4, .95, a)); gl_FragColor = vec4(c, pow(r, 1.1) * pow(1. - a, .8) * 1.15); }' }); savuM ??= new T.MeshStandardMaterial({ color: 0xe9e4da, roughness: 1, transparent: true, opacity: .8 });
  const w = R0 === 'uus' && maa === 'us' ? 9 : R0 === 'stn' || R0 === 'nov' ? 5 : 4, tu = new T.Mesh(new T.CylinderGeometry(w * .62, w * .95, 58, 28, 12, true), tuliM); { const g = tu.geometry, p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = .5 - p.getY(i) / 58, s = (.62 + 1.25 * Math.sqrt(u) * (1 - u) + .1 * u) / (.62 + .33 * u); p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); } g.translate(0, -29, 0); g.computeVertexNormals(); } tu.position.set(x, 5.6, z); const S = Array.from({ length: 16 }, (_, j) => { const s = new T.Mesh(new T.SphereGeometry(1, 10, 8), savuM.clone()); s.userData.a = j * 2.4; s.visible = false; s.castShadow = false; maailma.add(s); return s; }); maailma.add(tu); let pam = null; const D = 5200, y0 = 5.6, vl = Math.random(), vt = vl < .3 ? .25 + Math.random() * .3 : 1.1 + Math.random() * 2.4, ka = vl > .6 ? (Math.random() < .5 ? -1 : 1) * (.12 + Math.random() * .2) : 0; // vika: alustalla, nousussa tai sivuun kääntyen
  anim.push({ osa: 1, t0: performance.now(), d: D, f: k => { const t = k * D / 1000, y = y0 + 5.5 * Math.max(0, t - .35) ** 2.15, poksi = !ok && t > vt, vk = !ok && t > vt - 1.1 ? ka * (t - vt + 1.1) ** 2 : 0; if (poksi && !pam) { pam = [new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshBasicMaterial({ color: 0xffb054, transparent: true, fog: false })), y]; pam[0].position.set(x - vk * 28, y + 20, z); maailma.add(pam[0]); me.visible = tu.visible = false; }
    if (!poksi) { me.position.y = y; tu.position.y = y; me.rotation.z = tu.rotation.z = vk; me.position.x = tu.position.x = x - vk * 9; tuliM.uniforms.t.value = performance.now() / 1000 % 60; tu.scale.set(1, .8 + .06 * sin(t * 47) + Math.min(1.2, t * .4), 1); } if (pam) { const u = Math.min(1, (t - vt) / 1.6); pam[0].scale.setScalar(6 + 46 * Math.sqrt(u)); pam[0].material.opacity = 1 - u; pam[0].material.color.setRGB(1, .62 - .5 * u, .25 - .24 * u); }
    S.forEach((s, j) => { const st = j < 8 ? j * .06 : .5 + (j - 8) * .22, u = (t - st) / 3.6; s.visible = u > 0 && u < 1; if (!s.visible) return; if (j < 8) { const d = 8 + 46 * Math.sqrt(u); s.position.set(x + cos(s.userData.a) * d, 3 + 12 * u, z + sin(s.userData.a) * d); s.scale.setScalar(5 + 17 * u); } else { s.position.set(x + sin(j) * 3 + 10 * u, y0 + 5.5 * Math.max(0, st - .35) ** 2.15 + 4, z + cos(j) * 3); s.scale.setScalar(4 + 13 * u); } s.material.opacity = .8 * (1 - u); });
    if (k >= 1) { for (const q of [me, tu, ...S, pam?.[0]]) if (q) { q.parent?.remove(q); q.geometry.dispose(); } } } });
}
function tayta(nousee) {
  if (tayteR) { maailma.remove(tayteR); tayteR.traverse(q => q.isMesh && q.geometry.dispose()); } tayteR = new T.Group(); tayteR.userData.koriste = 1; maailma.add(tayteR); kulku = []; if (!RAKM) return; const k = Kasa(), m = maa, us = m === 'us', D = OSAT[m], runko = D.tiet.runko;
  tonttiL(m).forEach(([x, z, h, h2], i) => { if (!tontilla(i)) return; const a = aste > 1 && h2 < .16 && aste < 5 ? aste - 1 : aste, L = RAKM.TAY[a]; k.at(x, 0, z, (h2 - .5) * (aste < 2 ? 2.4 : .12), k => k.suurenna([1, 1.6, 1.2, 1, 1, 1][a], k => L[(h * 997 + i * 3 | 0) % L.length](k, m, (h2 * 7919) % 1))); if (aste > 3) RAKM.istutus(k, x + (h2 > .5 ? 21 : -21), z + 11, 4, 1.1); });
  for (const P of runko) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, ry = Math.atan2(nx, nz) + PI / 2; if (aste < 3) { let e = null; for (let d = 8; d < l; d += 32) { const x = a[0] + (b[0] - a[0]) * d / l + nx * 8, z = a[1] + (b[1] - a[1]) * d / l + nz * 8; RAKM.pylvas(k, x, z, ry); if (e) for (const s of [-1, 1]) k.palkki([e[0] + nx * s, 8.6, e[1] + nz * s], [x + nx * s, 8.6, z + nz * s], .09, 0x2a2a28); e = [x, z]; } } else if (aste < 5) for (let d = 10; d < l; d += 26) { const x = a[0] + (b[0] - a[0]) * d / l + nx * 6, z = a[1] + (b[1] - a[1]) * d / l + nz * 6; k.cyl(x, 0, z, .18, .12, 9, 0x9aa09e, 6).palkki([x, 9, z], [x - nx * 3, 9.4, z - nz * 3], .16, 0x9aa09e); } }
  if (aste > 3) runko.forEach(P => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (let d = 18; d < l; d += 22) RAKM.istutus(k, a[0] + (b[0] - a[0]) * d / l - nx * 9, a[1] + (b[1] - a[1]) * d / l - nz * 9, 2, 1.1); } });
  if (aste > 4) { RAKM.MERKIT[5](k, m); for (const P of runko) RAKM.rata(k, P.map(q => [q[0] + 13, q[1] + (us ? 13 : 9)]), m); }
  const me = k.mesh(); me.userData.koriste = 1; tayteR.add(me); if (nousee && !hidas()) nouse(me, 300);
  // liikkuvat: autot, helikopteri, juna ja ilmataksit
  const lisaa = (f, P, v, y = 0, o = {}) => { const k = Kasa(); aste < 3 ? k.suurenna(1.5, k => f(k, m)) : f(k, m); const me = k.mesh(); me.castShadow = false; me.userData.koriste = 1; tayteR.add(me); litista(me); let l = 0; const S = P.map((p, i) => i ? l += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0); kulku.push({ me, P, S, l, v, y, ...o }); }, sivu = (P, d) => P.map((p, i) => { const q = P[i + 1] || p, e = P[i + 1] ? p : P[i - 1], l = Math.hypot(q[0] - e[0], q[1] - e[1]); return [p[0] - (q[1] - e[1]) / l * d, p[1] + (q[0] - e[0]) / l * d]; }), ymp = (x, z, a, b) => Array.from({ length: 41 }, (_, i) => [x + cos(i * PI / 20) * a, z + sin(i * PI / 20) * b]);
  if (aste < 5) { const cs = [0xb8402f, 0xe8e4d6, 0x3f6f8f]; runko.forEach((P, i) => { for (let j = 0; j < Math.min(3, aste); j++) lisaa((k, m) => (i + j) % 2 || aste < 2 ? RAKM.kuorma(k, 0, 0, 0, m, j % 2) : RAKM.auto(k, 0, 0, 0, cs[(i + j) % 3]), sivu(P, 1.7), 9 + j * 3, 0, { al: j * .37 + i * .2, pp: 1 }); }); }
  if (aste > 1 && aste < 5) lisaa(RAKM.kopteri, ymp(us ? 20 : -20, -10, 230, 150), 26, 62, { roottori: 1 });
  if (aste > 4) { runko.forEach((P, i) => lisaa(RAKM.juna, P.map(q => [q[0] + 13, q[1] + (us ? 13 : 9)]), 38, 0, { pp: 1, al: i * .3 })); for (let i = 0; i < 6; i++) lisaa(RAKM.taksi, ymp((i % 3 - 1) * 60, (i % 2) * 60 - 40, 130 + i * 26, 90 + i * 16), 30 + i * 4, 58 + i * 11, { al: i * .17 }); }
  kulku.forEach(q => { if (q.roottori) { const r = new T.Mesh(new T.CircleGeometry(5.4, 20), new T.MeshBasicMaterial({ color: 0x33383a, transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false })); r.rotation.x = -PI / 2; r.position.y = 2; r.userData.koriste = 1; q.me.add(r); } }); kulje(0);
}
function kulje(t) { for (const q of kulku) { let d = (t / 1000 * q.v + (q.al || 0) * q.l * 2) % (q.pp ? 2 * q.l : q.l), s = 1; if (q.pp && d > q.l) { d = 2 * q.l - d; s = -1; } let i = 1; while (i < q.S.length - 1 && q.S[i] < d) i++; const a = q.P[i - 1], b = q.P[i], u = (d - q.S[i - 1]) / (q.S[i] - q.S[i - 1] || 1); q.me.position.set(a[0] + (b[0] - a[0]) * u, q.y, a[1] + (b[1] - a[1]) * u); q.me.rotation.y = Math.atan2((b[0] - a[0]) * s, (b[1] - a[1]) * s); } }
/* Liikkuvien (autot, junat, helikopteri, ilmataksit) ja varjokartan ulkopuolelle jäävien rakenteiden varjot: sama malli litistettynä maahan auringon suuntaan.
   Varjokartta lasketaan vain, kun keskus muuttuu, joten se ei seuraisi liikkuvia. Sapluuna estää päällekkäisiä kohtia tummumasta kahdesti. */
let kaukU = false, litR = null, litM, litL = []; function litista(me) { if (!litR) { litR = new T.Group(); scene.add(litR); litM = new T.MeshBasicMaterial({ color: 0x0b0d10, transparent: true, opacity: .66, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp }); } const o = new T.Mesh(me.geometry, litM); o.matrixAutoUpdate = false; o.frustumCulled = false; o.renderOrder = 3; o.userData.koriste = 1; litR.add(o); litL.push([o, me]); }
function litteat() { if (!litL.length) return; const d = aurinko.position, a = -d.x / d.y, b = -d.z / d.y, M = new T.Matrix4().set(1, a, 0, 0, 0, 0, 0, .3, 0, b, 1, 0, 0, 0, 0, 1); litL = litL.filter(([o, me]) => { let x = me, nk = true; while (x && x !== maailma) { nk = nk && x.visible; x = x.parent; } if (!x) { litR.remove(o); return false; } o.visible = nk; me.updateWorldMatrix(true, false); M.elements[13] = me.userData.kauko ? 1.15 : .3; o.matrix.multiplyMatrices(M, me.matrixWorld); return true; }); }
function kaukaiset() { const W = R + 140, z = aurinko.position.clone().normalize(), x = new T.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), v = new T.Vector3(); maailma.updateMatrixWorld(true); const L = []; maailma.traverse(o => { if (!o.isMesh || !o.castShadow || o.isInstancedMesh || o === kasvit) return; const P = o.geometry.attributes.position, s = Math.max(1, P.count / 80 | 0); let u = 0, k = 0; for (let i = 0; i < P.count; i += s) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); k++; if (Math.abs(v.dot(x)) > W || Math.abs(v.dot(y)) > W) u++; } if (u > k / 2) L.push(o); }); for (const o of L) { o.castShadow = false; o.userData.kauko = 1; litista(o); } }
const helppo = k => 1 - (1 - k) ** 3;
function nouse(me, viive) { me.scale.y = .001; me.visible = false; anim.push({ osa: 1, t0: performance.now() + viive, d: 900, f: k => { me.visible = true; me.scale.y = Math.max(.001, helppo(k)); } }); }
function ponnahda(me) { me.scale.setScalar(.001); anim.push({ osa: 1, t0: performance.now() + 150, d: 600, f: k => { const s = k < .7 ? helppo(k / .7) * 1.06 : 1.06 - .06 * (k - .7) / .3; me.scale.setScalar(Math.max(.001, s)); } }); }
function savu(t) { savut.forEach(s => { const k = (t / 5200 + s.userData.f) % 1; s.position.set(s.userData.x + k * 14, 6 + k * 62, s.userData.z + k * 5); s.scale.setScalar(4 + k * 13); s.material.opacity = .55 * (1 - k) * Math.min(1, k * 6); }); }

/* ---------- nimilaput ja osoitin ---------- */
const ANK = { alustat: ['p_stn', 'p_tit', 'p_atl', 'tontti'] };
function merkit() { el.querySelectorAll('.kn').forEach(n => n.remove()); nimet = []; const N = o.nimet || {}; for (const id in N) { const ids = ANK[id] || [id], g = ids.map(i => ositus[i]).filter(Boolean); if (!g.length) continue; const b = document.createElement('button'); b.className = 'kn' + (ids.some(i => tyot[i]) ? ' ty' : ''); b.tabIndex = -1; b.style.display = 'none'; b.setAttribute('aria-hidden', 'true'); b.dataset.kn = id; b.innerHTML = `<span>${N[id]}</span>`; el.append(b); const bx = new T.Box3().setFromObject(g[0]), c = bx.getCenter(new T.Vector3()); nimet.push({ id, b, p: new T.Vector3(c.x, Math.min(bx.max.y, 70) + 5, c.z), w: 0 }); } }
function asettele() { const W = el.clientWidth, H = el.clientHeight, v = new T.Vector3(), put = []; cam.updateMatrixWorld(); for (const n of nimet) { v.copy(n.p).project(cam); n.x = (v.x + 1) / 2 * W; n.y = (1 - v.y) / 2 * H; n.on = v.z < 1 && n.x > -20 && n.x < W + 20 && n.y > 0 && n.y < H + 30; } for (const n of [...nimet].sort((a, b) => a.y - b.y)) { n.b.style.display = n.on ? '' : 'none'; if (!n.on) continue; n.w ||= n.b.offsetWidth; const w = n.w, a = Math.max(2, Math.min(W - w - 2, n.x - w / 2)); let y = Math.max(2, n.y - 40), hit; for (let i = 0; i < 6 && (hit = put.find(q => a < q[0] + q[2] + 2 && a + w + 2 > q[0] && Math.abs(q[1] - y) < 30)); i++) y = hit[1] + 31; put.push([a, y, w]); n.b.style.transform = `translate(${a.toFixed(1)}px,${y.toFixed(1)}px)`; } }
function osoitin() { const c = rnd.domElement; let alku = null; c.addEventListener('pointerdown', e => { alku = [e.clientX, e.clientY]; }); c.addEventListener('pointerup', e => { if (!alku || Math.hypot(e.clientX - alku[0], e.clientY - alku[1]) > 7) return; alku = null; const r = c.getBoundingClientRect(), q = new T.Raycaster(); q.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam); const h = q.intersectObjects(maailma.children, true).find(h => !h.object.userData.koriste && !h.object.material.transparent); if (!h) return; let g = h.object; while (g.parent && g.parent !== maailma) g = g.parent; const id = g.userData.id; if (!id) return; const kb = id.startsWith('p_') || id === 'tontti' ? 'alustat' : id; if ((o.nimet || {})[kb]) o.valitse?.(kb); else o.vihje?.(id); });
  el.addEventListener('click', e => { const b = e.target.closest('.kn'); if (b) o.valitse?.(b.dataset.kn); }); }

// tark = piirtotarkkuus 0,6–1: laskee, jos keskus ei pyöri vähintään noin 45 kuvaa/s liikkeessä. Paikallaan ollessa liikenne ja savu piirretään joka toisella kuvalla
let tark = 1, edel = 0, hid = 0, hidN = 0, vuoro = 0;
function silmukka(t) {
  raf = requestAnimationFrame(silmukka); if (!el.isConnected || document.hidden) { edel = 0; return; } let liike = false; const vali = t - edel; edel = t;
  if (lento && vali > 0 && vali < 250) { hid += vali; if (++hidN >= 24) { if (hid / hidN > 23 && tark > .62) { tark *= .82; koko(); dirty = true; } hid = hidN = 0; } }
  if (lento) { const k = Math.min(1, (t - lento.t0) / 750), s = k * k * (3 - 2 * k); ctl.target.lerpVectors(lento.a[0], lento.b[0], s); cam.position.lerpVectors(lento.a[1], lento.b[1], s); if (k >= 1) lento = null; liike = true; }
  if (anim.length) { anim = anim.filter(a => { const k = (t - a.t0) / a.d; if (k < 0) return true; a.f(Math.min(1, k)); return k < 1; }); liike = true; rnd.shadowMap.needsUpdate = true; }
  if (!hidas() && (lento || anim.length || vali > 24 || ++vuoro & 1)) { for (const id in ositus) { const n = ositus[id].userData.nos; if (n) { n.children[1].rotation.y = n.userData.kulma + sin(t / 2600 + n.userData.kulma) * 1.1; liike = true; } } if (savut.length) { savu(t); liike = true; } if (kulku.length) { kulje(t); liike = true; } if (meri.visible) meri.material.normalMap.offset.set(t / 90000, t / 60000); }
  ctl.update(); if (liike) dirty = true; if (dirty) { dirty = false; taivas.position.set(cam.position.x, 3560, cam.position.z); { const e = Math.asin(cam.getWorldDirection(new T.Vector3()).y); kuu.visible = e + kuu.userData.y > .012; } if (kaukU) { kaukU = false; kaukaiset(); rnd.shadowMap.needsUpdate = true; } litteat(); rnd.render(scene, cam); asettele(); }
}

/* ---------- rajapinta ---------- */
// rakettimallit (3,4 Mt maata kohti) ladataan vain sille maalle, joka on näkyvissä
const RH = {}, haeRak = m => RH[m] ??= raketit(m).catch(e => { delete RH[m]; throw e; });
let kir; const kirjastot = () => kir ??= (async () => { if (!window.THREE) await load(CDN + 'build/three.min.js'); if (!window.KeskusRak) await load('keskus_rak.js'); if (!THREE.OrbitControls) await load(CDN + 'examples/js/controls/OrbitControls.js'); })().catch(e => { kir = null; throw e; });
let valmis = false, virhe = false;
function liita(isanta, t, opt = {}) {
  o = opt; tila = t; if (!el) { const c = document.createElement('style'); c.textContent = CSS; document.head.append(c); el = document.createElement('div'); el.id = 'kes3'; el.innerHTML = '<div class="km">Avataan avaruuskeskusta…</div>'; }
  if (el.parentNode !== isanta) isanta.append(el);
  if (!valmis) { if (virhe) return; kirjastot().then(() => haeRak(tila.maa)).then(() => RAK[tila.maa].atl || haeRak(tila.maa)).then(() => { if (valmis) return; try { alusta3(); } catch (e) { throw e; } valmis = true; koko(); sovita(true); yleis(true); kohdista(true); const alku = () => { el.querySelector('.km')?.remove(); if (!raf) silmukka(performance.now()); }; (window.kaannaVarj?.(rnd, scene, cam) || Promise.resolve()).then(alku, alku); }).catch(e => { console.error(e); virhe = true; const m = el.querySelector('.km'); if (m) m.textContent = 'Kolmiulotteista näkymää ei saatu auki. Rakennukset löytyvät alla olevasta listasta.'; }); return; }
  if (!RAK[tila.maa].atl) { const m = tila.maa; haeRak(m).then(() => { if (el.isConnected && tila.maa === m) { koko(); sovita(false); if (!raf) silmukka(performance.now()); } }).catch(e => console.error(e)); return; }
  koko(); sovita(false); if (!raf) silmukka(performance.now());
}
function kohdeF(id, heti) { if (kohde === (id || null) && !heti) return; kohde = id || null; if (valmis) kohdista(heti); }
function irti() { cancelAnimationFrame(raf); raf = 0; }
// koodilla tehty viitekuva maastosta kuvageneraattorille
function viite(m, W = 1024) { const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), s = W / (2 * R); g.setTransform(s, 0, 0, s, W / 2, W / 2); luonto(g, m); return c.toDataURL('image/png'); }
return { liita, esi: m => haeRak(m).catch(() => {}), kohde: kohdeF, sarja, irti, viite, OSAT, get _s() { return { scene, cam, ctl, rnd, naky, tyot, ositus, anim, valmis, virhe, kohde, nimet, maailma }; }, _p() { dirty = true; } };
})();
