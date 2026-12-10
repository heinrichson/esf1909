import { json, error, readJson, parseId } from '../../../../lib/http.js';

export async function onRequestPatch({ env, request, params }) {
  const id = parseId(params);
  const body = await readJson(request);
  if (!id || !body) return error(400, 'Ugyldig forespørgsel.');
  const r = await env.DB.prepare('UPDATE messages SET handled = ? WHERE id = ?').bind(body.handled ? 1 : 0, id).run();
  return r.meta.changes ? json({ ok: true }) : error(404, 'Ikke fundet.');
}

export async function onRequestDelete({ env, params }) {
  const id = parseId(params);
  if (!id) return error(404, 'Ikke fundet.');
  const r = await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run();
  return r.meta.changes ? json({ ok: true }) : error(404, 'Ikke fundet.');
}
