import { json } from '../../lib/http.js';
import { clearCookie } from '../../lib/auth.js';

export const onRequestPost = () => json({ ok: true }, 200, { 'Set-Cookie': clearCookie() });
