"""Pelin logo logo.svg ("Vuolle Ilvessuo Race to Space"): tasapaksut pyöristetyt viivat, A ilman poikkiviivaa (1970-luvun avaruusjärjestön henki).
Muoto haettiin kuvapalvelulla, ja tämä piirtää sen puhtaaksi vektoreina. Käyttö: python3 tee_logo.py [esikatselu.png]"""
import sys,math
VARI='#f03a22'
def kulma(W,H,s,r):
    # kyljen kulma, jolla jalan ulkokulma osuu kirjaimen reunaan
    lo,hi=.6,1.5
    for _ in range(60):
        t=(lo+hi)/2;ul=r/math.sin(t)+(H-r)/math.tan(t) # ulkoreunan puolileveys alareunassa
        if ul>W/2: lo=t
        else: hi=t
    return t
def kirjain(c,W,H,s):
    """viivan keskilinja, W x H ulkomitoin, viivan paksuus s; päät tasan ulkoreunassa"""
    a=s/2;x0,x1,y0,y1=a,W-a,a,H-a;m=H/2;q=(y1-y0)/4;R=(y1-y0)*.30
    C=f'M{W} {y0}H{x0+R}A{R} {R} 0 0 0 {x0} {y0+R}V{y1-R}A{R} {R} 0 0 0 {x0+R} {y1}H{W}'
    kaari=f'V{y0+R}A{R} {R} 0 0 1 {x0+R} {y0}H{x1-q}A{q} {q} 0 0 1 {x1-q} {m}H{x0+s*1.25}'
    if c in'AV':
        r=H*.15+a;ri=r-a;t=kulma(W,H,s,r);n=(math.sin(t),math.cos(t)); # keskilinjan kaari ri, ulkokaari r
        px,py=W/2-ri*n[0],r-ri*n[1];L=(H*1.1-py);dx=L/math.tan(t);d=f'M{px-dx} {H*1.1}L{px} {py}A{ri} {ri} 0 0 1 {W-px} {py}L{W-px+dx} {H*1.1}'
        k=f'transform="translate(0 {H}) scale(1 -1)"' if c=='V' else '';i=f'k{c}{int(H)}'
        return f'<clipPath id="{i}"><rect x="{-W}" width="{3*W}" height="{H}"/></clipPath><g {k}><g clip-path="url(#{i})"><path d="{d}"/></g></g>'
    return '<path d="'+{'S':f'M{W-a*.4} {y0}H{x0+q}A{q} {q} 0 0 0 {x0+q} {m}H{x1-q}A{q} {q} 0 0 1 {x1-q} {y1}H{a*.4}','C':C,'E':C+f'M{x0} {m}H{W}',
     'P':f'M{x0} {H}'+kaari,'R':f'M{x0} {H}'+kaari+f'M{x1-q} {m}A{q} {q} 0 0 1 {x1} {m+q}V{H}',
     'O':f'M{x0+R} {y0}H{x1-R}A{R} {R} 0 0 1 {x1} {y0+R}V{y1-R}A{R} {R} 0 0 1 {x1-R} {y1}H{x0+R}A{R} {R} 0 0 1 {x0} {y1-R}V{y0+R}A{R} {R} 0 0 1 {x0+R} {y0}Z',
     'U':f'M{x0} 0V{y1-R}A{R} {R} 0 0 0 {x0+R} {y1}H{x1-R}A{R} {R} 0 0 0 {x1} {y1-R}V0','L':f'M{x0} 0V{y1-R}A{R} {R} 0 0 0 {x0+R} {y1}H{W}','T':f'M0 {y0}H{W}M{W/2} 0V{H}','I':f'M{x0} 0V{H}'}[c]+'"/>'
def sana(t,H,s,lev,vali):
    o='';x=0;ed=''
    for c in t:
        if c==' ': x+=lev*.5;continue
        W=s if c=='I' else lev*{'A':1.24,'V':1.2,'L':.84}.get(c,1)
        if c in'AV' and x: x-=lev*.17 if ed=='P' else lev*.12 if ed=='L' else -vali*.1
        o+=f'<g transform="translate({x} 0)">{kirjain(c,W,H,s)}</g>';x+=W+vali*(.8 if c in'AV' else 1);ed=c
    return f'<g stroke-width="{s}">{o}</g>',x-vali
def sovita(t,H,s,W,vali):
    a,b=40,900
    for _ in range(50):
        m=(a+b)/2
        if sana(t,H,s,m,vali)[1]<W:a=m
        else:b=m
    return sana(t,H,s,a,vali)[0]
W,H,s,v=1200,240,52,22
hT=112;to,wt=sana('TO',hT,27,(H-20)/2,20)
nimi=sovita('VUOLLE ILVESSUO',70,18,W,19)
y1=70+42;y2=y1+H+32;K=y2+H
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 {W+4} {K+4}" width="{W+4}" height="{K+4}" fill="none" stroke="{VARI}">{nimi}
<g transform="translate(0 {y1})">{sovita('RACE',H,s,W-hT-34,v)}</g><g transform="translate({W-hT} {y1+H}) rotate(-90)">{to}</g><g transform="translate(0 {y2})">{sovita('SPACE',H,s,W,v)}</g></svg>'''
open('logo.svg','w').write(svg);print(W+4,K+4,len(svg))
if len(sys.argv)>1:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':W+4,'height':K+4});g.set_content(f'<body style="margin:0;background:#0d1526">{svg}');g.screenshot(path=sys.argv[1]);b.close()
