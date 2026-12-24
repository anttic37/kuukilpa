from ht import *
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=A);R=[]
    for k,m,x in [('sat','su',10.5),('kuu','us',8),('mars','us',12)]:
        g=page(b,390,640);g.goto('http://localhost:8123/h.html');g.evaluate("Hangaari.load('katso.js')");g.evaluate("window.requestAnimationFrame=f=>0");g.evaluate(f"Katso.avaa('{k}','{m}',{{testi:true}})")
        g.evaluate("Katso._v(false)");g.click('[data-te=go]');g.evaluate(f"Katso._aja({x})");g.click('[data-te=poks]')
        for q in (.15,.6,1.6):
            g.evaluate(f"()=>{{Katso._c.te.ft=performance.now()/1000-{q};Katso._t({x})}}");f=f'/tmp/s{len(R)}.png';g.screenshot(path=f);R.append(f)
        print(k,g.E);g.close()
S=Image.new('RGB',(9*220,361))
for i,f in enumerate(R): S.paste(Image.open(f).resize((220,361)),(i*220,0))
S.save('/tmp/p.png')
