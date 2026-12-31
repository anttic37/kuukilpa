# Uutisten grafiikkataulut ajan mukaan: tyhjä paperi tai studiotaulu, johon tv.js piirtää käyrät ja taulukon.
#   python3 tee_grafiikka.py välikansio [us_a su_b ...]   -> tv/bg_tau_<maa>_<a|b|c>.jpg (1280x960)
# a = 1957–63 paperi telineessä, b = 1964–70 painettu kartonki, c = 1971–79 maalattu studiotaulu. Uudemmat ajat piirretään kokonaan koodilla.
import sys, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
from tee_kuva import tee
V = sys.argv[1]; TA = (26, 62, 614, 386)  # taulun reunat 640x480-kuvassa: sama paikka kuin TAU tv.js:ssä
YH = ('Photograph taken straight on by a television studio camera, 4:3 frame. The reference image shows the exact layout: the light rectangle is the {t}; keep its edges exactly where they are, perfectly horizontal and vertical, no perspective tilt. '
      'The {t} is completely EMPTY: no text, no letters, no numbers, no lines, no grid, no drawings on it. Real photograph with natural studio light from upper left, soft shadow behind the board, subtle real material texture and slight wear. No people, no hands, no logos, no flags, no text anywhere. ')
T = {
 'us_a': ('sheet of paper', (236, 232, 220), 'American television news studio, 1957. A large sheet of thick off-white drawing paper is fixed with four small brass thumbtacks to a wooden drawing board standing on an artist easel. Paper has faint fibres, slightly curled corners. Behind it a plain grey pleated studio curtain, dark.'),
 'su_a': ('sheet of paper', (230, 222, 200), 'Soviet television studio, Moscow, 1957. A large sheet of slightly yellowish coarse whatman drawing paper is pinned with four steel drawing pins to a varnished plywood drawing board. Behind it a dark heavy velvet studio curtain.'),
 'us_b': ('cardboard chart', (206, 218, 222), 'American television news studio, 1967. A large matte pale blue-grey illustration cardboard chart in a thin brushed aluminium frame, standing in front of a teal painted studio flat.'),
 'su_b': ('cardboard chart', (222, 212, 186), 'Soviet television studio, 1967. A large matte cream coloured cardboard chart in a thin light birch wood frame, in front of a grey-green painted studio wall panel.'),
 'us_c': ('painted studio board', (44, 62, 92), 'American television news studio, 1975. A large smooth deep blue lacquered studio graphics board with softly rounded corners and a thin orange painted border line right at its edge, slight airbrushed lighter glow in the middle, standing in front of a burnt orange and brown studio set wall.'),
 'su_c': ('painted studio board', (88, 34, 30), 'Soviet television studio, 1975. A large smooth dark burgundy red painted studio graphics board with a thin pale gold border line right at its edge, slight airbrushed lighter glow in the middle, standing in front of a walnut veneer panelled studio wall.'),
}
def yksi(n):
    t, c, k = T[n]; r = Image.new('RGB', (2048, 1536), (52, 50, 48)); q = 3.2
    ImageDraw.Draw(r).rectangle([v * q for v in TA], fill=c); rp = f'{V}/ref_{n}.png'; r.save(rp); u = f'{V}/{n}.png'
    if not os.path.exists(u) and not tee(u, k + ' ' + YH.format(t=t), [rp], '2048x1536'): return n, 'virhe'
    Image.open(u).convert('RGB').resize((1280, 960), Image.LANCZOS).save(f'tv/bg_tau_{n}.jpg', quality=86); return n, 'ok'
with ThreadPoolExecutor(3) as e:
    for r in e.map(yksi, sys.argv[2:] or T): print(*r, flush=True)
