// Shared by all pages: mobile menu toggle + external links (footer and front page).

// ---- Links: add new ones here (shown in the footer and in the front page "Links" box) ----
const LINKS = [
  { title: 'Facebook-gruppe', text: 'Nyheder og snak i foreningens gruppe', url: 'https://www.facebook.com/share/g/1FFzswkZQF/' },
  { title: 'Min Idræt (DGI)', text: 'DGI’s medlemsportal', url: 'https://minidraet.dgi.dk' },
];

const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
toggle?.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});

function linkEl(l, withText) {
  const a = document.createElement('a');
  a.href = l.url;
  a.target = '_blank';
  a.rel = 'noopener';
  a.className = withText ? 'ext-link' : '';
  const t = document.createElement(withText ? 'strong' : 'span');
  t.textContent = l.title;
  a.append(t);
  if (withText && l.text) {
    const s = document.createElement('span');
    s.textContent = l.text;
    a.append(s);
  }
  return a;
}

const footerLinks = document.getElementById('footer-links');
if (footerLinks) footerLinks.replaceChildren(...LINKS.flatMap((l, i) => (i ? [' · ', linkEl(l)] : [linkEl(l)])));

const box = document.getElementById('links');
if (box) box.replaceChildren(...LINKS.map((l) => linkEl(l, true)));
