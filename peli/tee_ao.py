"""Laskee mallien varjostuksen (ambient occlusion) tiedostoihin m/ao/<id>.bin.
Käyttö: python3 tee_ao.py starclipper spiral50 phaseb   (--vertaa: vertaa vanhaan tiedostoon, ei kirjoita)
Tavu per kärki siinä järjestyksessä, jossa mallit.js yhdistää osat. Tiedosto pitää laskea uusiksi aina, kun mallin muoto muuttuu.
Säteet ammutaan selaimessa omalla BVH-puulla, joten muita kirjastoja ei tarvita. Oma palvelin portissa 8900–8989."""
import sys, os, base64, subprocess, time
from playwright.sync_api import sync_playwright
P = os.path.dirname(os.path.abspath(__file__)); N = '/home/claude/sc/node_modules/three/'
JS = r'''async ({id, n, dist}) => {
  await Mallit.load(id); const o = Mallit.make(id), own = [], tri = []; o.position.set(0, 0, 0); o.children[0].position.set(0, 0, 0); o.children[0].quaternion.identity(); o.updateMatrixWorld(true);
  const push = (m, w) => { const p = m.geometry.attributes.position, ix = m.geometry.index, c = ix ? ix.count : p.count, V = new THREE.Vector3; for (let i = 0; i < c; i++) { V.fromBufferAttribute(p, ix ? ix.getX(i) : i); if (w) V.applyMatrix4(m.matrixWorld); tri.push(V.x, V.y, V.z); } };
  o.traverse(m => { if (!m.isMesh) return; if (m.geometry.attributes.color && !m.userData.shared && m.material.name) { own.push(m); if (m.material.name !== 'las2') push(m, 0); } else if (m.userData.shared) push(m, 1); });
  const nt = tri.length / 9, T = new Float32Array(tri), C = new Float32Array(nt * 3), id3 = new Uint32Array(nt); for (let i = 0; i < nt; i++) { id3[i] = i; for (let k = 0; k < 3; k++) C[i * 3 + k] = (T[i * 9 + k] + T[i * 9 + 3 + k] + T[i * 9 + 6 + k]) / 3; }
  const BB = new Float32Array(nt * 4 * 6), A = new Int32Array(nt * 4), K = new Int32Array(nt * 4); let nn = 1; const st = [[0, 0, nt]];
  while (st.length) { const [q, a, b] = st.pop(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], cl = [1e9, 1e9, 1e9], ch = [-1e9, -1e9, -1e9]; for (let i = a; i < b; i++) { const t = id3[i]; for (let k = 0; k < 3; k++) { for (let v = 0; v < 3; v++) { const x = T[t * 9 + v * 3 + k]; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; } const c = C[t * 3 + k]; if (c < cl[k]) cl[k] = c; if (c > ch[k]) ch[k] = c; } } for (let k = 0; k < 3; k++) { BB[q * 6 + k] = lo[k] - 1e-5; BB[q * 6 + 3 + k] = hi[k] + 1e-5; }
    if (b - a <= 4) { A[q] = a; K[q] = b - a; continue; } let ax = 0; for (let k = 1; k < 3; k++) if (ch[k] - cl[k] > ch[ax] - cl[ax]) ax = k; const m = (cl[ax] + ch[ax]) / 2; let i = a, j = b - 1; while (i <= j) { if (C[id3[i] * 3 + ax] < m) i++; else { const t = id3[i]; id3[i] = id3[j]; id3[j] = t; j--; } } if (i === a || i === b) i = (a + b) >> 1; A[q] = nn; K[q] = 0; st.push([nn, a, i], [nn + 1, i, b]); nn += 2; }
  const S = new Int32Array(128), hit = (ox, oy, oz, dx, dy, dz, far) => { const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let sp = 0; S[sp++] = 0; while (sp) { const q = S[--sp], e = q * 6; let a = (BB[e] - ox) * ix, b = (BB[e + 3] - ox) * ix, lo = Math.min(a, b), hi = Math.max(a, b); a = (BB[e + 1] - oy) * iy; b = (BB[e + 4] - oy) * iy; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); a = (BB[e + 2] - oz) * iz; b = (BB[e + 5] - oz) * iz; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); if (hi < Math.max(lo, 0) || lo > far) continue; if (!K[q]) { S[sp++] = A[q]; S[sp++] = A[q] + 1; continue; }
    for (let i = A[q]; i < A[q] + K[q]; i++) { const t = id3[i] * 9, x = T[t], y = T[t + 1], z = T[t + 2], ux = T[t + 3] - x, uy = T[t + 4] - y, uz = T[t + 5] - z, vx = T[t + 6] - x, vy = T[t + 7] - y, vz = T[t + 8] - z, px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, d = ux * px + uy * py + uz * pz; if (Math.abs(d) < 1e-12) continue; const f = 1 / d, sx = ox - x, sy = oy - y, sz = oz - z, u = (sx * px + sy * py + sz * pz) * f; if (u < 0 || u > 1) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (dx * qx + dy * qy + dz * qz) * f; if (v < 0 || u + v > 1) continue; const l = (vx * qx + vy * qy + vz * qz) * f; if (l > 0 && l < far) return l; } } return 0; };
  const d = Mallit.ID[id], big = Math.max(d.h, d.dm), far = big * dist, eps = big * 2e-4, al = big * 1.2e-3, tot = own.reduce((s, m) => s + m.geometry.attributes.position.count, 0), out = new Uint8Array(tot), memo = new Map(); let k = 0;
  for (const m of own) { const p = m.geometry.attributes.position, q = m.geometry.attributes.normal; for (let i = 0; i < p.count; i++, k++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = q.getX(i), b = q.getY(i), c = q.getZ(i), key = [x, y, z].map(v => Math.round(v / eps)) + '|' + [a, b, c].map(v => Math.round(v * 12)); let v = memo.get(key); if (v === undefined) { const h = Math.abs(a) > .8 ? [0, 1, 0] : [1, 0, 0]; let ux = h[1] * c - 0 * b, uy = 0 * a - h[0] * c, uz = h[0] * b - h[1] * a; const l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l; const wx = b * uz - c * uy, wy = c * ux - a * uz, wz = a * uy - b * ux; let s = 0; for (let j = 0; j < n; j++) { const r = Math.sqrt((j + .5) / n), f = j * 2.399963, X = r * Math.cos(f), Y = r * Math.sin(f), Z = Math.sqrt(1 - r * r), t = hit(x + a * al, y + b * al, z + c * al, X * ux + Y * wx + Z * a || 1e-9, X * uy + Y * wy + Z * b || 1e-9, X * uz + Y * wz + Z * c || 1e-9, far); if (t) s += 1 - (t / far) ** 2; } v = Math.round(255 * (1 - s / n)); memo.set(key, v); } out[k] = v; } }
  let s = ''; for (let i = 0; i < out.length; i += 32768) s += String.fromCharCode.apply(null, out.subarray(i, i + 32768)); return btoa(s); }'''
