import { el } from './common.js';

// Photos are static files in /img/galleri/, listed in /img/galleri/galleri.json:
//   [{ "fil": "skydesportens-dag.jpg", "tekst": "Skydesportens Dag 2025" }, ...]
const box = document.getElementById('gallery');
const dialog = document.getElementById('lightbox');
const bigImg = dialog.querySelector('img');
const caption = dialog.querySelector('p');
let photos = [];
let current = 0;

const src = (p) => `/img/galleri/${encodeURIComponent(p.fil)}`;

function show(i) {
  current = (i + photos.length) % photos.length;
  const p = photos[current];
  bigImg.src = src(p);
  bigImg.alt = p.tekst || '';
  caption.textContent = p.tekst || '';
  if (!dialog.open) dialog.showModal();
}

dialog.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
dialog.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
dialog.querySelector('.lb-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
document.addEventListener('keydown', (e) => {
  if (!dialog.open) return;
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
});

try {
  const res = await fetch('/img/galleri/galleri.json', { cache: 'no-cache' });
  photos = (await res.json()).filter((p) => p && p.fil);
} catch { photos = []; }

if (!photos.length) {
  box.classList.remove('gallery');
  box.replaceChildren(el('div', { class: 'card empty' },
    el('div', { class: 'icon', 'aria-hidden': 'true' }, '📷'),
    el('h2', {}, 'Billederne kommer snart'),
    el('p', {}, 'Vi er ved at samle billeder fra træning og arrangementer. Kig forbi igen senere.')));
} else {
  box.replaceChildren(...photos.map((p, i) => el('button', { type: 'button', onclick: () => show(i), 'aria-label': p.tekst || `Billede ${i + 1}` },
    el('figure', { style: 'margin:0;height:100%' },
      el('img', { src: src(p), alt: p.tekst || '', loading: 'lazy' }),
      p.tekst ? el('figcaption', {}, p.tekst) : null))));
}
