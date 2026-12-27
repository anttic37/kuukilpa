from ht import *
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,390,800);g.goto('http://localhost:8123/index.html#testaus')
    J="JSON.stringify([Katso._c.vapaa,Katso._c.V3?.focus,Katso._c.sali,Katso._c.kohina,+Katso._c.t.toFixed(2),Katso._c.rnd.toneMapping])"
    def ok(): g.wait_for_function("window.Katso&&Katso._c.clip&&!Katso._c.kohina",timeout=120000)
    g.click('[data-ka=kuu-us]');ok();print('auki',g.evaluate(J),g.E[:3]);g.evaluate("Katso._t(22)")
    x=g.locator('#kk canvas').bounding_box();w=x['width'];h=x['height'];X=x['x'];Y=x['y']
    g.mouse.click(X+w*.5,Y+h*.35);g.wait_for_timeout(6000);print('napautus',g.evaluate(J));g.screenshot(path='/tmp/r0.png')
    g.mouse.move(X+w*.5,Y+h*.5);g.mouse.down();g.mouse.move(X+w*.5+90,Y+h*.5-10,steps=4);g.mouse.up();g.wait_for_timeout(5000);print('veto',g.evaluate(J),g.is_visible('.kam'));g.screenshot(path='/tmp/r1.png')
    g.click('.kam');g.mouse.click(X+w*.5,Y+h*.5);g.wait_for_timeout(5000);print('takaisin',g.evaluate(J))
    g.click('.vb');g.wait_for_timeout(1500);print('koko',g.evaluate(J));g.screenshot(path='/tmp/r2.png');g.click('.vb');g.wait_for_timeout(1500);print('valvomo',g.evaluate(J))
    g.click('#kk [data-k=mars]');g.wait_for_timeout(300);ok();g.click('#kk .pl');g.wait_for_timeout(6000);print('mars',g.evaluate(J));g.screenshot(path='/tmp/r3.png')
    g.click('#kk .x');print('kiinni',g.is_visible('#kk'));g.wait_for_timeout(300)
    g.click('[data-ka=sat-su]');g.wait_for_timeout(300);ok();g.evaluate("Katso._t(30)");g.wait_for_timeout(6000);print('uudestaan',g.evaluate(J));g.screenshot(path='/tmp/r4.png');g.click('#kk .x')
    g.click('[data-hg]');g.wait_for_timeout(3000);print('hangaari ok',g.E[:8]);b.close()
from PIL import Image
o=Image.new('RGB',(5*395,800))
for i in range(5): o.paste(Image.open(f'/tmp/r{i}.png').crop((0,0,390,800)),(i*395,0))
o.save('/tmp/r.png')
