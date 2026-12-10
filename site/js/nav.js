// Shared by all pages: mobile menu toggle + external links (footer and front page).

// ---- Links: add new ones here. They are grouped by "group" in the footer on every page. ----
const LINKS = [
  { group: 'Facebook-grupper', title: 'ESF medlemmer', url: 'https://www.facebook.com/share/g/1FFzswkZQF/' },
  { group: 'Andre links', title: 'Min Idræt (DGI)', url: 'https://minidraet.dgi.dk' },
];

const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
toggle?.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});

const footerLinks = document.getElementById('footer-links');
if (footerLinks) {
  const groups = Map.groupBy ? Map.groupBy(LINKS, (l) => l.group) : LINKS.reduce((m, l) => m.set(l.group, [...(m.get(l.group) || []), l]), new Map());
  footerLinks.replaceChildren(...[...groups].map(([name, links]) => {
    const sec = document.createElement('section');
    const h = document.createElement('h3');
    h.textContent = name;
    const ul = document.createElement('ul');
    for (const l of links) {
      const a = document.createElement('a');
      a.href = l.url; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = l.title;
      const li = document.createElement('li');
      li.append(a);
      ul.append(li);
    }
    sec.append(h, ul);
    return sec;
  }));
}
