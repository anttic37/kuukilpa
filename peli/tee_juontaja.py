# Uutistenlukija kuvapalvelun kuvista: peruskuva + 5 suun asentoa + räpäytys -> tv/luk_{m}.jpg ja tv/suu_{m}.jpg
#   python3 tee_juontaja.py KANSIO us su
# KANSIO: luk_{m}.png (peruskuva 1536x1024, tehty tv-kuvan viitteestä) ja luk_{m}_1..6.png (sama kuva, vain suu tai silmät muutettu).
# Muunnelmat kohdistetaan peruskuvaan, ja ruutuun otetaan vain muuttunut kohta pehmeällä reunalla, joten sauma ei näy.
# Tulostaa kasvoruudun paikan tv-kuvassa (640x480): vie luvut tv.js:n SUUR-taulukkoon.
import sys, numpy as np
from PIL import Image, ImageFilter
K = sys.argv[1].rstrip('/') + '/'; X0, W4 = 85, 1366  # 3:2 -> 4:3
def kuva(n): return np.asarray(Image.open(K + n + '.png').convert('RGB')).astype(np.float32)
def harmaa(a): return a.mean(2)
def siirto(b, v, ruutu, r=6):  # paras kokonaislukusiirto: pienin ero ruudussa, jossa ei ole suuta eikä silmiä
    x0, y0, x1, y1 = ruutu; B = harmaa(b)[y0:y1, x0:x1]; G = harmaa(v); best = (1e18, 0, 0)
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            e = np.abs(G[y0 + dy:y1 + dy, x0 + dx:x1 + dx] - B).mean()
            if e < best[0]: best = (e, dx, dy)
    return best[1], best[2]
def sumea(m, s): return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(np.float32) / 255
for m in sys.argv[2:]:
    b = kuva('luk_' + m); H, W = b.shape[:2]; V = []
    # kasvojen seutu: suurin muutos kaikissa muunnelmissa
    raaka = [kuva(f'luk_{m}_{i}') for i in range(1, 7)]; d0 = sum(sumea((np.abs(v - b).mean(2) > 40).astype(np.float32), 6) for v in raaka); ys, xs = np.nonzero(d0 > .5); cx, cy = int(np.median(xs)), int(np.median(ys))
    ots = (cx - 150, cy - 230, cx + 150, cy - 150)  # otsa ja hiukset: ei muutu puhuessa
    for i, v in enumerate(raaka):
        dx, dy = siirto(b, v, ots); v = np.roll(v, (-dy, -dx), (0, 1)); d = sumea((np.abs(v - b).mean(2) > 26).astype(np.float32), 3) > .45
        d[:, :cx - 170] = d[:, cx + 170:] = False; d[:cy - 190] = d[cy + 200:] = False; V.append((v, d, (dx, dy)))
    def raja(d): ys, xs = np.nonzero(d); return xs.min(), ys.min(), xs.max(), ys.max()
    su = raja(np.any([d for _, d, _ in V[:5]], 0)); si = raja(V[5][1]); jako = (si[3] + su[1]) // 2
    puoli = max(jako - si[1], su[3] - jako) + 22; lev = max(su[2], si[2]) - min(su[0], si[0]) + 44; x0 = (min(su[0], si[0]) + max(su[2], si[2])) // 2 - lev // 2; y0 = jako - puoli; hh = 2 * puoli
    ruudut = [b[y0:y0 + hh, x0:x0 + lev]]
    for i, (v, d, s) in enumerate(V):
        ala = i < 5; mk = np.zeros((H, W), np.float32); mk[d] = 1; mk = np.asarray(Image.fromarray((mk * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(7))).astype(np.float32) / 255
        if ala: mk[:jako + 4] = 0
        else: mk[jako - 4:] = 0
        mk = sumea(mk, 3)[..., None]; ruudut.append((b * (1 - mk) + v * mk)[y0:y0 + hh, x0:x0 + lev])
    k = .75; fw, fh = round(lev * k), round(hh * k); S = Image.new('RGB', (fw * 7, fh))
    for i, r in enumerate(ruudut): S.paste(Image.fromarray(r.clip(0, 255).astype(np.uint8)).resize((fw, fh), Image.LANCZOS), (i * fw, 0))
    S.save(f'tv/suu_{m}.jpg', quality=92); Image.fromarray(b.astype(np.uint8)).crop((X0, 0, X0 + W4, H)).resize((800, 600), Image.LANCZOS).save(f'tv/luk_{m}.jpg', quality=90)
    q = 480 / H; print(m, 'siirrot', [s for _, _, s in V], 'SUUR', [round((x0 - X0) * q, 1), round(y0 * q, 1), round(lev * q, 1), round(hh * q, 1)])
