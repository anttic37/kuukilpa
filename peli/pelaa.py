# Selaintestien yhteinen pelaaja: ostaa, tutkii, palkkaa, varaa lennot ja laukaisee nappeja painamalla. Käyttävät: ui2.py ja kes.py
import random
OSTA='''()=>{const q=s=>[...document.querySelectorAll(s)];for(const x of['teh','paj','tut','val','ast'])if(!onT(P(),x)&&(!['val','ast'].includes(x)||P().done.sat)&&P().cash>=TAL[x][1]+(x==='teh'?0:8)){rakenna(P(),x);draw()}document.querySelector('[data-korj]:not(:disabled)')?.click();if(P().cash>95||!P().pads.some(a=>a))document.querySelector('[data-osta]:not(:disabled)')?.click();
for(const k of['r5','r4','r3','r2','r1','hu','mar','ori','vnl','atl','exp','mer','ran','tit','gem','pu1','dm','sur','apo','ask','stn','lm','pu2','dir','nov','tan','suk','uus']){const b=document.querySelector(`[data-buy=${k}]:not(:disabled)`);if(b&&P().cash>PR[k][2]+8){b.click();break}}
if(P().as.length<(S.jat?8:4))document.querySelector('[data-hire]:not(:disabled)')?.click();for(const k in P().h){const a=q(`[data-t=${k}]:not(:disabled)`);a[a.length-1]?.click()}for(const a of P().as)document.querySelector(`[data-tr="${a.id}"]:not(:disabled)`)?.click()}'''
VALITSE='''()=>{const p=P(),v=new Set(p.fut.filter(f=>f&&f.m).map(f=>f.m)),L=[...document.querySelectorAll('.ms [data-m]:not(:disabled)')].map(b=>MM[b.dataset.m]).filter(m=>!v.has(m.id)&&!puut(p,m).length&&!nf(p,m)&&!(m.asm&&!p.done.asm&&!p.done.r1)).map(m=>[m.id,tot(p,m,valinta(p,m),best(p,m,S.t+1))*(3+gain(m))]).sort((a,b)=>b[1]-a[1]);return L[0]&&L[0][1]>1.5?L[0][0]:null}'''
def klik(g,s): g.evaluate("s=>document.querySelector(s).click()",s)
def varaa(g):
    for i in range(3):
        if not g.query_selector(f'[data-va="{i}"]'): continue
        klik(g,f'[data-va="{i}"]');m=g.evaluate(VALITSE)
        klik(g,f'.ms [data-m="{m}"]' if m else f'[data-va="{i}"]')
    g.evaluate('''()=>{const L=[...document.querySelectorAll('[data-rah^="n:"]')];if(L.length&&P().cash>60){document.querySelector('[data-ostar]:not(:disabled)')?.click();const N=[...document.querySelectorAll('[data-rah^="n:"]')];N[N.length-1].click()}}''')
def laukaisu(g,ph):
    if ph=='laukaisugo': g.wait_for_function("S.ph!=='laukaisu'||S.L.st!=='go'",timeout=90000)
    elif ph=='laukaisuvika': g.click('#kor' if random.random()<.5 and g.query_selector('#kor') else '#pel')
    elif ph in('laukaisuend','laukaisumatka'): g.click('#jono')
def seuranta(g): g.click('#seulo')  # vastustajan loput lennot ohitetaan
def valit(g,ph):  # 'Katsotaan laukaisut!' ja kauden tulokset
    if ph=='koolla': g.click('#kooGo')
    elif ph=='kooste': g.click('#kausi')
def rahti(g):
    g.evaluate("document.querySelector('#sarn')?.click()");g.click('#jono')
