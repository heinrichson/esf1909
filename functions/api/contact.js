import { json, error, readJson, str } from '../../lib/http.js';

async function verifyTurnstile(token, ip, secret) {
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  const data = await res.json();
  return data.success === true;
}

export async function onRequestPost({ env, request }) {
  const body = await readJson(request);
  if (!body) return error(400, 'Ugyldig forespørgsel.');

  const name = str(body.name, 100);
  const email = str(body.email, 200);
  const phone = str(body.phone, 30, false);
  const message = str(body.message, 5000);
  if (!name || !email || !message) return error(400, 'Udfyld navn, e-mail og besked.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error(400, 'E-mailadressen ser ikke gyldig ud.');

  const token = str(body.turnstile, 2048);
  if (!token || !env.TURNSTILE_SECRET_KEY) return error(400, 'Bekræft venligst, at du ikke er en robot.');
  const ok = await verifyTurnstile(token, request.headers.get('CF-Connecting-IP'), env.TURNSTILE_SECRET_KEY);
  if (!ok) return error(400, 'Robot-tjekket fejlede. Prøv igen.');

  await env.DB.prepare('INSERT INTO messages (name, email, phone, message) VALUES (?, ?, ?, ?)')
    .bind(name, email, phone, message).run();

  // TODO: when esf1909.dk's DNS is on Cloudflare, also send an email to env.CONTACT_TO
  // via Cloudflare Email Service. Messages stay in D1 as a backup either way.
  return json({ ok: true });
}
