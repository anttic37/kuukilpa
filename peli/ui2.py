from playwright.sync_api import sync_playwright
import ht  # käynnistää paikallisen palvelimen: tiedostosta avattuna selain hukkaa välillä tallennuksen uudelleenlatauksessa
import random
random.seed(4)
def play(g,kav,E,shots,maxs=2500):
    if kav: g.click('[data-o=kaveri] [data-v="1"]')
    g.click('#uusi');W=set();ov=0;rl=0
    for n in range(maxs):
        if g.query_selector('#tvohi'): g.click('#tvohi')
        ph=g.evaluate("S?S.ph+(S.L?S.L.st:''):'alku'")
        if ph not in W and shots and ph!='laukaisugo': 
            W.add(ph);g.wait_for_timeout(900 if ph=='vuoro' else 0);g.screenshot(path=f'/tmp/u_{ph}.png')
        ov=max(ov,g.evaluate("document.documentElement.scrollWidth-innerWidth"))
        if g.evaluate("P().cash<0"): E.append('miinus '+ph)
        if ph=='loppu':
            if g.query_selector('#jatko'):
                g.reload();g.click('#jatka');g.click('#jatko');W.discard('vuoro');W.discard('loppu');rl=0;continue
            break
        if ph=='vuoro':
            if n>60 and not rl: rl=1;g.reload();g.click('#jatka')
            # sama logiikka kuin pelaaja: ostaa ja täyttää ryhmät
            g.evaluate('''()=>{const q=s=>[...document.querySelectorAll(s)];const c=P();document.querySelector('[data-pad]:not(:disabled)')?.click();for(const k of['tan','hu','r5','r4','r3','r2','r1','atl','exp','mer','ran','tit','gem','pu1','dm','sur','apo','stn','lm','pu2']){const b=document.querySelector(`[data-buy=${k}]:not(:disabled)`);if(b&&c.cash>PR[k][2]+8){b.click();break}}
             if(P().as.length<4)document.querySelector('[data-hire]:not(:disabled)')?.click();for(const k in P().h){const a=q(`[data-t=${k}]:not(:disabled)`);a[a.length-1]?.click()}for(let i=0;i<P().as.length;i++)document.querySelector(`[data-tr="${i}"]:not(:disabled)`)?.click()}''')
            if 'k2' not in W and shots and n>25: W.add('k2');g.screenshot(path='/tmp/u_keh2.png')
            if g.query_selector('#noppa'): g.click('#noppa')
            i=g.evaluate("(()=>{const c=MI.filter(m=>!why(P(),m)).map(m=>{const o=P().sel;P().sel=m.crew?best(P(),m.crew):[];const r=[m.id,tot(P(),m)*(5+gain(m))];P().sel=o;return r}).sort((a,b)=>b[1]-a[1]);return c[0]&&c[0][1]>3?c[0][0]:null})()")
            if i:
                g.click(f'[data-m={i}]')
                if 'l2' not in W and shots and n>30 and g.evaluate('!!MM[P().mis].crew'): W.add('l2');g.evaluate("document.querySelector('[data-m][aria-pressed=true]').scrollIntoView()");g.screenshot(path='/tmp/u_len2.png')
                if 'l3' not in W and not shots and n>40: W.add('l3');g.screenshot(path='/tmp/u_wide.png')
                g.click('#laukaise')
            else: g.click('#ohi')
        elif ph=='laukaisugo':
            if shots and 'go' not in W: W.add('go');g.wait_for_timeout(500);g.screenshot(path='/tmp/u_go.png')
            g.wait_for_function("S.ph!=='laukaisu'||S.L.st!=='go'",timeout=60000)
        elif ph=='laukaisuvika': g.click('#kor' if random.random()<.5 and g.query_selector('#kor') else '#pel')
        elif ph=='laukaisuend': g.click('#ohi')
        elif ph=='vaihto': g.click('#valmis')
    return g.evaluate('S.p.map(p=>RA.filter(k=>p.done[k]).length)'),ph,n,ov,g.evaluate("[when(),S.win,S.p.map(p=>p.pre),S.log.length]")
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,kav in((390,False),(1100,True)):
        c=b.new_context(viewport={'width':w,'height':800},reduced_motion='reduce');c.add_init_script("try{localStorage.setItem('kuukilpa_nk','lista')}catch(e){}");g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
        g.route('**/fonts.g*/**',lambda r:r.abort());g.goto('http://localhost:8123/index.html')
        # nopeutetaan ajastimia testissä
        g.evaluate("{const o=setTimeout;window.setTimeout=(f,t)=>o(f,t/20)}")
        if w==390: g.screenshot(path='/tmp/u_alku.png')
        print(w,kav,play(g,kav,E,w==390),E[:4])
    b.close()
