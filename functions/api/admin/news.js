import { json, error, readJson } from '../../../lib/http.js';
import { newsInput } from '../../../lib/validate.js';

export async function onRequestPost({ env, request }) {
  const { err, values } = newsInput(await readJson(request));
  if (err) return error(400, err);
  const row = await env.DB.prepare(
    'INSERT INTO news (title, body, author, published_at) VALUES (?, ?, ?, ?) RETURNING id'
  ).bind(...values).first();
  return json({ id: row.id }, 201);
}
