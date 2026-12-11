import { el, api, formatEventTime } from './common.js';
import { CATEGORIES, category, hiddenInAgenda } from './categories.js';

const dialog = document.getElementById('event-dialog');

// Legend: coloured dot + name. Categories hidden in Agenda are marked so CSS can hide them there.
const legend = document.getElementById('legend');
const viewButtons = document.querySelectorAll('.seg [data-view]');
legend.replaceChildren(...Object.entries(CATEGORIES).map(([key, c]) =>
  el('span', { class: `legend-item${hiddenInAgenda.includes(key) ? ' month-only' : ''}` }, el('i', { style: `background:${c.color}` }), c.label)));

function addDay(date) { // FullCalendar treats all-day end dates as exclusive; ours are inclusive
  const d = new Date(`${date}T00:00`);
  d.setDate(d.getDate() + 1);
  return d.toLocaleDateString('sv-SE'); // YYYY-MM-DD
}

// FullCalendar may fetch events while it is still being constructed, so track the view type here.
let viewType = window.innerWidth < 700 ? 'listMonth' : 'dayGridMonth';
let calendar;
calendar = new FullCalendar.Calendar(document.getElementById('calendar'), {
  locale: 'da',
  initialView: viewType,
  headerToolbar: false, // own toolbar in kalender.html
  height: 'auto',
  eventDisplay: 'block',
  eventTimeFormat: { hour: '2-digit', minute: '2-digit' },
  noEventsText: 'Ingen arrangementer i denne periode',
  events(info, success, failure) {
    const isAgenda = viewType.startsWith('list');
    const exclude = isAgenda && hiddenInAgenda.length ? `&exclude=${hiddenInAgenda.join(',')}` : '';
    api(`/api/events?from=${info.startStr.slice(0, 10)}&to=${info.endStr.slice(0, 10)}${exclude}`)
      .then((rows) => success(rows.map((e) => {
        const c = category(e.category);
        return {
          id: String(e.id),
          title: e.title,
          start: e.start,
          end: e.end && (e.all_day ? addDay(e.end.slice(0, 10)) : e.end),
          allDay: !!e.all_day,
          backgroundColor: c.color,
          borderColor: c.color,
          classNames: [`cat-${e.category}`],
          extendedProps: e,
        };
      })))
      .catch(failure);
  },
  // Month and Agenda show different categories, so refetch when the view type changes.
  datesSet({ view }) {
    syncToolbar(view);
    if (view.type === viewType) return;
    viewType = view.type;
    calendar?.refetchEvents();
  },
  eventClick({ event }) {
    const e = event.extendedProps;
    document.getElementById('ev-cat').textContent = category(e.category).label;
    document.getElementById('ev-cat').style.background = category(e.category).color;
    document.getElementById('ev-title').textContent = e.title;
    document.getElementById('ev-time').textContent = formatEventTime(e);
    document.getElementById('ev-location').textContent = e.location ? `Sted: ${e.location}` : '';
    document.getElementById('ev-desc').textContent = e.description || '';
    dialog.showModal();
  },
});
calendar.render();

// Own toolbar: title, prev/today/next and a Måned/Agenda switch.
function syncToolbar(view) {
  document.getElementById('cal-title').textContent = view.title;
  for (const b of viewButtons) b.setAttribute('aria-pressed', b.dataset.view === view.type);
  legend.classList.toggle('agenda', view.type.startsWith('list'));
}
document.getElementById('cal-prev').addEventListener('click', () => calendar.prev());
document.getElementById('cal-next').addEventListener('click', () => calendar.next());
document.getElementById('cal-today').addEventListener('click', () => calendar.today());
for (const b of viewButtons) b.addEventListener('click', () => calendar.changeView(b.dataset.view));
syncToolbar(calendar.view);
