import re
s=open('puku.cpp').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
i=s.index("  V e = m - V(.031f, .0085f, .0735f);");j=s.index("\n",i)
s=s[:i]+"""  V e = m - V(.031f, .0085f, .0735f); r = smin(r, len(e) - .0149f, .006f); r = smin(r, ell(m, {.031f, .0185f, .0835f}, {.0155f, .004f, .006f}), .007f); { F u = e.x / .0136f, hh = sqrtf(max(0.f, 1 - u * u)), yc = .0002f + .0006f * u; F op = max(fabsf(e.y - yc - .0004f * hh) - .0037f * hh, -e.z); r = smax(r, -op, .0016f); }"""+s[j:]
r("{.01f, .0042f, .0062f}), lo","{.01f, .0037f, .0048f}), lo");r("{.01f, .005f, .0066f}); r = smin(r, up, .005f); r = smin(r, lo, .005f);","{.01f, .0044f, .005f}); r = smin(r, up, .009f); r = smin(r, lo, .009f);")
r("if (r < .0024f) C = {.02f, .02f, .02f}; else if (r < .0056f) C = r > .005f ?","if (r < .0025f) C = {.02f, .02f, .02f}; else if (r < .0063f) C = r > .0057f ?")
r("C = C * (1 + .03f * noise(p * 90)); }","{ F u = (x - .031f) / .0136f, hh = sqrtf(max(0.f, 1 - u * u)), ey = q.y - .0085f; F up = ss(.0014f, .0004f, fabsf(ey - .0002f - .0006f * u - .0041f * hh)) * ss(1.15f, .95f, fabsf(u)) * ss(.05f, .07f, q.z); C = mixv(C, {.16f, .11f, .1f}, up * .85f); } C = C * (1 + .03f * noise(p * 90)); }")
r("HC + V(.12f, .15f, .13f), .0017f, 1)","HC + V(.12f, .15f, .13f), .0014f, 1)")
r(".035f * in * (up ? 1 : -1)",".035f * in * cl((l1 - s) / .05f, -1, 1)");r("dot(q, bend) * 1.3f","dot(q, bend) * 1.3f * ss(0, .04f, fabsf(s - l1))")
r("F b = body(p, S.wr * .4f); F r = smax(max(b - th,","F b = body(p, S.wr * .4f) - S.wr * .55f; F r = smax(max(b - th,");r("F e = body(p, S.wr * .4f); V d","F e = body(p, S.wr * .4f) - S.wr * .45f; V d")
r("top, .053f * b, .062f * b)","top, .053f * b, .067f * b)")
r("return max(max(fabsf(o) - .006f, fabsf(e) - .0075f), 1.53f - p.y);","return smax(sqrtf(o * o + e * e) - .0085f, 1.53f - p.y, .004f);")
i=s.index('decs.push_back({"cccp", {0, HC.y + .113f');j=s.index(");",i)+2
s=s[:i]+'decs.push_back({"cccp", {0, HC.y + .305f, .222f}, {0, -1, -.8f}, nrm(V(0, .8f, -1)), .125f, .036f});'+s[j:]
open('puku.cpp','w').write(s)
v=open('vie.mjs').read()
a="for (let i = 0; i < r.length; i += 3) { const [A, B, C] = [r[i], r[i + 1], r[i + 2]]"
assert a in v
v=v.replace(a+", s =",a+"; if (m === 'las' || m === 'kul') { const d = nr[A * 3] * p[A * 3] + nr[A * 3 + 1] * (p[A * 3 + 1] - 1.67) + nr[A * 3 + 2] * p[A * 3 + 2]; if (d < 0) continue; } const s =")
open('vie.mjs','w').write(v)
