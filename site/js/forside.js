import { el, api, formatDate, formatEventTime, dateBox } from './common.js';

const newsBox = document.getElementById('news');
const eventsBox = document.getElementById('events');

api('/api/news?limit=10').then((items) => {
  newsBox.replaceChildren(
    ...(items.length ? items.map((n) => el('article', { class: 'news-item' },
      el('h3', {}, n.title),
      el('div', { class: 'meta' }, [formatDate(n.published_at), n.author && `af ${n.author}`].filter(Boolean).join(' · ')),
      el('div', { class: 'body' }, n.body),
    )) : [el('p', { class: 'meta' }, 'Ingen nyheder endnu.')])
  );
}).catch(() => newsBox.replaceChildren(el('p', { class: 'meta' }, 'Nyhederne kunne ikke hentes.')));

api('/api/events?upcoming=5').then((items) => {
  eventsBox.replaceChildren(
    ...(items.length ? items.map((e) => el('div', { class: 'event' },
      dateBox(e.start),
      el('div', {}, el('strong', {}, e.title), el('span', { class: 'meta' }, formatEventTime(e)),
        e.location ? el('div', { class: 'meta' }, e.location) : null),
    )) : [el('p', { class: 'meta' }, 'Ingen kommende arrangementer.')])
  );
}).catch(() => eventsBox.replaceChildren(el('p', { class: 'meta' }, 'Kalenderen kunne ikke hentes.')));
