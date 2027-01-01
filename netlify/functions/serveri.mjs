// Nettipelin rajapinta Netlifyssä: POST /api/serveri. Logiikka on tiedostossa ../logiikka.mjs, tallennus Netlify Blobs
import { getStore } from '@netlify/blobs';
import { kasittele } from '../logiikka.mjs';

// esikatselu ja oikea sivu käyttävät eri varastoa, jotta testi ei sotke pelejä
const varasto = ctx => {
  const s = getStore({ name: ctx?.deploy?.context === 'production' ? 'nettipeli' : 'nettipeli-testi', consistency: 'strong' });
  return {
    hae: async k => { const q = await s.getWithMetadata(k, { type: 'json' }); return q && { d: q.data, e: q.etag }; },
    pane: async (k, d, o = {}) => (await s.setJSON(k, d, o.uusi ? { onlyIfNew: true } : o.e ? { onlyIfMatch: o.e } : {})).modified !== false,
    pois: k => s.delete(k), lista: async a => (await s.list({ prefix: a })).blobs.map(b => b.key),
  };
};
// salasana tulee otsakkeessa koodattuna, jotta ääkköset kelpaavat
const puraY = s => { try { return s && decodeURIComponent(s); } catch { return null; } };
export default async (req, ctx) => {
  const t = await req.text(); let q = null; if (t.length < 4000) try { q = JSON.parse(t); } catch { /* alla virhe */ }
  const [st, r] = await kasittele(varasto(ctx), q, { koodi: req.headers.get('x-koodi'), yp: puraY(req.headers.get('x-yllapito')), ypAvain: process.env.YLLAPITO });
  return Response.json(r, { status: st, headers: { 'cache-control': 'no-store' } });
};
export const config = { path: '/api/serveri', method: 'POST', rateLimit: { windowLimit: 90, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
