"""Uutisten olohuoneet (kuvapalvelu): tv/olo_<maa>_<a–f>.jpg, joka vuosikymmenelle ja maalle oma huone ja televisio. Ruudun muoto tv/olom_*.png ja lasin heijastus tv/oloh_*.jpg.
1) huone koodilla piirretyn sommitelman mukaan, 2) muokkaus, jossa vain kuvaputki on vihreä, 3) maski, heijastus ja ruudun paikka (tulostuu, kopioi tv.js:n taulukkoon RUUTU).
Käyttö: python3 tee_olohuone.py <välikansio> [us_a …]"""
import sys,os,json
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from tee_kuva import tee
KOKO=(2048,1152);W,H=1920,1080
YHT='''Realistic photograph of a lived-in living room in the evening, seen from the sofa at eye level, 16:9. Follow the composition of the reference sketch exactly: one large television set fills the left part of the picture, seen straight from the front (no perspective), and its picture tube is one big screen with rounded corners, clearly wider than high (4:3, exactly the size and place of the dark rounded rectangle in the sketch). The television is switched off: the screen is a plain dark grey-green glass with only very faint reflections. The right third shows the room itself, further away and slightly out of focus, calm and rather dark, because text is laid over it. The furniture under the television continues to the bottom edge; nothing important in the bottom tenth.
Real materials, a well-kept home with only light signs of use, clean undamaged television, true shadows, warm lamplight, natural colours of the period, photographic lens softness. No people, no animals, no readable text, no logos, no watermark, no border, no added grain.
'''
K={
'us_a':'Late 1950s suburban American home. Television: a wooden console-style tabletop set in dark mahogany, brass-coloured frame around the tube, two large cream knobs and a woven speaker cloth to the right of the screen, rabbit-ear antenna on top. Room: flowered wallpaper, a lit table lamp with a pleated shade, a green armchair, a window with net curtains and dusk outside, a sunburst wall clock.',
'us_b':'Mid 1960s American home. Television: a tabletop set with a brushed-metal front and off-white housing, two black tuning dials and a perforated speaker grille to the right of the screen, on a long low walnut sideboard. Room: wood and teal colours, a tall arc of an orange floor lamp, a mid-century lounge chair, abstract art without text, a big picture window with dusk.',
'us_c':'Mid 1970s American home. Television: a colour set in a glossy orange plastic housing, black control panel with two chrome dials and slatted speaker to the right of the screen. Room: dark wood panelling, brown and orange patterned curtains, a macrame plant hanger with a fern, a corduroy sofa corner, a shag carpet, a lit globe lamp.',
'us_d':'Mid 1980s American home. Television: a large square colour set with imitation walnut housing and a black front, a narrow panel of push buttons and a small red standby light to the right of the screen, a video recorder with a dark clock display under it. Room: beige wall, a shelf with video cassettes with blank spines, a home stereo with tall speakers, a pastel striped sofa, vertical blinds, a brass floor lamp.',
'us_e':'Mid 1990s American home. Television: a big black plastic colour set with a slightly curved tube, narrow dark speakers on both sides of the screen, a small row of buttons below, in an oak entertainment centre with a video recorder and a grey game console. Room: a cream wall, framed family-style landscape photos, a plaid sofa, a halogen uplighter, a window with suburban lights.',
'us_f':'Early 2000s American home. Television: a large silver flat-faced 4:3 tube set with slim silver speakers on both sides of the screen, on a glass and metal stand with a DVD player. Room: a warm grey wall, a leather sofa corner, a paper floor lamp, a computer desk with a beige monitor turned off far away, large window with city lights.',
'su_a':'Late 1950s Soviet apartment. Television: a tabletop set in polished light-brown veneer with a cloth speaker panel and two bakelite knobs to the right of the screen, a small crocheted white doily and a porcelain figurine on top. Room: striped green wallpaper, an orange fabric lampshade with fringes over a round table, a tall sideboard with crystal glasses, a wall clock with a pendulum, a window with frost and dusk.',
'su_b':'Mid 1960s Soviet apartment in a new block of flats. Television: a tabletop set in dark lacquered wood with a cream plastic front panel, two round knobs and a slotted speaker to the right of the screen, on thin tapered wooden legs of a low cabinet. Room: pale painted wall with a simple geometric pattern, a slim floor lamp with cone shades, a light armchair with wooden arms, a bookcase with sliding glass doors, a radio.',
'su_c':'Mid 1970s Soviet apartment. Television: a heavy colour set in glossy dark red-brown lacquered wood, silver front panel with a column of round channel buttons and slotted speaker to the right of the screen. Room: a large red patterned oriental carpet hanging on the wall, a glossy wall unit with crystal and books with blank spines, a crystal ceiling lamp reflection, a sofa with a woven blanket.',
'su_d':'Mid 1980s Soviet apartment. Television: a big square colour set with dark imitation-wood sides and a black plastic front, a narrow panel with small sliders and square channel buttons to the right of the screen. Room: a long dark polished wall unit with a tea set, a potted ficus, patterned beige wallpaper, a reel-to-reel tape recorder, a folding sofa, tulle curtains and lights of high-rise blocks outside.',
'su_e':'Mid 1990s Moscow apartment. Television: a new black Japanese-style plastic colour set with a slightly curved tube, narrow speakers on both sides of the screen and a small row of buttons below, standing on an older polished cabinet with a video recorder. Room: renewed light wallpaper, half of an old wall unit with books and video cassettes with blank spines, a red carpet on the floor, a spider plant, a window with high-rise lights and snow.',
'su_f':'Early 2000s Moscow apartment. Television: a large silver flat-faced 4:3 tube set with slim silver speakers on both sides of the screen, on a black glass stand with a DVD player. Room: freshly renovated, a pale wall, a corner sofa, a small halogen spotlight row, a bookshelf, a big window with snowfall and lights of the city and a tall spired skyscraper far away.'}
def viite(era,p):
    a=Image.new('RGB',KOKO,(58,50,42));d=ImageDraw.Draw(a);q=lambda *v:[v[i]*KOKO[i%2]/100 for i in range(4)]
    d.rectangle(q(0,84,100,100),fill=(74,46,28));d.rectangle(q(74,18,90,56),fill=(40,54,74));d.rounded_rectangle(q(70,58,97,90),40,fill=(70,74,60))
    keski=era in'ef';d.rounded_rectangle(q(*((4,7,62,86)if keski else(2.5,9,65,82))),24,fill=(96,70,48));d.rounded_rectangle(q(*((8,9.5,58,75)if keski else(4,11.5,53.5,79))),30,fill=(60,52,44))
    d.rounded_rectangle(q(*((9.5,11.5,56.5,74.2)if keski else(5.3,14,52.3,76.7))),70,fill=(34,42,40)) # 4:3
    if keski:d.rectangle(q(20,79,46,81),fill=(40,40,40))
    else:
        for y in(22,37):d.ellipse(q(56.3,y-5,61.9,y+5),fill=(190,180,160))
        d.rectangle(q(55.2,53,63.2,76),fill=(60,46,36))
    a.save(p);return p
