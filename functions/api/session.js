import { json } from '../../lib/http.js';
import { isAuthenticated } from '../../lib/auth.js';

export const onRequestGet = async ({ env, request }) => json({ admin: await isAuthenticated(request, env) });