if __name__ == '__main__':
    ids = [a for a in sys.argv[1:] if a[0] != '-']; vrt = '--vertaa' in sys.argv; D = float(next((a[7:] for a in sys.argv if a.startswith('--dist=')), .08))
    PORT = str(8900 + os.getpid() % 90); srv = subprocess.Popen(['python3', '-m', 'http.server', PORT, '--bind', '127.0.0.1', '-d', P], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.7)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(); g = b.new_page(); g.set_default_timeout(0); g.route('**/cdn.jsdelivr.net/**', lambda r: r.fulfill(path=N + r.request.url.split('three@0.147.0/')[1], content_type='text/javascript'))
            g.goto(f'http://localhost:{PORT}/h.html'); g.evaluate('Hangaari.kirjastot()')
            for i in ids:
                t = time.time(); a = base64.b64decode(g.evaluate(JS, {'id': i, 'n': 96, 'dist': D})); f = f'{P}/m/ao/{i}.bin'
                if vrt:
                    v = open(f, 'rb').read(); print(i, len(a), len(v), 'keskiarvo', round(sum(a) / len(a), 1), round(sum(v) / len(v), 1), 'keskiero', round(sum(abs(x - y) for x, y in zip(a, v)) / len(a), 1))
                else: open(f, 'wb').write(a); print(i, len(a), 'tavua', round(time.time() - t), 's')
            b.close()
    finally: srv.kill()
