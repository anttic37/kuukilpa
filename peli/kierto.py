import sys,time;# Muistimittari: kiertää pelin osia ja tulostaa näytönohjaimen muistin, solmut ja kuuntelijat. python3 kierto.py 1 hangaari | 2 katselu | 3 peli | 4 rakennelmat
from ht import *
def avaa(p,hash='',w=480,h=300,liike=True):
    b=p.chromium.launch(args=A+['--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport={'width':w,'height':h});g.set_default_timeout(100000);g.E=[]
    g.on('pageerror',lambda e:g.E.append('VIRHE '+str(e)));g.on('console',lambda m:m.type in('error','warning') and 'ERR_FAILED' not in m.text and 'GPU stall' not in m.text and g.E.append(m.text[:200]))
    g.route('**/cdn.jsdelivr.net/**',lambda r:r.fulfill(path=N+r.request.url.split('three@0.147.0/')[1],content_type='text/javascript'));g.route('**/fonts.g*/**',lambda r:r.abort())
    g.add_init_script(path='mitta.js');g.goto('http://localhost:8123/index.html'+hash);g.c=g.context.new_cdp_session(g);g.c.send('Performance.enable');g.b=b;return g
def tila(g,n):
    g.c.send('HeapProfiler.collectGarbage');m={x['name']:x['value'] for x in g.c.send('Performance.getMetrics')['metrics']};q=g.evaluate('__M.lue()')
    print(f"{n:22} JS {m['JSHeapUsedSize']/1e6:.0f} Mt, solmut {m['Nodes']}, kuunt {m['JSEventListeners']}, ääni {q['au']} |",' '.join(f"{k}: {v['tex']}t {v['buf']}b {v['rb']}rb {v['pr']}p {v['MB']}Mt" for k,v in q['gl'].items()),flush=True)
def tausta(g,n,ms=3000):
    g.evaluate('__M.nolla()');g.wait_for_timeout(ms);print('   tausta',n,g.evaluate('__M.raf_()'),'piirtoja',g.evaluate('__M.gl.map(m=>m.dr)'),'pitkät',g.evaluate('__M.long.map(x=>x[1])')[:8],flush=True)
def o1(g):
    for i in range(4):
        g.evaluate("document.querySelector('[data-hg]').click()");g.wait_for_timeout(1500)
        for d in ['satv','n1','shuttle','lm','mir2','torus'][:6]: g.evaluate(f"Hangaari.avaa('{d}')");g.wait_for_timeout(900)
        g.evaluate("document.querySelector('#hg .x').click()");g.wait_for_timeout(500);tila(g,f'hangaari {i}')
    tausta(g,'hangaarin jälkeen')
def o2(g):
    for i in range(4):
        g.wait_for_function("window.KZ&&KZ.kz")
        for m in ['las','r5','eur','mre','tel','kku']: g.evaluate(f"KZ.kzNayta(['{m}',2,''])") if g.evaluate("!!KZ.kzNayta") else None;g.wait_for_timeout(2500)
        tila(g,f'katselu {i}')
    g.click('#kzpois');g.wait_for_timeout(800);tila(g,'katselu kiinni');tausta(g,'katselun jälkeen')
def o3(g):
    g.click('[data-mv=uusi]');g.click('#uusi');g.wait_for_timeout(1500);tila(g,'uutiset');g.click('#tvohi');g.wait_for_function("window.Keskus&&Keskus._s.valmis");tila(g,'keskus');tausta(g,'keskus paikallaan')
    for i in range(6):
        g.evaluate("""()=>{const p=P();for(const x in TAL)p.rk[x]=0;p.cash=300;p.pads=[{r:0,t:0},{r:0,t:0},null];for(const k of['atl','exp','ran','tit','mer','pu0'])p.h[k]={s:88,mx:92,u:3};p.at=1;p.done.sat=1;p.done.ela=1;p.now=[{m:'kuu',h:null,cr:[],ki:0,kk:2},null,null];nk.auki=null;draw(true)}""") if False else g.evaluate("""()=>{const p=P();for(const x in TAL)p.rk[x]=0;p.cash=300;p.pads=[{r:0,t:0},{r:0,t:0},null];for(const k of['atl','exp','ran','tit','mer','pu0'])p.h[k]={s:88,mx:92,u:3};p.at=1;p.done.sat=1;p.done.ela=1;p.now=[{m:'kuu',h:null,cr:[],ki:0,kk:2},null,null]}""")
        for k in ['halli','paja','astro','alustat','tied','museo','puu']:
            g.evaluate(f"document.querySelector('[data-kb={k}]')?.click()");g.wait_for_timeout(150);g.evaluate("document.querySelector('#kpois')?.click()");g.wait_for_timeout(80)
        g.click('#laukaise');g.wait_for_function("S.ph!=='vuoro'");
        for _ in range(40):
            ph=g.evaluate("S.ph");
            if ph=='vuoro': break
            g.evaluate("(document.querySelector('#kooGo')||document.querySelector('#kausi')||document.querySelector('#kor')||document.querySelector('#pel')||document.querySelector('#seulo')||document.querySelector('#jono')||document.querySelector('#ohi')||document.querySelector('#jatkaV')||document.querySelector('#bt button.go')||document.querySelector('#bt button'))?.click()");g.wait_for_timeout(500)
        g.wait_for_timeout(600);g.evaluate("document.querySelector('#tvohi')?.click()");g.wait_for_timeout(1200);tila(g,f'vuoro {i} t='+str(g.evaluate('S?S.t:-1')))
    tausta(g,'keskus pelissä')
    for i in range(3):
        g.evaluate("document.querySelector('#valik')?.click()");g.click('[data-ta=paa]');g.wait_for_timeout(700);
        if i==0: tausta(g,'päävalikko pelin jälkeen')
        g.click('#jatka');g.wait_for_timeout(900);tila(g,f'valikko {i}')
def o4(g):
    g.click('#rktesti');g.wait_for_timeout(5000);tila(g,'rakennelmat')
    for i in range(3):
        for j in range(5): g.evaluate(f"[...document.querySelectorAll('[data-rkk]')][{j}]?.click()");g.wait_for_timeout(2200)
        tila(g,f'rakennelmat {i}')
    g.evaluate("document.querySelector('#kpois').click()");g.wait_for_timeout(1500);tila(g,'rakenn. kiinni');tausta(g,'rakennelmien jälkeen')
with sync_playwright() as p:
    k=sys.argv[1];g=avaa(p,{'2':'#katselu','4':'#testaus'}.get(k,''))
    try: {'1':o1,'2':o2,'3':o3,'4':o4}[k](g)
    except Exception as e: print('KATKESI',str(e)[:400])
    print('virheet',g.E[:6]);g.b.close()
