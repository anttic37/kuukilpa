# Avaruuskeskuksen selaintesti PC-koossa: koko peli keskusnäkymän kautta, testitila ja vaihto listaan.
# Kuvat: /tmp/kes_*.png
from ht import *
import random
random.seed(7)
OSTA='''()=>{const q=s=>[...document.querySelectorAll(s)],c=P();document.querySelector('[data-pad]:not(:disabled)')?.click();for(const k of['tan','hu','r5','r4','r3','r2','r1','atl','exp','mer','ran','tit','gem','pu1','dm','sur','apo','stn','lm','pu2']){const b=document.querySelector(`[data-buy=${k}]:not(:disabled)`);if(b&&c.cash>PR[k][2]+8){b.click();break}}
 if(P().as.length<4)document.querySelector('[data-hire]:not(:disabled)')?.click();for(const k in P().h){const a=q(`[data-t=${k}]:not(:disabled)`);a[a.length-1]?.click()}for(let i=0;i<P().as.length;i++)document.querySelector(`[data-tr="${i}"]:not(:disabled)`)?.click()}'''
PARAS="(()=>{const c=MI.filter(m=>!why(P(),m)).map(m=>{const o=P().sel;P().sel=m.crew?best(P(),m.crew):[];const r=[m.id,tot(P(),m)*(5+gain(m))];P().sel=o;return r}).sort((a,b)=>b[1]-a[1]);return c[0]&&c[0][1]>3?c[0][0]:null})()"
def peli(g,E,kuvat):
    g.click('#uusi');n=0;V=set();ov=0;pien=[]
    while n<2500:
        n+=1
        if g.query_selector('#tvohi'): g.click('#tvohi')
        ph=g.evaluate("S?S.ph+(S.L?S.L.st:''):'alku'")
        ov=max(ov,g.evaluate("document.documentElement.scrollWidth-innerWidth"))
        if ph=='loppu':
            if g.query_selector('#jatko'): g.click('#jatko');continue
            break
        if ph=='vuoro':
            assert g.query_selector('#ks'),'keskus puuttuu'
            t=g.evaluate("S.t")
            if n==1: g.wait_for_function("window.Keskus&&Keskus._s.valmis",timeout=90000)
            if kuvat and t in(0,6,14,22,30,44,58) and t not in V:
                V.add(t);g.wait_for_timeout(700);g.screenshot(path=f'/tmp/kes_{t:02d}.png')
                pien+=g.evaluate("[...document.querySelectorAll('#kes3 .kn')].filter(b=>b.style.display!=='none').map(b=>b.getBoundingClientRect()).filter(r=>r.right>document.querySelector('#ks').getBoundingClientRect().right+1).map(r=>[r.left,r.right])")
            for k in('halli','paja','asema','astro','alustat'):
                if not g.query_selector(f'.kp [data-kb={k}]'): continue
                g.click(f'.kp [data-kb={k}]');assert g.evaluate("document.activeElement.id")=='kpois','kohdistus';g.evaluate(OSTA);g.click('#kpois')
            if g.query_selector('#noppa'): g.click('#noppa')
            i=g.evaluate(PARAS)
            if i:
                g.click('.kp [data-kb=alustat]');g.click(f'[data-m={i}]')
                if kuvat and 'l' not in V and t>8: V.add('l');g.wait_for_timeout(900);g.screenshot(path='/tmp/kes_lento.png')
                g.click('#laukaise')
            else: g.click('#ohi')
        elif ph=='laukaisugo': g.wait_for_function("S.ph!=='laukaisu'||S.L.st!=='go'",timeout=60000)
        elif ph=='laukaisuvika': g.click('#kor' if random.random()<.5 and g.query_selector('#kor') else '#pel')
        elif ph=='laukaisuend': g.click('#ohi')
        elif ph=='vaihto': g.click('#valmis')
        if g.evaluate("S&&P().cash<0"): E.append('miinus')
    return ph,n,ov,pien,g.evaluate("[when(),S.win,S.p.map(p=>p.pre),S.log.length,Object.keys(S.p[0].ks||{}).length]")
