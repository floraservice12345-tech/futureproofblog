/* =====================================================================
   TORAN: saves invitations, serves their links, collects guests' replies.
   Runs on Netlify. Data is kept in Netlify Blobs (store "toran").

   Links it answers
     /i/<name>            the invitation, with its WhatsApp preview
     /i/<name>/card.jpg   the preview picture     /i/<name>/p0.jpg  photos
     /api/toran/...       save, get, rsvp, replies, unlock, remove, pay

   Automatic payments (optional). In Netlify, Site configuration >
   Environment variables, add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.
   Without them the app takes orders by UPI and WhatsApp.
   ===================================================================== */
import { getStore } from '../lib/netlify-blobs.mjs';
import { createHmac, createHash, randomBytes, webcrypto, timingSafeEqual } from 'node:crypto';

/* Unlock links are signed on the owner's private sales page. This is only the
   public half of that key: it can check a signature but can never make one. */
const PUB = {"kty":"EC","crv":"P-256","x":"ERNqf5ySg2pDjpFHwXjF7Yf_elCyI2bjdbU4AQQ9w14","y":"up9aR2EYc3hCpEVg1shodc3YJ3ySH3COZRTexbtj1J0"};
const PRICE = 299;                                       // rupees, for automatic payments
const HOME = '/toran/';
const PREMIUM = new Set(['jharokha', 'kamal', 'noor', 'rani', 'palna']);
const THEMES = new Set(['dwaar', 'mela', 'patang', ...PREMIUM]);
const OCCS = new Set(['wedding', 'nikah', 'ring', 'birthday', 'griha', 'naam', 'godh', 'anniv', 'puja', 'wish', 'other']);
const LIVE_DAYS = 400;                                   // kept this long after the last function or edit

const db = () => getStore({ name: 'toran', consistency: 'strong' });
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const fail = (m, s = 400) => json({ error: m }, s);
const sha = s => createHash('sha256').update(String(s)).digest('hex');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const txt = (v, n) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n);
const isId = s => typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length >= 3 && s.length <= 60;

