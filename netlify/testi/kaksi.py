# kaksi selainta pelaa nettipeliä vastakkain: python3 netlify/testi/kaksi.py sekunteja [0 Kuuhun | 1 tähtiin]. Käynnistä ensin palvelin: node netlify/testi/palvelin.mjs 8124
import io,sys,time;sys.path.insert(0,'/home/user/kuukilpa/peli')
from ht import *
from PIL import Image
S='/tmp/';im=[];U='http://localhost:8124/index.html';AIKA=float(sys.argv[1]);TAH=int(sys.argv[2]) if len(sys.argv)>2 else 1
def uusi(b,w=1280,h=720):
    c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce');c.add_init_script("window.EI3D=1;try{localStorage.setItem('kuukilpa_nk','lista')}catch(e){}");g=c.new_page();g.E=[];g.on('pageerror',lambda e:g.E.append(str(e)));g.on('console',lambda m:m.type=='error' and 'fonts' not in m.text and 'load res' not in m.text and g.E.append(m.text[:300]));g.route('**/cdn.jsdelivr.net/**',lambda r:r.fulfill(path=N+r.request.url.split('three@0.147.0/')[1],content_type='text/javascript'));g.route('**/fonts.g*/**',lambda r:r.abort());g.set_default_timeout(9000);return g
VU="""()=>{const c=S.c,p=P(),now=p.now,fly=p.fly,kay=p.kay,net=S.net,tv=S.tv,vl=S.vl,vt=S.vt;p.now=[null,null,null];p.fly=[];p.kay=[];const R9=rahtiA;rahtiA=()=>{};NSI=1;ai();NSI=0;rahtiA=R9;p.now=now;p.fly=fly;p.kay=kay;S.c=c;S.L=null;S.tv=0;S.vl=vl;S.vt=vt;S.botti=S.t;draw(true)}"""
NAP="""()=>{const ok=b=>b&&!b.disabled&&b.offsetParent,q=s=>[...document.querySelectorAll(s)].find(ok);if(typeof S!=='undefined'&&S){if(S.tv){S.tv=0;draw(true);return 'tv'}if(S.ph==='laukaisu'&&S.L?.st==='vika'){const b=[q('#pel'),q('#kor')].filter(Boolean);const x=b[Math.floor(Math.random()*b.length)];x?.click();return 'vika'}const f=q('#nop');if(f&&/Nopeuta/.test(f.textContent)){f.click();return 'nop'}}
 for(const s of['#katsol','#kausi','#rjat','#netjat','#netuud','#jono','#seulo','#laukaise','#ohi'])if(q(s)){const b=q(s);b.click();return s}const b=[...document.querySelectorAll('button')].find(b=>ok(b)&&/^(Katso|Aloita|Seuraava)/.test(b.innerText)&&!b.dataset.ka&&!b.dataset.ne);if(b){b.click();return b.id||b.innerText}return ''}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=A);a=uusi(b);s=uusi(b,1920,1080)
    def ku(g,n):
        if len(im)<12:im.append((n,Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((1280,720))))
    a.goto(U);a.click('#nettiA');a.click('[data-ne="s:luo"]');a.fill('[data-nk=srvn]','Testi');a.fill('[data-nk=nimi]','Antti');a.click('[data-ne=luo]');a.wait_for_selector('.nek9');a.click('[data-ne="s:srv"]');L=a.evaluate("document.querySelector('[data-ko*=liity]').dataset.ko")
    s.goto(L);s.fill('[data-nk=nimi]','Sami');s.click('[data-ne=liity]');s.click('[data-ne="s:srv"]');s.wait_for_selector('tr:has-text("Antti")');s.click('tr:has-text("Antti") [data-ne^="h:"]');s.click(f'[data-ne="htah:{TAH}"]');s.click('[data-ne="hmaa:1"]');s.click('[data-ne=haasta]')
    a.reload();a.click('#nettiA');a.click('[data-ne^="ota:"]');a.wait_for_selector('[data-ne^="peli:"]')
    T=time.time();nah=set();lat=0;viim=time.time();tila=None
    while time.time()-T<AIKA:
        for nm,g in(('A',a),('S',s)):
            st=g.evaluate("()=>S?[S.t,S.ph,S.net?.vaihe,S.c,S.L?.st||'',S.botti===S.t]:null")
            k=(nm,st and st[1],st and st[2])
            if k not in nah and st: nah.add(k);ku(g,f'{nm} {st}')
            if st!=tila:tila=st;viim=time.time()
            if st and st[1]=='vuoro' and st[2]=='vuoro' and not st[5]:g.evaluate(VU);continue
            if st is None:
                q=g.query_selector('[data-ne^="peli:"].go:not([disabled])')
                if q:
                    if ('srv',nm) not in nah:nah.add(('srv',nm));ku(g,nm+' serveri')
                    if 'Katso loppu' in q.inner_text():loppui=1
                    q.click();g.wait_for_timeout(60);continue
                if g.query_selector('#netuud'):print(nm,'VIRHE',g.inner_text('.pvs')[:200]);g.click('#netuud')
                g.evaluate("()=>{if(!S&&document.querySelector('.net')){const b=document.querySelector('[data-ne=\"s:lista\"]');b?.click();document.querySelector('.nes')?.click()}}");g.wait_for_timeout(60);continue
            r=g.evaluate(NAP);g.wait_for_timeout(15)
            # välillä sivu ladataan kesken kaiken
            if lat<6 and time.time()-T>8*(lat+1):
                lat+=1;ennen=st;g.reload();g.click('#nettiA');g.wait_for_selector('.net');print('ladattiin uudestaan',nm,ennen)
        if time.time()-viim>25:print('JUMI',tila);break
        v=a.evaluate("async()=>null")
    for nm,g in(('A',a),('S',s)):print(nm,g.evaluate("()=>S?[S.t,S.ph,S.net?.vaihe,S.p.map(p=>p.pre),S.win,S.jat]:document.querySelector('.pvs')?.innerText.slice(0,500)"),[x for x in g.E][:5])
    print('vaiheet',sorted(map(str,nah)));b.close()
I=Image.new('RGB',(3*960,4*540))
from PIL import ImageDraw
for i,(n,x) in enumerate(im):
    ImageDraw.Draw(x).text((300,4),n,fill='yellow');I.paste(x.resize((960,540)),(i%3*960,i//3*540))
I.save(S+'np.jpg',quality=85)
