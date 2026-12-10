import { json } from '../../lib/http.js';

export async function onRequestGet({ env, request }) {
  const limit = Math.min(Number(new URL(request.url).searchParams.get('limit')) || 20, 100);
  const { results } = await env.DB.prepare(
    'SELECT id, title, body, author, published_at FROM news ORDER BY published_at DESC, id DESC LIMIT ?'
  ).bind(limit).all();
  return json(results);
}
