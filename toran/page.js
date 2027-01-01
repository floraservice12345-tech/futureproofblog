/* Occasion pages: the garland, a live invitation in the phone, and messages you can edit and copy. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], C = JSON.parse($('#cfg').textContent), o = OCC[C.occ];
$('#gar').innerHTML = svg('0 0 1200 120', `<defs>${flowersDef('gar_')}</defs>` + Array.from({ length: 37 }, (_, i) => swing(i * 33.3, 6, U('gar_l', i * 33.3, 8, .82 + i % 2 * .12), i, 2.4)).join('') + Array.from({ length: 73 }, (_, i) => U('gar_' + (i % 2 ? 'o' : 'y'), i * 16.66, 7, i % 2 ? .84 : .98, i * 17)).join(''));
const day = n => { const d = new Date(Date.now() + n * 864e5 + 19800000); return d.toISOString().slice(0, 10); }, multi = ['wedding', 'nikah'].includes(C.occ);
const inv = { v: 1, occ: C.occ, th: C.th, lang: 'en', a: C.a, b: C.b || '', age: C.age || '', pa: '', pb: '', kick: '', bless: o.bless, line: '', end: '', host: 'Sharma family', phone: '9876500000', city: o.wish ? '' : 'Jaipur', music: 0, rsvp: 1, ev: o.ev.map((k, i) => ({ k, n: '', d: day(43 + (multi ? i : 0)), t: EVK[k][5], v: ['Sharma House, C-Scheme', 'Hotel Rajmahal, MI Road', 'Rajmahal Lawns, MI Road', 'Rambagh Garden', 'The Grand Ballroom'][i % 5], m: '', x: '' })), ph: [] };
if (o.wish) inv.line = C.line;
const h = $('#hero'), v = renderInvite(h, inv, { preview: 1, sound: 0, pro: 1, to: o.wish ? '' : 'Verma family' }), cv = () => $('.cv', h); h.firstElementChild.style.setProperty('--vh', '100cqh');
let held = false; if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { let on = false; const t = () => { if (held || document.hidden) return; on = !on; cv().classList.toggle('on', on); setTimeout(v.fit, 1100); }; setTimeout(t, 1600); setInterval(t, 5200); }
h.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); if (!held) { held = true; h.classList.add('live'); if (cv().classList.contains('on')) { e.stopPropagation(); } } }, true);
let tt; const toast = t => { $('.tst')?.remove(); const e = document.createElement('div'); e.className = 'tst'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); clearTimeout(tt); tt = setTimeout(() => e.remove(), 2600); };
const step = (n, p) => { try { window.gtag?.('event', 'toran_' + n, p); } catch { } };
const words = b => $('.tx', b.closest('.msg')).innerText.replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
$$('.tx').forEach(x => { x.contentEditable = 'true'; x.spellcheck = false; x.addEventListener('click', e => { const m = e.target.closest('mark'); if (m && !m.dataset.done) { m.dataset.done = 1; getSelection().selectAllChildren(m); } }); x.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }); });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-c],[data-w],[data-use]'); if (!b) return;
  if (b.dataset.c !== undefined) { const t = words(b); try { await navigator.clipboard.writeText(t); toast('Message copied'); } catch { getSelection().selectAllChildren($('.tx', b.closest('.msg'))); toast(document.execCommand('copy') ? 'Message copied' : 'Press and hold the text to copy it'); } step('message_copied', { occasion: C.occ }); }
  if (b.dataset.w !== undefined) { b.href = 'https://wa.me/?text=' + encodeURIComponent(words(b)); step('message_sent', { occasion: C.occ }); }
  if (b.dataset.use !== undefined) { try { localStorage.setItem('toran.words', JSON.stringify({ o: C.occ, t: b.dataset.use })); } catch { } }
});
}
