// Paikallinen testipalvelin: peli ja nettipelin rajapinta samassa osoitteessa, tallennus muistissa. node netlify/testi/palvelin.mjs [portti]
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { kasittele } from '../logiikka.mjs';
export const muisti = (viive = 0) => { const M = new Map(); let n = 0; const od = () => new Promise(r => setTimeout(r, Math.random() * viive)); return {
  M, hae: async k => { await od(); const q = M.get(k); return q ? { d: JSON.parse(q[0]), e: q[1] } : null; },
  pane: async (k, d, o = {}) => { const j = JSON.stringify(d); await od(); const q = M.get(k); if (o.uusi && q || o.e && q?.[1] !== o.e) return false; M.set(k, [j, String(++n)]); return true; },
  pois: async k => { M.delete(k); }, lista: async a => [...M.keys()].filter(k => k.startsWith(a)) }; };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const J = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../peli'), v = muisti(), T = { html: 'text/html; charset=utf-8', js: 'text/javascript', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' };
  http.createServer(async (q, r) => {
    if (q.url === '/api/serveri' && q.method === 'POST') { let t = ''; for await (const x of q) t += x; let b = null; try { b = JSON.parse(t); } catch { /* */ } const [st, d] = await kasittele(v, b, { koodi: q.headers['x-koodi'], yp: decodeURIComponent(q.headers['x-yllapito'] || ''), ypAvain: process.env.YLLAPITO }); r.writeHead(st, { 'content-type': 'application/json' }); return r.end(JSON.stringify(d)); }
    const f = path.resolve(J, '.' + decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(J + path.sep)) return r.writeHead(403).end();
    try { const d = await readFile(f); r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404).end(); }
  }).listen(+process.argv[2] || 8124, '127.0.0.1');
}