def yksi(n):
    V=sys.argv[1];p,vi=f'{V}/{n}.png',f'{V}/{n}_v.png'
    if not os.path.exists(p) and not tee(p,YHT+K[n],ref=[viite(n[-1],f'{V}/ref_{n}.png')],koko='%dx%d'%KOKO):return n,'EI'
    if not os.path.exists(vi) and not tee(vi,'Keep this photograph exactly the same, pixel for pixel. Only change the glass of the television picture tube: the whole visible glass surface, edge to edge, becomes one flat pure green (0,255,0) area without reflections or shading. Nothing else changes.',ref=[p],koko='%dx%d'%KOKO):return n,'EI v'
    a=Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS);v=np.asarray(Image.open(vi).convert('RGB').resize((W,H),Image.LANCZOS)).astype(float)
    m=np.clip((v[...,1]-np.maximum(v[...,0],v[...,2])-40)/110,0,1);ys,xs=np.where(m>.5);x0,x1,y0,y1=np.percentile(xs,.05),np.percentile(xs,99.95),np.percentile(ys,.05),np.percentile(ys,99.95);x0,y0,x1,y1=int(x0)-3,int(y0)-3,int(x1)+4,int(y1)+4
    M=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1)).crop((x0,y0,x1,y1))
    b=Image.new('LA',M.size,(255,0));b.putalpha(M);b.resize((M.width//2,M.height//2)).save(f'tv/olom_{n}.png',optimize=True)
    h=np.asarray(a.crop((x0,y0,x1,y1))).astype(float);h=np.clip(h-np.percentile(h.mean(2),45),0,255)*1.2;Image.fromarray(np.clip(h,0,255).astype('uint8')).resize((M.width//2,M.height//2)).save(f'tv/oloh_{n}.jpg',quality=80)
    a.save(f'tv/olo_{n}.jpg',quality=84,optimize=True,progressive=True);return n,[round(x0/W*100,2),round(y0/H*100,2),round((x1-x0)/W*100,2),round((y1-y0)/H*100,2)]
if __name__=='__main__':
    with ThreadPoolExecutor(6) as e:print(json.dumps(dict(e.map(yksi,sys.argv[2:] or K))))