/* ---------- link names: "Aarav" + "Meera" -> aarav-meera, Hindi too ---------- */
const HI = { 'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h', 'ळ': 'l', 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n', 'ँ': 'n', 'ः': '' };
function latin(s) {
  let o = ''; const a = [...String(s || '').normalize('NFC').replace(/\u093c/g, '')];
  a.forEach((c, i) => { if (HI[c] === undefined) { o += c; return; } o += HI[c]; if (/[क-ह]/.test(c)) { const n = a[i + 1]; if (n && /[क-ह]/.test(n)) o += 'a'; else if (n && /[ंँ]/.test(n)) o += 'a'; } });
  return o.replace(/\u094d/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
const slug = i => { const s = [i.a, ['wedding', 'nikah', 'ring', 'anniv'].includes(i.occ) ? i.b : ''].map(latin).filter(Boolean).join('-').slice(0, 44).replace(/-+$/, ''); return s.length >= 3 ? s : 'invite'; };
const RESERVED = new Set(['card', 'api', 'toran', 'admin', 'index', 'new', 'invite']);

/* ---------- only known fields, only safe values ---------- */
const MAP = /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.[a-z.]{2,6}|www\.google\.[a-z.]{2,6}\/maps)[\w\-./?=&%+@,:!'()*~]*$/i;
const LIVE = /^https:\/\/((www\.|m\.)?youtube\.com\/|youtu\.be\/|([a-z0-9-]+\.)?zoom\.us\/|meet\.google\.com\/|(www\.|m\.)?facebook\.com\/|fb\.watch\/|(www\.)?instagram\.com\/)[\w\-./?=&%+@~:]*$/i;
function clean(i) {
  const d = v => /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v || '') ? v : '', t = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v || '') ? v : '';
  return {
    v: 1, occ: OCCS.has(i.occ) ? i.occ : 'other', th: THEMES.has(i.th) ? i.th : 'dwaar', lang: i.lang === 'hi' ? 'hi' : 'en',
    a: txt(i.a, 60), b: txt(i.b, 60), age: String(i.age ?? '').replace(/\D/g, '').slice(0, 3), pa: txt(i.pa, 200), pb: txt(i.pb, 200), kick: txt(i.kick, 60), bless: txt(i.bless, 120), line: txt(i.line, 500), end: txt(i.end, 160), host: txt(i.host, 160),
    phone: String(i.phone ?? '').replace(/\D/g, '').slice(0, 13), city: txt(i.city, 60), live: LIVE.test(i.live || '') ? i.live.slice(0, 300) : '', music: i.music === 0 ? 0 : 1, rsvp: i.rsvp === 0 ? 0 : 1,
    ev: (Array.isArray(i.ev) ? i.ev : []).slice(0, 10).map(e => ({ k: txt(e?.k, 12).replace(/[^a-z]/g, ''), n: txt(e?.n, 40), d: d(e?.d), t: t(e?.t), v: txt(e?.v, 200), x: txt(e?.x, 120).replace(/\n/g, ' '), m: MAP.test(e?.m || '') ? e.m.slice(0, 300) : '' }))
  };
}
const jpeg = (v, max) => { const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(v || ''); if (!m) return null; const b = Buffer.from(m[1], 'base64'); return b.length < max && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? b : null; };
const lastDay = r => Math.max(r.updated, ...r.inv.ev.map(e => e.d ? Date.parse(e.d + 'T00:00:00+05:30') : 0));
async function load(s, id) {
  if (!isId(id)) return null; const r = await s.get('inv/' + id, { type: 'json' }); if (!r) return null;
  if (Date.now() - lastDay(r) > LIVE_DAYS * 864e5) { await wipe(s, id); return null; } return r;
}
async function wipe(s, id) { await s.delete('inv/' + id); await s.delete('card/' + id); for (const p of ['ph/' + id + '/', 'rs/' + id + '/']) for (const b of (await s.list({ prefix: p })).blobs) await s.delete(b.key); }
const owns = (r, key) => r && typeof key === 'string' && key.length >= 20 && same(r.key, sha(key));
const publicView = r => ({ ...r.inv, ph: Array.from({ length: r.ph || 0 }, (_, n) => `/i/${r.id}/p${n}.jpg?v=${r.updated}`) });
const isDraft = r => !r.pro && r.inv.occ !== 'wish' && (PREMIUM.has(r.inv.th) || r.ph > 0 || !!r.inv.live);

/* ---------- the actions ---------- */
async function signed(code) {                             // code = base64url(JSON) . signature, made on the private sales page
  const m = /^([\w-]{10,400})\.([\w-]{80,100})$/.exec(String(code || '').trim()); if (!m) return null;
  const k = await webcrypto.subtle.importKey('jwk', PUB, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  if (!await webcrypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, Buffer.from(m[2], 'base64url'), Buffer.from(m[1]))) return null;
  try { return JSON.parse(Buffer.from(m[1], 'base64url').toString()); } catch { return null; }
}
async function unlockWith(s, code) {                     // {i: id, t: time}
  const p = await signed(code), r = p && p.i ? await load(s, p.i) : null; if (!r) return null; if (!r.pro) { r.pro = { at: Date.now(), via: 'code' }; r.updated = Date.now(); await s.setJSON('inv/' + r.id, r); } return r;
}
const rzp = () => process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET ? { id: process.env.RAZORPAY_KEY_ID, secret: process.env.RAZORPAY_KEY_SECRET } : null;
const acts = {
  async save(b, s) {
    if (!b.inv || typeof b.inv !== 'object') return fail('Nothing to save'); const inv = clean(b.inv); if (!inv.a) return fail('A name is needed');
    let r, key = b.key; if (b.id) { r = await load(s, b.id); if (!owns(r, key)) return fail('This invitation can only be changed from the phone that made it', 403); }
    else {
      let base = slug(inv), id = base; if (RESERVED.has(id)) id = base + '-' + randomBytes(3).toString('hex'); for (let n = 0; await s.get('inv/' + id); n++) id = base + '-' + randomBytes(n < 3 ? 1 : 3).toString('hex');
      key = randomBytes(18).toString('base64url'); r = { id, key: sha(key), pro: null, made: Date.now(), ph: 0 };
    }
    const ph = Array.isArray(b.ph) ? b.ph.slice(0, 5) : null;                    // new photos as data, old ones as their index
    if (ph) { const bufs = []; for (const p of ph) { if (Number.isInteger(p) && p < r.ph) { const o = await s.get(`ph/${r.id}/${p}`, { type: 'arrayBuffer' }); if (o) bufs.push(o); } else { const j = jpeg(p, 700e3); if (j) bufs.push(j); } } for (let n = 0; n < bufs.length; n++) await s.set(`ph/${r.id}/${n}`, bufs[n]); for (let n = bufs.length; n < r.ph; n++) await s.delete(`ph/${r.id}/${n}`); r.ph = bufs.length; }
    const card = jpeg(b.card, 500e3); if (card) { await s.set('card/' + r.id, card); r.card = 1; }
    r.inv = inv; r.updated = Date.now(); await s.setJSON('inv/' + r.id, r); return json({ id: r.id, key, pro: !!r.pro, draft: isDraft(r), ph: r.ph });
  },
  async get(b, s) { const r = await load(s, b.id); return owns(r, b.key) ? json({ id: r.id, inv: publicView(r), pro: !!r.pro, draft: isDraft(r) }) : fail('Not found', 404); },
  async rsvp(b, s) {
    const r = await load(s, b.id); if (!r || !r.pro || r.inv.rsvp === 0) return fail('Replies are closed', 404); const n = txt(b.n, 60).replace(/\n/g, ' '); if (!n) return fail('A name is needed');
    if ((await s.list({ prefix: `rs/${r.id}/` })).blobs.length >= 1500) return fail('Too many replies', 429);
    const y = b.y ? 1 : 0; await s.setJSON(`rs/${r.id}/${sha(n.toLowerCase()).slice(0, 16)}`, { n, y, c: y ? Math.max(1, Math.min(30, parseInt(b.c) || 1)) : 0, m: txt(b.m, 300), at: Date.now() }); return json({ ok: 1 });
  },
  async replies(b, s) { const r = await load(s, b.id); if (!owns(r, b.key)) return fail('Not found', 404); const L = (await s.list({ prefix: `rs/${r.id}/` })).blobs, o = []; for (let i = 0; i < L.length; i += 25) o.push(...await Promise.all(L.slice(i, i + 25).map(x => s.get(x.key, { type: 'json' })))); return json({ list: o.filter(Boolean).sort((x, y) => y.at - x.at) }); },
  async unlock(b, s) { const r = await unlockWith(s, b.code); return r ? json({ id: r.id, title: [r.inv.a, r.inv.b].filter(Boolean).join(' and '), pro: true }) : fail('This unlock link is not valid', 403); },
  async remove(b, s) { const r = await load(s, b.id); if (!owns(r, b.key)) return fail('Not found', 404); await wipe(s, r.id); return json({ ok: 1 }); },
  async numbers(b, s) {                                  // {n: 1, t: time}: counts for the owner. No names, no invitation is shown.
    const p = await signed(b.code); if (!p || p.n !== 1 || Math.abs(Date.now() - p.t) > 2 * 864e5) return fail('This link has expired. Open it again from your sales desk.', 403);
    const K = (await s.list({ prefix: 'inv/' })).blobs.map(x => x.key).slice(0, 4000), day = t => new Date(t + 19800000).toISOString().slice(0, 10), o = { total: K.length, pro: 0, waiting: 0, days: {}, occ: {}, th: {}, lang: {} }, add = (m, k) => { m[k] = (m[k] || 0) + 1; };
    for (let i = 0; i < K.length; i += 40) for (const r of await Promise.all(K.slice(i, i + 40).map(k => s.get(k, { type: 'json' })))) { if (!r?.inv) continue; if (r.pro) o.pro++; else if (isDraft(r)) o.waiting++; add(o.days, day(r.made || r.updated)); add(o.occ, r.inv.occ); add(o.th, r.inv.th); add(o.lang, r.inv.lang); }
    return json(o);
  },
  async pay() { const z = rzp(); return json({ auto: !!z, price: PRICE }); },
  async order(b, s) {
    const z = rzp(), r = await load(s, b.id); if (!z) return fail('Automatic payment is not set up', 501); if (!owns(r, b.key)) return fail('Not found', 404); if (r.pro) return json({ done: 1 });
    const q = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Basic ' + Buffer.from(z.id + ':' + z.secret).toString('base64') }, body: JSON.stringify({ amount: PRICE * 100, currency: 'INR', receipt: r.id.slice(0, 40), notes: { invitation: r.id } }) });
    if (!q.ok) return fail('The payment service did not answer. Please try again.', 502); const o = await q.json(); await s.setJSON('od/' + o.id, { i: r.id, at: Date.now() }); return json({ order: o.id, key: z.id, amount: PRICE * 100 });
  },
  async paid(b, s) {
    const z = rzp(); if (!z) return fail('Automatic payment is not set up', 501); const o = String(b.razorpay_order_id || ''), p = String(b.razorpay_payment_id || '');
    if (!/^order_\w+$/.test(o) || !/^pay_\w+$/.test(p) || !same(createHmac('sha256', z.secret).update(o + '|' + p).digest('hex'), b.razorpay_signature)) return fail('Payment could not be confirmed', 403);
    const d = await s.get('od/' + o, { type: 'json' }), r = d && await load(s, d.i); if (!r) return fail('Not found', 404); if (!r.pro) { r.pro = { at: Date.now(), via: 'razorpay', ref: p }; r.updated = Date.now(); await s.setJSON('inv/' + r.id, r); } return json({ id: r.id, pro: true });
  }
};

/* ---------- words for the WhatsApp preview ---------- */
const NAME = { wedding: ['wedding invitation', 'शुभ विवाह'], nikah: ['nikah invitation', 'निकाह'], ring: ['engagement invitation', 'सगाई'], birthday: ['birthday invitation', 'जन्मदिन'], griha: ['housewarming invitation', 'गृह प्रवेश'], naam: ['naming ceremony', 'नामकरण'], godh: ['baby shower', 'गोद भराई'], anniv: ['anniversary invitation', 'सालगिरह'], puja: ['invitation', 'सादर आमंत्रण'], other: ['invitation', 'सादर आमंत्रण'], wish: ['', ''] };
const MAIN = { wedding: 'wedding', nikah: 'nikah', ring: 'ring', birthday: 'party', griha: 'home', naam: 'naam', godh: 'godh', anniv: 'anniv', puja: 'puja', other: 'other' };
const MN = { en: 'January February March April May June July August September October November December'.split(' '), hi: 'जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(' ') };
function words(r, to) {
  const i = r.inv, hi = i.lang === 'hi', two = i.b && ['wedding', 'nikah', 'ring', 'anniv'].includes(i.occ), nm = two ? `${i.a} ${hi ? 'संग' : 'and'} ${i.b}` : i.a, k = NAME[i.occ][hi ? 1 : 0], e = i.ev.find(x => x.k === MAIN[i.occ] && x.d) || i.ev.find(x => x.d), dt = e ? `${+e.d.slice(8)} ${MN[i.lang][+e.d.slice(5, 7) - 1]} ${e.d.slice(0, 4)}` : '';
  const title = i.occ === 'wish' ? i.a : `${nm}${k ? (hi ? ' · ' : ': ') + k : ''}`, from = i.host.split('\n')[0];
  return { title, desc: [to && (hi ? `${to}, आप सादर आमंत्रित हैं` : `${to}, you are invited`), i.occ === 'wish' ? from && (hi ? `${from} की ओर से` : `With love from ${from}`) : [dt, i.city].filter(Boolean).join(', '), hi ? 'खोलने के लिए छुएँ' : 'Tap to open'].filter(Boolean).join('. ') };
}
/* the "Make your own" line opens the page for the same kind of occasion */
const PAGES = { wedding: 'wedding', nikah: 'nikah', ring: 'engagement', birthday: 'birthday', griha: 'griha-pravesh', naam: 'naamkaran', godh: 'baby-shower', anniv: 'anniversary', puja: 'puja' };
const homeFor = i => i.occ === 'wish' ? `${HOME}?o=wish&d=${i.th}&l=${i.lang}&utm_source=invitation#make` : `${HOME}${PAGES[i.occ] ? PAGES[i.occ] + '-invitation/' : ''}?utm_source=invitation`;
function page(r, url) {
  const to = txt(url.searchParams.get('to'), 60).replace(/\n/g, ' '), w = words(r, to), at = url.origin + '/i/' + r.id, draft = isDraft(r), v = r.updated;
  const data = JSON.stringify({ inv: publicView(r), o: { id: r.id, api: '/api/toran', pro: !!r.pro, draft: draft || undefined, home: homeFor(r.inv), to } }).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
  return `<!DOCTYPE html>
<html lang="${r.inv.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(w.title)}</title>
<meta name="robots" content="noindex"><meta name="description" content="${esc(w.desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="${esc(at)}"><meta property="og:title" content="${esc(w.title)}"><meta property="og:description" content="${esc(w.desc)}">${r.card ? `<meta property="og:image" content="${esc(at)}/card.jpg?v=${v}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="/toran/icon.svg"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rozha+One&amp;family=Yatra+One&amp;family=Gotu&amp;family=Tiro+Devanagari+Hindi&amp;family=El+Messiri:wght@500;700&amp;family=Baloo+2:wght@500;700;800&amp;family=Kurale&amp;family=Eczar:wght@500;800&amp;family=Mukta:wght@400;600;700&amp;family=Hind:wght@400;600&amp;display=swap"><link rel="stylesheet" href="/toran/toran.css?2d86a694">
<style>html{background:#2a0a14}body{margin:0;min-height:100vh}.drf{position:sticky;top:0;z-index:20;background:#ffe08a;color:#4c0a1d;font:600 15px/1.35 Mukta,sans-serif;text-align:center;padding:9px 14px}.rep{text-align:center;font:400 13px/1 Mukta,sans-serif;padding:14px}.rep a{color:#d9b6bf}</style></head>
<body>${draft ? '<p class="drf" style="margin:0">Preview copy. The family is still finishing this invitation.</p>' : ''}<div id="root"></div><p class="rep" style="margin:0"><a href="/toran/terms.html#report">Report a problem with this page</a></p>
<script type="application/json" id="d">${data}</script><script src="/toran/toran.js?2d86a694"></script><script>{const d=JSON.parse(document.getElementById('d').textContent);renderInvite(document.getElementById('root'),d.inv,d.o)}</script></body></html>`;
}
const gone = url => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Invitation not found</title><meta name="robots" content="noindex"></head><body style="margin:0;font:18px/1.5 system-ui,sans-serif;background:#ff9a1f;color:#4c0a1d;display:grid;place-content:center;min-height:100vh;text-align:center;padding:24px"><h1 style="margin:0 0 8px">This invitation is not here</h1><p>Please check the link, or ask the family to send it again.</p><p><a style="color:#4c0a1d;font-weight:700" href="${HOME}">Make your own invitation</a></p></body></html>`, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });

export default async req => {
  const url = new URL(req.url), p = url.pathname.replace(/\/+$/, ''), s = db();
  try {
    let m = /^\/api\/toran\/([a-z]+)$/.exec(p);
    if (m) {
      if (!Object.hasOwn(acts, m[1])) return fail('Not found', 404); if (req.method !== 'POST') return fail('Use POST', 405);
      const raw = await req.text(); if (raw.length > 5.5e6) return fail('Too large', 413); let b; try { b = JSON.parse(raw || '{}'); } catch { return fail('Bad request'); } if (!b || typeof b !== 'object') return fail('Bad request'); return await acts[m[1]](b, s);
    }
    m = /^\/i\/([a-z0-9-]+)(?:\/(card|p([0-4]))\.jpg)?$/.exec(p); if (!m) return gone(url);
    if (m[2]) {
      const r = m[3] === undefined ? { pro: 1 } : await load(s, m[1]); if (!r || !isId(m[1])) return gone(url);
      const f = await s.get(m[3] === undefined ? 'card/' + m[1] : `ph/${m[1]}/${m[3]}`, { type: 'arrayBuffer' }); return f ? new Response(f, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } }) : gone(url);
    }
    const r = await load(s, m[1]); if (!r) return gone(url);
    return new Response(page(r, url), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, s-maxage=20, stale-while-revalidate=60', 'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'self'" } });
  } catch (e) { console.error('toran', m0(p), e?.message); return p.startsWith('/api/') ? fail('Something went wrong. Please try again.', 500) : new Response('Please try again in a minute.', { status: 500 }); }
};
const m0 = p => p.split('/').slice(0, 4).join('/').replace(/^\/i\/.*/, '/i/');
export const config = { path: ['/i/*', '/api/toran/*'], rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
