/* TORAN: once a week, deletes invitations that finished more than 400 days ago,
   with their photos and replies. This keeps the promise on the privacy page. */
import { getStore } from '../lib/netlify-blobs.mjs';
const LIVE_DAYS = 400;
export async function clean(now = Date.now()) {
  const s = getStore({ name: 'toran', consistency: 'strong' }), keys = (await s.list({ prefix: 'inv/' })).blobs.map(b => b.key); let gone = 0;
  for (let i = 0; i < keys.length; i += 20) await Promise.all(keys.slice(i, i + 20).map(async k => {
    const r = await s.get(k, { type: 'json' }); if (!r) return; const last = Math.max(r.updated || 0, ...(r.inv?.ev || []).map(e => e.d ? Date.parse(e.d + 'T00:00:00+05:30') : 0)); if (now - last <= LIVE_DAYS * 864e5) return;
    const id = k.slice(4); for (const p of [`ph/${id}/`, `rs/${id}/`]) for (const b of (await s.list({ prefix: p })).blobs) await s.delete(b.key); await s.delete('card/' + id); await s.delete(k); gone++;
  }));
  for (const b of (await s.list({ prefix: 'od/' })).blobs) { const o = await s.get(b.key, { type: 'json' }); if (o && now - o.at > 90 * 864e5) await s.delete(b.key); }
  console.log(`toran-clean: checked ${keys.length}, removed ${gone}`); return gone;
}
export default async () => { await clean(); };
export const config = { schedule: '30 21 * * 0' };
