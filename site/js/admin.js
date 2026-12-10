import { el, api, formatDate, formatEventTime, notice } from './common.js';
import { CATEGORIES, category } from './categories.js';

const $ = (id) => document.getElementById(id);
const today = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD

// ---------- Session ----------
async function showView() {
  const { admin } = await api('/api/session');
  $('login').classList.toggle('hidden', admin);
  $('admin').classList.toggle('hidden', !admin);
  if (admin) { loadNews(); loadEvents(); loadMessages(); resetNews(); resetEvent(); }
  else $('login-form').password.focus();
}

// Any 401 from an admin call means the session expired.
async function adminApi(path, opts) {
  try {
    return await api(path, opts);
  } catch (err) {
    if (err.status === 401) showView();
    throw err;
  }
}

$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = $('login-status');
  try {
    await api('/api/login', { method: 'POST', body: { password: e.target.password.value } });
    e.target.reset();
    status.className = 'hidden';
    showView();
  } catch (err) {
    notice(status, err.message, false);
  }
});

$('logout').addEventListener('click', async () => {
  await api('/api/logout', { method: 'POST' });
  showView();
});

// ---------- Tabs ----------
document.querySelectorAll('[data-tab]').forEach((tab) => tab.addEventListener('click', () => {
  document.querySelectorAll('[data-tab]').forEach((t) => t.setAttribute('aria-selected', t === tab));
  document.querySelectorAll('[data-panel]').forEach((p) => p.classList.toggle('hidden', p.dataset.panel !== tab.dataset.tab));
}));

function formStatus(form, text, ok) {
  const s = form.querySelector('.status');
  notice(s, text, ok);
  if (ok) setTimeout(() => s.classList.add('hidden'), 2500);
}

const actionButtons = (onEdit, onDelete) => el('td', { class: 'actions' },
  onEdit && el('button', { class: 'small secondary', type: 'button', onclick: onEdit }, 'Rediger'),
  el('button', { class: 'small danger', type: 'button', onclick: onDelete }, 'Slet'));

// ---------- News ----------
const newsForm = $('news-form');
let newsItems = [];

function resetNews() {
  newsForm.reset();
  newsForm.id.value = '';
  newsForm.published_at.value = today();
  $('news-form-title').textContent = 'Ny nyhed';
}

async function loadNews() {
  newsItems = await adminApi('/api/news?limit=100');
  $('news-list').replaceChildren(...newsItems.map((n) => el('tr', {},
    el('td', {}, formatDate(n.published_at)),
    el('td', {}, n.title),
    actionButtons(() => editNews(n), () => deleteNews(n)),
  )));
}

function editNews(n) {
  newsForm.id.value = n.id;
  newsForm.title.value = n.title;
  newsForm.body.value = n.body;
  newsForm.author.value = n.author;
  newsForm.published_at.value = n.published_at;
  $('news-form-title').textContent = 'Rediger nyhed';
  newsForm.scrollIntoView({ behavior: 'smooth' });
}

async function deleteNews(n) {
  if (!confirm(`Slet nyheden "${n.title}"?`)) return;
  await adminApi(`/api/admin/news/${n.id}`, { method: 'DELETE' });
  loadNews();
}

newsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { id, ...body } = Object.fromEntries(new FormData(newsForm));
  try {
    await adminApi(id ? `/api/admin/news/${id}` : '/api/admin/news', { method: id ? 'PUT' : 'POST', body });
    resetNews();
    formStatus(newsForm, 'Nyheden er gemt.', true);
    loadNews();
  } catch (err) { formStatus(newsForm, err.message, false); }
});
$('news-cancel').addEventListener('click', resetNews);

// ---------- Events ----------
const eventForm = $('event-form');
eventForm.category.replaceChildren(...Object.entries(CATEGORIES).map(([k, c]) => el('option', { value: k }, c.label)));
eventForm.category.value = 'arrangement';

// Switch the start/end inputs between date and datetime-local, keeping the date part.
function setAllDay(allDay) {
  for (const input of [eventForm.start, eventForm.end]) {
    const v = input.value;
    input.type = allDay ? 'date' : 'datetime-local';
    input.value = allDay ? v.slice(0, 10) : (v && v.length === 10 ? `${v}T19:00` : v);
  }
}
eventForm.all_day.addEventListener('change', () => setAllDay(eventForm.all_day.checked));

