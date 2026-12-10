import { json, error, readJson } from '../../lib/http.js';
import { safeEqual, sessionCookie } from '../../lib/auth.js';

export async function onRequestPost({ env, request }) {
  const body = await readJson(request);
  if (!body || typeof body.password !== 'string') return error(400, 'Ugyldig forespørgsel.');
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return error(500, 'Admin er ikke sat op.');
  if (!(await safeEqual(body.password, env.ADMIN_PASSWORD))) {
    await new Promise((r) => setTimeout(r, 1000)); // slow down guessing
    return error(401, 'Forkert adgangskode.');
  }
  return json({ ok: true }, 200, { 'Set-Cookie': await sessionCookie(env) });
}
