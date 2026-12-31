# Uutisten selaintesti: testitila, lähetys oikeassa pelissä, kaksinpeli, ohitus, tallennus
from ht import *
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    def uusi(w,h,rm='no-preference'):
        c=b.new_context(viewport={'width':w,'height':h},reduced_motion=rm);c.add_init_script("try{localStorage.setItem('kuukilpa_nk','lista')}catch(e){}");g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.route('**/fonts.g*/**',lambda r:r.abort());g.goto('http://localhost:8123/index.html#testaus');return g
    g=uusi(390,800);n=[0]
    def k(): g.screenshot(path=f'/tmp/s{n[0]}.png');n[0]+=1
    ov=lambda:g.evaluate("document.documentElement.scrollWidth-innerWidth")
    g.click('#tvtesti');k();O=[ov()]
    def lah(m,e,c,v,s=0):
        g.select_option('#ttm',m)
        for a,x in(('e',e),('c',c),('v',v)): g.click(f'[data-tt="{a}:{x}"]')
        if g.query_selector(f'[data-tt="s:{s}"]'): g.click(f'[data-tt="s:{s}"]')
        g.click('#ttgo');g.wait_for_function("window.TV&&TV._s.J.length");return g.evaluate("TV._s.J.map(q=>[q.k,q.ots,q.txt])")
    J=lah('sat','ok',2,1957);print(J)
    g.wait_for_timeout(2600);k();g.evaluate("TV._t(1,2)");g.wait_for_timeout(200);g.evaluate("TV._t(1,2)");k();g.evaluate("TV._t(1,5.5)");k();O.append(ov());g.click('#tvohi');assert g.query_selector('#ttm')
    lah('las','ok',0,1968);g.evaluate("TV._t(1,6)");g.wait_for_timeout(300);g.evaluate("TV._t(1,6)");k();g.evaluate("TV._t(3,4)");k();g.evaluate("TV._t(2,4)");k();g.click('#tvohi')
    lah('pin','lost',1,1961);g.evaluate("TV._t(1,2)");g.wait_for_timeout(300);g.evaluate("TV._t(1,1.6)");k();g.click('#tvohi')
    lah('orb','dead',0,1961);g.evaluate("TV._t(1,3)");k();g.click('#tvohi')
    lah('r1','ok',1,1975);g.evaluate("TV._t(1,6)");g.wait_for_timeout(300);g.evaluate("TV._t(1,6)");k();g.click('#tvohi')
    for _ in range(6): g.click('#ttarvo');g.wait_for_timeout(80);L=g.evaluate("TV._s.J.length");[g.click('#tvseur') for _ in range(L)];assert g.query_selector('#ttm'),'ei palannut'
    assert g.evaluate("localStorage.getItem('kuukilpa4')") is None;g.click('#ttulos')
    # oikea peli: lähetys joka kierroksen alussa, itsestään eteneminen
    g.click('#uusi');assert g.query_selector('#tv');g.click('#tvohi');assert g.query_selector('#a1')
    g.evaluate("P().now=[null,null,null];document.querySelector('#kpois')?.click()");g.evaluate("document.querySelector('[data-kb=museo]')?.click();document.querySelector('#kpois')?.click();if(!document.querySelector('#ohi')){const b=document.createElement('button');b.id='ohi';document.querySelector('#bt').append(b)}");g.click('#ohi');g.wait_for_selector('#tv canvas');g.wait_for_function("TV._s.i>=1",timeout=15000);print('eteni itsestään');g.reload();g.click('#jatka');assert g.query_selector('#tv'),'lähetys katosi latauksessa';O.append(ov())
    while g.query_selector('#tvseur'): g.click('#tvseur')
    assert g.evaluate("S.ph==='vuoro'&&!S.tv")
    # kaksinpeli: uutiset vasta laitteen vaihdon jälkeen
    g=uusi(1100,800);g.click('[data-o=kaveri] [data-v="1"]');g.click('#uusi');assert not g.query_selector('#tv');g.click('#valmis');assert g.query_selector('#tv');g.click('#tvohi');g.evaluate("P().now=[null,null,null];document.querySelector('#kpois')?.click()");g.evaluate("document.querySelector('[data-kb=museo]')?.click();document.querySelector('#kpois')?.click();if(!document.querySelector('#ohi')){const b=document.createElement('button');b.id='ohi';document.querySelector('#bt').append(b)}");g.click('#ohi');assert g.query_selector('#valmis');g.click('#valmis');g.wait_for_selector('#tv canvas');g.wait_for_timeout(2500);k()
    g=uusi(390,800,'reduce');g.click('#uusi');g.wait_for_timeout(500);assert g.query_selector('#tv canvas');g.click('#tvseur');print('virheet',E,'ylivuoto',O)
R=[Image.open(f'/tmp/s{i}.png') for i in range(n[0])];S=Image.new('RGB',(5*395,2*800+10+0))
for i,im in enumerate(R[:10]): S.paste(im,(i%5*395,i//5*805))
S.save('/tmp/tvt.png');R[-1].save('/tmp/lev.png')
