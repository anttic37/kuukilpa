# Laukaisee jokaisen lennon testitilassa molemmilla mailla, myös monivuotiset matkat. Kolmeen osaan jaettuna: python3 lennot.py 0 | 1 | 2
import sys
from ht import *
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,590,700);g.set_default_timeout(20000);g.add_init_script("try{localStorage.setItem('kuukilpa_mittari','1')}catch(e){}");g.goto('http://localhost:8123/index.html#testaus');g.evaluate("{const o=setTimeout;window.setTimeout=(f,t)=>o(f,t/20)}");g.evaluate('EI3D=1');g.click('#vttesti')
    ids=g.evaluate("MI.map(m=>m.id)")[int(sys.argv[1])::3];R={}
    for i in ids:
        for c in(0,1):
            g.select_option('[data-vt=m]',i);g.click(f'[data-vtb="c:{c}"]');g.click('#vtgo');g.click('#nop')
            for _ in range(12):
                ph=g.evaluate("S.L.st")
                if ph=='go': 
                    try: g.wait_for_function("S.L.st!=='go'",timeout=15000)
                    except Exception: print('JUMI',i,c,g.evaluate('[S.L.i,S.L.st,S.L.r.length,S.ph,S.L.m,S.L.t]'),g.E);sys.exit()
                    continue
                if ph=='vika': g.click('#pel');continue
                if ph=='matka': g.click('#jono');continue
                break
            R[i]=R.get(i,'')+g.evaluate("S.L.end")[0];g.click('#ohi')
    print(R,g.E);b.close()
