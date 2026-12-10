import { el } from './common.js';

// Photos: /img/galleri/full/<id>.jpg and /img/galleri/thumbs/<id>.jpg,
// listed newest first in /img/galleri/galleri.json: [{ id, dato: "YYYY-MM-DDTHH:MM", w, h, tekst }]
// Each photo has its own shareable URL /galleri/<id> (served with Open Graph tags by functions/galleri/[id].js).
const PAGE = 24;
const box = document.getElementById('gallery');
const more = document.getElementById('gallery-more');
const dialog = document.getElementById('lightbox');
const bigImg = dialog.querySelector('img');
const caption = dialog.querySelector('.lb-caption');
const shareStatus = dialog.querySelector('.lb-status');
let photos = [];
let shown = 0;
let current = -1;

const full = (p) => `/img/galleri/full/${p.id}.jpg`;
const thumb = (p) => `/img/galleri/thumbs/${p.id}.jpg`;
const photoUrl = (p) => `${location.origin}/galleri/${p.id}`;
const parse = (d) => new Date(d.length === 10 ? `${d}T00:00` : d);
const longDate = (p) => parse(p.dato).toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric' });
const monthKey = (p) => p.dato.slice(0, 7);
const monthLabel = (p) => parse(p.dato).toLocaleDateString('da-DK', { month: 'long', year: 'numeric' });

// ---------- Grid with "load more" ----------
function renderMore() {
  const next = photos.slice(shown, shown + PAGE);
  const nodes = [];
  next.forEach((p, i) => {
    const index = shown + i;
    if (index === 0 || monthKey(photos[index - 1]) !== monthKey(p)) {
      nodes.push(el('h2', { class: 'gallery-month' }, monthLabel(p)));
    }
    nodes.push(el('a', { href: `/galleri/${p.id}`, class: 'gallery-item', 'aria-label': p.tekst || `Billede fra ${longDate(p)}`,
      onclick: (e) => { e.preventDefault(); open(index); } },
      el('img', { src: thumb(p), alt: p.tekst || '', loading: 'lazy', width: p.w, height: p.h }),
      p.tekst ? el('span', { class: 'gallery-caption' }, p.tekst) : null));
  });
  box.append(...nodes);
  shown += next.length;
  more.classList.toggle('hidden', shown >= photos.length);
}

more.querySelector('button').addEventListener('click', renderMore);
// Load the next batch automatically when the button scrolls into view.
new IntersectionObserver((entries) => {
  if (entries.some((e) => e.isIntersecting) && shown < photos.length) renderMore();
}, { rootMargin: '400px' }).observe(more);

// ---------- Lightbox ----------
function open(i, { push = true } = {}) {
  current = (i + photos.length) % photos.length;
  const p = photos[current];
  bigImg.src = full(p);
  bigImg.alt = p.tekst || `Billede fra ${longDate(p)}`;
  caption.replaceChildren(el('strong', {}, p.tekst || ''), el('span', {}, longDate(p)));
  shareStatus.textContent = '';
  dialog.querySelector('.lb-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(photoUrl(p))}`;
  document.title = `${p.tekst || `Billede fra ${longDate(p)}`} – Galleri – Espergærde Skytteforening`;
  const path = `/galleri/${p.id}`;
  if (location.pathname !== path) history[push && !dialog.open ? 'pushState' : 'replaceState']({ photo: p.id }, '', path);
  if (!dialog.open) dialog.showModal();
  // Preload neighbours for snappy arrows
  [current + 1, current - 1].forEach((n) => { const q = photos[(n + photos.length) % photos.length]; if (q) new Image().src = full(q); });
}

function close() {
  if (dialog.open) dialog.close();
}

dialog.addEventListener('close', () => {
  document.title = 'Galleri – Espergærde Skytteforening';
  if (location.pathname !== '/galleri') history.replaceState({}, '', '/galleri');
});
dialog.querySelector('.lb-prev').addEventListener('click', () => open(current - 1));
dialog.querySelector('.lb-next').addEventListener('click', () => open(current + 1));
dialog.querySelector('.lb-close').addEventListener('click', close);
dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
document.addEventListener('keydown', (e) => {
  if (!dialog.open) return;
  if (e.key === 'ArrowLeft') open(current - 1);
  if (e.key === 'ArrowRight') open(current + 1);
});
// Swipe on touch screens
let touchX = null;
dialog.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
dialog.addEventListener('touchend', (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) open(current + (dx < 0 ? 1 : -1));
  touchX = null;
});

dialog.querySelector('.lb-share').addEventListener('click', async () => {
  const p = photos[current];
  const url = photoUrl(p);
  try {
    if (navigator.share) await navigator.share({ title: 'Espergærde Skytteforening', text: p.tekst || longDate(p), url });
    else { await navigator.clipboard.writeText(url); shareStatus.textContent = 'Link kopieret'; }
  } catch { /* share sheet closed */ }
});

// Back/forward buttons move between /galleri and /galleri/<id>
window.addEventListener('popstate', () => {
  const id = location.pathname.split('/')[2];
  const i = photos.findIndex((p) => p.id === id);
  if (i >= 0) open(i, { push: false }); else close();
});

// ---------- Start ----------
try {
  const res = await fetch('/img/galleri/galleri.json', { cache: 'no-cache' });
  photos = (await res.json()).filter((p) => p && p.id);
} catch { photos = []; }

if (!photos.length) {
  box.classList.remove('gallery');
  box.replaceChildren(el('div', { class: 'card empty' },
    el('div', { class: 'icon', 'aria-hidden': 'true' }, '📷'),
    el('h2', {}, 'Billederne kommer snart'),
    el('p', {}, 'Vi er ved at samle billeder fra træning og arrangementer. Kig forbi igen senere.')));
} else {
  document.getElementById('gallery-count').textContent = `${photos.length} billeder`;
  renderMore();
  const id = location.pathname.split('/')[2];
  const i = id ? photos.findIndex((p) => p.id === id) : -1;
  if (i >= 0) open(i, { push: false });
}
