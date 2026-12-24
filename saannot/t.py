from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in((1200,900),(390,800)):
        g=b.new_page(viewport={'width':w,'height':h});E=[];g.on('pageerror',lambda e:E.append(str(e)))
        g.route('**/fonts.g*/**',lambda r:r.abort());g.goto('file:///home/claude/saannot/index.html')
        g.click('[data-buy=atl]');g.click('[data-buy=exp]');g.click('[data-t=atl][data-n="5"]');g.click('[data-t=exp][data-n="5"]');g.click('#rd');s=g.evaluate("JSON.stringify([__t.S.cash,__t.S.p,__t.S.dice])");print(s)
        g.click('[data-m=sat]');g.screenshot(path=f'/tmp/s{w}.png',full_page=True);print(w,g.evaluate("[document.documentElement.scrollWidth,document.documentElement.scrollHeight]"))
        # automaattipelaaja, tarkistaa ettei kassa mene miinukselle
        r=g.evaluate('''()=>{let bad=0,out=[];for(let G=0;G<40;G++){document.getElementById('re').click();for(let i=0;i<26;i++){for(const k of['atl','exp','mer','tit','ran']){const b=document.querySelector(`[data-buy=${k}]`);if(b&&!b.disabled&&Math.random()<.7)b.click()}for(const k of['atl','exp','mer','tit','ran']){const a=[...document.querySelectorAll(`[data-t=${k}]:not(:disabled)`)];if(a.length)a[a.length-1].click()}if(!rd.disabled)rd.click();const m=[...document.querySelectorAll('[data-m]:not(:disabled)')];if(m.length)m[Math.floor(Math.random()*m.length)].click();go.click();if(__t.S.cash<0||__t.S.bud<40||__t.S.bud>180)bad++}out.push(__t.S.bud)}return[bad,out.join(' ')]}''');print(r,E)
    b.close()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':800});g.route('**/fonts.g*/**',lambda r:r.abort());g.goto('file:///home/claude/saannot/index.html')
    print(g.evaluate("[...document.querySelectorAll('.tb')].map(e=>[e.scrollWidth,e.clientWidth])"))
    print(g.evaluate('''()=>{const s=new Set();for(let G=0;G<60;G++){re.click();for(let i=0;i<26;i++){for(const k of['atl','exp','mer'])document.querySelector(`[data-buy=${k}]:not(:disabled)`)?.click();const m=[...document.querySelectorAll('[data-m]:not(:disabled)')];m[m.length-1]?.click();go.click()}document.querySelectorAll('#log li').forEach(l=>/räjähti|petti/.test(l.textContent)&&s.add(l.textContent.slice(11).replace(/\\d+/g,'N')))}return[...s].join('\\n')}'''))
