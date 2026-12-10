import { json } from '../../lib/http.js';

// ?from=YYYY-MM-DD&to=YYYY-MM-DD (FullCalendar sends ISO strings; we use the date part).
// ?upcoming=N returns the next N events that haven't ended.
export async function onRequestGet({ env, request }) {
  const q = new URL(request.url).searchParams;
  const cols = 'id, title, description, location, start, end, all_day';
  const upcoming = Number(q.get('upcoming'));
  if (upcoming > 0) {
    const today = new Date().toISOString().slice(0, 10);
    const { results } = await env.DB.prepare(
      `SELECT ${cols} FROM events WHERE COALESCE(end, start) >= ? ORDER BY start LIMIT ?`
    ).bind(today, Math.min(upcoming, 50)).all();
    return json(results);
  }
  const from = (q.get('from') || '0000').slice(0, 10);
  const to = (q.get('to') || '9999').slice(0, 10);
  const { results } = await env.DB.prepare(
    `SELECT ${cols} FROM events WHERE start < ? AND COALESCE(end, start) >= ? ORDER BY start`
  ).bind(to, from).all();
  return json(results);
}
