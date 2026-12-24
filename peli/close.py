from ht import *
import sys
from PIL import Image
# id, kulma, korkeus(0-1), zoom
L=[('satv',.55,.08,.2),('satv',.55,.86,.2),('satv',.55,.5,.3),('titanm',.55,.75,.3),('n1',.55,.5,.35),('r56',.6,.6,.35),('vulkan',.6,.3,.4),('n1',.55,.1,.3),('energia',.7,.45,.55),('shuttle',.7,.4,.55),('csm',.6,.5,.8),('mercury',.5,.5,.9),('sojuz',.6,.55,.75),('lm',.6,.5,.8),('spiral',.8,.5,.75),('x20',.8,.5,.75),('vostok',.6,.5,.85),('lk',.6,.5,.8),('skylab',.7,.6,.7),('ur700',.6,.2,.4),('ranger',.7,.5,.8),('dyna',.6,.85,.3),('soyuzr',.6,.12,.3)]
L+=[('shuttle',-1.9,.35,.3),('shuttle',1.3,.35,.3),('protonl1',.6,.1,.3)]
L+=[(a,.6,.5,.62) for a in 'explorer1 surveyor venus marsus tks almaz zvezda luna9 nexus rombus phaseb starclipper orion lunex lorv lmtruck molab morl spacebase mem rns horizon energiapol energia2 maks lk1 l3m lek soyuzabv soyuzvi mek skif lks vka23 pka mkbs zarja mars4nm lunohod1 voshod lk700 lok bigg mol tmk gr1 atlas titanm vulkan seadragon'.split()]
if sys.argv[1:2]==['t']: L=[(a,.6,.5,.3) for a in sys.argv[2:]]
elif sys.argv[1:2]==['k']: L=[(a,float(sys.argv[2]),.5,float(sys.argv[3])) for a in sys.argv[4:]]
elif sys.argv[1:2]==['naama']: L=[(a,float(sys.argv[2]),0,0) for a in sys.argv[3:]]
elif sys.argv[1:2]==['nokat']: L=[(a,.5,.5,.45) for a in 'mem pka lks x20'.split()]+[('lunex',.5,.9,.4),('phaseb',.5,.9,.3)]
elif len(sys.argv)>1: L=[l for l in L if l[0] in sys.argv[1:]]
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,640,640);g.goto('http://localhost:8123/h.html');g.evaluate("Hangaari.avaa('satv')");g.wait_for_timeout(3000)
    g.add_style_tag(content='#hg .inf,#hg header,#hg .tl{display:none!important}#hg{grid-template:1fr/1fr!important}#hg .stage{grid-area:1/1!important}')
    for k,(i,a,y,z) in enumerate(L):
        g.evaluate(f"Hangaari.avaa('{i}')");g.wait_for_timeout(1200)
        if sys.argv[1]=='naama':
            g.evaluate(f"()=>{{const s=Hangaari.s;s.ctl.minDistance=0;s.ctl.target.set(0,{1.5 if i[:2]=="v_" else 1.665},.03);s.cam.near=.02;s.cam.updateProjectionMatrix();s.cam.position.set(Math.sin({a})*{1.3 if i[:2]=='v_' else .95},{1.56 if i[:2]=='v_' else 1.70},.03+Math.cos({a})*{1.3 if i[:2]=='v_' else .95});s.ctl.update();Hangaari._f()}}");g.wait_for_timeout(1200);g.screenshot(path=f'/tmp/k{k}.png');continue
        g.evaluate(f"""()=>{{const s=Hangaari.s,b=new THREE.Box3().setFromObject(s.cur.o),h=b.max.y-b.min.y,c=b.getCenter(new THREE.Vector3());c.y=b.min.y+h*{y};const R=b.getSize(new THREE.Vector3()).length()/2,D=R*{z}*3.7;s.ctl.target.copy(c);s.ctl.minDistance=0;s.cam.position.set(c.x+Math.sin({a})*D,c.y+D*.22,c.z+Math.cos({a})*D);s.ctl.update();Hangaari._f()}}""");g.wait_for_timeout(900);g.screenshot(path=f'/tmp/k{k}.png')
    print(g.E[:4])
n=len(L)
if sys.argv[1:2] in(['k'],['naama']):
    from PIL import ImageDraw
    for q in range(0,n,12):
        S=Image.new('RGB',(2000,1500))
        for j in range(q,min(n,q+12)):
            S.paste(Image.open(f'/tmp/k{j}.png').resize((500,500)),((j-q)%4*500,(j-q)//4*500));ImageDraw.Draw(S).text(((j-q)%4*500+8,(j-q)//4*500+6),L[j][0],fill='yellow')
        S.save(f'/tmp/kj{q//12}.png')
    sys.exit()
for q in range(0,n,6):
    S=Image.new('RGB',(1920,1280))
    for j in range(q,min(n,q+6)): S.paste(Image.open(f'/tmp/k{j}.png'),((j-q)%3*640,(j-q)//3*640))
    S.save(f'/tmp/kk{q//6}.png')
