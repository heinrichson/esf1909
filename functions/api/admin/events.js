import { json, error, readJson } from '../../../lib/http.js';
import { eventInput } from '../../../lib/validate.js';

export async function onRequestPost({ env, request }) {
  const { err, values } = eventInput(await readJson(request));
  if (err) return error(400, err);
  const row = await env.DB.prepare(
    'INSERT INTO events (title, description, location, start, end, all_day, category) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id'
  ).bind(...values).first();
  return json({ id: row.id }, 201);
}