function resetEvent() {
  eventForm.reset();
  eventForm.id.value = '';
  eventForm.category.value = 'arrangement';
  setAllDay(false);
  $('event-form-title').textContent = 'Nyt arrangement';
}

async function loadEvents() {
  const url = $('show-past').checked ? '/api/events' : '/api/events?upcoming=50';
  const items = await adminApi(url);
  $('event-list').replaceChildren(...items.map((ev) => el('tr', {},
    el('td', {}, formatEventTime(ev)),
    el('td', {}, ev.title, el('div', {}, el('span', { class: 'chip small' }, el('i', { style: `background:${category(ev.category).color}` }), category(ev.category).label), ev.location ? el('span', { class: 'meta' }, ` · ${ev.location}`) : null)),
    actionButtons(() => editEvent(ev), () => deleteEvent(ev)),
  )));
}
$('show-past').addEventListener('change', loadEvents);

function editEvent(ev) {
  eventForm.id.value = ev.id;
  eventForm.title.value = ev.title;
  eventForm.category.value = ev.category || 'arrangement';
  eventForm.all_day.checked = !!ev.all_day;
  setAllDay(!!ev.all_day);
  eventForm.start.value = ev.start;
  eventForm.end.value = ev.end || '';
  eventForm.location.value = ev.location;
  eventForm.description.value = ev.description;
  $('event-form-title').textContent = 'Rediger arrangement';
  eventForm.scrollIntoView({ behavior: 'smooth' });
}

async function deleteEvent(ev) {
  if (!confirm(`Slet arrangementet "${ev.title}"?`)) return;
  await adminApi(`/api/admin/events/${ev.id}`, { method: 'DELETE' });
  loadEvents();
}

eventForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = eventForm.id.value;
  const body = {
    title: eventForm.title.value,
    category: eventForm.category.value,
    all_day: eventForm.all_day.checked,
    start: eventForm.start.value.slice(0, 16),
    end: eventForm.end.value.slice(0, 16) || null,
    location: eventForm.location.value,
    description: eventForm.description.value,
  };
  try {
    await adminApi(id ? `/api/admin/events/${id}` : '/api/admin/events', { method: id ? 'PUT' : 'POST', body });
    resetEvent();
    formStatus(eventForm, 'Arrangementet er gemt.', true);
    loadEvents();
  } catch (err) { formStatus(eventForm, err.message, false); }
});
$('event-cancel').addEventListener('click', resetEvent);

// ---------- Messages ----------
async function loadMessages() {
  const items = await adminApi('/api/admin/messages');
  const open = items.filter((m) => !m.handled).length;
  $('msg-count').textContent = open ? `(${open})` : '';
  $('msg-list').replaceChildren(...items.map((m) => el('tr', { class: m.handled ? 'handled' : '' },
    el('td', {}, new Date(`${m.created_at.replace(' ', 'T')}Z`).toLocaleString('da-DK', { dateStyle: 'short', timeStyle: 'short' })),
    el('td', {}, m.name, el('div', {}, el('a', { href: `mailto:${m.email}` }, m.email)), m.phone ? el('div', { class: 'meta' }, m.phone) : null),
    el('td', { class: 'msg-text' }, m.message),
    el('td', { class: 'actions' },
      el('button', { class: 'small secondary', type: 'button', onclick: async () => {
        await adminApi(`/api/admin/messages/${m.id}`, { method: 'PATCH', body: { handled: !m.handled } });
        loadMessages();
      } }, m.handled ? 'Genåbn' : 'Behandlet'),
      el('button', { class: 'small danger', type: 'button', onclick: async () => {
        if (!confirm('Slet beskeden?')) return;
        await adminApi(`/api/admin/messages/${m.id}`, { method: 'DELETE' });
        loadMessages();
      } }, 'Slet')),
  )));
  if (!items.length) $('msg-list').replaceChildren(el('tr', {}, el('td', { colspan: 4, class: 'meta' }, 'Ingen beskeder endnu.')));
}

showView();
