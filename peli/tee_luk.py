# uutistenlukijat: studio ja suun asennot -> tv/luk_{us,su}.jpg (peruskuva) ja tv/suu_{us,su}.jpg (kasvokaistale)
import re,base64,io,sys
from PIL import Image
exec(open('tee_tv.py').read().split("J=[]")[0].replace("open('katso_gen.js','w').write(k)",""))
k=k.replace("const GEN = {","""const GEN = {
 async lukija(m) { const su = m === 'su', ids = [0, 1, 2, 3, 4, 5, 6].map(j => 'v_l' + m + '_' + j); await lataa(ids); const S = new T.Scene(); S.background = new T.Color(su ? 0x17100e : 0x0c1418);
  const ms = (c, r = .8, me = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: me, envMapIntensity: .5, ...o }), ad = (g, mt, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, mt); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; S.add(o); return o; }, bx = (a, b, c) => new T.BoxGeometry(a, b, c);
  S.environment = ymp([0x3a3f44, 0x15181a], 0x101010, v3(.3, .8, .8), 9, 0xfff0dc, 9);
  // tausta: verho tai puupaneelit, logon paikka jätetään kuvalle
  if (su) { const g = new T.PlaneGeometry(9, 4, 500, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, .075 * sin(x * 19 + sin(x * 3) * 1.6) + .02 * sin(x * 47)); } g.computeVertexNormals(); ad(g, ms(0x3a0d0c, .9), 0, 1.8, -1.75); }
  else { for (let i = -7; i < 8; i++) ad(bx(.56, 4, .06), ms(i % 2 ? 0x142a33 : 0x18323c, .7), i * .58, 1.8, -1.75); for (let i = -7; i < 8; i++) ad(bx(.03, 4, .09), ms(0xa98a52, .35, .8), i * .58 + .29, 1.8, -1.73); }
  // pöytä
  const puu = ms(su ? 0x2f190c : 0x4a2c17, .42), y0 = 1.075; ad(bx(2.5, .045, .62), puu, 0, y0, .50); ad(bx(2.5, .9, .04), ms(su ? 0x371d0f : 0x563318, .5), 0, y0 - .47, .78); ad(bx(2.5, .012, .625), ms(0xb99a5a, .3, .9), 0, y0 - .028, .502);
  const pap = ms(0xf0ede2, .85); [[-.04, .52, .06], [-.02, .535, -.05], [.0, .55, .02]].forEach(([x, z, r], i) => ad(bx(.21, .0025, .29), pap, x, y0 + .026 + i * .003, z + .02, 0, r));
  // mikrofoni
  const me = ms(0xb8bcc0, .28, 1), mu = ms(0x17191b, .5, .3), X = su ? .37 : .36; ad(new T.CylinderGeometry(.052, .06, .022, 40), mu, X, y0 + .033, .56); ad(new T.CylinderGeometry(.007, .007, .16, 14), me, X, y0 + .12, .56); if (su) { ad(new T.CylinderGeometry(.034, .034, .085, 40), me, X, y0 + .235, .565, .25); for (let i = 0; i < 7; i++) ad(new T.TorusGeometry(.0345, .0018, 8, 40), mu, X, y0 + .205 + i * .011, .5575 + i * .0026, PI / 2 + .25); } else { ad(new T.CapsuleGeometry(.029, .05, 12, 36), me, X, y0 + .235, .565, .35); for (let i = 0; i < 8; i++) ad(new T.TorusGeometry(.0295, .0016, 8, 40), mu, X, y0 + .205 + i * .0095, .5545 + i * .0034, PI / 2 + .35); }
  // vesilasi ja pikkulippu
  ad(new T.CylinderGeometry(.03, .026, .10, 36, 1, true), new T.MeshStandardMaterial({ color: 0xcfe4ea, roughness: .05, transparent: true, opacity: .28, side: T.DoubleSide }), -X * 1.1, y0 + .075, .58);
  const mi = ids.map(i => { const g = malli(i, 0, 0, 0); S.add(g); g.visible = false; return g; });
  const L = (x, y, z, c, i, r, sh) => { const l = new T.SpotLight(c, i, 9, r, .7, 1); l.position.set(x, y, z); l.target.position.set(0, 1.45, 0); l.castShadow = !!sh; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0004; l.shadow.normalBias = .006; l.shadow.camera.near = .5; S.add(l, l.target); return l; }; L(1.3, 2.7, 2.5, 0xffeeda, 1.9, .45, 1); L(-1.9, 2.0, 2.3, 0xdfe9ff, .85, .5); L(-.9, 2.9, -1.2, 0xfff2e0, 2.0, .5); const tv = L(-1.6, 3.2, .8, 0xffffff, .8, .55); tv.target.position.set(.7, 1.9, -1.75);
  return q => { const j = Math.round(q * 6); mi.forEach((o, i) => o.visible = i === j); cam.fov = 22; cam.position.set(.17, 1.53, 2.62); cam.lookAt(.17, 1.455, 0); cam.updateProjectionMatrix(); return S; }; },""")
open('katso_gen.js','w').write(k)
s=open('mallit.js').read()
s=s.replace("m('pai', 0xf1f1ec","m('tak', 0x2b3038, .82, 0, gk(.3)); m('pai', 0xf1f1ec",1)
a="Pu('v_us', 'us', 1965"; assert a in s
s=s.replace(a,"for (const c of ['us', 'su']) for (let j = 0; j < 7; j++) D.push({ id: `v_l${c}_${j}`, g: 'p', m: c, v: 1960, st: 2, n: 'x', h: 1.7, dm: 0, d: [], t: '', puku: 'v_l' + c, nas: [`p_v_l${c}_${j}`], f: B => { B.st('Puku').puku('v_l' + c); B.gl(`p_v_l${c}_${j}`); } });\n"+a,1)
from ht import *
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,500,400)
    g.route('**/mallit.js*',lambda r:r.fulfill(body=s,content_type='text/javascript'));g.route('**/m/p_v_l*',lambda r:r.fulfill(path='luk/'+r.request.url.split('/p_')[1]));g.route('**/m/puku/v_l*',lambda r:r.fulfill(path='luk/'+r.request.url.split('/puku/')[1]))
    g.goto('http://localhost:8123/h.html');g.evaluate("void(window.ResizeObserver=class{observe(){}})");g.evaluate("Hangaari.load('katso_gen.js')")
    for m in sys.argv[1:] or ('us','su'):
        R=g.evaluate("([m])=>Katso.gen('lukija',[m],960,720,7)",[m]);I=[Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB') for x in R]
        for j,i in enumerate(I): i.save(f'/tmp/luk_{m}_{j}.png')
    print(g.E[:5])
