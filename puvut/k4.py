s=open('puku.cpp').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
r('boots("nahm", .25f','boots("nahm", .165f')
r("r = smin(r, up, .009f); r = smin(r, lo, .009f);","r = smin(r, up, .006f); r = smin(r, lo, .006f);")
r("ss(.0042f, .0012f, fabsf(q.y - .0295f","ss(.0058f, .0028f, fabsf(q.y - .0295f")
r("br * .85f * (.75f + .25f * noise(V(p.x * 900, p.y * 200, 0))))","br * .95f * (.8f + .2f * noise(V(p.x * 900, p.y * 200, 0))))")
r("C = C * (1 + .03f * noise(p * 90)); }","C = C * (1 + .03f * noise(p * 90)); int h = 0; for (char ch : id) h = h * 7 + ch; static const V tn[5] = {{1, 1, 1}, {.86f, .8f, .76f}, {.97f, .93f, .88f}, {.6f, .5f, .45f}, {.92f, .87f, .8f}}; V k = tn[abs(h) % 5]; C = {C.x * k.x, C.y * k.y, C.z * k.z}; }")
r("V(.28f, .38f, .42f) *","(id.size() % 2 ? V(.3f, .19f, .11f) : V(.28f, .38f, .42f)) *")
open('puku.cpp','w').write(s)
