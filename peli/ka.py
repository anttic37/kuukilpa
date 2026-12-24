from ht import *
import sys
from PIL import Image,ImageDraw
k,m=sys.argv[1],sys.argv[2];ts=[float(x) for x in sys.argv[3].split(',')];W,H=(int(x) for x in (sys.argv[4] if len(sys.argv)>4 else '900x600').split('x'))
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,W,H);g.goto('http://localhost:8123/h.html');g.evaluate("Hangaari.load('katso.js')");t=time.time();g.evaluate(f"Katso.avaa('{k}','{m}')");print('lataus',round(time.time()-t,1),g.E[:4]);R=[]
    for i,x in enumerate(ts): g.evaluate(f"Katso._t({x})");g.wait_for_timeout(100);g.screenshot(path=f'/tmp/s{i}.png');R.append(g.evaluate("[Katso._c.rnd.info.render.calls,Katso._c.rnd.info.render.triangles]"))
    print(R[0],R[-1],g.E[:6])
n=len(ts);c=3 if W>H else 6;S=Image.new('RGB',(c*W,((n+c-1)//c)*H))
for i in range(n): S.paste(Image.open(f'/tmp/s{i}.png'),(i%c*W,i//c*H));ImageDraw.Draw(S).text((i%c*W+10,i//c*H+70),str(ts[i]),fill='yellow')
if S.width>2000: S=S.resize((2000,S.height*2000//S.width))
S.save(f'/tmp/ka_{k}_{m}.png')
