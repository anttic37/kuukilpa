from ht import *
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,390,800);g.goto('http://localhost:8123/index.html#testaus');g.click('[data-ka=testi]')
    ok=lambda:g.wait_for_function("window.Katso&&Katso._c.clip&&!Katso._c.kohina&&Katso._c.te",timeout=120000)
    n=[0]
    def kuva(): g.screenshot(path=f'/tmp/r{n[0]}.png');n[0]+=1
    J="(()=>{const t=Katso._c.te;return JSON.stringify([t.mode,t.i,+Katso._c.t.toFixed(1),t.hist.length,document.querySelector('#kk h2').textContent])})()"
    ok();g.wait_for_timeout(1500);print(g.evaluate(J),g.E[:4]);kuva()
    g.click('[data-te="=vika"]');g.click('[data-te=go]');g.wait_for_timeout(1500)
    g.evaluate("Katso._aja(12)");print(g.evaluate(J));g.click('[data-te=vika]');g.wait_for_timeout(1500);print(g.evaluate(J));kuva()
    g.click('[data-te=vara]');g.wait_for_timeout(300);print(g.evaluate(J));
    if g.evaluate("Katso._c.te.mode")!='run': g.click('[data-te=go]');g.evaluate("Katso._aja(11)")
    g.evaluate("Katso._aja(11)");g.click('[data-te=poks]');g.wait_for_timeout(200);g.evaluate("Katso._c.te.ft=performance.now()/1000-.1");g.wait_for_timeout(1700);kuva();print(g.evaluate(J));g.wait_for_timeout(5000);kuva()
    g.click('#kk [data-k=kuu]');g.wait_for_timeout(300);ok();g.click('[data-te="=ok"]');g.click('[data-te=go]');g.evaluate("Katso._aja(39.9)");g.wait_for_function("Katso._c.te.mode==='win'",timeout=30000);g.wait_for_timeout(5000);print(g.evaluate(J));kuva()
    print(g.E[:8],g.evaluate("document.documentElement.scrollWidth"));b.close()
o=Image.new('RGB',(5*395,800))
for i in range(5): o.paste(Image.open(f'/tmp/r{i}.png').crop((0,0,390,800)),(i*395,0))
o.save('/tmp/r.png')
