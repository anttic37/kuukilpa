from ht import *
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,390,800);g.goto('http://localhost:8123/index.html#testaus');g.screenshot(path='/tmp/r0.png',full_page=True)
    g.click('[data-ka=kuu-us]');g.wait_for_timeout(6000);print(g.evaluate("[!!Katso._c.clip,Katso._c.vapaa]"),g.E[:3])
    x=g.locator('#kk canvas').bounding_box();cx=x['x']+x['width']/2;cy=x['y']+x['height']/2;g.evaluate("Katso._t(22)");g.mouse.move(cx,cy);g.mouse.down();g.mouse.move(cx+120,cy-20,steps=5);g.mouse.up();g.wait_for_timeout(900);print('vapaa',g.evaluate("Katso._c.vapaa"),g.is_visible('.kam'));g.screenshot(path='/tmp/r1.png');g.click('.kam');g.wait_for_timeout(200);print(g.evaluate("Katso._c.vapaa"))
    g.click('#kk .pl');g.wait_for_timeout(3000);print('t',g.evaluate("Katso._c.t"));g.click('#kk [data-k=mars]');g.wait_for_timeout(6000);g.evaluate("Katso._t(24)");g.screenshot(path='/tmp/r2.png');g.click('#kk .x');print(g.is_visible('#kk'));
    g.click('#uusi');g.evaluate("()=>{const p=P();p.cash=900;for(const k of['atl','exp'])p.h[k]={s:98,mx:98,u:9};window.MR=Math.random;Math.random=()=>.01;hire(p)}");g.evaluate("()=>{const b=document.querySelector('[data-hire]');b.disabled=false;b.click()}");g.click('[data-m=sat]');g.click('#laukaise');g.wait_for_function("S.L&&S.L.st==='end'",timeout=60000);g.wait_for_timeout(300);g.screenshot(path='/tmp/r3.png');g.evaluate("Math.random=MR");g.click("[data-ka]");g.wait_for_timeout(5000);g.evaluate("Katso._t(8.5)");g.screenshot(path='/tmp/r4.png');g.click('#kk .x');g.click('#ohi');print(g.evaluate("S.ph"),g.E[:5])
    b.close()
from PIL import Image
o=Image.new('RGB',(5*395,800))
for i in range(5): o.paste(Image.open(f'/tmp/r{i}.png').crop((0,0,390,800)),(i*395,0))
o.save('/tmp/r.png')
