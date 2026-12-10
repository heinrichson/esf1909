// Mobile menu toggle (shared by all pages).
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
toggle?.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
