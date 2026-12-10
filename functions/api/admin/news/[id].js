import { json, error, readJson, parseId } from '../../../../lib/http.js';
import { newsInput } from '../../../../lib/validate.js';

export async function onRequestPut({ env, request, params }) {
  const id = parseId(params);
  if (!id) return error(404, 'Ikke fundet.');
  const { err, values } = newsInput(await readJson(request));
  if (err) return error(400, err);
  const r = await env.DB.prepare('UPDATE news SET title = ?, body = ?, author = ?, published_at = ? WHERE id = ?')
    .bind(...values, id).run();
  return r.meta.changes ? json({ ok: true }) : error(404, 'Ikke fundet.');
}

export async function onRequestDelete({ env, params }) {
  const id = parseId(params);
  if (!id) return error(404, 'Ikke fundet.');
  const r = await env.DB.prepare('DELETE FROM news WHERE id = ?').bind(id).run();
  return r.meta.changes ? json({ ok: true }) : error(404, 'Ikke fundet.');
}
