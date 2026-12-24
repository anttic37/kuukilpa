import re,sys,base64,io
from PIL import Image
k=open('katso.js').read()
def r(a,b):
    global k
    assert k.count(a)>=1,a[:60]; k=k.replace(a,b)
r("malli(su ? 'sputnikr' : 'juno1', 0, Y0, 0)","malli(window.RK, 0, Y0, 0)")
r("await lataa([su ? 'sputnikr' : 'juno1',","await lataa([window.RK, su ? 'sputnikr' : 'juno1',")
r("return { S, dur: D, koko: 9,","return { S, rk, mies, mies2, arms, A, fl, kork, dur: D, koko: 9,")
r("return { S, dur: D, koko: 4,","return { S, al, po, dur: D, koko: 4,")
r("const TEE = {","""
const sovita = (id, K) => { const g = malli(id), b = new T.Box3().setFromObject(g), s = b.getSize(v3()), c = b.getCenter(v3()), k = K / Math.max(s.x, s.y, s.z), o = new T.Group(); g.position.sub(c); const h = new T.Group(); h.add(g); h.scale.setScalar(k); o.add(h); o.h = s.y * k; return o; };
const GEN = {
 async laukaisu(m, id, pks) { window.RK = id; const c = await sat(m), b = new T.Box3().setFromObject(c.rk), H = b.max.y - b.min.y, omat = ['sputnikr', 'juno1', 'vostokr'].includes(id); c.rk.scale.setScalar(30 / H * (m === 'us' && id === 'juno1' ? .8 : 1)); if (m === 'su' && !omat) c.arms.forEach(a => a.visible = false); const W = (b.max.x - b.min.x) * 30 / H; if (!omat) c.fl.forEach((f, i) => { const s = cl(W / 5, .8, 2.2); f.scale.set(s, 1.1, s); f.position.multiplyScalar(cl(W / 9, .3, 1.4)); }); const p = pks && rajahdys(15); if (p) c.S.add(p);
  return (q, w) => { const t = pks ? 10.6 : 7.3 + q * 5.6; cam.fov = 35; const y = 14.5 + c.kork(t) * .92; cam.position.set(-30, 3 + c.kork(t) * .1, -44); cam.lookAt(0, y, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); c.upd(t); if (p) { p.position.set(0, 14 + c.kork(t), 0); p.aseta(q < .06 ? -1 : (q - .06) * 3.4, false); if (q >= .06) { c.rk.visible = false; } } return c.S; }; },
 async toimittaja(m) { window.RK = m === 'us' ? 'juno1' : 'sputnikr'; const c = await sat(m); return () => { c.upd(3); c.mies2.visible = false; c.mies.rotation.y = PI + (m === 'us' ? -.25 : .15); const l = new T.PointLight(0xffe2c0, 3.2, 9, 1); l.position.set(1.6, 2.4, -46.4); c.S.add(l); cam.fov = 25; cam.position.set(m === 'us' ? -.75 : .55, 1.62, -46.5); cam.lookAt(m === 'us' ? .22 : -.2, 1.58, -44); cam.updateProjectionMatrix(); return c.S; }; },
 async rata(m, id, o) { await lataa([id]); const S = new T.Scene(), SD = v3(.7, .45, .75); S.add(tahdet(1800, 4000, .8)); const au = aurinko(SD, 0xfff6ea, 3, 9); S.add(au, new T.HemisphereLight(0x0a0f18, o === 'kuu' ? 0x4a4844 : 0x5f86b8, .7)); S.environment = ymp([0x02040a, 0x010103], o === 'kuu' ? 0x33312e : 0x2b4a72, SD, 34, 0xfff4e2, 4);
  if (o === 'kuu' || o === 'ven') { const im = new Image(); im.src = 'v/moondisc.webp'; await im.decode(); const tx = new T.Texture(im); tx.encoding = T.sRGBEncoding; tx.needsUpdate = true; const q = new T.Mesh(new T.PlaneGeometry(26, 26), new T.MeshBasicMaterial({ map: tx, transparent: true, color: o === 'ven' ? 0xffc27a : 0xffffff })); q.position.set(-9, 3, -22); S.add(q); if (o === 'ven') { const e = new T.Mesh(new T.CircleGeometry(12.4, 60), new T.MeshBasicMaterial({ color: 0xe0b070, transparent: true, opacity: .94 })); e.position.set(-9, 3, -21.9); S.add(e); } }
  else { const E = maapallo(900, m === 'su' ? 3 : 11); E.position.set(-120, -955, -330); E.rotation.set(.5, 1.1, 0); E.userData.s.value.copy(SD); S.add(E); }
  const g = sovita(id, 5.4); id === 'torus' ? g.rotation.set(-.5, .5, .3) : g.rotation.set(.35, .6, id.includes('_p') || id === 'berkut' ? .5 : .28); S.add(g); return () => { cam.fov = 42; cam.position.set(2.2, 1.5, 7.4); cam.lookAt(0, .1, 0); cam.updateProjectionMatrix(); return S; }; },
 async pinta(m, id, K) { const c = await kuu(m); await lataa([id]); const g = sovita(id, K); g.position.set(0, g.h / 2, 0); g.rotation.y = .5; c.S.add(g); return () => { c.upd(30); c.al.visible = c.po.visible = false; cam.fov = 40; cam.position.set(-K * .5, K * .3 + .5, K * 1.5); cam.lookAt(0, g.h * .42, 0); cam.updateProjectionMatrix(); return c.S; }; },
 async kavely(m) { const c = await kuu(m); return () => { c.upd(24); const s = c.shots.find(s => 24 < s.b), k = (24 - s.a) / (s.b - s.a); cam.position.copy(s.p(k)); cam.fov = s.f; cam.updateProjectionMatrix(); cam.lookAt(s.l(k)); return c.S; }; },
 async lasku(m) { const c = await kuu(m); return () => { c.upd(14.6); const s = c.shots.find(s => 14.6 < s.b), k = (14.6 - s.a) / (s.b - s.a); cam.position.copy(s.p(k)); cam.fov = s.f; cam.updateProjectionMatrix(); cam.lookAt(s.l(k)); return c.S; }; } };
async function gen(f, a, W, H, N) { if (!el) kuori(); el.hidden = false; await Hangaari.kirjastot(); if (!rnd) alusta(); cancelAnimationFrame(raf); rnd.setPixelRatio(1); rnd.setSize(W, H, false); cam.aspect = W / H; HU.value = H / 2; const c = await GEN[f](...a), out = []; for (let i = 0; i < N; i++) { const S = c(N > 1 ? i / (N - 1) : 0); cam.updateMatrixWorld(); rnd.render(S, cam); rnd.render(S, cam); out.push(rnd.domElement.toDataURL('image/png')); } return out; }
const TEE = {""")
r("return { avaa, sulje,","return { gen, avaa, sulje,")
open('katso_gen.js','w').write(k)
J=[]
RK={'atl':('atlas','vostokr'),'tit':('titan2','protonl1'),'stn':('satv','n1')}
HG={'exp':('explorer1','sputnik1'),'mer':('mercury','vostok'),'gem':('gemini','voshod'),'apo':('csm','sojuz'),'r1':('soc','mir2'),'r3':('isf','kristall'),'r4':('sps','solnetsna'),'r5':('torus','rengaskaupunki'),'tan':('apotank','k21'),'hu':('depot','k21'),'pu1':('gemini_p','berkut')}
for i,m in enumerate(('us','su')):
    for a,v in RK.items(): J.append((f'l_{a}_{m}','laukaisu',[m,v[i],False],16))
    J.append((f'x_{m}','laukaisu',[m,('atlas','sputnikr')[i],True],16)); J.append((f'toim_{m}','toimittaja',[m],1))
    for a,v in HG.items(): J.append((f'{a}_{m}','rata',[m,v[i],'maa'],1))
    J+= [(f'ran_{m}','rata',[m,('ranger','luna3')[i],'kuu'],1),(f'ven_{m}','rata',[m,('ranger','luna3')[i],'ven'],1),(f'apok_{m}','rata',[m,('csm','sojuz')[i],'kuu'],1),(f'sur_{m}','pinta',[m,('surveyor','luna9')[i],3 if i==0 else 1.6],1),(f'r2_{m}','pinta',[m,('kuukyla','glusko')[i],22],1),(f'pu2_{m}','kavely',[m],1)]
F=sys.argv[1:]
from ht import *
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,500,400);g.goto('http://localhost:8123/h.html');g.evaluate("void(window.ResizeObserver=class{observe(){}})");g.evaluate("Hangaari.load('katso_gen.js')")
    for n,f,a,N in J:
        if F and not any(x in n for x in F): continue
        W,H=(320,240) if N>1 else (640,480);t=time.time()
        try: R=g.evaluate("([f,a,W,H,N])=>Katso.gen(f,a,W,H,N)",[f,a,W,H,N])
        except Exception as e: print('VIRHE',n,str(e)[:300]);continue
        I=[Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB') for x in R]
        if N>1:
            S=Image.new('RGB',(4*W,4*H));[S.paste(im,(i%4*W,i//4*H)) for i,im in enumerate(I)]
        else: S=I[0]
        S.save(f'tv/{n}.jpg',quality=66 if N>1 else 74,progressive=True);print(n,round(time.time()-t,1),end='; ',flush=True)
    print(g.E[:4])
