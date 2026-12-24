from ht import *
from PIL import Image
# vv.py k m ajat WxH [focus]
k,m=sys.argv[1:3];ts=[float(x) for x in sys.argv[3].split(',')];W,H=(int(x) for x in sys.argv[4].split('x'));fo=sys.argv[5] if len(sys.argv)>5 else 'null'
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,W,H);g.goto('http://localhost:8123/h.html');g.evaluate("Hangaari.load('katso.js')");t=time.time()
    g.evaluate("window.RAF=requestAnimationFrame;window.requestAnimationFrame=f=>0");g.evaluate(f"Katso.avaa('{k}','{m}')");print('lataus',round(time.time()-t,1),g.E[:6],g.evaluate("!!Katso._c.V3"))
    for i,x in enumerate(ts):
        g.evaluate(f"()=>{{const v=Katso._c.V3;v.aim({fo});v.heti();Katso._t({x});const e=performance.now()+400;while(performance.now()<e);for(let i=0;i<4;i++)Katso._t({x})}}");g.screenshot(path=f'/tmp/s{i}.png')
    print(g.evaluate("[Katso._c.rnd.info.render.calls,Katso._c.rnd.info.memory]"),g.E[:6])
S=Image.new('RGB',(len(ts)*W,H))
for i in range(len(ts)): S.paste(Image.open(f'/tmp/s{i}.png'),(i*W,0))
if S.width>2000: S=S.resize((2000,S.height*2000//S.width))
S.save(f'/tmp/vv_{k}_{m}.png')
