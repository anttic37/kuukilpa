from playwright.sync_api import sync_playwright
import ht  # käynnistää paikallisen palvelimen: tiedostosta avattuna selain hukkaa välillä tallennuksen uudelleenlatauksessa
import random,sys
from pelaa import *
random.seed(4)
S_loppu=lambda g,kav:kav and g.evaluate("!!S.jat&&S.t>S.jat+6")  # kaksinpelistä riittää kolme vuotta Kuun jälkeen napeilla
def play(g,kav,E,shots,maa=0,maxs=2500):
    if kav: g.click('[data-o=kaveri] [data-v="1"]')
    if maa: g.click('[data-o=maa] [data-v="1"]')
    g.click('#uusi');W=set();ov=0;rl=0
    for n in range(maxs):
        g.evaluate("document.querySelector('#tvohi')?.click()")
        ph=g.evaluate("S?S.ph+(S.L?S.L.st:''):'alku'")
        if ph not in W and shots and ph!='laukaisugo': 
            W.add(ph);g.wait_for_timeout(900 if ph=='vuoro' else 0);g.screenshot(path=f'/tmp/u_{ph}.png')
        ov=max(ov,g.evaluate("document.documentElement.scrollWidth-innerWidth"))
        if g.evaluate("P().cash<0"): E.append('miinus '+ph)
        if ph=='loppu':
            if g.query_selector('#jatko'):
                g.reload();g.click('#jatka');g.click('#jatko');W.discard('vuoro');W.discard('loppu');rl=0;continue
            break
        if kav and ph=='vuoro' and g.evaluate("S.t>44&&!S.jat"):  # vuoden 1977 raja on poissa: testi näkee, että peli jatkuu, ja tietokone pelaa loput Kuuhun asti
            print('jatkui yli 1977:',g.evaluate("when()"));g.evaluate("()=>{let q=0;while(S.ph!=='loppu'&&q++<400){ai();endTurn()}S.tv=0;draw(true)}");print('kaksinpeli jatkui',g.evaluate("[when(),S.win,winner()]"));g.wait_for_timeout(300);continue
        if ph=='vuoro' and S_loppu(g,kav): g.evaluate("()=>{S.o.kaveri=true;let q=0;while(S.ph!=='loppu'&&q++<400){ai();endTurn()}S.tv=0;draw(true)}");continue
        if ph=='vuoro':
            if n>60 and not rl: rl=1;g.reload();g.click('#jatka')
            g.evaluate(OSTA)
            if 'k2' not in W and shots and n>25: W.add('k2');g.screenshot(path='/tmp/u_keh2.png')
            if g.query_selector('#noppa'): g.click('#noppa')
            varaa(g)
            if 'l2' not in W and shots and n>30: W.add('l2');g.screenshot(path='/tmp/u_len2.png',full_page=True)
            if 'l3' not in W and not shots and n>40: W.add('l3');g.screenshot(path='/tmp/u_wide.png',full_page=True)
            g.click('#laukaise' if g.query_selector('#laukaise') else '#ohi')
        elif ph.startswith('laukaisu'): laukaisu(g,ph)
        elif ph=='seuranta': seuranta(g)
        elif ph in('koolla','kooste','rahti'): valit(g,ph)
        elif ph=='vaihto': g.click('#valmis')
    return g.evaluate('S.p.map(p=>TJ.filter(k=>p.done[k]).join())'),ph,n,ov,g.evaluate("[when(),S.win,S.p.map(p=>p.pre),S.log.length]")
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,kav,maa in((390,False,0),(1280,False,1),(1100,True,0))[slice(*([int(sys.argv[1]),int(sys.argv[1])+1] if sys.argv[1:] else [None]))]:  # yksi peli: python3 ui2.py 0|1|2
        c=b.new_context(viewport={'width':w,'height':800},reduced_motion='reduce');c.add_init_script("try{window.EI3D=1;localStorage.setItem('kuukilpa_nk','lista')}catch(e){}");g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
        g.route('**/fonts.g*/**',lambda r:r.abort());g.route('**/tv.js*',lambda r:r.abort());g.goto('http://localhost:8123/index.html#testaus')
        # nopeutetaan ajastimia testissä
        g.evaluate("{const o=setTimeout;window.setTimeout=(f,t)=>o(f,t/20)}")
        if w==390: g.screenshot(path='/tmp/u_alku.png')
        print(w,kav,maa,play(g,kav,E,w==390,maa),E[:4])
    b.close()
