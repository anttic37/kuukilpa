s=open('puku.cpp').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
r("return powf(fabsf(sinf(PI * (s / wl + n))), .7f) * k;","F q = sinf(PI * (s / wl + n)); return (sqrtf(q * q + .03f) - .173f) * 1.19f * k;")
r("n1 * .55f + n2 * .14f, k)","n1 * .42f + n2 * .05f, k)")
r("n1 * .6f + n2 * .15f, cl","n1 * .42f + n2 * .05f, cl")
r("n1 * .9f, .6f * k)","n1 * .7f, .5f * k)")
r("{-.082f, 1.335, 0}, {.082f, 1.335, 0}","{-.084f, 1.362f, 0}, {.084f, 1.362f, 0}")
r("n = cone(q, {0, 1.42f, 0}, {0, 1.56f, 0}, .11f, .072f); return smin(smin(smin(a, b, .12f), c, .1f), n, .06f) * z;","n = cone(q, {0, 1.45f, 0}, {0, 1.56f, 0}, .11f, .08f), tr = cone(V(fabsf(q.x), q.y, q.z), {.04f, 1.49f, 0}, {.165f, 1.447f, 0}, .07f * pf, .06f * pf); return smin(smin(smin(smin(a, b, .12f), c, .1f), n, .06f), tr, .06f) * z;")
r("{s * .188f, 1.405f, -.012f}","{s * .19f, 1.437f, -.012f}");r("{s * .29f, 1.15f, -.035f}; P.wri[i] = {s * .335f, .925f, .07f}","{s * .29f, 1.17f, -.035f}; P.wri[i] = {s * .335f, .94f, .07f}")
# saappaan sisään jäävä lahje pois
r("Cfg { F puff = 1.1,","Cfg { F cut = 0, puff = 1.1,")
r("  return (d + (sum > 0 ? W / sum : 0) + amp * .75f) * .8f; }","  return max((d + (sum > 0 ? W / sum : 0) + amp * .75f) * .8f, S.cut - p.y); }")
r("static void boots(const char *m, F hs, F b, F wr, const char *sm, F sh, F tread = 0) {","static void boots(const char *m, F hs, F b, F wr, const char *sm, F sh, F tread = 0) { if (!S.loose) S.cut = hs - .035f;")
# visiirit umpinaisiksi
r("off, F grow, F ymax = 9) { add(m, [=]","off, F grow, F ymax = 9) { F tk = m[0] == 'k' ? .012f : .0045f; add(m, [=]")
r("smax(smax(smax(o, -(o + .0032f), .001f), openD(p, g), .002f)","smax(smax(smax(o, -(o + tk), .001f), openD(p, g), .002f)")
r("if (!t.glass) { M3 f","if (!t.glass && t.mat != \"kul\") { M3 f")
# SK-1
r("H.ow = .112f; H.oh = .1f; H.oy = .008f;","H.ow = .108f; H.oh = .092f; H.oy = -.004f;")
r('{"cccp", {0, HC.y + .128f, .6f}, {0, 0, -1}, {0, 1, 0}, .115f, .034f}','{"cccp", {0, HC.y + .113f, .6f}, {0, -.12f, -1}, {0, 1, 0}, .13f, .03f}')
# Kretset/Orlan: kypärä suoraan panssarin päällä
r("V C = HC + V(0, .02f, .01f);","V C = HC + V(0, .006f, .01f);")
r("cone(q, {-.1f, 1.35f, 0}, {.1f, 1.35f, 0}, .182f, .182f)","cone(q, {-.11f, 1.375f, 0}, {.11f, 1.375f, 0}, .188f, .188f)")
r("cone(p, {0, 1.45f, 0}, {0, 1.56f, .005f}, .15f, .15f), .05f)","cone(p, {0, 1.45f, 0}, {0, 1.525f, .005f}, .17f, .158f), .06f)")
r("S.puff = 1.24f; S.wr = .0085f; S.wl = .056f; S.leg = 1.03f;","S.puff = 1.28f; S.wr = .0085f; S.wl = .058f; S.leg = 1.03f;")
open('puku.cpp','w').write(s)
v=open('vie.mjs').read().replace("m === 'kul' || m === 'val'","m === 'kul' || m === 'val' || m === 'me' || m === 'alm'");open('vie.mjs','w').write(v)
m=open('/home/claude/testi/mallit.js').read();i=m.index("Pu('emu'");j=m.index("\n",i);m=m[:i]+m[j+1:];open('/home/claude/testi/mallit.js','w').write(m)
