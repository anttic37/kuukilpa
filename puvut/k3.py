s=open('puku.cpp').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
r("- .0037f * hh, -e.z);","- .0037f * hh, max(-e.z, (fabsf(u) - .97f) * .0136f));")
r("F tk = m[0] == 'k' ? .012f : .0045f;","F tk = .013f;")
r("smax(smax(o, -(o + .0035f), .001f), 1.565f - p.y, .003f)","smax(smax(o, -(o + .013f), .001f), 1.535f - p.y, .003f)")
r('neckRing("me", 1.565f, .137f','neckRing("me", 1.535f, .137f')
r("return max(smax(o, -(o + .0032f), .001f)","return max(smax(o, -(o + .013f), .001f)")
r("cone(p, {0, 1.45f, 0}, {0, 1.56f, 0}, .13f, .115f)","cone(p, {0, 1.45f, 0}, {0, 1.525f, 0}, .13f, .115f)");
r("{0, 1.525f, .005f}, .17f, .158f)","{0, 1.49f, .005f}, .17f, .152f)")
r('boots("nahm", .36f','boots("nahm", .25f')
r(".135f, .12f)) - .003f",".122f, .108f)) - .003f")
r("P[i] + N[i] * .0016f","P[i] + N[i] * .0022f")
# panssarin yläreuna ei saa peittää kasvoja
r("t = smax(t, 1.075f - p.y, .012f);","t = smax(t, 1.075f - p.y, .012f); t = smax(t, p.y - 1.535f, .01f);")
r("t = smax(t, 1.1f - p.y, .015f);","t = smax(t, 1.1f - p.y, .015f); t = smax(t, p.y - 1.54f, .01f);")
open('puku.cpp','w').write(s)
