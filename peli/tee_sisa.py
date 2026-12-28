"""Kuvat alusten sisältä (kuvapalvelu): s/<paikka>_<maa>_<n>.webp. n=0 peruskuva, 1 silmät kiinni (räpäytys), 2 pää kääntynyt.
Käyttö: python3 tee_sisa.py <välikansio> [mer_us …]     Valmista välikuvaa ei tehdä uudestaan; poista tiedosto, jos haluat uuden."""
import sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from tee_kuva import tee
YHT='''Realistic photograph from inside a spacecraft, taken by a small fixed onboard camera, wide angle, natural colour, believable materials: scuffed metal, fabric, switches, cables, soft window light and warm instrument light. Period-correct details. The person is invented and does not resemble any real person. Calm, documentary mood. No readable text, no logos, no agency insignia, no captions, no watermark, no film border, no grain. Main subject centred with some room around it (the picture may be cropped to 4:3).
'''
U,V='us','su'
K={
'ela':{U:'1960. A healthy, calm chimpanzee sitting safely in a small padded flight couch with a soft harness and a light suit, inside a cramped American one-seat capsule, looking curiously towards the camera. Small instrument panel and a round window with blue Earth light.',
       V:'1957. A healthy, calm small mixed-breed dog with pointed ears in a soft harness inside a compact round Soviet cabin with quilted light padding, looking curiously towards the camera. Simple metal fittings, a small porthole with blue Earth light.'},
'mer':{U:'1962. One American astronaut in a silver pressure suit and white helmet with the visor open, strapped in the couch of a very cramped one-seat capsule, instrument panel close in front, seen from the panel towards the face.',
       V:'1961. One Soviet cosmonaut in an orange pressure suit and white round helmet with the visor open, strapped in the ejection seat of a spherical cabin with beige soft padding, simple grey instrument panel at the side, porthole light.'},
'dyn':{U:'1966. One American pilot in a silver pressure suit and helmet in the narrow cockpit of a small delta-winged spaceplane, side stick, round gauges, small angled windows showing black sky and blue horizon.',
       V:'1968. One Soviet pilot in a light grey pressure suit and white helmet in the narrow cockpit of a small lifting-body spaceplane, turquoise-painted instrument panel, small angled windows showing black sky and blue horizon.'},
'gem':{U:'1965. Two American astronauts in white-silver suits and helmets with open visors sitting side by side in a tight two-seat capsule, half-moon windows above them, instrument panel between, seen from the panel towards the faces.',
       V:'1965. Two Soviet cosmonauts sitting tightly side by side in a spherical cabin, white pressure suits and round white helmets with open visors, soft beige padding, simple grey panels.'},
'big':{U:'1970. Exactly three American astronauts in light flight suits in a roomy cylindrical extended capsule cabin with two rows of couches, storage lockers and handrails, one of them floating slightly.',
       V:'1972. Three Soviet cosmonauts in blue flight overalls in a roomy cylindrical supply ship cabin with green and beige walls, straps, containers and round portholes, one of them floating slightly.'},
'apo':{U:'1969. Three American astronauts in white flight coveralls and soft communication caps lying side by side in the couches of a cone-shaped command module, huge grey switch panel above, window light.',
       V:'1969. Three Soviet cosmonauts in grey wool flight suits and headsets sitting close together in the small bell-shaped descent module of a spaceship, compact panel with a small globe instrument, grey-green padding.'},
'lm':{U:'1969. Two American astronauts in white lunar spacesuits without outer visors standing side by side at the controls of a small lunar lander cabin, two triangular windows with bright grey light, grey panels full of switches.',
      V:'1970. One Soviet cosmonaut in a white semi-rigid lunar spacesuit with a round helmet standing at the controls of a tiny lunar lander cabin, one round window with bright grey light, simple panels, handrails.'},
'suk':{U:'1982. American astronauts, a commander and a pilot, in light blue flight suits on the flight deck of a winged space shuttle, many switches and green screens, large front windows with Earth below, seen from behind and slightly from the side with faces in profile.',
       V:'1988. Soviet cosmonauts, a commander and a pilot, in blue flight suits on the flight deck of a winged Soviet space shuttle, turquoise panels and small screens, large front windows with Earth below, faces in profile.'},
'ask':{U:'1973. Two American astronauts in brown-tan flight clothes floating inside a large orbital workshop space station, grid floor, lockers, an exercise bike, one doing an experiment, the other waving slightly.',
       V:'1975. Two Soviet cosmonauts in blue flight suits floating inside a cylindrical space station, light green and beige walls, many portholes, cables, a control desk, small potted plants, one waving slightly.'},
'kau':{U:'1985. Three American astronauts in casual flight clothes in the living quarters of a large interplanetary spacecraft on a year-long journey: galley table, sleeping bunks, a small lettuce garden under lamps, a round window with only black space and stars.',
       V:'1985. Three Soviet cosmonauts in casual blue flight clothes in the living quarters of a large interplanetary spacecraft on a year-long journey: table with tea containers, bunks, a small greenhouse under lamps, a round window with only black space and stars.'},
'tuk':{U:'1990. Two American astronauts in light work clothes inside a cylindrical base module on another world: laboratory bench, rock samples in trays, plants growing under lamps, spacesuits hanging by the airlock, no view outside.',
       V:'1990. Two Soviet cosmonauts in blue work clothes inside a cylindrical base module on another world: laboratory bench, rock samples in trays, a greenhouse shelf under lamps, spacesuits hanging by the hatch, samovar on a shelf, no view outside.'},
'r3':{U:'1988. One American astronaut in a work jumpsuit floating inside an orbital factory module beside a glowing crystal-growing furnace, robotic arm, clean racks and pipes, orange furnace light.',
      V:'1988. One Soviet cosmonaut in a blue work jumpsuit floating inside an orbital factory module beside a glowing crystal-growing furnace, green-grey racks and pipes, orange furnace light.'},
'r5':{U:'2000. View inside a gigantic rotating ring-shaped space colony: the ground curves upward in the distance, terraced white houses, green gardens, trees, a small stream, a few people walking far away, sunlight reflected from mirrors through a long glazed ceiling.',
      V:'2000. View inside a gigantic rotating ring-shaped space colony in Soviet style: the ground curves upward in the distance, terraced apartment blocks with mosaic walls, birch trees, a park and a small stream, a few people walking far away, sunlight reflected from mirrors through a long glazed ceiling.'},
'ark':{U:'2005. The bridge of a huge interstellar fusion starship: three crew members in simple dark blue uniforms at curved consoles, a large front window full of stars with one bright star ahead, seen from the side.',
       V:'2005. The bridge of a huge interstellar fusion starship of Soviet design: three crew members in grey-blue uniforms at curved consoles with warm lamps, a large front window full of stars with one bright star ahead, seen from the side.'}}
