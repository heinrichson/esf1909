// Shared by all pages: mobile menu toggle + footer (address, contact, links).

// ---- Footer content: edit here, it shows on every page. ----
const ADDRESS = ['Mørdrupskolen (kælderen)', 'Rugmarken 1', '3060 Espergærde'];
const CONTACT = { name: 'Formand Peter Johansen', email: 'pjohansen54@gmail.com', phone: '41 47 64 14' };
// Links are grouped by "group"; add new ones here.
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

const h = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.flat());
  return node;
};
const lines = (...items) => items.flatMap((x, i) => (i ? [h('br'), x] : [x]));

const footer = document.getElementById('footer-grid');
if (footer) {
  const groups = new Map();
  for (const l of LINKS) groups.set(l.group, [...(groups.get(l.group) || []), l]);
  footer.replaceChildren(
    h('section', {}, h('h3', { textContent: 'Espergærde Skytteforening' }), h('p', {}, lines(...ADDRESS))),
    h('section', {}, h('h3', { textContent: 'Kontakt' }), h('p', {}, lines(
      CONTACT.name,
      h('a', { href: `mailto:${CONTACT.email}`, textContent: CONTACT.email }),
      h('a', { href: `tel:+45${CONTACT.phone.replace(/\s/g, '')}`, textContent: CONTACT.phone }),
    ))),
    h('div', { className: 'footer-links' }, [...groups].map(([name, links]) => h('section', {},
      h('h3', { textContent: name }),
      h('ul', {}, links.map((l) => h('li', {}, h('a', { href: l.url, target: '_blank', rel: 'noopener', textContent: l.title })))),
    ))),
  );
}
