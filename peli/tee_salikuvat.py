"""Valvomon salien pinnat maittain (kuvapalvelu): v/sali_<maa>_<osa>.jpg. Osat: seina, lattia, paneeli, naput, merkit.
Käyttö: python3 tee_salikuvat.py <välikansio> [us_seina …]"""
import sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from tee_kuva import tee
SA='Seamless tileable texture photograph, perfectly flat frontal view, even diffuse light without shadows or vignette, edges match when repeated, photorealistic material detail with slight wear. No objects, no text. '
PA='Photorealistic straight frontal orthographic photograph of real hardware, completely flat even light, no perspective, filling the whole picture edge to edge, slightly worn from use. No readable text, only tiny illegible engraved labels. '
K={
'us_seina':(SA+'1960s American office acoustic wall covering: warm beige woven fabric panels with fine horizontal weave, subtle stains and tone variation.','1024x1024'),
'su_seina':(SA+'Polished walnut wood veneer of the 1970s Soviet public building, vertical grain, warm reddish brown, satin varnish, subtle variation between boards.','1024x1024'),
'us_lattia':(SA+'1960s American office carpet tiles, brown-beige low pile, faint square tile joints in a 2x2 grid, slightly worn.','1024x1024'),
'su_lattia':(SA+'Soviet oak herringbone parquet floor, honey brown, varnished, scuffed, small dark joints.','1024x1024'),
'us_paneeli':(PA+'The upright front panel of a 1960s American mission control console: pale grey-green painted steel. Across the top a full-width band of four rectangular modules, each a grid of small square illuminated push buttons in white, amber, red and green, about half of them lit. Below, left and right, two large identical dark cathode ray tube screens with rounded corners, switched off, almost black, each with a curved grey metal handle beside it. Between them a column of black rotary knobs. Chrome screws.','1536x1024'),
'su_paneeli':(PA+'The upright front panel of a 1970s Soviet flight control console: light ivory-grey hammered enamel paint. Across the top a full-width band with rows of rectangular illuminated indicator windows in white, yellow, red and blue-green, about half of them lit, and a few round pointer gauges. Below, left and right, two large identical dark cathode ray tube screens with rounded corners in thick black frames, switched off, almost black. Between them a column of large ribbed black Bakelite knobs and toggle switches with metal guards. Slotted screws.','1536x1024'),
'us_naput':(PA+'The sloping keyboard strip of a 1960s American mission control console: pale grey-green steel with three blocks of small square translucent buttons in white, dark red and grey, some lit, a telephone dial at the right end, rotary selectors.','1536x1024'),
'su_naput':(PA+'The sloping keyboard strip of a 1970s Soviet flight control console: ivory-grey enamel with three blocks of rectangular chunky plastic keys in white, black, red and blue, some lit, toggle switches with metal guards, a round loudspeaker grille at the right end.','1536x1024'),
'us_merkit':('Eight different round, hexagonal and shield-shaped embroidered mission patches of an imaginary American space programme in an exact grid of 4 columns and 2 rows, each centred in its equal square cell with a margin, on a plain warm beige fabric background. Motifs: capsule over Earth, rising rocket, crescent Moon with orbit, two docking spacecraft, eagle and star, astronaut on a tether, planet with ring, three stars and a trajectory. Invented designs, no text, no letters, no numbers, no real agency logos. Photorealistic embroidery, frontal, even light.','1536x1024'),
'su_merkit':('A monumental 1960s Soviet wall mosaic made of small glass and stone tiles, frontal view, even light, filling the whole picture edge to edge: a heroic stylised cosmonaut with a raised hand, a silver rocket rising with a golden trail, Earth with an orbit, a small satellite with four antennas, stars and sun rays, in deep red, gold, turquoise and cream. Stylised invented figure, not a real person. No text, no letters.','1536x1024')}
def yksi(n):
    p=os.path.join(sys.argv[1],n+'.png')
    if not os.path.exists(p) and not tee(p,K[n][0],koko=K[n][1]): return n+' EI'
    if n=='us_merkit': merkit(p);return n
    a=Image.open(p).convert('RGB');o=n.split('_')[1];a=a.resize({'seina':(768,768),'lattia':(768,768),'paneeli':(1536,768),'naput':(1536,384),'merkit':(1024,512) if n[0]=='u' else (1024,683)}[o],Image.LANCZOS) if o!='naput' else a.crop((0,int(a.height*.25),a.width,int(a.height*.75))).resize((1536,384),Image.LANCZOS)
    if o in('seina','lattia'): # sauma piiloon: reunat häivytetään siirrettyyn kopioon
        import numpy as np
        x=np.asarray(a,float);h=x.shape[0];r=np.roll(x,(h//2,h//2),(0,1));q=np.minimum(np.arange(h),np.arange(h)[::-1])/(h*.12);w=np.clip(np.minimum.outer(q,q),0,1)[...,None];w=w*w*(3-2*w)
        if n!='su_lattia' and n!='us_lattia': x=x*w+r*(1-w)
        a=Image.fromarray(x.clip(0,255).astype('uint8'))
    a.save(f'v/sali_{n}.jpg',quality=86,optimize=True,progressive=True);return n
def merkit(p):
    """lentomerkit irti kangastaustasta: v/sali_us_merkit.webp, 4 x 2 ruutua läpinäkyvällä taustalla"""
    from PIL import ImageDraw,ImageFilter
    a=Image.open(p).convert('RGB');w,h=a.size;O=Image.new('RGBA',(1024,512))
    for j in range(8):
        c=a.crop((j%4*w//4,j//4*h//2,(j%4+1)*w//4,(j//4+1)*h//2));W,H=c.size;b=c.filter(ImageFilter.GaussianBlur(5));K=Image.new('RGB',(W+20,H+20),b.getpixel((12,12)));K.paste(b,(10,10));ImageDraw.floodfill(K,(1,1),(255,0,255),thresh=62)
        m=K.crop((10,10,W+10,H+10)).point(lambda v:v);A=Image.new('L',(W,H),255);px=m.load();q=A.load()
        for y in range(H):
            for x in range(W):
                if px[x,y]==(255,0,255): q[x,y]=0
        A=A.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5));c.putalpha(A);c=c.crop(A.getbbox());c.thumbnail((246,246),Image.LANCZOS);O.paste(c,(j%4*256+(256-c.width)//2,j//4*256+(256-c.height)//2))
    O.save('v/sali_us_merkit.webp',quality=88,method=6);return O
if __name__=='__main__':
    with ThreadPoolExecutor(6) as e: print(*e.map(yksi,sys.argv[2:] or K))
