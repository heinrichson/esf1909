import { str, isDate, isDateOrDateTime } from './http.js';
import { CATEGORIES } from './categories.js';

export function newsInput(body) {
  if (!body) return { err: 'Ugyldig forespørgsel.' };
  const title = str(body.title, 200);
  const text = str(body.body, 20000);
  const author = str(body.author, 100, false);
  const published_at = body.published_at || new Date().toISOString().slice(0, 10);
  if (!title || !text) return { err: 'Udfyld overskrift og tekst.' };
  if (!isDate(published_at)) return { err: 'Ugyldig dato.' };
  return { values: [title, text, author, published_at] };
}

export function eventInput(body) {
  if (!body) return { err: 'Ugyldig forespørgsel.' };
  const title = str(body.title, 200);
  const description = str(body.description, 5000, false);
  const location = str(body.location, 200, false);
  const all_day = body.all_day ? 1 : 0;
  const category = body.category || 'arrangement';
  const start = body.start;
  const end = body.end || null;
  if (!title) return { err: 'Udfyld titel.' };
  if (!CATEGORIES.includes(category)) return { err: 'Ugyldig kategori.' };
  if (!isDateOrDateTime(start)) return { err: 'Ugyldig starttid.' };
  if (end !== null && !isDateOrDateTime(end)) return { err: 'Ugyldig sluttid.' };
  if (end !== null && end < start) return { err: 'Sluttid er før starttid.' };
  return { values: [title, description, location, start, end, all_day, category] };
}
