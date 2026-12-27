from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(viewport={'width':390,'height':800},reduced_motion='reduce').new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
    g.route('**/fonts.g*/**',lambda r:r.abort());g.goto('file:///home/claude/testi/index.html#testaus');g.evaluate("{const o=setTimeout;window.setTimeout=(f,t)=>o(f,t/20)}")
    g.click('#uusi')
    g.evaluate("()=>{const p=P();p.cash=900;for(const k of['tit','apo','dm','tan','stn','pu0','pu2'])p.h[k]={s:98,mx:98,u:9};hire(p);p.as.forEach(a=>a.k=5);for(const k of['sat','ihm','orb','kuu','pin','kes'])p.done[k]=1;Math.random=()=>.01;S.t=16}")
    g.click('[data-hg=apotank]') if 0 else None
    def draw(): g.evaluate("document.querySelector('#ei')?.click()")
    def fly(i):
        g.evaluate("S.ph='vuoro'");g.reload if 0 else None
        g.click(f'[data-m={i}]');g.wait_for_timeout(80);g.screenshot(path=f'/tmp/t_{i}.png');g.click('#laukaise');g.wait_for_function("S.L&&S.L.st==='end'||S.ph!=='laukaisu'",timeout=60000);r=g.evaluate("[S.L.end,S.L.d,P().fu,S.L.note]");g.click('#ohi');g.wait_for_timeout(100);return r
    # pakota uudelleenpiirto
    g.evaluate("()=>{const b=document.querySelector('[data-hire]');b.disabled=false;b.click()}")
    g.evaluate("window.ai=()=>{}")
    T=lambda i:g.evaluate(f"document.querySelector('[data-m={i}]')?.innerText")
    print(T('koh2'));print(fly('ta1'));print(T('koh2'));print(g.inner_text('#a1'))
    g.screenshot(path='/tmp/t_a1.png');print(fly('ta1'));print(T('koh2'));print(fly('koh2'));print(T('las2'));print(fly('ta2'));print(T('las2'));print(fly('las2'));print(g.evaluate("S.ph"),E)
    b.close()
