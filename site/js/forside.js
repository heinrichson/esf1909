import { el, api, formatDate, formatEventTime, dateBox } from './common.js';
import { category, hiddenInAgenda } from './categories.js';

const newsBox = document.getElementById('news');
const eventsBox = document.getElementById('events');

// Show the newest posts first; older ones on demand.
const FIRST = 5, MORE = 10;
const newsItem = (n) => el('article', { class: 'news-item' },
  el('h3', {}, n.title),
  el('div', { class: 'meta' }, [formatDate(n.published_at), n.author && `af ${n.author}`].filter(Boolean).join(' · ')),
  el('div', { class: 'body' }, n.body),
);
api('/api/news?limit=100').then((items) => {
  if (!items.length) return newsBox.replaceChildren(el('p', { class: 'meta' }, 'Ingen nyheder endnu.'));
  let shown = 0;
  const more = el('button', { class: 'secondary news-more', type: 'button' }, 'Vis ældre nyheder');
  const showMore = () => {
    const next = items.slice(shown, shown + (shown ? MORE : FIRST));
    more.before(...next.map(newsItem));
    shown += next.length;
    more.hidden = shown >= items.length;
  };
  more.addEventListener('click', showMore);
  newsBox.replaceChildren(more);
  showMore();
}).catch(() => newsBox.replaceChildren(el('p', { class: 'meta' }, 'Nyhederne kunne ikke hentes.')));

api(`/api/events?upcoming=5&exclude=${hiddenInAgenda.join(',')}`).then((items) => {
  eventsBox.replaceChildren(
    ...(items.length ? items.map((e) => el('div', { class: 'event' },
      dateBox(e.start, category(e.category).color),
      el('div', {}, el('span', { class: 'cat-label', style: `color:${category(e.category).color}` }, category(e.category).label), el('strong', {}, e.title), el('span', { class: 'meta' }, formatEventTime(e)),
        e.location ? el('div', { class: 'meta' }, e.location) : null),
    )) : [el('p', { class: 'meta' }, 'Ingen kommende arrangementer.')])
  );
}).catch(() => eventsBox.replaceChildren(el('p', { class: 'meta' }, 'Kalenderen kunne ikke hentes.')));
