import { api, formatEventTime } from './common.js';

const dialog = document.getElementById('event-dialog');

function addDay(date) { // FullCalendar treats all-day end dates as exclusive; ours are inclusive
  const d = new Date(`${date}T00:00`);
  d.setDate(d.getDate() + 1);
  return d.toLocaleDateString('sv-SE'); // YYYY-MM-DD
}

const calendar = new FullCalendar.Calendar(document.getElementById('calendar'), {
  locale: 'da',
  initialView: window.innerWidth < 700 ? 'listMonth' : 'dayGridMonth',
  headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,listMonth' },
  height: 'auto',
  eventDisplay: 'block',
  eventTimeFormat: { hour: '2-digit', minute: '2-digit' },
  events(info, success, failure) {
    api(`/api/events?from=${info.startStr.slice(0, 10)}&to=${info.endStr.slice(0, 10)}`)
      .then((rows) => success(rows.map((e) => ({
        id: String(e.id),
        title: e.title,
        start: e.start,
        end: e.end && (e.all_day ? addDay(e.end.slice(0, 10)) : e.end),
        allDay: !!e.all_day,
        extendedProps: e,
      }))))
      .catch(failure);
  },
  eventClick({ event }) {
    const e = event.extendedProps;
    document.getElementById('ev-title').textContent = e.title;
    document.getElementById('ev-time').textContent = formatEventTime(e);
    document.getElementById('ev-location').textContent = e.location ? `Sted: ${e.location}` : '';
    document.getElementById('ev-desc').textContent = e.description || '';
    dialog.showModal();
  },
});
calendar.render();