with sync_playwright() as p:
    b=p.chromium.launch(args=A)
    # 0. pelin oikea lento valvomossa (testitilan kautta): valvomo aukeaa laukaisunäkymän vasempaan laitaan ja otokset latautuvat
    g=page(b,1600,900);g.goto('http://localhost:8123/index.html');g.click('#tvtesti');g.select_option('#ttm','kuu');g.click('#ttval');assert g.query_selector('#vs'),'valvomon paikka puuttuu'
    g.wait_for_function("window.Katso&&Katso._pe&&Object.keys(Katso._pe.ot).length>=2",timeout=240000);g.wait_for_timeout(1500);g.screenshot(path='/tmp/kes_valvomo.png')
    print('valvomo',g.evaluate("[Katso._pe.o.otokset,document.querySelector('#kk').className,!document.querySelector('#kk').hidden,S.L.st]"),g.E[:5])
    g.wait_for_function("S.L&&S.L.st!=='go'",timeout=60000)
    if g.evaluate("S.L.st")=='vika': g.click('#pel');g.wait_for_function("S.L&&S.L.st==='end'",timeout=60000)
    g.click('#ohi');assert g.evaluate("document.querySelector('#kk').hidden&&!Katso._pe&&!S"),'valvomo jäi auki'
    # 1. koko peli, 1600x900 (laukaisut pelkällä mittarilla, ettei testi kestä tuntia)
    g=page(b,1600,900);g.add_init_script("try{localStorage.setItem('kuukilpa_mittari','1')}catch(e){}");g.goto('http://localhost:8123/index.html');g.evaluate("{const o=setTimeout;window.setTimeout=(f,t)=>o(f,t/20)}")
    print('peli 1600',peli(g,g.E,True),g.E[:5])
    # 2. tallennus ja lataus, vaihto listaan ja takaisin
    g.goto('http://localhost:8123/index.html');g.click('#uusi');g.click('#tvohi');g.click('.kp [data-kb=halli]');g.click('[data-buy=atl]');g.click('#kpois');g.click('.kp [data-kb=alustat]');g.click('[data-pad=atl]');assert g.evaluate("Keskus._s.tyot.p_atl")==1,'työmaa';g.click('#kpois');g.click('#ohi');g.click('#tvohi');g.wait_for_function("window.Keskus&&Keskus._s.valmis");print('alusta valmistui',g.evaluate("[Keskus._s.naky.p_atl,Keskus._s.tyot.p_atl,S.p[0].ks.p_atl]"))
    g.reload();g.click('#jatka');g.wait_for_function("window.Keskus&&Keskus._s.valmis");assert g.evaluate("Keskus._s.naky.p_atl")==1
    g.evaluate("document.querySelector('#nklis').click()");assert g.query_selector('#a1') and not g.query_selector('#ks');g.click('#nkkes');assert g.query_selector('#ks');print('lista ja takaisin ok')
    # napautus mallissa avaa rakennuksen
    g.wait_for_timeout(600);g.evaluate("document.querySelector('#kes3 .kn[data-kn=johto]').click()");assert g.evaluate("document.querySelector('.kp h2').textContent")=='Johto';g.click('#kpois')
    # 3. testitila: kaikki vuodet, molemmat maat
    g.goto('http://localhost:8123/index.html#keskus');g.wait_for_function("window.Keskus&&Keskus._s.valmis");N=g.evaluate("+document.querySelector('#ktv').max+1")
    for c in(0,1):
        g.click(f'[data-kt="c:{c}"]')
        for i in range(0,N,1):
            g.evaluate(f"(()=>{{const e=document.querySelector('#ktv');e.value={i};e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
            if i in(8,24,N-1): g.wait_for_timeout(1500);g.screenshot(path=f'/tmp/kes_t{c}_{i:02d}.png')
        for k in(1,2): g.click(f'[data-kt="kaikki:{k}"]');g.wait_for_timeout(1500);g.screenshot(path=f'/tmp/kes_t{c}_k{k}.png')
        g.click('[data-kt="kaikki:0"]')
    # viisi kehitysvaihetta: rakennus vaihtuu, täyte ja liikenne tulevat mukaan
    for v in range(1,6):
        g.click(f'[data-kt="v:{v}"]');g.wait_for_timeout(1500);q=g.evaluate("[Keskus._s.naky.johto,Keskus._s.naky.halli,Keskus._s.ositus.johto.children.filter(c=>c.userData.taso).length,Keskus._s.maailma.children.some(c=>c.userData.koriste&&c.children.length>1)]");assert q==[v,v,1,True],q
        g.screenshot(path=f'/tmp/kes_v{v}.png')
    g.click('[data-kt="v:0"]')
    # hautausmaa: tietokoneiden peleissä jokainen kuolema tallentuu nimineen, ja jokaiselle on kivi
    q=g.evaluate('''()=>{let n=0,v=0;const S0=S;for(let i=0;i<40;i++){newGame({kaveri:true});let j=0;while(S.ph!=='loppu'&&j++<200){ai();endTurn()}for(const c of[0,1])for(const h of haudat(c)){n++;if(h.n.length!==MM[h.m].crew||h.n.some(x=>!x))v++}}S=S0;return[n,v]}''');print('kuolemat, puutteet',q);assert q[0]>5 and q[1]==0,q
    g.click('[data-kt="kaikki:2"]');g.wait_for_timeout(1500);assert g.evaluate("!!Keskus._s.ositus.kivi?.children.some(c=>c.userData.nimet)&&!!document.querySelector('.kn[data-kn=kivi]')"),'hautausmaa puuttuu'
    g.click('[data-kt="kaikki:0"]')
    print('testitila',N,g.evaluate("document.documentElement.scrollWidth-innerWidth"),g.E[:5]);assert g.evaluate("localStorage.getItem('kuukilpa1')") is not None
    # 4. 1280x720, kaksinpeli
    g=page(b,1280,720);g.add_init_script("try{localStorage.setItem('kuukilpa_mittari','1')}catch(e){}");g.goto('http://localhost:8123/index.html');g.evaluate("{const o=setTimeout;window.setTimeout=(f,t)=>o(f,t/20)}");g.click('[data-o=kaveri] [data-v="1"]')
    print('peli 1280 kaksin',peli(g,g.E,False),g.E[:5]);g.screenshot(path='/tmp/kes_lev.png')
    b.close()