M1='Keep this photograph exactly the same: same camera, framing, light, person, clothes and every object in the same place. Only change: the eyes of every person or animal are naturally closed, as in the middle of a blink.'
M2='Keep this photograph exactly the same: same camera, framing, light, cabin, person and clothes, every object in the same place. Only change: the heads are turned about 25 degrees to the other side and one hand has moved a little, as if a few seconds had passed.'
# sama hytti kaukana Maasta: ikkunoissa vain musta avaruus (matka Kuuhun ja takaisin)
KAUAS={'apk':'apo','gek':'gem'}
M3='Keep this photograph exactly the same: same camera, framing, light, cabin, people and clothes. Only change: what is seen through the windows. No Earth and no blue light: through every window there is only black space with a few small stars.'
for a in KAUAS: K[a]={U:'',V:''}
D=sys.argv[1]
def yksi(n):
    a,m=n.split('_');p=lambda i:os.path.join(D,f'{n}_{i}.png')
    if not os.path.exists(p(0)) and not (tee(p(0),M3,[os.path.join(D,f'{KAUAS[a]}_{m}_0.png')]) if a in KAUAS else tee(p(0),YHT+K[a][m])): return n+' EI'
    if PERUS: return n
    for i,x in ([] if a=='r5' else [(1,M1),(2,M2)]):
        if not os.path.exists(p(i)): tee(p(i),x,[p(0)])
    os.makedirs('s',exist_ok=True)
    for i in range(3):
        if os.path.exists(p(i)): Image.open(p(i)).convert('RGB').resize((1024,683),Image.LANCZOS).save(f's/{n}_{i}.webp',quality=80,method=6)
    return n
if __name__=='__main__':
    A=sys.argv[2:];PERUS='perus' in A;A=[x for x in A if x!='perus'] or [f'{a}_{m}' for a in K for m in K[a]]
    with ThreadPoolExecutor(7) as e: print(*e.map(yksi,A))
