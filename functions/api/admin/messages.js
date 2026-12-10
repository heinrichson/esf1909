import { json } from '../../../lib/http.js';

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    'SELECT id, name, email, phone, message, created_at, handled FROM messages ORDER BY id DESC LIMIT 500'
  ).all();
  return json(results);
}
