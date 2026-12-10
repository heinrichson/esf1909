import { el, api, formatEventTime } from './common.js';
import { CATEGORIES, category, hiddenInAgenda } from './categories.js';

const dialog = document.getElementById('event-dialog');

// Legend above the calendar
document.getElementById('legend').replaceChildren(...Object.values(CATEGORIES).map((c) =>
  el('span', { class: 'chip' }, el('i', { style: `background:${c.color}` }), c.label)));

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
  headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,listMonth' },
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
